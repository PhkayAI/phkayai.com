import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { COPY, type Locale, type SiteCopy } from './i18n';

interface LocaleContextValue {
  locale: Locale;
  copy: SiteCopy;
  switchLocale: (next: Locale) => void;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function localeFromPathname(pathname: string): Locale {
  return pathname === '/km' || pathname.startsWith('/km/') ? 'km' : 'en';
}

/** Maps the current path to its English or Khmer counterpart, preserving the rest of the route. */
export function localizedPath(locale: Locale, pathname: string): string {
  const stripped = pathname.replace(/^\/km(?=\/|$)/, '') || '/';
  const normalized = stripped.startsWith('/') ? stripped : `/${stripped}`;
  if (locale === 'km') {
    return normalized === '/' ? '/km/' : `/km${normalized}`;
  }
  return normalized;
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(() =>
    typeof window === 'undefined'
      ? 'en'
      : localeFromPathname(window.location.pathname),
  );

  const copy = COPY[locale];

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = copy.seo.homeTitle;
    const description = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]',
    );
    if (description) {
      description.content = copy.seo.homeDescription;
    }
  }, [copy, locale]);

  useEffect(() => {
    const handlePopState = () => {
      setLocale(localeFromPathname(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const switchLocale = useCallback(
    (next: Locale) => {
      if (next === locale) return;
      const { pathname, search, hash } = window.location;
      const nextPath = writtenLocalizedUrl(next, pathname, search, hash);
      window.history.pushState(null, '', nextPath);
      setLocale(next);
    },
    [locale],
  );

  const value = useMemo(
    () => ({ locale, copy, switchLocale }),
    [copy, locale, switchLocale],
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

function writtenLocalizedUrl(
  locale: Locale,
  pathname: string,
  search: string,
  hash: string,
): string {
  return `${localizedPath(locale, pathname)}${search}${hash}`;
}

export function useLocale(): LocaleContextValue {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error('useLocale must be used within LocaleProvider');
  }
  return context;
}
