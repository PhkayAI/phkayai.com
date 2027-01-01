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
import { useLocale } from '@/src/lib/locale';
import { LocalizedText } from './LocalizedText';

gsap.registerPlugin(ScrollTrigger);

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

export function UsageAndFaqSection() {
  const { copy } = useLocale();
  const usageCards = copy.usage.cards;
  const faqItems = copy.usage.faqs;
  const storyRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [highlightTimings] = useState(() =>
    usageCards.map(() => ({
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
                <h2 id="usage-title"><LocalizedText>{c => c.usage.title}</LocalizedText></h2>
                <p><LocalizedText>{c => c.usage.description}</LocalizedText></p>
              </div>
            </div>

            <div className="usage-story-stage" data-usage-stage>
              <div className="usage-story-track" data-usage-track>
                {usageCards.map((_, idx) => (
                  <article
                    key={idx}
                    data-usage-card
                    className="usage-story-card"
                    aria-hidden={!prefersReducedMotion && idx !== activeIndex}
                  >
                    <h3>
                      <LocalizedText>{({ usage }) => {
                        const card = usage.cards[idx];
                        return renderUsageTitle(card.title, card.highlight, highlightTimings[idx]);
                      }}</LocalizedText>
                    </h3>
                    <div className="usage-story-desc">
                      <p><LocalizedText>{c => c.usage.cards[idx].body}</LocalizedText></p>
                    </div>
                  </article>
                ))}
              </div>
            </div>

          </div>

          <Accordion
            id="faq"
            aria-label={copy.usage.faqAria}
            className="usage-faq mt-6 grid gap-2.5"
          >
            {faqItems.map((faq, idx) => (
              <AccordionItem
                key={faq.id}
                value={faq.id}
                className="rounded-[9px] border border-border px-[17px] py-1 last:border-b"
              >
                <AccordionTrigger className="py-3 text-[14px] font-semibold text-foreground hover:no-underline">
                  <LocalizedText>{c => c.usage.faqs[idx].question}</LocalizedText>
                </AccordionTrigger>
                <AccordionContent className="pb-3.5 text-[13px] leading-relaxed text-muted-foreground">
                  <LocalizedText>{c => c.usage.faqs[idx].answer}</LocalizedText>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      </div>
    </div>
  );
}
