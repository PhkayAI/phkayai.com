import { forwardRef, useMemo, useRef, type CSSProperties } from 'react';
import { useGSAP } from '@gsap/react';
import type { Locale, SiteCopy } from '../lib/i18n';
import { MOTION_OK, SplitText, gsap } from '../lib/gsapSetup';
import { PhkayStarMark } from './PhkayStarMark';

interface StatementScrollerProps {
  copy: SiteCopy;
  locale: Locale;
}

const CREAM = '#F5F1EA';
const ORANGE = '#FF925C';
const PINK = '#F2B6CD';
// Resting colour of words that have not been "read" yet. Solid (not transparent) so it stays crisp over the grid.
const DIM = '#7C6F8C';
const ACCENTS: Record<string, string> = {
  api: ORANGE,
  routing: ORANGE,
  failover: PINK,
  budget: PINK,
};

// Khmer has no spaces between words, so split with the browser's dictionary segmenter.
// Key phrases (smart routing, failover, budget control) get the same accent colours as the English line.
const KHMER_ACCENTS: readonly [string, string][] = [
  ['API', ORANGE],
  ['ការបញ្ជូនឆ្លាតវៃ', ORANGE],
  ['ការប្តូរដោយស្វ័យប្រវត្តិ', PINK],
  ['ការគ្រប់គ្រងថវិកា', PINK],
];

interface Segment {
  text: string;
  word: boolean;
  accent?: string;
}

function segmentKhmer(text: string): Segment[] {
  const ranges = KHMER_ACCENTS.flatMap(([phrase, color]) => {
    const start = text.indexOf(phrase);
    return start < 0 ? [] : [{ start, end: start + phrase.length, color }];
  });
  const raw: { segment: string; index: number; isWordLike?: boolean }[] =
    typeof Intl !== 'undefined' && 'Segmenter' in Intl
      ? [...new Intl.Segmenter('km', { granularity: 'word' }).segment(text)]
      : text.split(/(\s+)/).reduce<{ segment: string; index: number; isWordLike: boolean }[]>(
          (acc, part) => {
            const index = acc.length ? acc[acc.length - 1].index + acc[acc.length - 1].segment.length : 0;
            acc.push({ segment: part, index, isWordLike: part.trim().length > 0 });
            return acc;
          },
          [],
        );
  return raw.map((seg) => ({
    text: seg.segment,
    word: Boolean(seg.isWordLike),
    accent: ranges.find((range) => seg.index >= range.start && seg.index < range.end)?.color,
  }));
}

const TICKS = Array.from({ length: 41 }, (_, i) => i);

const TickRow = forwardRef<HTMLDivElement, { className?: string; style?: CSSProperties }>(
  function TickRow({ className = '', style }, ref) {
    return (
      <div
        ref={ref}
        style={style}
        className={`absolute inset-x-0 bottom-0 flex items-end justify-between ${className}`}
      >
        {TICKS.map((i) => (
          <span key={i} className={`block w-[2px] rounded-full bg-current ${i % 10 === 0 ? 'h-3.5' : 'h-2'}`} />
        ))}
      </div>
    );
  },
);

/**
 * Big statement. On desktop it pins and the line travels sideways while each word turns
 * from dim to bright as it reaches the reading zone. Phones and reduced motion get a plain paragraph.
 */
