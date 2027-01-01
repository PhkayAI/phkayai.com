import { useEffect, useMemo, useRef, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Copy01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { usePrefersReducedMotion } from '@/src/lib/use-prefers-reduced-motion';
import { CopyStatus, useCopy } from './CopyButton';
import { useLocale } from '../lib/locale';
import { LocalizedText } from './LocalizedText';
import {
  API_LANES,
  tokenizeCurl,
  type ApiLaneId,
  type CurlTokenKind,
} from '@/src/lib/phkayLogic';

const TOKEN_CLASSES: Record<CurlTokenKind, string> = {
  plain: '',
  curl: 'terminal-curl',
  flag: 'terminal-flag',
  gateway: 'terminal-gateway',
  key: 'terminal-key',
  string: 'terminal-string',
  literal: 'terminal-literal',
  punctuation: 'terminal-punctuation',
};

const HOLD_MS = 5000;
const PAUSE_MS = 1000;
const SWITCH_FADE_MS = 180;

export function ApiLanesSection() {
  const { copy } = useLocale();
  const [activeLaneId, setActiveLaneId] = useState<ApiLaneId>('chat');
  const [displayedLaneId, setDisplayedLaneId] = useState<ApiLaneId>('chat');
  const [switching, setSwitching] = useState(false);
  const [visibleChars, setVisibleChars] = useState(0);
  const [inView, setInView] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);

  const activeLane = useMemo(
    () => API_LANES.find((lane) => lane.id === displayedLaneId) ?? API_LANES[0],
    [displayedLaneId]
  );

  const tokens = useMemo(
    () => tokenizeCurl(activeLane.command),
    [activeLane.command]
  );

  const { status: copyStatus, copy: handleCopy } = useCopy(activeLane.command);

  // Crossfade the terminal when the user picks another lane: fade the old
  // snippet out, swap lanes, then fade the new one in as it starts typing.
  useEffect(() => {
    if (activeLaneId === displayedLaneId) return;
    if (prefersReducedMotion) {
      setDisplayedLaneId(activeLaneId);
      setVisibleChars(0);
      return;
    }
    setSwitching(true);
    const timeout = window.setTimeout(() => {
      setDisplayedLaneId(activeLaneId);
      setVisibleChars(0);
      setSwitching(false);
    }, SWITCH_FADE_MS);
    return () => window.clearTimeout(timeout);
  }, [activeLaneId, displayedLaneId, prefersReducedMotion]);

  // Only run the typing loop while the section is on screen, so the user
  // always sees it start writing when they scroll here.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const checkVisible = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      return rect.bottom > 0 && rect.top < vh;
    };
    setInView(checkVisible());
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Hand-typed style loop: ~12s write-in, hold 5s, backspace out, pause 1s, repeat.
  useEffect(() => {
    const command = activeLane.command;
    const length = command.length;

    if (prefersReducedMotion) {
      setVisibleChars(length);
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

    setVisibleChars(0);

    const show = (count: number) => {
      const clamped = Math.max(0, Math.min(length, count));
      if (clamped !== lastShown) {
        lastShown = clamped;
        setVisibleChars(clamped);
      }
    };

    const TYPE_TARGET_MS = 12000;
    let newlineCount = 0;
    let punctCount = 0;
    for (let i = 0; i < length; i++) {
      const ch = command.charAt(i);
      if (ch === '\n') newlineCount += 1;
      else if (/[",'{}\\[\]\\]/.test(ch)) punctCount += 1;
    }
    const estExtras = newlineCount * 75 + punctCount * 24 + length * 0.02 * 115;
    const baseTypeDelay = Math.max(
      8,
      (TYPE_TARGET_MS - estExtras) / Math.max(1, length)
    );

    const typeDelayFor = (ch: string) => {
      let delay = baseTypeDelay * (0.75 + Math.random() * 0.5);
      if (ch === '\n') delay += 45 + Math.random() * 60;
      else if (/[",'{}\\[\]\\]/.test(ch)) delay += 14 + Math.random() * 20;
      if (Math.random() < 0.02) delay += 70 + Math.random() * 90;
      return delay;
    };

    const eraseDelayFor = (progress: number) => {
      const base = 7 + (1 - progress) * 10;
      return base + Math.random() * 3 + (Math.random() < 0.02 ? 30 : 0);
    };

    let visible = 0;

    const tick = (now: number) => {
      if (cancelled) return;

      if (phase === 'typing') {
        let steps = 0;
        while (now >= nextStepAt && visible < length && steps < 3) {
          visible += 1;
          show(visible);
          nextStepAt += typeDelayFor(command.charAt(visible - 1));
          steps += 1;
        }
        if (visible >= length) {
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
        while (now >= nextStepAt && visible > 0 && steps < 3) {
          visible -= 1;
          show(visible);
          const progress = 1 - visible / Math.max(1, length);
          nextStepAt += eraseDelayFor(progress);
          steps += 1;
        }
        if (visible <= 0) {
          phase = 'pausing';
          phaseStart = now;
        }
      } else if (phase === 'pausing') {
        if (now - phaseStart >= PAUSE_MS) {
          visible = 0;
          show(0);
          phase = 'typing';
          nextStepAt = now + typeDelayFor('');
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [activeLane.command, prefersReducedMotion, inView]);

  let remainingChars = visibleChars;

  return (
    <div className="about-shell">
      <div className="page-shell">
        <section
          ref={sectionRef}
          className="about content-section api-section"
          id="apis"
          aria-labelledby="apis-title"
        >
          <div className="section-heading">
              <h2 id="apis-title"><LocalizedText>{c => c.apiLanes.title}</LocalizedText></h2>
              <p><LocalizedText>{c => c.apiLanes.description}</LocalizedText></p>
            </div>

            <Tabs
              value={activeLaneId}
              orientation="vertical"
              onValueChange={(nextVal) => {
                if (
                  nextVal === 'chat' ||
                  nextVal === 'responses' ||
                  nextVal === 'anthropic'
                ) {
                  setActiveLaneId(nextVal);
                }
              }}
              className="api-layout"
            >
              <TabsList
                aria-label={copy.apiLanes.endpointsAria}
                className="lane-list !grid !h-auto !w-full !items-stretch !justify-stretch bg-transparent p-0"
              >
                {API_LANES.map((lane) => (
                  <TabsTrigger
                    key={lane.id}
                    value={lane.id}
                    className="flex !h-auto !w-full flex-col !items-start !justify-start gap-1.5 rounded-[9px] border border-border bg-card px-[17px] py-[15px] text-left whitespace-normal transition-colors hover:border-input hover:bg-hover data-active:border-faint data-active:bg-secondary data-active:text-foreground dark:data-active:border-faint dark:data-active:bg-secondary"
                  >
                    <span className="font-heading text-[15px] font-semibold text-foreground">
                      <LocalizedText>{c => c.apiLanes.lanes[lane.id].title}</LocalizedText>
                    </span>
                    <code className="font-mono text-[11px] text-ember">
                      {lane.endpoint}
                    </code>
                    <span className="text-[13px] font-normal text-muted-foreground">
                      <LocalizedText>{c => c.apiLanes.lanes[lane.id].subtitle}</LocalizedText>
                    </span>
                  </TabsTrigger>
                ))}
              </TabsList>

              <figure className={`code-sample${switching ? ' is-switching' : ''}`}>
                <figcaption className="code-window-bar">
                  <span className="window-controls" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </span>
                  <span className="code-window-title">
                    <LocalizedText>{c => c.apiLanes.lanes[activeLane.id].title}</LocalizedText>
                  </span>
                  <div className="flex items-center justify-end gap-2">
                    <span className="code-window-language" aria-hidden="true">
                      bash
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={handleCopy}
                      aria-label={copy.apiLanes.copyAria}
                      className="h-6 px-1.5 text-[11px] text-[#b8b8b8] hover:bg-white/10 hover:text-white"
                    >
                      {copyStatus === 'copied' ? (
                        <>
                          <HugeiconsIcon
                            icon={Tick02Icon}
                            size={12}
                            strokeWidth={2}
                            className="size-3 text-[#69d69a]"
                            aria-hidden="true"
                          />
                          <span>{copy.apiLanes.copied}</span>
                        </>
                      ) : (
                        <>
                          <HugeiconsIcon
                            icon={Copy01Icon}
                            size={12}
                            strokeWidth={2}
                            className="size-3"
                            aria-hidden="true"
                          />
                          <span>{copy.apiLanes.copy}</span>
                        </>
                      )}
                    </Button>
                    <CopyStatus
                      status={copyStatus}
                      copiedMessage={copy.apiLanes.copied}
                      blockedMessage={copy.apiLanes.copyBlocked}
                      className="max-w-[220px] text-right text-[10px] leading-tight text-[#ffb184]"
                    />
                  </div>
                </figcaption>

                <pre>
                  <code>
                    {tokens.map((tok, idx) => {
                      if (remainingChars <= 0) return null;
                      const text = tok.text.slice(0, remainingChars);
                      remainingChars -= tok.text.length;
                      return (
                        <span key={idx} className={TOKEN_CLASSES[tok.kind]}>
                          {text}
                        </span>
                      );
                    })}
                  </code>
                </pre>
              </figure>
            </Tabs>

          <p className="section-note"><LocalizedText>{c => c.apiLanes.note}</LocalizedText></p>
        </section>
      </div>
    </div>
  );
}
