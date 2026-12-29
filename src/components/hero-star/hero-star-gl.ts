import type { ParticleCloud } from './hero-star-cloud';
import { STAR_CONFIG } from './hero-star-data';

const PRECISION_PREAMBLE = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
#else
  precision mediump float;
#endif
`;

const VERTEX_SHADER = `${PRECISION_PREAMBLE}
  attribute vec3 aPosition;
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aAlpha;
  attribute float aSeed;
  uniform mat4 uProjection;
  uniform mat4 uModelView;
  uniform float uTime;
  uniform float uProj;
  uniform float uCamZ;
  uniform float uJitterAmp;
  uniform float uHover;
  uniform float uHoverGrow;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vSize;
  void main() {
    vec3 p = aPosition;
    float twAmp = 0.16 + 0.2 * (1.0 - min(1.0, aAlpha));
    float tw = 1.0 - twAmp * (0.5 + 0.5 * sin(uTime * (0.5 + fract(aSeed * 0.731) * 0.8) + aSeed * 6.283));
    p.x += sin(uTime * 0.9 + aSeed * 137.0) * uJitterAmp;
    p.y += sin(uTime * 1.1 + aSeed * 271.0) * uJitterAmp;
    p.z += sin(uTime * 0.8 + aSeed * 413.0) * uJitterAmp;
    vec4 mv = uModelView * vec4(p, 1.0);
    float ps = aSize * (1.0 + uHover * uHoverGrow) * uProj / max(1.0, -mv.z);
    gl_PointSize = clamp(ps, 0.9, 44.0);
    vSize = gl_PointSize;
    float frontness = clamp((uCamZ + 1.6 + mv.z) / 3.2, 0.68, 1.0);
    vAlpha = aAlpha * frontness * tw;
    vColor = aColor;
    gl_Position = uProjection * mv;
  }
`;

const FRAGMENT_SHADER = `${PRECISION_PREAMBLE}
  varying vec3 vColor;
  varying float vAlpha;
  varying float vSize;
  uniform float uHover;
  uniform float uGlow;
  uniform float uHoverAlpha;
  uniform float uPR;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float edge = smoothstep(0.5, 0.42, d);
    float core = smoothstep(0.2, 0.0, d) * smoothstep(3.0, 6.0, vSize / uPR) * 0.28;
    vec3 col = vColor * (0.97 + core);
    col *= 1.0 + uHover * uGlow;
    float a = min(vAlpha * edge * (1.0 + uHover * uHoverAlpha), 1.0);
    gl_FragColor = vec4(min(col, vec3(1.0)), a);
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function createStarProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

export function detectSoftwareWebGL(gl: WebGLRenderingContext): boolean {
  try {
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const raw = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    return /swiftshader|llvmpipe|software|angle.+warp/i.test(String(raw ?? ''));
  } catch {
    return false;
  }
}

export function bindStarBuffer(
  gl: WebGLRenderingContext,
  opts: { loc: number; data: Float32Array; size: number; dynamic?: boolean },
): WebGLBuffer | null {
  const buf = gl.createBuffer();
  if (!buf || opts.loc < 0) return buf;
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, opts.data, opts.dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
  gl.enableVertexAttribArray(opts.loc);
  gl.vertexAttribPointer(opts.loc, opts.size, gl.FLOAT, false, 0, 0);
  return buf;
}

export function scatterCloud(cloud: ParticleCloud): Float32Array {
  const origin = new Float32Array(cloud.count * 3);
  let seed = 133742;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < cloud.count; i++) {
    const i3 = i * 3;
    const angle = rand() * Math.PI * 2;
    const burst = 0.45 + rand() * 0.95;
    const ox = (cloud.home[i3] ?? 0) + Math.cos(angle) * burst;
    const oy = (cloud.home[i3 + 1] ?? 0) + Math.sin(angle) * burst;
    const oz = (cloud.home[i3 + 2] ?? 0) + (rand() - 0.5) * 1.1;
    origin[i3] = ox;
    origin[i3 + 1] = oy;
    origin[i3 + 2] = oz;
    cloud.pos[i3] = ox;
    cloud.pos[i3 + 1] = oy;
    cloud.pos[i3 + 2] = oz;
  }
  return origin;
}