export function StatementScroller({ copy, locale }: StatementScrollerProps) {
  const khmer = locale === 'km';
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLParagraphElement>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);

  const khmerSegments = useMemo(
    () => (khmer ? segmentKhmer(copy.content.statement) : []),
    [khmer, copy.content.statement],
  );
  const marker = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const unlit = useRef<HTMLDivElement>(null);
  const ghostWords = ['One API', ...Object.values(copy.star.routes).map((route) => route.strategy)];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`(min-width: 768px) and ${MOTION_OK}`, () => {
        const pinEl = pin.current;
        const trackEl = track.current;
        const textEl = text.current;
        const ghostEl = ghost.current;
        if (!pinEl || !trackEl || !textEl || !ghostEl) return;

        // One long line (all of this is reverted automatically when the media query stops matching).
        gsap.set(trackEl, { maxWidth: 'none', marginLeft: 0, marginRight: 0, width: 'max-content' });
        gsap.set(textEl, {
          maxWidth: 'none',
          whiteSpace: 'nowrap',
          fontSize: khmer ? 'clamp(2.5rem, 4.6vw, 5rem)' : 'clamp(3rem, 6vw, 6.5rem)',
          lineHeight: khmer ? 1.35 : 1.05,
        });

        const build = (words: HTMLElement[]) => {
          const distance = () => Math.max(1, trackEl.scrollWidth - window.innerWidth * 0.55);
          const ghostDistance = () => Math.max(0, ghostEl.scrollWidth - window.innerWidth);
          const progress = { value: 0 };

          const tl = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: pinEl,
              start: 'top top',
              end: () => `+=${Math.round(distance() * 0.65)}`,
              pin: true,
              scrub: 1.1,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          tl.fromTo(trackEl, { x: 0 }, { x: () => -distance(), duration: 1 }, 0);
          tl.fromTo(ghostEl, { x: () => -ghostDistance() }, { x: 0, duration: 1 }, 0);
          // Progress ruler: the lit ticks and the marker both follow the exact timeline position.
          if (fill.current) {
            tl.fromTo(fill.current, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1 }, 0);
          }
          if (unlit.current) {
            // Complementary clip: the unlit ticks disappear exactly where the lit ones appear.
            tl.fromTo(unlit.current, { clipPath: 'inset(0 0 0 0%)' }, { clipPath: 'inset(0 0 0 100%)', duration: 1 }, 0);
          }
          if (marker.current && rail.current) {
            const railEl = rail.current;
            tl.fromTo(marker.current, { x: 0 }, { x: () => railEl.clientWidth, duration: 1 }, 0);
          }
          tl.fromTo(
            progress,
            { value: 0 },
            {
              value: 100,
              duration: 1,
              onUpdate: () => {
                if (counter.current) {
                  counter.current.textContent = `${Math.round(progress.value)}%`;
                }
              },
            },
            0,
          );

          gsap.set(words, { color: DIM });
          // Each word lights up at the scroll progress where it reaches ~62% of the viewport width.
          words.forEach((word) => {
            const key = (word.textContent ?? '').toLowerCase().replace(/[^a-z]/g, '');
            const accent = word.dataset.accent || ACCENTS[key];
            const at = (word.offsetLeft - window.innerWidth * 0.62) / distance();
            const start = Math.min(Math.max(at, 0), 0.94);
            tl.fromTo(word, { color: DIM }, { color: accent ?? CREAM, duration: 0.07 }, start);
          });
          return tl;
        };

        if (khmer) {
          build(Array.from(textEl.querySelectorAll<HTMLElement>('[data-w]')));
        } else {
          SplitText.create(textEl, {
            type: 'words',
            aria: 'none',
            autoSplit: true,
            onSplit: (self) => build(self.words as HTMLElement[]),
          });
        }
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [locale], revertOnUpdate: true },
  );

  const pad = 'px-5 sm:px-8 lg:px-12 xl:px-14';

  return (
    <section ref={root} aria-label={copy.content.learnMore} className="relative">
      <div
        ref={pin}
        className="relative md:h-dvh md:min-h-[560px] flex flex-col justify-center py-16 sm:py-24 md:py-0 overflow-hidden"
      >
        {/* Quiet background layer that drifts the opposite way; decorative only. */}
        <div
          ref={ghost}
          aria-hidden="true"
          className={`hidden md:flex absolute top-[10%] left-0 w-max items-center gap-16 select-none whitespace-nowrap font-bold leading-none text-[clamp(5rem,13vw,13rem)] text-[#F5F1EA]/[0.045] will-change-transform ${
            khmer ? 'font-khmer' : 'font-display'
          }`}
        >
          {[...ghostWords, ...ghostWords].map((word, index) => (
            <span key={`${word}-${index}`}>{word}</span>
          ))}
        </div>

        <p
          className={`hidden md:block absolute top-10 left-0 right-0 mx-auto w-full max-w-[1320px] ${pad} font-mono-brand text-xs tracking-[0.14em] uppercase text-[#FF925C]`}
        >
          {copy.hero.eyebrowPrimary}
          <span className="mx-2.5 text-[#F5F1EA]/30" aria-hidden="true">
            /
          </span>
          <span className="text-[#F2B6CD]">{copy.hero.eyebrowSecondary}</span>
        </p>

        <div className="relative [mask-image:linear-gradient(to_right,transparent,black_6%,black_90%,transparent)] md:[mask-image:linear-gradient(to_right,transparent,black_3%,black_88%,transparent)]">
          <div
            ref={track}
            className={`w-full max-w-[1320px] mx-auto ${pad} will-change-transform`}
          >
            <p
              ref={text}
              className={`max-w-[26ch] sm:max-w-[34ch] lg:max-w-[40ch] font-display font-bold text-[#F5F1EA] [text-wrap:balance] ${
                khmer
                  ? 'font-khmer text-[clamp(1.5rem,4.2vw,2.75rem)] leading-[1.55]'
                  : 'text-[clamp(1.75rem,4.6vw,3.5rem)] leading-[1.08] tracking-[-0.03em]'
              }`}
            >
              {khmer
                ? khmerSegments.map((seg, index) =>
                    seg.word ? (
                      <span key={index} data-w data-accent={seg.accent} className="inline-block">
                        {seg.text}
                      </span>
                    ) : (
                      seg.text
                    ),
                  )
                : copy.content.statement}
            </p>
          </div>
        </div>

        {/* Progress ruler: ticks light up as you read; the star marker and percentage follow the exact position. */}
        <div
          aria-hidden="true"
          className={`hidden md:block absolute bottom-10 left-0 right-0 mx-auto w-full max-w-[1320px] ${pad}`}
        >
          <div ref={rail} className="relative h-12">
            <div
              ref={marker}
              className="absolute bottom-0 left-0 flex flex-col items-center gap-1.5 -translate-x-1/2 will-change-transform"
            >
              <span ref={counter} className="font-mono-brand text-xs text-[#F5F1EA]">
                0%
              </span>
              <PhkayStarMark className="w-4 h-4" variant="duotone" />
            </div>
            {/* 41 real ticks (every 2.5%, taller every 25%) so they stay crisp; the lit copy is clipped to the progress. */}
            <TickRow ref={unlit} className="text-[#F5F1EA]/30" />
            <TickRow ref={fill} className="text-[#FF925C]" style={{ clipPath: 'inset(0 100% 0 0)' }} />
            <div className="absolute inset-x-0 bottom-0 h-px bg-[#F5F1EA]/20" />
          </div>
        </div>
      </div>
    </section>
  );
}
