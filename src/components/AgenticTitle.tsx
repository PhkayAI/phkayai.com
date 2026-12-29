import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '@/src/lib/use-prefers-reduced-motion';
import { useLocale } from '@/src/lib/locale';

const TYPE_MS = 2800;
const HOLD_MS = 4200;
const ERASE_MS = 1000;
const PAUSE_MS = 1200;

function isAccentChar(
  line: string,
  index: number,
  accentWords: readonly string[],
) {
  const lower = line.toLowerCase();
  return accentWords.some((word) => {
    const start = lower.indexOf(word.toLowerCase());
    return start >= 0 && index >= start && index < start + word.length;
  });
}

export function AgenticTitle() {
  const { copy } = useLocale();
  const lines = copy.agentic.titleLines;
  const accentWords = copy.agentic.accentWords;
  const title = lines.join(' ');
  const fitRef = useRef<HTMLHeadingElement | null>(null);
  const measureRef = useRef<HTMLSpanElement | null>(null);
  const [fontSize, setFontSize] = useState(64);
  const [scaleX, setScaleX] = useState(1);
  const [layoutWidth, setLayoutWidth] = useState<number | null>(null);
  const [visibleChars, setVisibleChars] = useState(0);
  const [inView, setInView] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  // Poppins stage: fill the panel height with the fixed lines, then horizontally
  // condense so the widest line still fits the padded content width.
  useEffect(() => {
    const fitEl = fitRef.current;
    const measureEl = measureRef.current;
    if (!fitEl || !measureEl) return;
    const panel = fitEl.closest<HTMLElement>('.agentic-title-panel');
    const parent = fitEl.parentElement;
    if (!panel || !parent) return;

    const update = () => {
      const panelStyle = getComputedStyle(panel);
      const parentStyle = getComputedStyle(parent);
      const availableWidth =
        parent.clientWidth -
        parseFloat(parentStyle.paddingLeft) -
        parseFloat(parentStyle.paddingRight);
      const availableHeight =
        panel.clientHeight -
        parseFloat(panelStyle.paddingTop) -
        parseFloat(panelStyle.paddingBottom);
      if (availableWidth <= 0 || availableHeight <= 0) return;

      const nextFont = Number(
        (availableHeight / (lines.length * 0.9)).toFixed(2)
      );
      fitEl.style.transform = 'none';
      fitEl.style.fontSize = `${nextFont}px`;

      let widest = 0;
      for (const line of lines) {
        measureEl.textContent = line;
        widest = Math.max(widest, measureEl.getBoundingClientRect().width);
      }
      const nextScale = Math.min(1, availableWidth / Math.max(1, widest));
      const nextLayoutWidth = Math.max(1, availableWidth / nextScale);

      measureEl.textContent = '';
      fitEl.style.width = `${nextLayoutWidth}px`;
      fitEl.style.transform = `scaleX(${nextScale})`;
      setFontSize(nextFont);
      setScaleX(Number(nextScale.toFixed(4)));
      setLayoutWidth(Number(nextLayoutWidth.toFixed(2)));
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(panel);
    if (document.fonts?.ready) {
      document.fonts.ready.then(update).catch(() => {});
    }
    return () => ro.disconnect();
  }, [lines]);

  useEffect(() => {
    const el = fitRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Normal typewriter: characters appear one by one at a steady cadence.
  useEffect(() => {
    const totalChars =
      lines.reduce((sum, line) => sum + line.length, 0) + (lines.length - 1);
    if (prefersReducedMotion) {
      setVisibleChars(totalChars);
      return;
    }
    if (!inView) {
      setVisibleChars(0);
      return;
    }

    let cancelled = false;
    let rafId = 0;
    let lastShown = -1;
    let phase: 'typing' | 'holding' | 'erasing' | 'pausing' = 'typing';
    let nextStepAt = performance.now() + 300;
    let phaseStart = 0;
    let visible = 0;
    const typeDelay = TYPE_MS / Math.max(1, totalChars);
    const eraseDelay = ERASE_MS / Math.max(1, totalChars);

    const show = (count: number) => {
      const clamped = Math.max(0, Math.min(totalChars, count));
      if (clamped !== lastShown) {
        lastShown = clamped;
        setVisibleChars(clamped);
      }
    };

    const tick = (now: number) => {
      if (cancelled) return;

      if (phase === 'typing') {
        let steps = 0;
        while (now >= nextStepAt && visible < totalChars && steps < 4) {
          visible += 1;
          show(visible);
          nextStepAt += typeDelay;
          steps += 1;
        }
        if (visible >= totalChars) {
          show(totalChars);
          phase = 'holding';
          phaseStart = now;
        }
      } else if (phase === 'holding') {
        if (now - phaseStart >= HOLD_MS) {
          phase = 'erasing';
          phaseStart = now;
          nextStepAt = now;
        }
      } else if (phase === 'erasing') {
        let steps = 0;
        while (now >= nextStepAt && visible > 0 && steps < 4) {
          visible -= 1;
          show(visible);
          nextStepAt += eraseDelay;
          steps += 1;
        }
        if (visible <= 0) {
          show(0);
          phase = 'pausing';
          phaseStart = now;
        }
      } else if (now - phaseStart >= PAUSE_MS) {
        visible = 0;
        show(0);
        phase = 'typing';
        nextStepAt = now + typeDelay;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    setVisibleChars(0);
    rafId = window.requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [lines, prefersReducedMotion, inView]);

  let budget = visibleChars;
  let cursorLine = lines.length - 1;
  let cursorChar = lines[lines.length - 1].length;
  let cursorSet = false;

  const layouts = lines.map((line, lineIndex) => {
    const visibleInLine = Math.max(0, Math.min(line.length, budget));
    if (!cursorSet && budget <= line.length) {
      cursorLine = lineIndex;
      cursorChar = visibleInLine;
      cursorSet = true;
    }
    budget = Math.max(0, budget - line.length - 1);
    return { line, lineIndex, visibleInLine };
  });

  return (
    <h2
      id="about-title"
      ref={fitRef}
      className="agentic-title"
      style={{
        fontSize: `${fontSize}px`,
        width: layoutWidth ? `${layoutWidth}px` : undefined,
        transform: `scaleX(${scaleX})`,
        transformOrigin: 'left center',
      }}
    >
      <span className="sr-only">{title}</span>
      <span className="agentic-title-measure" ref={measureRef} aria-hidden="true" />
      <span className="agentic-title-lines" aria-hidden="true">
        {layouts.map(({ line, lineIndex, visibleInLine }) => (
          <span key={lineIndex} className="agentic-title-line">
            {line.split('').map((char, charIndex) => (
              <span key={charIndex}>
                {lineIndex === cursorLine && cursorChar === charIndex && (
                  <span className="agentic-title-cursor" />
                )}
                <span
                  className={`agentic-title-char${
                    charIndex < visibleInLine ? ' is-visible' : ''
                  }${isAccentChar(line, charIndex, accentWords) ? ' is-accent' : ''}`}
                >
                  {char}
                </span>
              </span>
            ))}
            {lineIndex === cursorLine && cursorChar >= line.length && (
              <span className="agentic-title-cursor" />
            )}
          </span>
        ))}
      </span>
    </h2>
  );
}
