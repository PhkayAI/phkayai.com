import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { useLocale } from '@/src/lib/locale';
import { LocalizedText } from './LocalizedText';

export function UsageAndFaqSection() {
  const { copy } = useLocale();

  return (
    <div className="about-shell">
      <div className="page-shell">
        <section className="about content-section" id="usage" aria-labelledby="usage-title">
          <div className="section-heading">
            <h2 id="usage-title"><LocalizedText>{c => c.usage.title}</LocalizedText></h2>
            <p><LocalizedText>{c => c.usage.description}</LocalizedText></p>
          </div>

          <ul className="usage-grid">
            {copy.usage.cards.map((_, idx) => (
              <li key={idx} className="usage-card">
                <h3><LocalizedText>{c => c.usage.cards[idx].title}</LocalizedText></h3>
                <p><LocalizedText>{c => c.usage.cards[idx].body}</LocalizedText></p>
              </li>
            ))}
          </ul>
        </section>

        <section className="about content-section faq-section" id="faq" aria-labelledby="faq-title">
          <div className="section-heading">
            <h2 id="faq-title"><LocalizedText>{c => c.usage.faqTitle}</LocalizedText></h2>
          </div>

          <Accordion className="usage-faq grid gap-2.5">
            {copy.usage.faqs.map((faq, idx) => (
              <AccordionItem
                key={faq.id}
                value={faq.id}
                className="rounded-[9px] border border-border px-[17px] py-1 last:border-b"
              >
                <AccordionTrigger className="py-3 text-[15px] font-semibold text-foreground hover:no-underline">
                  <LocalizedText>{c => c.usage.faqs[idx].question}</LocalizedText>
                </AccordionTrigger>
                <AccordionContent className="pb-3.5 text-[15px] leading-relaxed text-muted-foreground">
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
