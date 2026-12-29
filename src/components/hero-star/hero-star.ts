import { buildModelViewMatrix, buildPerspectiveMatrix, createParticleCloud, type ParticleCloud } from './hero-star-cloud';
import { STAR_CONFIG } from './hero-star-data';
import { bindStarBuffer, computeLocalCursor, createStarProgram, detectSoftwareWebGL, isCursorHovering, scatterCloud, stepGather, stepParticles } from './hero-star-gl';

export interface HeroStarOptions {
  draggingClass: string;
  onFallback: () => void;
  draggable?: boolean;
  gatherMs?: number;
  interactive?: boolean;
  fitMargin?: number;
  tilt?: boolean;
  wordmark?: ParticleCloud;
}

interface HeroState {
  fitZ: number;
  aspect: number;
  stageVisible: boolean;
  disposed: boolean;
  running: boolean;
  rafId: number;
  softTimerId: number;
  lastT: number;
  gatherMs: number;
  gatherStartMs: number;
  gatherOrigin: Float32Array | null;
  readonly rayHover: { sample: { x: number; y: number } | null; target: boolean; eased: number; queued: boolean };
  readonly follow: { targetY: number; y: number };
  readonly drag: { active: boolean; lastX: number; lastT: number; rotY: number; vel: number; sample: number };
}

function bindHeroListeners(
  stageEl: HTMLElement,
  canvas: HTMLCanvasElement,
  state: HeroState,
  opts: { draggingClass: string; draggable: boolean; interactive: boolean; prefersReduced: boolean; onResize: () => void; onVis: () => void; onLost: (e: Event) => void },
): () => void {
  const onMove = (e: PointerEvent) => {
    if (!state.stageVisible && !state.drag.active) return;
    if (e.pointerType !== 'touch') {
      state.follow.targetY = ((e.clientX / (window.innerWidth || 1)) * 2 - 1) * STAR_CONFIG.follow.maxY;
      state.rayHover.sample = { x: e.clientX, y: e.clientY };
      state.rayHover.queued = true;
    }
    if (!state.drag.active) return;
    const dx = e.clientX - state.drag.lastX;
    const now = performance.now();
    state.drag.lastX = e.clientX;
    state.drag.rotY += dx * 0.005;
    state.drag.sample = (dx * 0.005) / (Math.max(8, now - state.drag.lastT) / 1000);
    state.drag.lastT = now;
  };
  const onDown = (e: PointerEvent) => {
    if (opts.prefersReduced || !e.isPrimary || e.button !== 0) return;
    state.drag.active = true;
    state.drag.vel = 0;
    state.drag.sample = 0;
    state.drag.lastX = e.clientX;
    state.drag.lastT = performance.now();
    canvas.classList.add(opts.draggingClass);
    try { stageEl.setPointerCapture(e.pointerId); } catch {}
  };
  const onUp = (e: PointerEvent) => {
    if (!state.drag.active) return;
    state.drag.active = false;
    canvas.classList.remove(opts.draggingClass);
    state.drag.vel = e.type === 'pointercancel' ? 0 : Math.min(3.2, Math.max(-3.2, state.drag.sample * 0.55));
  };
  const onLeave = () => { state.follow.targetY = 0; state.rayHover.target = false; state.rayHover.sample = null; };
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(opts.onResize) : null;
  ro?.observe(stageEl);
  window.addEventListener('resize', opts.onResize, { passive: true });
  document.addEventListener('visibilitychange', opts.onVis);
  canvas.addEventListener('webglcontextlost', opts.onLost);
  if (!opts.prefersReduced && opts.interactive) {
    window.addEventListener('pointermove', onMove, { passive: true });
    if (opts.draggable) {
      stageEl.addEventListener('pointerdown', onDown);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    }
    document.documentElement.addEventListener('mouseleave', onLeave);
  }
  return () => {
    ro?.disconnect();
    window.removeEventListener('resize', opts.onResize);
    document.removeEventListener('visibilitychange', opts.onVis);
    canvas.removeEventListener('webglcontextlost', opts.onLost);
    window.removeEventListener('pointermove', onMove);
    stageEl.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    document.documentElement.removeEventListener('mouseleave', onLeave);
  };
}

