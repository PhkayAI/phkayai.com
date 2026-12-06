import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import type { Locale, SiteCopy } from '../lib/i18n';
import { MOTION_OK, gsap } from '../lib/gsapSetup';
import { ROUTING_MODES, type RoutingModeId } from '../lib/starEngine';

type Section = SiteCopy['content']['sections'][number];

interface RoutingScrollerProps {
  section: Section;
  number: string;
  locale: Locale;
}

/** Tiny route diagram: app -> Phkay -> three providers, with the chosen path animated. */
function RouteDiagram({ mode, color }: { mode: RoutingModeId; color: string }) {
  const providers = [24, 60, 96];
  // Which provider receives the traffic, and whether one is down (failover).
  const target = mode === 'latency' ? 0 : 1;
  const down = mode === 'failover' ? 0 : -1;
  return (
    <svg viewBox="0 0 240 120" fill="none" className="w-full h-auto" aria-hidden="true">
      <circle cx="18" cy="60" r="6" stroke="#F5F1EA" strokeOpacity="0.5" />
      <line x1="24" y1="60" x2="84" y2="60" stroke="#F5F1EA" strokeOpacity="0.25" />
      <g transform="translate(100 60) scale(0.3) translate(-50 -50)">
        <path d="M51 9C53 35 65 47 91 49L46.5 46.5Z" fill="#FF925C" />
        <path d="M49 91C47 65 35 53 9 51L53.5 53.5Z" fill="#F2B6CD" />
      </g>
      {providers.map((y, i) => (
        <g key={y}>
          <line
            x1="114"
            y1="60"
            x2="204"
            y2={y}
            stroke={i === target ? color : '#F5F1EA'}
            strokeOpacity={i === target ? 0.95 : 0.14}
            strokeWidth={i === target ? 1.6 : 1}
            className={i === target ? 'route-flow' : undefined}
            strokeDasharray={i === down ? '2 5' : undefined}
          />
          <circle
            cx="210"
            cy={y}
            r="6"
            fill={i === target ? color : 'none'}
            stroke={i === down ? '#F5F1EA' : color}
            strokeOpacity={i === down ? 0.3 : 0.9}
          />
        </g>
      ))}
    </svg>
  );
}

export function RoutingScroller({ section, number, locale }: RoutingScrollerProps) {
  const khmer = locale === 'km';
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // Pinned horizontal scroll only where there is room and the user allows motion;
      // everywhere else the track is a normal swipeable, snap-scrolling row.
      mm.add(`(min-width: 768px) and ${MOTION_OK}`, () => {
        const trackEl = track.current;
        const pinEl = pin.current;
        if (!trackEl || !pinEl) return;
        gsap.set(trackEl, { overflow: 'visible', scrollSnapType: 'none' });
        const distance = () => Math.max(0, trackEl.scrollWidth - pinEl.clientWidth);
        gsap.to(trackEl, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: pinEl,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            onUpdate: (self) => {
              if (bar.current) gsap.set(bar.current, { scaleX: self.progress });
            },
          },
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [locale], revertOnUpdate: true },
  );

  return (
    <section
      ref={root}
      id={section.id}
      aria-labelledby={`${section.id}-title`}
      className="relative scroll-mt-6 border-t border-[#F5F1EA]/12"
    >
      <div
        ref={pin}
        className="md:min-h-dvh flex flex-col justify-center py-10 sm:py-14 gap-8 md:gap-10 overflow-hidden"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-12 items-end">
          <div className="lg:col-span-5">
            <p className="font-mono-brand text-xs text-[#FF925C]">{number}</p>
            <h2
              id={`${section.id}-title`}
              className={`mt-2 font-display font-bold text-[#F5F1EA] [text-wrap:balance] ${
                khmer
                  ? 'text-2xl sm:text-3xl leading-[1.4]'
                  : 'text-2xl sm:text-3xl leading-[1.12] tracking-[-0.025em]'
              }`}
            >
              {section.title}
            </h2>
          </div>
          <p
            className={`lg:col-span-7 max-w-[62ch] text-[#F5F1EA]/78 ${
              khmer ? 'font-khmer text-[15px] leading-[1.9]' : 'text-[15px] sm:text-[16px] leading-[1.7]'
            }`}
          >
            {section.paragraphs[0]}
          </p>
        </div>

        <div
          ref={track}
          role="group"
          aria-label={section.title}
          tabIndex={0}
          className="flex gap-4 sm:gap-6 overflow-x-auto snap-x snap-mandatory pb-4 md:pb-0 will-change-transform [scrollbar-width:thin] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF925C] rounded"
        >
          {(section.items ?? []).map((item, index) => {
            const mode = ROUTING_MODES[index] ?? ROUTING_MODES[0];
            return (
              <article
                key={item.title}
                className="snap-start shrink-0 w-[84vw] sm:w-[440px] lg:w-[480px] rounded-2xl border border-[#F5F1EA]/12 bg-[#F5F1EA]/[0.035] p-6 sm:p-8 flex flex-col gap-6"
              >
                <div className="flex items-center justify-between font-mono-brand text-xs">
                  <span style={{ color: mode.primaryPathColor }}>
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[#F5F1EA]/55 uppercase tracking-[0.14em]">{mode.roleLabel}</span>
                </div>
                <RouteDiagram mode={mode.id} color={mode.primaryPathColor} />
                <div>
                  <h3
                    className={`font-display text-xl sm:text-2xl font-bold text-[#F5F1EA] ${
                      khmer ? 'font-khmer' : 'tracking-[-0.02em]'
                    }`}
                  >
                    {item.title}
                  </h3>
                  <p
                    className={`mt-2 text-[#F5F1EA]/72 ${
                      khmer ? 'font-khmer text-[15px] leading-[1.9]' : 'text-[15px] leading-[1.65]'
                    }`}
                  >
                    {item.body}
                  </p>
                </div>
                <p className="mt-auto font-mono-brand text-[11px] text-[#F5F1EA]/50 break-all">
                  {mode.endpointPath}
                </p>
              </article>
            );
          })}
        </div>

        <div aria-hidden="true" className="hidden md:block h-px w-full bg-[#F5F1EA]/12">
          <div ref={bar} className="h-full origin-left bg-[#FF925C]" style={{ transform: 'scaleX(0)' }} />
        </div>
      </div>
    </section>
  );
}
