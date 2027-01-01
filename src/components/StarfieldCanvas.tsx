import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../lib/use-prefers-reduced-motion';

interface StarfieldCanvasProps {
  mode: 'hero' | 'closing';
  className?: string;
}

interface StarfieldDebugStatus {
  starCount: number;
  cursorActive: boolean;
  activeLinks: number;
}

declare global {
  interface Window {
    __phkayStarfield?: StarfieldDebugStatus;
  }
}

const CONFIG = {
  density: 1 / 3000,
  closingDensity: 1 / 3600,
  radius: { min: 0.5, max: 1.6 },
  slices: 6,
  sliceReach: 220,
  sliceDrop: 1.25,
  sliceReplace: 0.3,
  ringSpan: 180,
  follow: 9,
  holdMs: 450,
  fadeIn: 0.12,
  fadeOut: 0.42,
  lineColor: 'rgb(255, 140, 100)',
  lineOpacity: 0.75,
  lineWidth: 0.8,
  starAlpha: 0.6,
  glowBoost: 3,
  colors: ['#ff9a6b', '#7fa8ff', '#f08fb4', '#e9e4de'],
  tailLength: 200,
  tailLengthRange: 140,
  streakWidth: 2,
  travelShortMin: 430,
  travelShortMax: 980,
  travelLongMin: 1000,
  travelLongMax: 1600,
  longChance: 0.42,
  durationShortMin: 1500,
  durationShortMax: 2200,
  durationLongMin: 1900,
  durationLongMax: 2700,
  fadeSpan: 0.3,
  minDelay: 1600,
  maxDelay: 4200,
  warmChance: 0.25,
  maxOnScreen: 3,
  closingDelayMin: 2400,
  closingDelayMax: 5400,
  closingAngleMin: 18,
  closingAngleMax: 32,
};

interface FieldStar {
  x: number;
  y: number;
  baseR: number;
  color: string;
  alpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  link: number;
  targetLink: number;
  distance: number;
  angle: number;
  slice: number;
  targetSlice: number;
}

interface ShootingStar {
  x: number;
  y: number;
  angle: number;
  distance: number;
  duration: number;
  startedAt: number;
  warm: boolean;
  tailLength: number;
  fadeStart: number;
}

function easeOut(t: number): number {
  return 1 - Math.pow(1 - t, 1.4);
}

function sliceIndex(angle: number): number {
  const sliceAngle = (Math.PI * 2) / CONFIG.slices;
  let idx = Math.floor((angle + Math.PI) / sliceAngle);
  if (idx < 0) idx = 0;
  if (idx >= CONFIG.slices) idx = CONFIG.slices - 1;
  return idx;
}

