import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../lib/use-prefers-reduced-motion';

const TAU = Math.PI * 2;
const CELL_W = 10;
const CELL_H = 15;
const MAX_HALF_W = 300;
const MAX_HALF_H = 208;
// The low-frequency shape warp can push the silhouette beyond the base radius.
const SHAPE_REACH = 1.34;
const ACTIVE_SECTION_SELECTOR = '.site-footer';
const FOOTER_BOTTOM_BAR_SELECTOR = '.footer-bottom-shell, .footer-bottom';

interface StarColor {
  r: number;
  g: number;
  b: number;
  glow: string;
}

const PALETTE: StarColor[] = [
  { r: 245, g: 241, b: 234, glow: '245, 241, 234' }, // starlight cream
  { r: 255, g: 185, b: 150, glow: '255, 185, 150' }, // petal
  { r: 255, g: 146, b: 92, glow: '255, 146, 92' }, // ember
  { r: 247, g: 183, b: 204, glow: '247, 183, 204' }, // brand pink
  { r: 143, g: 178, b: 255, glow: '143, 178, 255' }, // cool starlight
];

// Weighted colour lookup so warm neutrals dominate and cool stars stay rare.
const COLOR_TABLE: number[] = (() => {
  const weights = [0.58, 0.2, 0.14, 0.05, 0.03];
  const table: number[] = [];
  weights.forEach((weight, index) => {
    const count = Math.round(weight * 100);
    for (let i = 0; i < count; i++) table.push(index);
  });
  return table;
})();

interface StarRecord {
  x: number;
  y: number;
  size: number;
  rotation: number;
  alpha: number;
  color: number;
  density: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function hash2(ix: number, iy: number, seed: number): number {
  let h =
    Math.imul(ix | 0, 374761393) ^
    Math.imul(iy | 0, 668265263) ^
    Math.imul(seed, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

function valueNoise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
  const uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const a = hash2(ix, iy, seed);
  const b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed);
  const d = hash2(ix + 1, iy + 1, seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number): number {
  let sum = 0;
  let amplitude = 0.57;
  let norm = 0;
  let frequency = 1;
  for (let octave = 0; octave < 3; octave++) {
    sum +=
      amplitude *
      valueNoise(
        x * frequency + octave * 7.31,
        y * frequency - octave * 3.17,
        19 + octave * 37,
      );
    norm += amplitude;
    amplitude *= 0.5;
    frequency *= 2.03;
  }
  return sum / norm;
}

function createSparklePath(): Path2D {
  // A slim four-point sparkle echoing the Phkay brand mark.
  const path = new Path2D();
  path.moveTo(0, -1);
  path.quadraticCurveTo(0.1, -0.1, 1, 0);
  path.quadraticCurveTo(0.1, 0.1, 0, 1);
  path.quadraticCurveTo(-0.1, 0.1, -1, 0);
  path.quadraticCurveTo(-0.1, -0.1, 0, -1);
  path.closePath();
  return path;
}

function createGlowSprite(color: StarColor): HTMLCanvasElement {
  const sprite = document.createElement('canvas');
  sprite.width = 64;
  sprite.height = 64;
  const spriteCtx = sprite.getContext('2d');
  if (!spriteCtx) return sprite;
  const gradient = spriteCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, `rgba(${color.glow}, 0.85)`);
  gradient.addColorStop(0.24, `rgba(${color.glow}, 0.32)`);
  gradient.addColorStop(0.56, `rgba(${color.glow}, 0.08)`);
  gradient.addColorStop(1, `rgba(${color.glow}, 0)`);
  spriteCtx.fillStyle = gradient;
  spriteCtx.fillRect(0, 0, 64, 64);
  return sprite;
}

function mountCursorStarfield(canvas: HTMLCanvasElement): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const sparkle = createSparklePath();
  const glowSprites = PALETTE.map(createGlowSprite);

  let disposed = false;
  let rafId = 0;
  let lastFrameTs = 0;
  let time = 0;
  let width = 1;
  let height = 1;

  let pointerX = 0;
  let pointerY = 0;
  let centerX = 0;
  let centerY = 0;
  let pointerInWindow = false;
  let pointerActive = false;
  let visibility = 0;

  const stars: StarRecord[] = [];

  const canAnimate = () => !disposed && !document.hidden;

