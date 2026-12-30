import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '@/src/lib/use-prefers-reduced-motion';
import { PHKAY_RAY, PHKAY_RAY_OPPOSITE } from './ProviderIcons';

const TAU = Math.PI * 2;
const SAMPLE_SIZE = 128;
const SOURCE_W = 105.125;
const SOURCE_H = 106.969;
const FIT = 100 / Math.max(SOURCE_W, SOURCE_H);
const OFFSET_X = (SAMPLE_SIZE - SOURCE_W * FIT) / 2;
const OFFSET_Y = (SAMPLE_SIZE - SOURCE_H * FIT) / 2;
const DOT_SPACING = 1.45;
const DEPTH = 0.2;
const SIDE_Z_STEP = DOT_SPACING / (SAMPLE_SIZE / 2);
const FOCAL = 3.1;
const LIGHT_X = 0.38;
const LIGHT_Y = -0.52;
const LIGHT_Z = 0.76;

const RAY_A = [
  [57.094, 0.031],
  [67.969, 37.188],
  [105.125, 48.063],
  [64.344, 55.313],
  [57.094, 47.156],
  [48.031, 39.906],
] as const;
const RAY_B = [
  [48.031, 106.969],
  [37.156, 69.813],
  [0, 58.938],
  [40.781, 51.688],
  [48.031, 59.844],
  [57.094, 67.094],
] as const;

interface Particle {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  size: number;
  phase: number;
  sparkle: boolean;
}

function toSamplePoint(sourceX: number, sourceY: number) {
  return {
    x: OFFSET_X + sourceX * FIT,
    y: OFFSET_Y + sourceY * FIT,
  };
}

function normalizePoint(sampleX: number, sampleY: number) {
  const center = SAMPLE_SIZE / 2;
  return {
    x: (sampleX - center) / center,
    y: (sampleY - center) / center,
  };
}

function sampleParticles(): Particle[] {
  const offscreen = document.createElement('canvas');
  offscreen.width = SAMPLE_SIZE;
  offscreen.height = SAMPLE_SIZE;
  const context = offscreen.getContext('2d', { willReadFrequently: true });
  if (!context) return [];

  context.setTransform(FIT, 0, 0, FIT, OFFSET_X, OFFSET_Y);
  context.fillStyle = '#fff';
  context.fill(new Path2D(PHKAY_RAY));
  context.fill(new Path2D(PHKAY_RAY_OPPOSITE));
  const pixels = context.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE).data;
  const alphaAt = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= SAMPLE_SIZE || y >= SAMPLE_SIZE) return 0;
    return pixels[(y * SAMPLE_SIZE + x) * 4 + 3];
  };

  let seed = 918273645;
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };

  const particles: Particle[] = [];
  const center = SAMPLE_SIZE / 2;
  const add = (
    sampleX: number,
    sampleY: number,
    z: number,
    size: number,
    nx: number,
    ny: number,
    nz: number,
    sparkle = false,
  ) => {
    const x = (sampleX - center) / center;
    const y = (sampleY - center) / center;
    particles.push({
      x,
      y,
      z,
      nx,
      ny,
      nz,
      size: size * (0.88 + random() * 0.24),
      phase: random() * TAU,
      sparkle,
    });
  };

  // Jittered grid dots keep each face evenly stippled without collapsing into
  // solid fill or showing obvious rows.
  for (let gy = 1; gy < SAMPLE_SIZE; gy += DOT_SPACING) {
    for (let gx = 1; gx < SAMPLE_SIZE; gx += DOT_SPACING) {
      const sampleX = gx + (random() - 0.5) * DOT_SPACING * 0.85;
      const sampleY = gy + (random() - 0.5) * DOT_SPACING * 0.85;
      if (alphaAt(Math.floor(sampleX), Math.floor(sampleY)) <= 128) continue;
      const sparkle = random() > 0.95;
      add(sampleX, sampleY, DEPTH, sparkle ? 0.34 : 0.24, 0, 0, 1, sparkle);
      add(sampleX, sampleY, -DEPTH, 0.2, 0, 0, -1);
    }
  }

  // Fill the extruded side walls with a uniform 2D dot field instead of
  // isolated depth slices, so the solid reads as one continuous surface.
  for (const points of [RAY_A, RAY_B]) {
    const polygon = points.map(([sx, sy]) => toSamplePoint(sx, sy));
    const area = polygon.reduce((total, point, index) => {
      const next = polygon[(index + 1) % polygon.length];
      return total + point.x * next.y - next.x * point.y;
    }, 0);
    const orientation = area >= 0 ? 1 : -1;
    const depthLayers = Math.max(2, Math.round((DEPTH * 2) / SIDE_Z_STEP));

    for (let index = 0; index < polygon.length; index++) {
      const start = polygon[index];
      const end = polygon[(index + 1) % polygon.length];
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const length = Math.hypot(dx, dy);
      if (length < 0.001) continue;
      const nx = (dy / length) * orientation;
      const ny = (-dx / length) * orientation;
      const steps = Math.max(1, Math.round(length / DOT_SPACING));

      for (let layer = 0; layer < depthLayers; layer++) {
        for (let step = 0; step < steps; step++) {
          const t = (step + random()) / steps;
          const zt = (layer + random()) / depthLayers;
          add(
            start.x + dx * t + (random() - 0.5) * 0.3,
            start.y + dy * t + (random() - 0.5) * 0.3,
            -DEPTH + zt * DEPTH * 2,
            0.23,
            nx,
            ny,
            0,
          );
        }
      }
    }
  }
  return particles;
}

