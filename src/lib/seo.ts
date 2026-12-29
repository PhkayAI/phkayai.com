import { COPY, SITE_META, type Locale } from './i18n';

// The apex domain 308-redirects to www, so www is the canonical origin.
export const SITE_URL = `https://www.${SITE_META.domain}`;

export type PageId = 'home' | 'about';

export interface PageRoute {
  id: PageId;
  locale: Locale;
  /** Path with leading and trailing slash, e.g. "/km/about/". */
  path: string;
}

export const PAGES: readonly PageRoute[] = [
  { id: 'home', locale: 'en', path: '/' },
  { id: 'home', locale: 'km', path: '/km/' },
  { id: 'about', locale: 'en', path: '/about/' },
  { id: 'about', locale: 'km', path: '/km/about/' },
];

const OG_LOCALE: Record<Locale, string> = { en: 'en_US', km: 'km_KH' };

export function pathFor(locale: Locale, id: PageId): string {
  const found = PAGES.find((page) => page.locale === locale && page.id === id);
  return found ? found.path : '/';
}

/** Maps a URL pathname to the page it represents. Unknown paths fall back to home (EN). */
export function routeFromPath(pathname: string): PageRoute {
  const normalized = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return PAGES.find((page) => page.path === normalized) ?? PAGES[0];
}

export const absoluteUrl = (path: string): string => `${SITE_URL}${path}`;

export function ogImagePath(page: PageRoute): string {
  const name = page.id === 'home' ? 'home' : 'about';
  return `/og/${name}${page.locale === 'km' ? '-km' : ''}.png`;
}

export interface Alternate {
  hreflang: string;
  href: string;
}

export interface PageMeta {
  route: PageRoute;
  title: string;
  description: string;
  canonical: string;
  alternates: Alternate[];
  ogImage: string;
  ogImageAlt: string;
  ogLocale: string;
  ogLocaleAlternate: string;
  jsonLd: Record<string, unknown>;
}

export function getPageMeta(route: PageRoute): PageMeta {
  const copy = COPY[route.locale];
  const isAbout = route.id === 'about';
  const title = isAbout ? copy.seo.aboutTitle : copy.seo.homeTitle;
  const description = isAbout ? copy.seo.aboutDescription : copy.seo.homeDescription;
  const canonical = absoluteUrl(route.path);
  const other: Locale = route.locale === 'en' ? 'km' : 'en';

  const alternates: Alternate[] = [
    { hreflang: 'en', href: absoluteUrl(pathFor('en', route.id)) },
    { hreflang: 'km', href: absoluteUrl(pathFor('km', route.id)) },
    { hreflang: 'x-default', href: absoluteUrl(pathFor('en', route.id)) },
  ];

  const orgId = `${SITE_URL}/#organization`;
  const siteId = `${SITE_URL}/#website`;
  const pageId = `${canonical}#webpage`;

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      '@id': orgId,
      name: SITE_META.brand,
      alternateName: SITE_META.brandKhmer,
      url: `${SITE_URL}/`,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon-512.png`, width: 512, height: 512 },
      email: SITE_META.email,
      description: COPY.en.seo.homeDescription,
      foundingLocation: { '@type': 'Country', name: 'Cambodia' },
      sameAs: [SITE_META.githubUrl],
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'partnerships and investor relations',
        email: SITE_META.email,
        availableLanguage: ['English', 'Khmer'],
      },
    },
    {
      '@type': 'WebSite',
      '@id': siteId,
      url: `${SITE_URL}/`,
      name: SITE_META.brand,
      publisher: { '@id': orgId },
      inLanguage: ['en', 'km'],
    },
    {
      '@type': isAbout ? 'AboutPage' : 'WebPage',
      '@id': pageId,
      url: canonical,
      name: title,
      description,
      inLanguage: route.locale,
      isPartOf: { '@id': siteId },
      about: { '@id': orgId },
      primaryImageOfPage: { '@type': 'ImageObject', url: absoluteUrl(ogImagePath(route)) },
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${SITE_URL}/#gateway`,
      name: 'Phkay AI Gateway',
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Web',
      description: COPY.en.hero.description,
      publisher: { '@id': orgId },
      url: `${SITE_URL}/`,
    },
  ];

  if (isAbout) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: SITE_META.brand,
          item: absoluteUrl(pathFor(route.locale, 'home')),
        },
        { '@type': 'ListItem', position: 2, name: copy.nav.about, item: canonical },
      ],
    });
  } else {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonical}#faq`,
      inLanguage: route.locale,
      mainEntity: copy.seo.faq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    });
  }

  return {
    route,
    title,
    description,
    canonical,
    alternates,
    ogImage: absoluteUrl(ogImagePath(route)),
    ogImageAlt: copy.seo.ogAlt,
    ogLocale: OG_LOCALE[route.locale],
    ogLocaleAlternate: OG_LOCALE[other],
    jsonLd: { '@context': 'https://schema.org', '@graph': graph },
  };
}
