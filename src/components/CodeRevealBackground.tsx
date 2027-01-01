import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '@/src/lib/use-prefers-reduced-motion';

const GLYPHS = ['·', '.', '-', '~', '=', '+', 'x', '*', 'o'];
const MAX_GLYPH = GLYPHS.length - 1;
const FONT_SIZE = 11;
const DENSITY = 1;
const DAMPING = 0.975;
const VELOCITY = 0.34;
const MAX_OPACITY = 0.3;
const CELL_W = (FONT_SIZE * 0.85) / DENSITY;
const CELL_H = (FONT_SIZE * 1.15) / DENSITY;

// Cursor-driven character grid: pointer energy ripples through a wave
// simulation and fades back to an empty background.
export function CodeRevealBackground() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const surface = root.closest<HTMLElement>('.agentic-art') ?? root;
    const alphas = Array.from({ length: 15 }, (_, index) =>
      `rgba(255, 255, 255, ${((index / 14) * MAX_OPACITY).toFixed(3)})`,
    );

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let active = new Float32Array(0);
    let previous = new Float32Array(0);
    let frameId = 0;
    let idleFrames = 0;
    let sleeping = false;
    let disposed = false;
    const pointer = { x: -1, y: -1, prevX: -1, prevY: -1, isDown: false };

    function renderStatic() {
      context!.clearRect(0, 0, width, height);
      context!.font = `${FONT_SIZE}px monospace`;
      context!.textBaseline = 'middle';
      context!.textAlign = 'center';

      for (let r = 1; r < rows - 1; r++) {
        const rowOffset = r * cols;
        for (let c = 1; c < cols - 1; c++) {
          const amplitude = Math.abs(active[rowOffset + c]);
          if (amplitude > 0.008) {
            const glyphIndex = Math.min((amplitude * 2.2) | 0, MAX_GLYPH);
            const alphaIndex = Math.min((amplitude * 6) | 0, 14);
            context!.fillStyle = alphas[alphaIndex];
            context!.fillText(GLYPHS[glyphIndex], c * CELL_W, r * CELL_H);
          }
        }
      }
    }

    function frame() {
      if (disposed) return;
      context!.clearRect(0, 0, width, height);
      context!.font = `${FONT_SIZE}px monospace`;
      context!.textBaseline = 'middle';
      context!.textAlign = 'center';

      for (let r = 1; r < rows - 1; r++) {
        const rowOffset = r * cols;
        for (let c = 1; c < cols - 1; c++) {
          const index = rowOffset + c;
          previous[index] =
            (active[index - 1] +
              active[index + 1] +
              active[index - cols] +
              active[index + cols]) *
              VELOCITY -
            previous[index];
          previous[index] *= DAMPING;
        }
      }

      const swap = active;
      active = previous;
      previous = swap;

      let lit = 0;
      for (let r = 1; r < rows - 1; r++) {
        const rowOffset = r * cols;
        const y = r * CELL_H;
        for (let c = 1; c < cols - 1; c++) {
          const amplitude = Math.abs(active[rowOffset + c]);
          if (amplitude > 0.008) {
            lit++;
            const glyphIndex = Math.min((amplitude * 2.2) | 0, MAX_GLYPH);
            const alphaIndex = Math.min((amplitude * 6) | 0, 14);
            context!.fillStyle = alphas[alphaIndex];
            context!.fillText(GLYPHS[glyphIndex], c * CELL_W, y);
          }
        }
      }

      if (lit === 0 && !pointer.isDown) {
        idleFrames++;
        if (idleFrames > 30) {
          sleeping = true;
          return;
        }
      } else {
        idleFrames = 0;
      }
      frameId = requestAnimationFrame(frame);
    }

    function wake() {
      if (reducedMotion) return;
      idleFrames = 0;
      if (sleeping) {
        sleeping = false;
        frameId = requestAnimationFrame(frame);
      }
    }

    function addImpulse(x: number, y: number, radius: number, strength: number) {
      const centerCol = Math.floor(x / CELL_W);
      const centerRow = Math.floor(y / CELL_H);
      const radiusSq = radius * radius;
      for (let oy = -radius; oy <= radius; oy++) {
        for (let ox = -radius; ox <= radius; ox++) {
          const col = centerCol + ox;
          const row = centerRow + oy;
          if (col > 0 && col < cols - 1 && row > 0 && row < rows - 1) {
            const distSq = ox * ox + oy * oy;
            if (distSq < radiusSq) {
              active[row * cols + col] += strength * (1 - distSq / radiusSq);
            }
          }
        }
      }
      wake();
    }

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      const nextWidth = Math.max(1, Math.floor(rect.width));
      const nextHeight = Math.max(1, Math.floor(rect.height));
      if (nextWidth === width && nextHeight === height) return;

      cancelAnimationFrame(frameId);
      width = canvas!.width = nextWidth;
      height = canvas!.height = nextHeight;
      cols = Math.ceil(width / CELL_W) + 2;
      rows = Math.ceil(height / CELL_H) + 2;
      active = new Float32Array(cols * rows);
      previous = new Float32Array(cols * rows);
      sleeping = false;
      idleFrames = 0;

      if (reducedMotion) {
        const centerCol = Math.floor(width / 2 / CELL_W);
        const centerRow = Math.floor(height / 2 / CELL_H);
        for (let oy = -4; oy <= 4; oy++) {
          for (let ox = -4; ox <= 4; ox++) {
            const col = centerCol + ox;
            const row = centerRow + oy;
            const distSq = ox * ox + oy * oy;
            if (col > 0 && col < cols - 1 && row > 0 && row < rows - 1 && distSq < 16) {
              active[row * cols + col] += 6 * (1 - distSq / 16);
            }
          }
        }
        renderStatic();
      } else {
        frameId = requestAnimationFrame(frame);
      }
    }

    function onPointerMove(event: PointerEvent) {
      if (reducedMotion) return;
      const rect = canvas!.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      if (pointer.prevX === -1) {
        pointer.prevX = pointer.x;
        pointer.prevY = pointer.y;
      }
      const dx = pointer.x - pointer.prevX;
      const dy = pointer.y - pointer.prevY;
      const distSq = dx * dx + dy * dy;
      if (distSq > 2) {
        const distance = Math.sqrt(distSq);
        const steps = Math.min(Math.floor(distance / 10), 5);
        const strength = Math.min(distance * 0.07, 2.2) * (pointer.isDown ? 1.6 : 1);
        const radius = pointer.isDown ? 2 : 1;
        for (let step = 0; step <= steps; step++) {
          const t = steps === 0 ? 0 : step / steps;
          addImpulse(pointer.prevX + dx * t, pointer.prevY + dy * t, radius, strength);
        }
      }
      pointer.prevX = pointer.x;
      pointer.prevY = pointer.y;
    }

    function onPointerDown(event: PointerEvent) {
      if (reducedMotion) return;
      const rect = canvas!.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.prevX = pointer.x;
      pointer.prevY = pointer.y;
      pointer.isDown = true;
      addImpulse(pointer.x, pointer.y, 3, 4.5);
    }

    function onPointerUp() {
      pointer.isDown = false;
    }

    function onPointerLeave() {
      pointer.prevX = -1;
      pointer.prevY = -1;
    }

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    if (!reducedMotion) {
      surface.addEventListener('pointermove', onPointerMove, { passive: true });
      surface.addEventListener('pointerdown', onPointerDown, { passive: true });
      surface.addEventListener('pointerleave', onPointerLeave, { passive: true });
      window.addEventListener('pointerup', onPointerUp, { passive: true });
    }

    return () => {
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(frameId);
      surface.removeEventListener('pointermove', onPointerMove);
      surface.removeEventListener('pointerdown', onPointerDown);
      surface.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [reducedMotion]);

  return (
    <div ref={rootRef} className="code-reveal" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
