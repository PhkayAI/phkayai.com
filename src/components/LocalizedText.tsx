import type { ReactNode } from 'react';
import { COPY, type SiteCopy } from '../lib/i18n';
import { useLocale } from '../lib/locale';

/** Renders both translations so a language switch needs no new text. Only the active one shows. */
export function LocalizedText({
  children,
}: {
  children: (copy: SiteCopy, active: boolean) => ReactNode;
}) {
  const { locale } = useLocale();
  return (
    <span className="localized-text">
      {(['en', 'km'] as const).map((lang) => (
        <span key={lang} lang={lang} aria-hidden={lang !== locale || undefined} inert={lang !== locale}>
          {children(COPY[lang], lang === locale)}
        </span>
      ))}
    </span>
  );
}
