import { useEffect, useRef, useState } from 'react';
import { mountHeroStar } from './hero-star/hero-star';
import { PhkayMark } from './ProviderIcons';

/**
 * Hero 3D particle star, ported from phkay-platform's console showcase
 * (hero-star*.ts). Same config, shaders and interactions as the platform:
 * drag to rotate, pointer-follow tilt, hover glow/grow, cursor particle repel,
 * plus the splash-style particle gather intro on mount.
 */
export function HeroStar3D() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const dispose = mountHeroStar(stage, canvas, {
      draggingClass: 'is-dragging',
      gatherMs: 620,
      fitMargin: 1.05,
      onFallback: () => setFallback(true),
    });

    return dispose;
  }, []);

  return (
    <div
      ref={stageRef}
      data-testid="hero-star-stage"
      className="star-stage"
    >
      <canvas
        ref={canvasRef}
        data-testid="hero-star-canvas"
        className={`star-canvas block h-full w-full select-none outline-none ${fallback ? 'hidden' : ''}`}
      />
      {fallback && (
        <div className="star-fallback" aria-hidden="true">
          <PhkayMark focusable="false" />
        </div>
      )}
    </div>
  );
}