  const resize = () => {
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const drawField = () => {
    ctx.clearRect(0, 0, width, height);
    if (visibility <= 0.005) return;

    // The field belongs to the footer body only: clip every star and halo to
    // the section bounds and stop above the bottom bar (Phkay / Term / Privacy
    // / © Phkay), so nothing leaks outside the footer or onto that strip.
    const footer = document.querySelector<HTMLElement>(ACTIVE_SECTION_SELECTOR);
    if (!footer) return;
    const footerRect = footer.getBoundingClientRect();
    const bottomBar = footer.querySelector<HTMLElement>(FOOTER_BOTTOM_BAR_SELECTOR);
    const bottomBarTop = bottomBar
      ? bottomBar.getBoundingClientRect().top
      : footerRect.bottom;
    // Snap the clip to whole pixels, staying a hair above the bottom bar so
    // antialiasing can never put a star pixel onto the legal strip.
    const clipLeft = Math.ceil(Math.max(0, footerRect.left));
    const clipTop = Math.ceil(Math.max(0, footerRect.top));
    const clipRight = Math.floor(Math.min(width, footerRect.right));
    const clipBottom = Math.floor(Math.min(height, footerRect.bottom, bottomBarTop - 0.5));
    if (clipRight <= clipLeft || clipBottom <= clipTop) return;

    const halfW = Math.min(MAX_HALF_W, Math.max(220, width * 0.285));
    const halfH = Math.min(MAX_HALF_H, Math.max(162, height * 0.255));
    const reachW = halfW * SHAPE_REACH;
    const reachH = halfH * SHAPE_REACH;

    const colStart = Math.max(
      Math.floor((centerX - reachW) / CELL_W) - 1,
      Math.floor(clipLeft / CELL_W) - 1,
    );
    const colEnd = Math.min(
      Math.ceil((centerX + reachW) / CELL_W) + 1,
      Math.ceil(clipRight / CELL_W) + 1,
    );
    const rowStart = Math.max(
      Math.floor((centerY - reachH) / CELL_H) - 1,
      Math.floor(clipTop / CELL_H) - 1,
    );
    const rowEnd = Math.min(
      Math.ceil((centerY + reachH) / CELL_H) + 1,
      Math.ceil(clipBottom / CELL_H) + 1,
    );

    stars.length = 0;

    for (let row = rowStart; row <= rowEnd; row++) {
      for (let col = colStart; col <= colEnd; col++) {
        const x =
          (col + 0.5) * CELL_W + (hash2(col, row, 3) - 0.5) * CELL_W * 0.34;
        const y =
          (row + 0.5) * CELL_H + (hash2(col, row, 5) - 0.5) * CELL_H * 0.26;
        const dx = (x - centerX) / halfW;
        const dy = (y - centerY) / halfH;
        if (Math.hypot(dx, dy) > SHAPE_REACH) continue;

        // Two slow, low-frequency noise fields pull the cloud's perimeter into
        // uneven lobes and dents, so its outline never settles into an oval.
        const warpX =
          valueNoise(
            x * 0.0036 + 17.3 + time * 0.012,
            y * 0.0048 - 9.1 - time * 0.008,
            101,
          ) - 0.5;
        const warpY =
          valueNoise(
            x * 0.0044 - 5.7 - time * 0.009,
            y * 0.0035 + 23.4 + time * 0.011,
            211,
          ) - 0.5;
        const shapeDist = Math.hypot(dx + warpX * 1.5, dy + warpY * 1.5);
        if (shapeDist >= 1.04) continue;

        const edge = 1 - smoothstep(0.52, 1.04, shapeDist);
        if (edge <= 0.004) continue;

        // Finer flowing noise carves bright islands and sparse gaps inside the shape.
        const noise = fbm(
          x * 0.0105 + 4.2 + time * 0.082,
          y * 0.013 - 8.6 - time * 0.058,
        );
        const shaped = clamp((noise - 0.33) / 0.34, 0, 1);
        const core = Math.exp(-(dx * dx + dy * dy) / 0.045);
        const density = (shaped * 0.82 + core * 0.15 + 0.05) * edge;

        if (density < 0.15) continue;
        const level = Math.pow(clamp((density - 0.15) / 0.66, 0, 1), 1.12);

        const phase = hash2(col, row, 11) * TAU;
        const speed = 0.65 + hash2(col, row, 13) * 1.45;
        const twinkle = 0.78 + 0.22 * Math.sin(time * speed + phase);
        const flare =
          level > 0.68
            ? Math.pow(
                Math.max(
                  0,
                  Math.sin(time * (0.5 + speed * 0.24) + phase * 1.9),
                ),
                8,
              )
            : 0;

        const size =
          (0.8 + Math.pow(level, 1.42) * 3.1) * (1 + flare * 0.2);
        const alpha =
          visibility *
          clamp(
            (0.11 + 0.54 * Math.pow(level, 1.14)) * (0.8 + 0.2 * twinkle) +
              flare * 0.06,
            0,
            0.78,
          );
        const color =
          COLOR_TABLE[Math.floor(hash2(col, row, 7) * COLOR_TABLE.length)];
        const rotation =
          (hash2(col, row, 17) - 0.5) * 0.42 +
          (level > 0.65 ? Math.sin(time * 0.22 + phase) * 0.07 : 0);

        stars.push({ x, y, size, rotation, alpha, color, density: level });
      }
    }

    if (stars.length === 0) return;

    ctx.save();
    ctx.beginPath();
    ctx.rect(clipLeft, clipTop, clipRight - clipLeft, clipBottom - clipTop);
    ctx.clip();

    // Twinkling sparkle glyphs.
    for (const star of stars) {
      const color = PALETTE[star.color];
      ctx.save();
      ctx.translate(star.x, star.y);
      ctx.rotate(star.rotation);
      ctx.scale(star.size, star.size);
      ctx.globalAlpha = star.alpha;
      ctx.fillStyle = `rgb(${color.r} ${color.g} ${color.b})`;
      ctx.fill(sparkle);
      ctx.restore();
    }

    // Soft halos for the denser stars; additive blending keeps them airy.
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const star of stars) {
      if (star.density < 0.66) continue;
      const strength = (star.density - 0.62) / 0.38;
      const radius = star.size * (1.9 + strength * 1.1) + 1.6;
      ctx.globalAlpha = star.alpha * (0.06 + strength * 0.12);
      ctx.drawImage(
        glowSprites[star.color],
        star.x - radius,
        star.y - radius,
        radius * 2,
        radius * 2,
      );
    }
    ctx.restore();
    ctx.restore();
  };