function createDrawStep(gl: WebGLRenderingContext, program: WebGLProgram, cloud: ParticleCloud, canvas: HTMLCanvasElement, wordmark: boolean, tiltEnabled: boolean) {
  const posBuf = bindStarBuffer(gl, { loc: gl.getAttribLocation(program, 'aPosition'), data: cloud.pos, size: 3, dynamic: true });
  const buffers = [
    posBuf,
    bindStarBuffer(gl, { loc: gl.getAttribLocation(program, 'aColor'), data: cloud.colors, size: 3 }),
    bindStarBuffer(gl, { loc: gl.getAttribLocation(program, 'aSize'), data: cloud.sizes, size: 1 }),
    bindStarBuffer(gl, { loc: gl.getAttribLocation(program, 'aAlpha'), data: cloud.alphas, size: 1 }),
    bindStarBuffer(gl, { loc: gl.getAttribLocation(program, 'aSeed'), data: cloud.seeds, size: 1 }),
  ];
  const locs = {
    projMat: gl.getUniformLocation(program, 'uProjection'),
    mvMat: gl.getUniformLocation(program, 'uModelView'),
    time: gl.getUniformLocation(program, 'uTime'),
    hover: gl.getUniformLocation(program, 'uHover'),
    proj: gl.getUniformLocation(program, 'uProj'),
    camZ: gl.getUniformLocation(program, 'uCamZ'),
    pr: gl.getUniformLocation(program, 'uPR'),
  };
  gl.uniform1f(gl.getUniformLocation(program, 'uJitterAmp'), STAR_CONFIG.jitterAmp);
  gl.uniform1f(gl.getUniformLocation(program, 'uGlow'), STAR_CONFIG.hoverGlow);
  gl.uniform1f(gl.getUniformLocation(program, 'uHoverAlpha'), STAR_CONFIG.hoverAlpha);
  gl.uniform1f(gl.getUniformLocation(program, 'uHoverGrow'), STAR_CONFIG.hoverGrow);

  // A longer lens keeps the wide lettering inside the canvas as it turns.
  const fov = wordmark ? 14 : STAR_CONFIG.fov;
  const vFovTan = Math.tan(((fov * Math.PI) / 180) / 2);
  const renderStep = (state: HeroState, t: number, dt: number) => {
    const hoverGoal = state.rayHover.target && !state.drag.active ? 1 : 0;
    state.rayHover.eased += (hoverGoal - state.rayHover.eased) * (1 - Math.exp(-(hoverGoal > state.rayHover.eased ? 7 : 2.4) * dt));
    if (!state.drag.active) {
      const targetY = !tiltEnabled ? 0 : wordmark && !state.rayHover.target ? 0 : state.follow.targetY;
      state.follow.y += (targetY - state.follow.y) * (1 - Math.exp(-STAR_CONFIG.follow.ease * dt));
      state.drag.rotY += state.drag.vel * dt;
      state.drag.vel *= Math.exp(-2.3 * dt);
      if (wordmark && Math.abs(state.drag.vel) < 0.3) {
        const turn = Math.PI * 2;
        const front = Math.round(state.drag.rotY / turn) * turn;
        state.drag.rotY += (front - state.drag.rotY) * (1 - Math.exp(-3 * dt));
      }
    }
    const spin = wordmark ? 0 : (t * STAR_CONFIG.spin) % (Math.PI * 2);
    const rotY = spin + state.follow.y + state.drag.rotY;
    const floatY = Math.sin(t * STAR_CONFIG.floatSpeed) * STAR_CONFIG.floatAmplitude;
    if (state.gatherOrigin) {
      if (!state.gatherStartMs) state.gatherStartMs = t * 1000;
      const gathering = stepGather(cloud, state.gatherOrigin, t * 1000 - state.gatherStartMs, state.gatherMs);
      if (!gathering) state.gatherOrigin = null;
    } else {
      const { cursor, radius } = computeLocalCursor(state.rayHover.sample, canvas, { fitZ: state.fitZ, aspect: state.aspect, vFovTan, rotY, floatY });
      stepParticles(cloud, dt, cursor, radius);
    }
    if (posBuf) {
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, cloud.pos);
    }
    gl.uniformMatrix4fv(locs.mvMat, false, buildModelViewMatrix(rotY, floatY, state.fitZ));
    gl.uniform1f(locs.time, t);
    gl.uniform1f(locs.hover, state.rayHover.eased);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, cloud.count);
  };
  return { buffers, locs, fov, vFovTan, renderStep };
}

function createHeroLoop(
  state: HeroState,
  opts: { isSoftwareGl: boolean; fitRadius: number; vFovTan: number; canvas: HTMLCanvasElement; wordmark?: HTMLElement; renderStep: (s: HeroState, t: number, dt: number) => void },
) {
  const stop = () => {
    state.running = false;
    if (state.rafId) cancelAnimationFrame(state.rafId);
    if (state.softTimerId) clearTimeout(state.softTimerId);
    state.rafId = 0; state.softTimerId = 0;
  };
  const frame = (nowMs: number) => {
    state.rafId = 0;
    if (!state.running || state.disposed || !state.stageVisible) return;
    const t = nowMs / 1000;
    const dt = state.lastT ? Math.min(0.05, Math.max(0.001, t - state.lastT)) : 0.016;
    state.lastT = t;
    if (state.rayHover.queued) {
      state.rayHover.queued = false;
      if (opts.wordmark) {
        state.rayHover.target = opts.wordmark.matches(':hover');
      } else {
        const rectH = Math.max(1, opts.canvas.getBoundingClientRect().height);
        const threshold = (opts.fitRadius / ((2 * opts.vFovTan * state.fitZ) / rectH)) * STAR_CONFIG.hoverRadiusScale;
        state.rayHover.target = isCursorHovering(state.rayHover.sample, opts.canvas, threshold);
      }
    }
    opts.renderStep(state, t, dt);
    if (!state.running || state.disposed) return;
    if (opts.isSoftwareGl) {
      state.rafId = requestAnimationFrame(() => {
        state.rafId = 0;
        if (state.running && !state.disposed) state.softTimerId = window.setTimeout(() => { state.softTimerId = 0; frame(performance.now()); }, 0);
      });
    } else state.rafId = requestAnimationFrame(frame);
  };
  const start = (reducedMotion: boolean) => {
    if (state.running || state.disposed || document.hidden || reducedMotion || !state.stageVisible) return;
    state.running = true; state.lastT = 0; state.rafId = requestAnimationFrame(frame);
  };
  return { start, stop };
}

