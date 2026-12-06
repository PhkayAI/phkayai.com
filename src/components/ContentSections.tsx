import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import type { Locale, SiteCopy } from '../lib/i18n';
import { RoutingScroller } from './RoutingScroller';
import { MOTION_OK, ScrollTrigger, SplitText, gsap } from '../lib/gsapSetup';

interface ContentSectionsProps {
  copy: SiteCopy;
  locale: Locale;
}

/** Long-form, crawlable page content shown below the hero. */
export function ContentSections({ copy, locale }: ContentSectionsProps) {
  const khmer = locale === 'km';
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        // Statement: words light up as you scroll (Latin script only; Khmer has no word spaces to split on).
        const statement = root.current?.querySelector<HTMLElement>('[data-statement]');
        if (statement) {
          const scrollTrigger = {
            trigger: statement,
            start: 'top 82%',
            end: 'bottom 48%',
            scrub: true,
          };
          if (khmer) {
            gsap.fromTo(statement, { opacity: 0.4 }, { opacity: 1, ease: 'none', scrollTrigger });
          } else {
            SplitText.create(statement, {
              type: 'words',
              aria: 'none',
              autoSplit: true,
              onSplit: (self) =>
                gsap.fromTo(
                  self.words,
                  { opacity: 0.4 },
                  { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger },
                ),
            });
          }
        }

        gsap.utils.toArray<HTMLElement>('[data-section]').forEach((section) => {
          const line = section.querySelector('[data-line]');
          const title = section.querySelector<HTMLElement>('[data-title]');
          const items = section.querySelectorAll('[data-reveal]');
          const trigger = { trigger: section, start: 'top 80%', once: true };

          if (line) {
            gsap.fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: 'expo.out', scrollTrigger: trigger });
          }
          if (title && !khmer) {
            // Masked line-by-line slide up, like the gsap.com headings.
            SplitText.create(title, {
              type: 'lines',
              mask: 'lines',
              autoSplit: true,
              onSplit: (self) =>
                gsap.from(self.lines, {
                  yPercent: 110,
                  duration: 1,
                  ease: 'expo.out',
                  stagger: 0.1,
                  scrollTrigger: trigger,
                }),
            });
          } else if (title) {
            gsap.from(title, { y: 20, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: trigger });
          }
          if (items.length) {
            gsap.from(items, {
              y: 28,
              opacity: 0,
              duration: 0.9,
              ease: 'power3.out',
              stagger: 0.08,
              delay: 0.15,
              scrollTrigger: trigger,
            });
          }
        });
      });

      // Fonts load after first paint and shift layout, so re-measure trigger positions.
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
      return () => mm.revert();
    },
    { scope: root, dependencies: [locale], revertOnUpdate: true },
  );
  const body = `text-[#F5F1EA]/78 ${
    khmer ? 'font-khmer text-[15px] leading-[1.9]' : 'text-[15px] sm:text-[16px] leading-[1.7]'
  }`;
  const heading = `font-display font-bold text-[#F5F1EA] [text-wrap:balance] ${
    khmer ? 'text-2xl sm:text-3xl leading-[1.4]' : 'text-2xl sm:text-3xl leading-[1.12] tracking-[-0.025em]'
  }`;

  return (
    <div ref={root} className="relative z-10 w-full max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-14">
      <section aria-label={copy.content.learnMore} className="py-16 sm:py-24 lg:py-32">
        <p
          data-statement
          className={`max-w-[26ch] sm:max-w-[34ch] lg:max-w-[40ch] font-display font-bold text-[#F5F1EA] [text-wrap:balance] ${
            khmer
              ? 'font-khmer text-[clamp(1.5rem,4.2vw,2.75rem)] leading-[1.55]'
              : 'text-[clamp(1.75rem,4.6vw,3.5rem)] leading-[1.08] tracking-[-0.03em]'
          }`}
        >
          {copy.content.statement}
        </p>
      </section>

      {copy.content.sections.map((section, index) =>
        section.id === 'routing' ? (
          <RoutingScroller
            key={section.id}
            section={section}
            number={String(index + 1).padStart(2, '0')}
            locale={locale}
          />
        ) : (
        <section
          key={section.id}
          id={section.id}
          aria-labelledby={`${section.id}-title`}
          data-section
          className="relative scroll-mt-6 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12"
        >
          <div
            data-line
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-px origin-left bg-[#F5F1EA]/20"
          />
          <div className="lg:col-span-4">
            <p data-reveal className="font-mono-brand text-xs text-[#FF925C]">
              {String(index + 1).padStart(2, '0')}
            </p>
            <h2 id={`${section.id}-title`} data-title className={`mt-2 ${heading}`}>
              {section.title}
            </h2>
          </div>
          <div className="lg:col-span-8 max-w-[68ch] space-y-4">
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} data-reveal className={body}>
                {paragraph}
              </p>
            ))}
            {section.items && (
              <dl className="pt-2 space-y-5">
                {section.items.map((item) => (
                  <div
                    key={item.title}
                    data-reveal
                    className="border-l border-[#F5F1EA]/15 pl-4 transition-colors duration-300 hover:border-[#FF925C]"
                  >
                    <dt className={`font-display font-semibold text-[#F2B6CD] ${khmer ? 'font-khmer' : ''}`}>
                      {item.title}
                    </dt>
                    <dd className={`mt-1 ${body}`}>{item.body}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </section>
        ),
      )}

      <section
        id="faq"
        aria-labelledby="faq-title"
        data-section
        className="relative scroll-mt-6 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12"
      >
        <div
          data-line
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-px origin-left bg-[#F5F1EA]/20"
        />
        <div className="lg:col-span-4">
          <p data-reveal className="font-mono-brand text-xs text-[#FF925C]">
            {String(copy.content.sections.length + 1).padStart(2, '0')}
          </p>
          <h2 id="faq-title" data-title className={`mt-2 ${heading}`}>
            {copy.seo.faqTitle}
          </h2>
        </div>
        <div className="lg:col-span-8 max-w-[68ch] divide-y divide-[#F5F1EA]/12">
          {copy.seo.faq.map((item) => (
            <details key={item.question} data-reveal className="group py-4">
              <summary
                className={`cursor-pointer list-none font-display font-semibold text-[#F5F1EA] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF925C] rounded ${
                  khmer ? 'font-khmer' : ''
                }`}
              >
                {item.question}
              </summary>
              <p className={`mt-2 ${body}`}>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
