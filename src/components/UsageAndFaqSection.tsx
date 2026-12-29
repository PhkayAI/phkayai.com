import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { usePrefersReducedMotion } from '@/src/lib/use-prefers-reduced-motion';

gsap.registerPlugin(ScrollTrigger);

const USAGE_CARDS = [
  {
    title: 'Limits apply before dispatch',
    highlight: 'before',
    body: 'Set budgets, request and token rates, concurrency, and model allowlists at the levels your workspace needs.',
  },
  {
    title: 'Choose a provider connection',
    highlight: 'provider',
    body: 'BYOK requests do not draw Phkay workspace credits. Platform-managed requests use workspace credits; provider terms still apply.',
  },
  {
    title: 'Request records are payload-free',
    highlight: 'payload-free',
    body: 'Records include metadata such as route, status, latency and token usage—not prompts or request bodies. Raw metadata expires after 30 days.',
  },
  {
    title: 'Each attempt is accounted for',
    highlight: 'attempt',
    body: 'Phkay checks each request and places a hold before dispatch, then settles from valid provider-reported usage.',
  },
];

function renderUsageTitle(
  title: string,
  highlight: string,
  timing: { duration: number; delay: number }
) {
  const start = title.indexOf(highlight);
  if (start < 0) return title;
  return (
    <>
      {title.slice(0, start)}
      <span
        className="usage-highlight"
        data-text={highlight}
        style={{
          ['--usage-sweep-duration' as string]: `${timing.duration}s`,
          ['--usage-sweep-delay' as string]: `${timing.delay}s`,
        }}
      >
        {highlight}
      </span>
      {title.slice(start + highlight.length)}
    </>
  );
}

const FAQ_ITEMS = [
  {
    id: 'convert',
    question: 'Does Phkay convert between API formats?',
    answer: 'No. Each request uses its selected native lane and format.',
  },
  {
    id: 'prompt-privacy',
    question:
      'Does a payload-free Phkay record mean the provider does not receive my prompt?',
    answer:
      'No. The selected provider receives the request. Its data handling terms apply; Phkay request records do not store the prompt or body.',
  },
];

export function UsageAndFaqSection() {
  const storyRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [highlightTimings] = useState(() =>
    USAGE_CARDS.map(() => ({
      duration: Number((3.6 + Math.random() * 2.8).toFixed(2)),
      delay: Number((-Math.random() * 6).toFixed(2)),
    }))
  );
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const story = storyRef.current;
    if (!story) return;

    const track = story.querySelector<HTMLElement>('[data-usage-track]');
    const stage = story.querySelector<HTMLElement>('[data-usage-stage]');
    const cards = Array.from(
      story.querySelectorAll<HTMLElement>('[data-usage-card]')
    );
    if (!track || !stage || cards.length === 0) return;

    if (prefersReducedMotion) {
      setActiveIndex(0);
      return;
    }

    const ctx = gsap.context(() => {
      const total = cards.length;

      gsap.set(track, { x: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: story,
          start: 'top 96px',
          end: () => `+=${window.innerWidth * (total - 1) * 0.9}`,
          pin: true,
          scrub: 0.5,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const next = Math.min(
              total - 1,
              Math.round(self.progress * (total - 1))
            );
            setActiveIndex((prev) => (prev === next ? prev : next));
          },
        },
      });

      // Scroll vertically -> panels travel horizontally across the pinned stage.
      tl.to(track, {
        x: () => -(track.scrollWidth - stage.clientWidth),
        ease: 'none',
      });
    }, story);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <div className="about-shell">
      <div className="page-shell">
        <section
          className="about content-section usage-section"
          id="usage"
          aria-labelledby="usage-title"
        >
          <div
            ref={storyRef}
            className={`usage-story${prefersReducedMotion ? ' is-static' : ''}`}
            data-usage-story
          >
            <div className="usage-story-head">
              <div className="usage-heading-copy">
                <h2 id="usage-title">Control usage. Know what is recorded.</h2>
                <p>
                  See how access, provider billing and request records work
                  before you connect.
                </p>
              </div>
            </div>

            <div className="usage-story-stage" data-usage-stage>
              <div className="usage-story-track" data-usage-track>
                {USAGE_CARDS.map((card, idx) => (
                  <article
                    key={card.title}
                    data-usage-card
                    className="usage-story-card"
                    aria-hidden={idx !== activeIndex}
                  >
                    <h3>
                      {renderUsageTitle(
                        card.title,
                        card.highlight,
                        highlightTimings[idx] ?? { duration: 4.2, delay: 0 }
                      )}
                    </h3>
                    <div className="usage-story-desc">
                      <p>{card.body}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>

          </div>

          <Accordion
            id="faq"
            aria-label="Common questions"
            className="usage-faq mt-6 grid gap-2.5"
          >
            {FAQ_ITEMS.map((faq) => (
              <AccordionItem
                key={faq.id}
                value={faq.id}
                className="rounded-[9px] border border-border px-[17px] py-1 last:border-b"
              >
                <AccordionTrigger className="py-3 text-[14px] font-semibold text-foreground hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="pb-3.5 text-[13px] leading-relaxed text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      </div>
    </div>
  );
}