export function StarfieldCanvas({ mode, className }: StarfieldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const hoverNone = window.matchMedia('(hover: none)');

    let width = 0;
    let height = 0;
    let dpr = 1;
    let fieldStars: FieldStar[] = [];
    let shootingStars: ShootingStar[] = [];
    let nextShootingStar = performance.now() + (mode === 'hero' ? 1200 : 2400);
    let rafId = 0;
    let lastFrameTime = 0;
    let visible = true;

    const cursor = { x: 0, y: 0 };
    const smoothedCursor = { x: 0, y: 0 };
    let cursorSet = false;
    let cursorActive = false;
    let lastCursorMove = 0;

    const status: StarfieldDebugStatus = {
      starCount: 0,
      cursorActive: false,
      activeLinks: 0,
    };
    if (mode === 'hero') {
      window.__phkayStarfield = status;
    }

    const buildStars = () => {
      const area = width * height;
      const density = mode === 'hero' ? CONFIG.density : CONFIG.closingDensity;
      const count = Math.max(0, Math.round(area * density));
      fieldStars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        baseR:
          CONFIG.radius.min +
          Math.random() * (CONFIG.radius.max - CONFIG.radius.min),
        color: CONFIG.colors[Math.floor(Math.random() * CONFIG.colors.length)],
        alpha: CONFIG.starAlpha,
        twinkleSpeed: 0.0005 + Math.random() * 0.0005,
        twinklePhase: Math.random() * Math.PI * 2,
        link: 0,
        targetLink: 0,
        distance: Infinity,
        angle: 0,
        slice: 0,
        targetSlice: -1,
      }));
      status.starCount = fieldStars.length;
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildStars();
      shootingStars = [];
      nextShootingStar = performance.now() + (mode === 'hero' ? 1200 : 2400);
    };

    const createShootingStar = (time: number): ShootingStar | null => {
      const warm = Math.random() < CONFIG.warmChance;
      const angleMin = mode === 'hero' ? 30 : CONFIG.closingAngleMin;
      const angleMax = mode === 'hero' ? 55 : CONFIG.closingAngleMax;
      const angle = (angleMin + Math.random() * (angleMax - angleMin)) * (Math.PI / 180);

      const longDrop = mode === 'hero' && Math.random() < CONFIG.longChance;
      const distance = longDrop
        ? CONFIG.travelLongMin + Math.random() * (CONFIG.travelLongMax - CONFIG.travelLongMin)
        : CONFIG.travelShortMin + Math.random() * (CONFIG.travelShortMax - CONFIG.travelShortMin);
      const duration = longDrop
        ? CONFIG.durationLongMin + Math.random() * (CONFIG.durationLongMax - CONFIG.durationLongMin)
        : CONFIG.durationShortMin + Math.random() * (CONFIG.durationShortMax - CONFIG.durationShortMin);

      const tailLength = CONFIG.tailLength + Math.random() * CONFIG.tailLengthRange;
      const fadeStart = longDrop ? 0.72 + Math.random() * 0.1 : 0.5 + Math.random() * 0.3;

      const startX = width * (0.28 + Math.random() * 0.72);
      const startY = height * (0.005 + Math.random() * (mode === 'hero' ? 0.085 : 0.16));
      if (startX <= 0 || startY <= 0 || startX >= width || startY >= height) return null;

      return {
        x: startX,
        y: startY,
        angle,
        distance,
        duration,
        startedAt: time,
        warm,
        tailLength,
        fadeStart,
      };
    };

    const shootingAlpha = (progress: number, star: ShootingStar) => {
      if (progress < 0.12) return progress / 0.12;
      if (progress > star.fadeStart) {
        const span = Math.min(CONFIG.fadeSpan, 1 - star.fadeStart);
        return Math.max(0, 1 - (progress - star.fadeStart) / span);
      }
      return 1;
    };

    const drawShootingStar = (star: ShootingStar, time: number): boolean => {
      const progress = (time - star.startedAt) / star.duration;
      if (progress >= 1) return false;
      if (progress <= 0) return true;
      const alpha = shootingAlpha(progress, star);
      if (alpha <= 0) return false;

      const distance = star.distance * easeOut(progress);
      const length = Math.min(distance, star.tailLength);
      const halfWidth = CONFIG.streakWidth / 2;
      const peak = Math.min(6, length * 0.15);

      // Local +X runs back along the flight path, from the leading edge to the fade.
      ctx.save();
      ctx.translate(star.x, star.y);
      ctx.rotate(-star.angle);
      ctx.translate(-distance, 0);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha;

      const gradient = ctx.createLinearGradient(0, 0, length, 0);
      gradient.addColorStop(0, 'rgba(255, 255, 255, 0)');
      gradient.addColorStop(peak / length, '#fff');
      gradient.addColorStop(0.22, star.warm ? '#ffd7b9' : '#cde1ff');
      gradient.addColorStop(0.65, star.warm ? 'rgba(255, 140, 100, 0.5)' : 'rgba(110, 150, 255, 0.5)');
      gradient.addColorStop(1, 'transparent');
      ctx.fillStyle = gradient;
      ctx.shadowColor = star.warm ? '#ff966e' : '#8cb9ff';
      ctx.shadowBlur = 5 * dpr;

      // One tapered silhouette casts the glow along the entire streak.
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(peak * 0.4, -halfWidth, peak, -halfWidth);
      ctx.lineTo(length, 0);
      ctx.lineTo(peak, halfWidth);
      ctx.quadraticCurveTo(peak * 0.4, halfWidth, 0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      return true;
    };

    const updateCursor = (dt: number) => {
      if (!cursorSet) return;
      const k = 1 - Math.exp(-CONFIG.follow * dt);
      smoothedCursor.x += (cursor.x - smoothedCursor.x) * k;
      smoothedCursor.y += (cursor.y - smoothedCursor.y) * k;
    };

    const chooseActiveStars = (): number[] => {
      if (!cursorActive) return [];
      const reach = CONFIG.sliceReach;
      const dropReach = reach * CONFIG.sliceDrop;

      for (const star of fieldStars) {
        const dx = star.x - smoothedCursor.x;
        const dy = star.y - smoothedCursor.y;
        star.distance = Math.hypot(dx, dy);
        star.angle = Math.atan2(dy, dx);
        star.slice = sliceIndex(star.angle);
      }

      const chosen = new Array<number>(CONFIG.slices).fill(-1);
      const chosenDists = new Array<number>(CONFIG.slices).fill(Infinity);

      for (let i = 0; i < fieldStars.length; i++) {
        const star = fieldStars[i];
        if (star.link <= 0.01 || star.distance > dropReach) continue;
        const s = star.targetSlice;
        if (s < 0 || s >= CONFIG.slices || star.slice !== s) continue;
        if (star.distance < chosenDists[s]) {
          chosenDists[s] = star.distance;
          chosen[s] = i;
        }
      }

      const nearest = new Array<number>(CONFIG.slices).fill(-1);
      const nearestDists = new Array<number>(CONFIG.slices).fill(Infinity);
      for (let i = 0; i < fieldStars.length; i++) {
        const star = fieldStars[i];
        if (star.distance > reach) continue;
        const s = star.slice;
        if (star.distance < nearestDists[s]) {
          nearestDists[s] = star.distance;
          nearest[s] = i;
        }
      }

      for (let s = 0; s < CONFIG.slices; s++) {
        if (chosen[s] === -1 && nearest[s] !== -1) {
          chosen[s] = nearest[s];
          chosenDists[s] = nearestDists[s];
        }
      }

      for (let s = 0; s < CONFIG.slices; s++) {
        if (nearest[s] === -1 || chosen[s] === -1) continue;
        if (nearestDists[s] <= chosenDists[s] * (1 - CONFIG.sliceReplace)) {
          chosen[s] = nearest[s];
          chosenDists[s] = nearestDists[s];
        }
      }

      const active: number[] = [];
      for (let s = 0; s < CONFIG.slices; s++) {
        const idx = chosen[s];
        if (idx !== -1) {
          fieldStars[idx].targetSlice = s;
          active.push(idx);
        }
      }
      return active;
    };

    const updateLinks = (dt: number) => {
      for (const star of fieldStars) {
        if (star.targetLink > star.link) {
          star.link = Math.min(1, star.link + dt / CONFIG.fadeIn);
        } else if (star.targetLink < star.link) {
          star.link = Math.max(0, star.link - dt / CONFIG.fadeOut);
        }
      }
    };

    const drawWeb = () => {
      const active: number[] = [];
      for (let i = 0; i < fieldStars.length; i++) {
        if (fieldStars[i].link > 0.001) active.push(i);
      }
      status.activeLinks = active.length;
      if (active.length === 0) return;

      active.sort((a, b) => {
        const sa = fieldStars[a].targetSlice >= 0 ? fieldStars[a].targetSlice : fieldStars[a].slice;
        const sb = fieldStars[b].targetSlice >= 0 ? fieldStars[b].targetSlice : fieldStars[b].slice;
        return sa - sb;
      });

      ctx.lineWidth = CONFIG.lineWidth;
      ctx.strokeStyle = CONFIG.lineColor;
      ctx.lineCap = 'round';
      const drawn = new Set<string>();

      for (const i of active) {
        const alpha =
          CONFIG.lineOpacity *
          (1 - Math.min(1, fieldStars[i].distance / CONFIG.sliceReach)) *
          fieldStars[i].link;
        if (alpha <= 0.001) continue;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.moveTo(fieldStars[i].x, fieldStars[i].y);
        ctx.lineTo(smoothedCursor.x, smoothedCursor.y);
        ctx.stroke();
      }

      for (let k = 0; k < active.length; k++) {
        const i = active[k];
        const j = active[(k + 1) % active.length];
        if (i === j) continue;
        const key = i < j ? `${i}|${j}` : `${j}|${i}`;
        if (drawn.has(key)) continue;
        drawn.add(key);

        const dx = fieldStars[i].x - fieldStars[j].x;
        const dy = fieldStars[i].y - fieldStars[j].y;
        const span = Math.hypot(dx, dy);
        if (span > CONFIG.ringSpan) continue;

        const avgDist = (fieldStars[i].distance + fieldStars[j].distance) / 2;
        const alpha =
          CONFIG.lineOpacity *
          (1 - Math.min(1, avgDist / CONFIG.sliceReach)) *
          Math.min(fieldStars[i].link, fieldStars[j].link);
        if (alpha <= 0.001) continue;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.moveTo(fieldStars[i].x, fieldStars[i].y);
        ctx.lineTo(fieldStars[j].x, fieldStars[j].y);
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
    };

    const drawStars = (time: number, isStatic: boolean) => {
      for (const star of fieldStars) {
        const twinkle = isStatic
          ? 1
          : 0.85 + 0.15 * Math.sin(time * star.twinkleSpeed + star.twinklePhase);
        const r = star.baseR * (1 + 0.35 * star.link);
        const baseAlpha = star.alpha * twinkle;
        const alpha = Math.min(0.95, baseAlpha + 0.35 * star.link);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = star.color;
        if (star.link > 0.01) {
          ctx.shadowBlur = star.baseR * CONFIG.glowBoost * star.link;
          ctx.shadowColor = star.color;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.beginPath();
        ctx.arc(star.x, star.y, Math.max(0, r), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      drawStars(0, true);
    };

    const frame = (time: number) => {
      if (!visible || document.hidden) {
        rafId = 0;
        return;
      }

      const dt = lastFrameTime === 0 ? 0.016 : Math.min(0.05, Math.max(0, (time - lastFrameTime) / 1000));
      lastFrameTime = time;

      if (mode === 'hero') {
        if (cursorActive && time - lastCursorMove > CONFIG.holdMs) {
          cursorActive = false;
        }
        status.cursorActive = cursorActive;
        updateCursor(dt);
      }

      ctx.clearRect(0, 0, width, height);

      if (mode === 'hero' && !hoverNone.matches) {
        for (const star of fieldStars) star.targetLink = 0;
        if (cursorActive) {
          const active = chooseActiveStars();
          for (const idx of active) fieldStars[idx].targetLink = 1;
        }
        updateLinks(dt);
        drawWeb();
      }

      drawStars(time, false);

      const maxOnScreen = mode === 'hero' ? CONFIG.maxOnScreen : 1;
      if (shootingStars.length < maxOnScreen && time >= nextShootingStar) {
        const candidate = createShootingStar(time);
        if (candidate) {
          shootingStars.push(candidate);
          const minD = mode === 'hero' ? CONFIG.minDelay : CONFIG.closingDelayMin;
          const maxD = mode === 'hero' ? CONFIG.maxDelay : CONFIG.closingDelayMax;
          nextShootingStar = time + minD + Math.random() * (maxD - minD);
        } else {
          nextShootingStar = time + 500;
        }
      }
      shootingStars = shootingStars.filter((star) => drawShootingStar(star, time));

      rafId = window.requestAnimationFrame(frame);
    };

    const start = () => {
      if (reducedMotion) {
        drawStatic();
        return;
      }
      if (!rafId && visible && !document.hidden) {
        lastFrameTime = 0;
        rafId = window.requestAnimationFrame(frame);
      }
    };

    const stop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onCursorMove = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const pad = CONFIG.sliceReach;
      if (x < -pad || x > rect.width + pad || y < -pad || y > rect.height + pad) {
        cursorActive = false;
        return;
      }
      cursor.x = x;
      cursor.y = y;
      if (!cursorSet) {
        smoothedCursor.x = cursor.x;
        smoothedCursor.y = cursor.y;
      }
      cursorSet = true;
      cursorActive = true;
      lastCursorMove = performance.now();
    };

    const onCursorLeave = () => {
      cursorActive = false;
    };

    resize();
    start();

    const ro = new ResizeObserver(() => {
      resize();
      if (reducedMotion) drawStatic();
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else stop();
      },
      { threshold: 0.02 }
    );
    io.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener('visibilitychange', onVisibility);

    if (mode === 'hero' && !hoverNone.matches && !reducedMotion) {
      window.addEventListener('mousemove', onCursorMove, { passive: true });
      document.documentElement.addEventListener('mouseleave', onCursorLeave);
      window.addEventListener('blur', onCursorLeave);
    }

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      if (mode === 'hero') {
        window.removeEventListener('mousemove', onCursorMove);
        document.documentElement.removeEventListener('mouseleave', onCursorLeave);
        window.removeEventListener('blur', onCursorLeave);
      }
    };
  }, [mode, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
    />
  );
}
