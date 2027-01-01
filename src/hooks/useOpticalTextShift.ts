import { useLayoutEffect, useState, type RefObject } from 'react';

let measureCanvas: HTMLCanvasElement | null = null;
let measureContext: CanvasRenderingContext2D | null = null;

/**
 * Flexbox centres a font's line box, not the glyphs themselves. Fonts with
 * uneven ascent/descent (Inter labels with descenders, Khmer glyphs without
 * below-baseline marks) therefore sit a pixel or two off centre. Measure the
 * ink bounds of the rendered label and return the vertical nudge needed to
 * centre it optically. Wrapped labels and icon+label buttons are left alone.
 */
export function getOpticalShift(el: HTMLElement): number {
  const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
  if (!text) return 0;
  // Icon+label buttons are aligned against the icon, so leave their group as is.
  if (el.querySelector('svg, img')) return 0;

  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const tops = new Set<number>();
  let node = walker.nextNode();
  while (node) {
    if (node.textContent?.trim()) {
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const rect of range.getClientRects()) {
        if (rect.width > 0) tops.add(Math.round(rect.top));
      }
    }
    node = walker.nextNode();
  }
  if (tops.size !== 1) return 0;

  const cs = getComputedStyle(el);
  const fontSize = Number.parseFloat(cs.fontSize);
  if (!Number.isFinite(fontSize) || fontSize <= 0) return 0;

  if (!measureCanvas) {
    measureCanvas = document.createElement('canvas');
    measureContext = measureCanvas.getContext('2d');
  }
  if (!measureContext) return 0;

  // Measure at a large size for sub-pixel precision, then scale back down.
  const scale = 100;
  measureContext.font = `${cs.fontStyle} ${cs.fontWeight} ${fontSize * scale}px ${cs.fontFamily}`;
  if ('letterSpacing' in measureContext) {
    measureContext.letterSpacing = `${Number.parseFloat(cs.letterSpacing || '0') * scale}px`;
  }

  const metrics = measureContext.measureText(text);
  const fontAscent = metrics.fontBoundingBoxAscent / scale;
  const fontDescent = metrics.fontBoundingBoxDescent / scale;
  const inkAscent = metrics.actualBoundingBoxAscent / scale;
  const inkDescent = metrics.actualBoundingBoxDescent / scale;
  if (![fontAscent, fontDescent, inkAscent, inkDescent].every(Number.isFinite)) {
    return 0;
  }

  const offset = (fontAscent - fontDescent + (inkDescent - inkAscent)) / 2;
  return Math.max(-4, Math.min(4, Math.round(-offset * 100) / 100));
}

/**
 * Keeps a flex-centred label optically centred after fonts load or the label
 * changes. Returns the vertical offset in CSS pixels.
 */
export function useOpticalTextShift(
  ref: RefObject<HTMLElement | null>,
  deps: readonly unknown[],
): number {
  const [shift, setShift] = useState(0);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    let alive = true;
    const measure = () => {
      if (!alive) return;
      const next = getOpticalShift(el);
      setShift((prev) => (Math.abs(prev - next) < 0.05 ? prev : next));
    };

    measure();
    // Re-measure once web fonts finish loading or the label reflows.
    document.fonts?.ready.then(measure).catch(() => {});
    document.fonts?.addEventListener('loadingdone', measure);
    let resizeObserver: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(measure);
      resizeObserver.observe(el);
    }

    return () => {
      alive = false;
      document.fonts?.removeEventListener('loadingdone', measure);
      resizeObserver?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return shift;
}

/** Inline padding that nudges flex-centred content by `shift` CSS pixels. */
export function opticalPaddingStyle(shift: number) {
  return {
    paddingTop: shift > 0 ? shift * 2 : 0,
    paddingBottom: shift < 0 ? -shift * 2 : 0,
  };
}