export function stepGather(
  cloud: ParticleCloud,
  origin: Float32Array,
  elapsedMs: number,
  gatherMs: number,
): boolean {
  const raw = gatherMs > 0 ? Math.min(1, Math.max(0, elapsedMs / gatherMs)) : 1;
  const gather = 1 - Math.pow(1 - raw, 3);
  const total = cloud.count * 3;
  for (let i = 0; i < total; i++) {
    const start = origin[i] ?? 0;
    cloud.pos[i] = start + ((cloud.home[i] ?? 0) - start) * gather;
  }
  return raw < 1;
}

export function stepParticles(cloud: ParticleCloud, dt: number, localCursor: readonly [number, number] | null, radius: number) {
  const { home, pos, vel, count } = cloud;
  const r2 = radius * radius;
  const damp = Math.exp(-STAR_CONFIG.repel.damping * dt);
  const springDt = STAR_CONFIG.repel.spring * dt;
  const pushDt = localCursor && radius > 0 ? STAR_CONFIG.repel.push * dt : 0;
  const cx = localCursor?.[0] ?? 0;
  const cy = localCursor?.[1] ?? 0;

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const px = pos[i3] ?? 0;
    const py = pos[i3 + 1] ?? 0;
    const pz = pos[i3 + 2] ?? 0;
    let vx = (vel[i3] ?? 0) + ((home[i3] ?? 0) - px) * springDt;
    let vy = (vel[i3 + 1] ?? 0) + ((home[i3 + 1] ?? 0) - py) * springDt;
    let vz = (vel[i3 + 2] ?? 0) + ((home[i3 + 2] ?? 0) - pz) * springDt;
    if (pushDt > 0) {
      const dx = px - cx;
      const dy = py - cy;
      const dz = pz * 0.6;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < r2 && d2 > 1e-6) {
        const d = Math.sqrt(d2);
        const falloff = 1 - d / radius;
        const force = (pushDt * falloff * falloff) / d;
        vx += dx * force;
        vy += dy * force;
        vz += dz * force;
      }
    }
    vel[i3] = vx * damp;
    vel[i3 + 1] = vy * damp;
    vel[i3 + 2] = vz * damp;
    pos[i3] = px + vx * dt;
    pos[i3 + 1] = py + vy * dt;
    pos[i3 + 2] = pz + vz * dt;
  }
}

export function computeLocalCursor(
  sample: { x: number; y: number } | null,
  canvas: HTMLCanvasElement,
  view: { fitZ: number; aspect: number; vFovTan: number; rotY: number; floatY: number },
): { cursor: readonly [number, number] | null; radius: number } {
  if (!sample) return { cursor: null, radius: 0 };
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return { cursor: null, radius: 0 };
  if (sample.x < rect.left || sample.x > rect.right || sample.y < rect.top || sample.y > rect.bottom) {
    return { cursor: null, radius: 0 };
  }
  const dx = (((sample.x - rect.left) / rect.width) * 2 - 1) * view.vFovTan * view.aspect;
  const dy = -(((sample.y - rect.top) / rect.height) * 2 - 1) * view.vFovTan;
  const cosR = Math.cos(view.rotY);
  const sinR = Math.sin(view.rotY);
  const denom = cosR - dx * sinR;
  if (Math.abs(denom) <= 1e-5) return { cursor: null, radius: 0 };
  const s = (view.fitZ * cosR) / denom;
  if (s <= 0) return { cursor: null, radius: 0 };
  return {
    cursor: [s * dx * cosR - (view.fitZ - s) * sinR, s * dy - view.floatY],
    radius: STAR_CONFIG.repel.radiusPx * ((2 * view.vFovTan * view.fitZ) / Math.max(1, rect.height)),
  };
}

export function isCursorHovering(sample: { x: number; y: number } | null, canvas: HTMLCanvasElement, thresholdPx: number): boolean {
  if (!sample) return false;
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return false;
  if (sample.x < rect.left || sample.x > rect.right || sample.y < rect.top || sample.y > rect.bottom) return false;
  return Math.hypot(sample.x - (rect.left + rect.width / 2), sample.y - (rect.top + rect.height / 2)) <= thresholdPx;
}
