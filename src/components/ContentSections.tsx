import type { Locale, SiteCopy } from '../lib/i18n';

interface ContentSectionsProps {
  copy: SiteCopy;
  locale: Locale;
}

/** Long-form, crawlable page content shown below the hero. */
export function ContentSections({ copy, locale }: ContentSectionsProps) {
  const khmer = locale === 'km';
  const body = `text-[#F5F1EA]/78 ${
    khmer ? 'font-khmer text-[15px] leading-[1.9]' : 'text-[15px] sm:text-[16px] leading-[1.7]'
  }`;
  const heading = `font-display font-bold text-[#F5F1EA] [text-wrap:balance] ${
    khmer ? 'text-2xl sm:text-3xl leading-[1.4]' : 'text-2xl sm:text-3xl leading-[1.12] tracking-[-0.025em]'
  }`;

  return (
    <div className="relative z-10 w-full max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-14">
      {copy.content.sections.map((section, index) => (
        <section
          key={section.id}
          id={section.id}
          aria-labelledby={`${section.id}-title`}
          className="scroll-mt-6 py-10 sm:py-14 border-t border-[#F5F1EA]/12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12"
        >
          <div className="lg:col-span-4">
            <p className="font-mono-brand text-xs text-[#FF925C]">
              {String(index + 1).padStart(2, '0')}
            </p>
            <h2 id={`${section.id}-title`} className={`mt-2 ${heading}`}>
              {section.title}
            </h2>
          </div>
          <div className="lg:col-span-8 max-w-[68ch] space-y-4">
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className={body}>
                {paragraph}
              </p>
            ))}
            {section.items && (
              <dl className="pt-2 space-y-5">
                {section.items.map((item) => (
                  <div key={item.title}>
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
      ))}

      <section
        id="faq"
        aria-labelledby="faq-title"
        className="scroll-mt-6 py-10 sm:py-14 border-t border-[#F5F1EA]/12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12"
      >
        <div className="lg:col-span-4">
          <p className="font-mono-brand text-xs text-[#FF925C]">
            {String(copy.content.sections.length + 1).padStart(2, '0')}
          </p>
          <h2 id="faq-title" className={`mt-2 ${heading}`}>
            {copy.seo.faqTitle}
          </h2>
        </div>
        <div className="lg:col-span-8 max-w-[68ch] divide-y divide-[#F5F1EA]/12">
          {copy.seo.faq.map((item) => (
            <details key={item.question} className="group py-4">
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