  const frame = (now: number) => {
    rafId = 0;
    if (!canAnimate()) return;

    const dt =
      lastFrameTs === 0
        ? 1 / 60
        : Math.min(0.05, Math.max(0, (now - lastFrameTs) / 1000));
    lastFrameTs = now;
    time += dt;

    const follow = 1 - Math.exp(-dt * 15);
    centerX += (pointerX - centerX) * follow;
    centerY += (pointerY - centerY) * follow;

    const target = pointerActive ? 1 : 0;
    const fadeSpeed = pointerActive ? 9.5 : 5.2;
    visibility += (target - visibility) * (1 - Math.exp(-dt * fadeSpeed));

    if (!pointerActive && visibility < 0.012) {
      visibility = 0;
      ctx.clearRect(0, 0, width, height);
      return;
    }

    drawField();
    rafId = requestAnimationFrame(frame);
  };

  const startLoop = () => {
    if (rafId || !canAnimate()) return;
    lastFrameTs = 0;
    rafId = requestAnimationFrame(frame);
  };

  const stopLoop = () => {
    if (!rafId) return;
    cancelAnimationFrame(rafId);
    rafId = 0;
  };

  const isOverActiveSection = () => {
    if (!pointerInWindow) return false;
    const target = document.elementFromPoint(pointerX, pointerY);
    if (!target?.closest(ACTIVE_SECTION_SELECTOR)) return false;
    // The legal / copyright bar is not part of the playable footer area.
    return !target.closest(FOOTER_BOTTOM_BAR_SELECTOR);
  };

  const syncActive = () => {
    const next = isOverActiveSection();
    if (next === pointerActive) return;
    pointerActive = next;
    if (next) {
      // Bloom from the pointer whenever the cursor enters the footer.
      centerX = pointerX;
      centerY = pointerY;
      startLoop();
    }
  };

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    pointerInWindow = true;
    syncActive();
  };

  const onPointerDown = () => {
    syncActive();
  };

  const onPointerLeave = () => {
    pointerInWindow = false;
    pointerActive = false;
  };

  const onWindowBlur = () => {
    pointerInWindow = false;
    pointerActive = false;
  };

  const onVisibilityChange = () => {
    if (document.hidden) {
      stopLoop();
    } else if (pointerActive) {
      startLoop();
    }
  };

  const onResize = () => {
    resize();
    syncActive();
    if (pointerActive) startLoop();
  };

  resize();
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('scroll', syncActive, { passive: true, capture: true });
  document.documentElement.addEventListener('mouseleave', onPointerLeave);
  window.addEventListener('blur', onWindowBlur);
  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('resize', onResize, { passive: true });
  // Dialogs mount in a portal; re-check when overlays open or close.
  const portalObserver =
    typeof MutationObserver !== 'undefined'
      ? new MutationObserver(syncActive)
      : null;
  if (portalObserver) portalObserver.observe(document.body, { childList: true });

  return () => {
    disposed = true;
    stopLoop();
    portalObserver?.disconnect();
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('scroll', syncActive, { capture: true });
    document.documentElement.removeEventListener('mouseleave', onPointerLeave);
    window.removeEventListener('blur', onWindowBlur);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('resize', onResize);
  };
}

/**
 * An organic, randomly shaped cloud of brand sparkles that blooms around the
 * native pointer, only while it is over the footer body. It is clipped to the
 * footer and stops above the bottom legal bar.
 * Disabled for touch-only devices and when reduced motion is requested.
 */
export function CursorStarfield() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reducedMotion) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    return mountCursorStarfield(canvas);
  }, [reducedMotion]);

  return <canvas ref={canvasRef} className="cursor-starfield" aria-hidden="true" />;
}