export function mountHeroStar(stageEl: HTMLElement, canvas: HTMLCanvasElement, options: HeroStarOptions): () => void {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'high-performance' });
  const program = gl ? createStarProgram(gl) : null;
  if (!gl || !program) { options.onFallback(); return () => {}; }
  const isCompact = window.innerWidth < 1024 || window.matchMedia('(hover: none)').matches;
  const isSoftwareGl = detectSoftwareWebGL(gl);
  const cloud = options.wordmark ?? createParticleCloud(isCompact ? STAR_CONFIG.counts.mobile : STAR_CONFIG.counts.desktop);
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const gatherMs = options.gatherMs ?? 0;
  const gatherOrigin = gatherMs > 0 && !prefersReduced.matches ? scatterCloud(cloud) : null;
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.disable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);

  const { buffers, locs, fov, vFovTan, renderStep } = createDrawStep(gl, program, cloud, canvas, !!options.wordmark, options.tilt ?? true);
  const state: HeroState = {
    fitZ: 6, aspect: 1, stageVisible: false, disposed: false, running: false, rafId: 0, softTimerId: 0, lastT: 0,
    gatherMs, gatherStartMs: 0, gatherOrigin,
    rayHover: { sample: null, target: false, eased: 0, queued: false },
    follow: { targetY: 0, y: 0 },
    drag: { active: false, lastX: 0, lastT: 0, rotY: 0, vel: 0, sample: 0 },
  };
  const loop = createHeroLoop(state, {
    isSoftwareGl, fitRadius: cloud.fitRadius, vFovTan, canvas, renderStep,
    wordmark: options.wordmark ? stageEl : undefined,
  });
  const handleResize = () => {
    if (state.disposed) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) { state.stageVisible = false; loop.stop(); return; }
    const dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isCompact ? STAR_CONFIG.dprCapMobile : STAR_CONFIG.dprCap);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
    state.aspect = rect.width / rect.height;
    const mV = options.fitMargin ?? STAR_CONFIG.fitMarginV;
    const mH = options.fitMargin ?? STAR_CONFIG.fitMarginH;
    // Four world units per em. The canvas has extra space for floating particles.
    state.fitZ = options.wordmark
      ? (2 * rect.height) / (stageEl.getBoundingClientRect().height * vFovTan)
      : Math.min(STAR_CONFIG.fitZ.max, Math.max(options.fitMargin ? 4.8 : STAR_CONFIG.fitZ.min, Math.max((cloud.fitRadius * mV) / vFovTan, (cloud.fitRadius * mH) / (vFovTan * state.aspect))));
    gl.uniformMatrix4fv(locs.projMat, false, buildPerspectiveMatrix(fov, state.aspect, 0.1, 50));
    gl.uniform1f(locs.proj, (dpr * rect.height) / (2 * vFovTan));
    gl.uniform1f(locs.camZ, state.fitZ);
    gl.uniform1f(locs.pr, dpr);
    if (prefersReduced.matches) renderStep(state, 2.4, 0.016); else loop.start(prefersReduced.matches);
  };
  let resizeQueued = false;
  const onResize = () => {
    if (resizeQueued || state.disposed) return;
    resizeQueued = true;
    requestAnimationFrame(() => { resizeQueued = false; handleResize(); });
  };
  const unbind = bindHeroListeners(stageEl, canvas, state, {
    draggingClass: options.draggingClass, draggable: options.draggable ?? true, interactive: options.interactive ?? true, prefersReduced: prefersReduced.matches, onResize,
    onVis: () => { if (document.hidden) loop.stop(); else loop.start(prefersReduced.matches); },
    onLost: (e: Event) => { e.preventDefault(); cleanup(); options.onFallback(); },
  });
  const observer = new IntersectionObserver(([entry]) => {
    state.stageVisible = entry.isIntersecting;
    if (state.stageVisible) loop.start(prefersReduced.matches);
    else loop.stop();
  });
  observer.observe(stageEl);
  handleResize();
  function cleanup() {
    if (state.disposed) return;
    state.disposed = true; loop.stop(); unbind(); observer.disconnect();
    for (const b of buffers) if (b) gl?.deleteBuffer(b);
    gl?.deleteProgram(program);
  }
  return cleanup;
}