export function ParticleLogo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const particles = sampleParticles();
    if (particles.length === 0) return;
    const count = particles.length;
    const order = new Array<number>(count);
    const projectedX = new Float32Array(count);
    const projectedY = new Float32Array(count);
    const projectedZ = new Float32Array(count);
    for (let i = 0; i < count; i++) order[i] = i;

    const polygons = [RAY_A, RAY_B].map(points =>
      points.map(([sx, sy]) => {
        const sample = toSamplePoint(sx, sy);
        return normalizePoint(sample.x, sample.y);
      }),
    );

    let cssWidth = 0;
    let cssHeight = 0;
    let dpr = 1;
    let raf = 0;
    let running = false;
    let visible = true;
    let disposed = false;
    let lastTime = 0;
    const BASE_YAW = 0.38;
    const BASE_PITCH = -0.28;
    const SPIN_SPEED = 0.28;
    let elapsed = 0;
    let spinYaw = BASE_YAW;
    let followY = 0;
    let targetFollowY = 0;
    let dragYaw = 0;
    let dragVel = 0;
    let dragSample = 0;
    let dragging = false;
    let lastPointerX = 0;
    let lastT = 0;

    function project(
      x: number,
      y: number,
      z: number,
      yaw: number,
      pitch: number,
      cosY: number,
      sinY: number,
      cosX: number,
      sinX: number,
    ) {
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;
      const perspective = FOCAL / (FOCAL - z2);
      const scale = Math.min(cssWidth, cssHeight) * 0.5;
      return {
        x: cssWidth / 2 + x1 * perspective * scale,
        y: cssHeight / 2 + y2 * perspective * scale,
        z: z2,
        perspective,
      };
    }

    function drawFrame(yaw: number, pitch: number, time: number, animate: boolean) {
      context!.setTransform(dpr, 0, 0, dpr, 0, 0);
      context!.clearRect(0, 0, cssWidth, cssHeight);
      if (animate) {
        context!.translate(0, Math.sin(time * 0.8) * cssHeight * 0.016);
      }
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosX = Math.cos(pitch);
      const sinX = Math.sin(pitch);
      const sizeScale = Math.min(cssWidth, cssHeight) / 108;

      for (let i = 0; i < count; i++) {
        const particle = particles[i];
        const x1 = particle.x * cosY - particle.z * sinY;
        const z1 = particle.x * sinY + particle.z * cosY;
        const y2 = particle.y * cosX - z1 * sinX;
        const z2 = particle.y * sinX + z1 * cosX;
        const perspective = FOCAL / (FOCAL - z2);
        const scale = Math.min(cssWidth, cssHeight) * 0.5;
        projectedX[i] = cssWidth / 2 + x1 * perspective * scale;
        projectedY[i] = cssHeight / 2 + y2 * perspective * scale;
        projectedZ[i] = z2;
        order[i] = i;
      }
      order.sort((a, b) => projectedZ[a] - projectedZ[b]);

      context!.globalCompositeOperation = 'lighter';
      for (let k = 0; k < count; k++) {
        const index = order[k];
        const particle = particles[index];

        // Rotate the surface normal with the shape and cull back-facing dots,
        // so the extruded solid reads as one 3D object instead of stacked sheets.
        const nx1 = particle.nx * cosY - particle.nz * sinY;
        const nz1 = particle.nx * sinY + particle.nz * cosY;
        const ny2 = particle.ny * cosX - nz1 * sinX;
        const nz2 = particle.ny * sinX + nz1 * cosX;
        if (nz2 <= 0.001) continue;

        const light = Math.max(0, nx1 * LIGHT_X + ny2 * LIGHT_Y + nz2 * LIGHT_Z);
        const shade = 0.34 + 0.66 * light;
        const depth = Math.max(0, Math.min(1, (projectedZ[index] + DEPTH) / (DEPTH * 2)));
        const twinkle = animate
          ? (particle.sparkle ? 0.6 : 0.86) +
            (particle.sparkle ? 0.4 : 0.14) *
              Math.sin(time * (particle.sparkle ? 2.4 : 1.4) + particle.phase)
          : 1;
        const alpha = Math.min(
          1,
          shade * (0.68 + 0.32 * depth) * twinkle * (particle.sparkle ? 1.15 : 1),
        );
        const perspective = FOCAL / (FOCAL - projectedZ[index]);
        const radius =
          particle.size *
          sizeScale *
          perspective *
          (0.88 + 0.2 * depth) *
          (particle.sparkle && animate
            ? 1 + 0.16 * Math.sin(time * 2.4 + particle.phase)
            : 1);

        context!.globalAlpha = alpha;
        context!.fillStyle = '#ffffff';
        context!.beginPath();
        context!.arc(projectedX[index], projectedY[index], Math.max(0.18, radius), 0, TAU);
        context!.fill();
      }

      context!.globalCompositeOperation = 'source-over';
      const frontNz2 = cosY * cosX;
      const backNz2 = -frontNz2;
      const frontVisible = frontNz2 > 0;
      const backVisible = backNz2 > 0;

      context!.globalAlpha = 1;
      context!.lineWidth = Math.max(0.6, 0.48 * sizeScale);
      context!.lineJoin = 'round';
      context!.strokeStyle = 'rgba(255, 255, 255, 0.92)';
      for (const [faceZ, visible] of [
        [DEPTH, frontVisible],
        [-DEPTH, backVisible],
      ] as const) {
        if (!visible) continue;
        context!.globalAlpha = faceZ > 0 ? 0.92 : 0.48;
        for (const polygon of polygons) {
          context!.beginPath();
          polygon.forEach((point, index) => {
            const projected = project(
              point.x,
              point.y,
              faceZ,
              yaw,
              pitch,
              cosY,
              sinY,
              cosX,
              sinX,
            );
            if (index === 0) context!.moveTo(projected.x, projected.y);
            else context!.lineTo(projected.x, projected.y);
          });
          context!.closePath();
          context!.stroke();
        }
      }

      context!.globalAlpha = 0.28;
      context!.lineWidth = Math.max(0.45, 0.34 * sizeScale);
      for (const polygon of polygons) {
        for (const point of polygon) {
          const front = project(
            point.x,
            point.y,
            DEPTH,
            yaw,
            pitch,
            cosY,
            sinY,
            cosX,
            sinX,
          );
          const back = project(
            point.x,
            point.y,
            -DEPTH,
            yaw,
            pitch,
            cosY,
            sinY,
            cosX,
            sinX,
          );
          context!.beginPath();
          context!.moveTo(front.x, front.y);
          context!.lineTo(back.x, back.y);
          context!.stroke();
        }
      }

      context!.globalAlpha = 1;
      for (const [faceZ, visible] of [
        [DEPTH, frontVisible],
        [-DEPTH, backVisible],
      ] as const) {
        if (!visible) continue;
        const alpha = faceZ > 0 ? 1 : 0.5;
        for (const polygon of polygons) {
          for (const point of polygon) {
            const projected = project(
              point.x,
              point.y,
              faceZ,
              yaw,
              pitch,
              cosY,
              sinY,
              cosX,
              sinX,
            );
            const markerRadius = Math.max(0.8, 0.85 * sizeScale);
            context!.globalAlpha = alpha * 0.14;
            context!.fillStyle = '#ffffff';
            context!.beginPath();
            context!.arc(projected.x, projected.y, markerRadius * 2.1, 0, TAU);
            context!.fill();
            context!.globalAlpha = alpha;
            context!.beginPath();
            context!.arc(projected.x, projected.y, markerRadius, 0, TAU);
            context!.fill();
          }
        }
      }
      context!.globalAlpha = 1;
    }

    function tick(now: number) {
      if (disposed || !running) return;
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;
      spinYaw += dt * SPIN_SPEED;
      if (!dragging) {
        followY += (targetFollowY - followY) * (1 - Math.exp(-3.0 * dt));
        dragYaw += dragVel * dt;
        dragVel *= Math.exp(-2.3 * dt);
      }
      drawFrame(spinYaw + followY + dragYaw, BASE_PITCH, elapsed, true);
      raf = requestAnimationFrame(tick);
    }

    function startLoop() {
      if (running || disposed || reducedMotion || !visible) return;
      running = true;
      lastTime = performance.now();
      raf = requestAnimationFrame(tick);
    }

    function stopLoop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    function drawStatic() {
      if (cssWidth <= 0 || cssHeight <= 0) return;
      context!.setTransform(dpr, 0, 0, dpr, 0, 0);
      context!.clearRect(0, 0, cssWidth, cssHeight);
      drawFrame(BASE_YAW, BASE_PITCH, 0, false);
    }

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cssWidth = rect.width;
      cssHeight = rect.height;
      canvas!.width = Math.round(cssWidth * dpr);
      canvas!.height = Math.round(cssHeight * dpr);
      if (reducedMotion) drawStatic();
    }

    function onPointerMove(event: PointerEvent) {
      if (reducedMotion) return;
      if (event.pointerType !== 'touch') {
        targetFollowY = ((event.clientX / (window.innerWidth || 1)) * 2 - 1) * 0.5;
      }
      if (!dragging) return;
      const dx = event.clientX - lastPointerX;
      const now = performance.now();
      dragYaw += dx * 0.005;
      dragSample = (dx * 0.005) / (Math.max(8, now - lastT) / 1000);
      lastPointerX = event.clientX;
      lastT = now;
    }

    function onDocumentLeave() {
      targetFollowY = 0;
    }

    function onPointerDown(event: PointerEvent) {
      if (reducedMotion || !event.isPrimary || event.button !== 0) return;
      dragging = true;
      dragVel = 0;
      dragSample = 0;
      lastPointerX = event.clientX;
      lastT = performance.now();
      try {
        canvas!.setPointerCapture(event.pointerId);
      } catch {}
    }

    function onPointerUp(event: PointerEvent) {
      if (!dragging) return;
      dragging = false;
      dragVel =
        event.type === 'pointercancel'
          ? 0
          : Math.max(-3.2, Math.min(3.2, dragSample * 0.55));
      if (canvas!.hasPointerCapture(event.pointerId)) {
        canvas!.releasePointerCapture(event.pointerId);
      }
    }

    function onDoubleClick() {
      if (reducedMotion) return;
      dragYaw = 0;
      dragVel = 0;
      dragSample = 0;
      spinYaw = BASE_YAW;
      targetFollowY = 0;
      followY = 0;
      if (!running) drawStatic();
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    const intersectionObserver =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (visible) startLoop();
            else stopLoop();
          });
    intersectionObserver?.observe(canvas);

    if (reducedMotion) {
      drawStatic();
      return () => {
        disposed = true;
        stopLoop();
        resizeObserver.disconnect();
        intersectionObserver?.disconnect();
      };
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onDocumentLeave);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('dblclick', onDoubleClick);
    startLoop();

    return () => {
      disposed = true;
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('mouseleave', onDocumentLeave);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('dblclick', onDoubleClick);
    };
  }, [reducedMotion]);

  return <canvas ref={canvasRef} className="particle-logo" aria-hidden="true" />;
}
