import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { EarlyAccessForm } from './components/EarlyAccessForm';
import { InteractiveRoutingStar } from './components/InteractiveRoutingStar';
import { PhkayStarMark } from './components/PhkayStarMark';
import { COPY, SITE_META, type Locale } from './lib/i18n';
import { getPageMeta, pathFor, routeFromPath } from './lib/seo';
import { getNextRoutingMode, type RoutingModeId } from './lib/starEngine';

const AboutModal = lazy(() =>
  import('./components/AboutModal').then((m) => ({ default: m.AboutModal })),
);
const ContactModal = lazy(() =>
  import('./components/ContactModal').then((m) => ({ default: m.ContactModal })),
);
// Below-the-fold content pulls in GSAP + ScrollTrigger, so it loads after the first screen.
const ContentSections = lazy(() =>
  import('./components/ContentSections').then((m) => ({ default: m.ContentSections })),
);

export default function App() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [initialRoute] = useState(() => routeFromPath(window.location.pathname));
  const [locale, setLocaleState] = useState<Locale>(initialRoute.locale);
  const [activeMode, setActiveMode] = useState<RoutingModeId>('default');
  const [aboutOpen, setAboutOpenState] = useState(initialRoute.id === 'about');
  const [contactOpen, setContactOpen] = useState(false);
  const [aboutSeen, setAboutSeen] = useState(false);
  const [contactSeen, setContactSeen] = useState(false);
  useEffect(() => {
    if (aboutOpen) setAboutSeen(true);
  }, [aboutOpen]);
  useEffect(() => {
    if (contactOpen) setContactSeen(true);
  }, [contactOpen]);
  const emailInputRef = useRef<HTMLInputElement>(null);

  const copy = COPY[locale];
  const currentRoute = {
    id: aboutOpen ? ('about' as const) : ('home' as const),
    locale,
    path: pathFor(locale, aboutOpen ? 'about' : 'home'),
  };
  const shareUrl = getPageMeta(currentRoute).canonical;
  const currentYear = new Date().getFullYear();

  // Keep the URL in step with the UI so every view has a shareable, crawlable address.
  const syncUrl = useCallback((nextLocale: Locale, about: boolean) => {
    const path = pathFor(nextLocale, about ? 'about' : 'home');
    if (window.location.pathname !== path) window.history.pushState(null, '', path);
  }, []);

  const setLocale = useCallback(
    (next: Locale) => {
      setLocaleState(next);
      syncUrl(next, aboutOpen);
    },
    [aboutOpen, syncUrl],
  );

  const setAboutOpen = useCallback(
    (open: boolean) => {
      setAboutOpenState(open);
      syncUrl(locale, open);
    },
    [locale, syncUrl],
  );

  useEffect(() => {
    const handlePopState = () => {
      const route = routeFromPath(window.location.pathname);
      setLocaleState(route.locale);
      setAboutOpenState(route.id === 'about');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const meta = getPageMeta({
      id: aboutOpen ? 'about' : 'home',
      locale,
      path: pathFor(locale, aboutOpen ? 'about' : 'home'),
    });
    document.documentElement.lang = locale;
    document.title = meta.title;
    const setContent = (selector: string, value: string, attr = 'content') =>
      document.head.querySelector(selector)?.setAttribute(attr, value);
    setContent('meta[name="description"]', meta.description);
    setContent('link[rel="canonical"]', meta.canonical, 'href');
    setContent('meta[property="og:title"]', meta.title);
    setContent('meta[property="og:description"]', meta.description);
    setContent('meta[property="og:url"]', meta.canonical);
    setContent('meta[property="og:image"]', meta.ogImage);
    setContent('meta[property="og:image:alt"]', meta.ogImageAlt);
    setContent('meta[name="twitter:title"]', meta.title);
    setContent('meta[name="twitter:description"]', meta.description);
    setContent('meta[name="twitter:image"]', meta.ogImage);
    setContent('meta[name="twitter:image:alt"]', meta.ogImageAlt);
  }, [locale, aboutOpen]);

  const handleCycleMode = useCallback(() => {
    setActiveMode((current) => getNextRoutingMode(current));
  }, []);

  const handleFocusEarlyAccess = useCallback(() => {
    emailInputRef.current?.focus();
    emailInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  const entranceTransition = {
    duration: prefersReducedMotion ? 0 : 0.48,
    ease: [0.16, 1, 0.3, 1] as const,
  };

  return (
    <div
      className={`min-h-dvh bg-[#21182C] text-[#F5F1EA] flex flex-col relative overflow-x-clip ${
        locale === 'km' ? 'locale-km' : ''
      }`}
    >
      <div
        aria-hidden="true"
        className="scroll-progress fixed top-0 inset-x-0 z-50 h-[2px] origin-left bg-gradient-to-r from-[#FF925C] to-[#F2B6CD]"
      />

      {/* Subtle architectural hairline grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-[0.032]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #F5F1EA 1px, transparent 1px), linear-gradient(to bottom, #F5F1EA 1px, transparent 1px)',
          backgroundSize: '96px 96px',
        }}
      />

      {/* First screen: header + hero fill the viewport; the rest of the page scrolls below */}
      <div className="min-h-dvh flex flex-col justify-between">
      {/* Top Navigation Bar — clean 3-zone contract */}
      <header className="relative z-20 w-full max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-14 pt-4 sm:pt-6 pb-3 sm:pb-4 flex items-center justify-between gap-3 sm:gap-8">
        {/* Zone 1: Single-line Brand Wordmark + Routing Star */}
        <a
          href="#top"
          onClick={(event) => {
            event.preventDefault();
            setActiveMode('default');
          }}
          className="inline-flex items-center gap-2 sm:gap-2.5 text-[#F5F1EA] whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF925C] rounded"
        >
          <PhkayStarMark className="w-6 h-6 sm:w-7 sm:h-7" variant="duotone" />
          <span className="font-display text-lg sm:text-[21px] font-bold tracking-[-0.03em]">
            {SITE_META.brand}
          </span>
        </a>

        {/* Zone 2: Minimal Navigation — About, Contact, & Language Switch */}
        <nav
          aria-label="Primary"
          className="flex items-center gap-3 sm:gap-7 text-[13px] sm:text-sm text-[#F5F1EA]/75"
        >
          <a
            href={pathFor(locale, 'about')}
            onClick={(event) => {
              event.preventDefault();
              setAboutOpen(true);
            }}
            className="min-h-[40px] inline-flex items-center hover:text-[#F5F1EA] underline-offset-8 hover:underline decoration-[#FF925C] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF925C] rounded px-1"
          >
            {copy.nav.about}
          </a>
          <button
            type="button"
            onClick={() => setContactOpen(true)}
            className="min-h-[40px] inline-flex items-center hover:text-[#F5F1EA] underline-offset-8 hover:underline decoration-[#F2B6CD] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF925C] rounded px-1"
          >
            {copy.nav.contact}
          </button>
          <div
            role="group"
            aria-label="Language"
            className="inline-flex items-center gap-1 sm:gap-1.5 text-xs font-mono-brand text-[#F5F1EA]/50 pl-2 sm:pl-3 border-l border-[#F5F1EA]/15 shrink-0"
          >
            <button
              type="button"
              onClick={() => setLocale('en')}
              aria-pressed={locale === 'en'}
              className={`min-h-[36px] px-1 sm:px-1.5 transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF925C] rounded ${
                locale === 'en'
                  ? 'text-[#F5F1EA] font-medium'
                  : 'text-[#F5F1EA]/50 hover:text-[#F5F1EA]/85'
              }`}
            >
              EN
            </button>
            <span aria-hidden="true" className="text-[#F5F1EA]/25">
              /
            </span>
            <button
              type="button"
              onClick={() => setLocale('km')}
              aria-pressed={locale === 'km'}
              className={`font-khmer min-h-[36px] px-1 sm:px-1.5 text-[12px] sm:text-[13px] transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF925C] rounded ${
                locale === 'km'
                  ? 'text-[#FF925C] font-medium'
                  : 'text-[#F5F1EA]/55 hover:text-[#F5F1EA]/90'
              }`}
            >
              ខ្មែរ
            </button>
          </div>
        </nav>

        {/* Zone 3: Single Designed Primary Action */}
        <div className="hidden md:flex items-center shrink-0">
          <button
            type="button"
            onClick={handleFocusEarlyAccess}
            className="group relative min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-[#2B2039] text-[#F5F1EA] font-display text-[13px] font-medium tracking-[-0.01em] border border-[#FF925C]/40 shadow-[inset_0_1px_0_rgba(245,241,234,0.14),0_8px_24px_-12px_rgba(255,146,92,0.55)] hover:bg-[#FF925C] hover:text-[#21182C] hover:border-[#FF925C] active:scale-[0.985] transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF925C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#21182C]"
          >
            <PhkayStarMark
              className="w-3.5 h-3.5 transition-transform duration-200 group-hover:rotate-12"
              variant="duotone"
            />
            <span>{copy.nav.earlyAccess}</span>
            <ArrowUpRight
              className="w-3.5 h-3.5 text-[#FF925C] group-hover:text-[#21182C] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={2.2}
              aria-hidden="true"
            />
          </button>
        </div>
      </header>

      {/* Responsive Single-Screen Hero Stage */}
      <main
        id="top"
        className="relative z-10 flex-1 flex items-center w-full max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-14 py-6 sm:py-10 lg:py-6 xl:py-0"
      >
        <div className="w-full max-w-2xl mx-auto lg:max-w-none grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-12 lg:gap-8 xl:gap-12 items-center">
          {/* Left Column: High-Contrast Typographic Statement */}
          <div className="lg:col-span-7 flex flex-col items-start min-w-0">
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...entranceTransition, delay: 0.04 }}
              className={`text-[11px] sm:text-xs tracking-[0.14em] uppercase text-[#FF925C] ${
                locale === 'km' ? 'font-khmer tracking-normal text-[13px]' : 'font-mono-brand'
              }`}
            >
              {copy.hero.eyebrowPrimary}
              <span className="mx-2 sm:mx-2.5 text-[#F5F1EA]/30" aria-hidden="true">
                /
              </span>
              <span className="text-[#F2B6CD]">{copy.hero.eyebrowSecondary}</span>
            </motion.p>

            <h1
              className={`mt-4 sm:mt-5 font-display font-bold text-[#F5F1EA] [text-wrap:balance] ${
                locale === 'km'
                  ? 'text-[clamp(1.9rem,6.5vw,3.75rem)] lg:text-[clamp(2.1rem,3.4vw,3.75rem)] leading-[1.32] tracking-normal'
                  : 'text-[clamp(2.35rem,8.2vw,3.5rem)] lg:text-[clamp(2.65rem,4.1vw,4.5rem)] leading-[1.0] tracking-[-0.036em]'
              }`}
            >
              <span className={locale === 'km' ? 'block hero-fade' : 'hero-line'}>
                <span className="block">{copy.hero.headlineLine1}</span>
              </span>
              <span className={locale === 'km' ? 'block hero-fade' : 'hero-line'}>
                <span className="block xl:whitespace-nowrap">{copy.hero.headlineLine2}</span>
              </span>
            </h1>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...entranceTransition, delay: 0.16 }}
              className={`mt-4 sm:mt-6 max-w-[54ch] text-[#F5F1EA]/78 ${
                locale === 'km'
                  ? 'text-[15px] sm:text-[17px] leading-[1.78]'
                  : 'text-[15px] sm:text-[17px] xl:text-[18px] leading-[1.62] tracking-[-0.006em]'
              }`}
            >
              {copy.hero.description}
            </motion.p>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...entranceTransition, delay: 0.22 }}
              className="mt-6 sm:mt-8 w-full"
            >
              <EarlyAccessForm
                inputRef={emailInputRef}
                copy={copy.earlyAccess}
              />
            </motion.div>

            {/* Concise 3-Column Startup Value Strip (Unboxed Typography) */}
            <motion.dl
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...entranceTransition, delay: 0.28 }}
              className="mt-7 sm:mt-9 pt-5 sm:pt-6 border-t border-[#F5F1EA]/12 w-full max-w-xl grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 xl:gap-6"
            >
              {copy.hero.pillars.map((pillar) => (
                <div key={pillar.index} className="min-w-0">
                  <dt className="text-xs font-mono-brand text-[#F5F1EA]/58">
                    {pillar.index} ·{' '}
                    <span className={locale === 'km' ? 'font-khmer' : ''}>
                      {pillar.label}
                    </span>
                  </dt>
                  <dd
                    className={`mt-1 sm:mt-1.5 text-[13px] font-medium leading-snug ${
                      pillar.accent ? 'text-[#F2B6CD]' : 'text-[#F5F1EA]'
                    }`}
                  >
                    {pillar.value}
                  </dd>
                </div>
              ))}
            </motion.dl>
          </div>

          {/* Right Column: Interactive Routing Star */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ ...entranceTransition, delay: 0.14 }}
            className="lg:col-span-5 flex justify-center lg:justify-end min-w-0"
          >
            <InteractiveRoutingStar
              activeMode={activeMode}
              onSelectMode={setActiveMode}
              onCycleMode={handleCycleMode}
              copy={copy.star}
            />
          </motion.div>
        </div>
      </main>

        <a
          href="#why"
          className="relative z-10 self-center mb-4 inline-flex items-center gap-1.5 text-xs font-mono-brand text-[#F5F1EA]/55 hover:text-[#FF925C] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF925C] rounded px-2 py-1"
        >
          {copy.content.learnMore}
          <span aria-hidden="true">↓</span>
        </a>
      </div>

      <Suspense fallback={<div aria-hidden="true" className="min-h-[60dvh]" />}>
        <ContentSections copy={copy} locale={locale} />
      </Suspense>

      {/* Quiet Centered Footer — Organized Brand, Year, Origin & Crucial Links */}
      <footer className="relative z-20 w-full max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-14 py-5 flex flex-col lg:flex-row items-center justify-center gap-y-2.5 lg:gap-x-6 text-xs text-[#F5F1EA]/65 text-center">
        <span
          aria-hidden="true"
          className="absolute top-0 inset-x-5 sm:inset-x-8 lg:inset-x-12 xl:inset-x-14 h-px bg-[#F5F1EA]/12"
        />
        <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
          <span className="font-khmer text-sm text-[#FF925C]" lang="km">
            {SITE_META.brandKhmer}
          </span>
          <span aria-hidden="true" className="text-[#F5F1EA]/30">
            ·
          </span>
          <span className="font-mono-brand text-[#F5F1EA]/85">
            © {currentYear} {SITE_META.brand}
          </span>
          <span aria-hidden="true" className="text-[#F5F1EA]/30">
            ·
          </span>
          <span>{copy.footer.origin}</span>
        </div>

        <span
          aria-hidden="true"
          className="hidden lg:inline-block h-3.5 w-px bg-[#F5F1EA]/15"
        />

        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center justify-center gap-x-4 sm:gap-x-5 gap-y-1.5"
        >
          <a
            href={pathFor(locale, 'about')}
            onClick={(event) => {
              event.preventDefault();
              setAboutOpen(true);
            }}
            className="inline-flex items-center min-h-[24px] hover:text-[#F5F1EA] transition-colors cursor-pointer whitespace-nowrap"
          >
            {copy.footer.about}
          </a>
          <span aria-hidden="true" className="text-[#F5F1EA]/25">
            ·
          </span>
          <a
            href={pathFor(locale, 'home')}
            onClick={(event) => {
              event.preventDefault();
              setAboutOpenState(false);
              syncUrl(locale, false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center min-h-[24px] hover:text-[#F5F1EA] transition-colors whitespace-nowrap"
          >
            {copy.footer.home}
          </a>
          <span aria-hidden="true" className="text-[#F5F1EA]/25">
            ·
          </span>
          <a href="#faq" className="inline-flex items-center min-h-[24px] hover:text-[#F5F1EA] transition-colors whitespace-nowrap">
            {copy.footer.faq}
          </a>
          <span aria-hidden="true" className="text-[#F5F1EA]/25">
            ·
          </span>
          <a
            href={pathFor(locale === 'en' ? 'km' : 'en', aboutOpen ? 'about' : 'home')}
            hrefLang={locale === 'en' ? 'km' : 'en'}
            onClick={(event) => {
              event.preventDefault();
              setLocale(locale === 'en' ? 'km' : 'en');
            }}
            className={`inline-flex items-center min-h-[24px] hover:text-[#F5F1EA] transition-colors whitespace-nowrap ${
              locale === 'en' ? 'font-khmer' : ''
            }`}
          >
            {locale === 'en' ? COPY.km.localeLabel : COPY.en.localeLabel}
          </a>
          <span aria-hidden="true" className="text-[#F5F1EA]/25">
            ·
          </span>
          <a
            href={SITE_META.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center min-h-[24px] hover:text-[#F5F1EA] transition-colors whitespace-nowrap"
          >
            {copy.footer.github}
          </a>
          <span aria-hidden="true" className="text-[#F5F1EA]/25">
            ·
          </span>
          <a
            href={`mailto:${SITE_META.email}`}
            className="inline-flex items-center min-h-[24px] font-mono-brand text-[#F5F1EA]/80 hover:text-[#FF925C] transition-colors whitespace-nowrap"
          >
            {SITE_META.email}
          </a>
        </nav>

        <span
          aria-hidden="true"
          className="hidden lg:inline-block h-3.5 w-px bg-[#F5F1EA]/15"
        />

        <nav
          aria-label={copy.footer.share}
          className="flex items-center justify-center gap-x-3"
        >
          <span>{copy.footer.share}:</span>
          {[
            ['LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`],
            ['X', `https://x.com/intent/post?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(getPageMeta(currentRoute).title)}`],
            ['Facebook', `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`],
          ].map(([label, href]) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center min-h-[24px] hover:text-[#F5F1EA] transition-colors whitespace-nowrap"
            >
              {label}
            </a>
          ))}
        </nav>
      </footer>

      {/* Editorial About & Contact Modals — chunks load on first open, then stay mounted for exit animations */}
      <Suspense fallback={null}>
        {(aboutOpen || aboutSeen) && (
          <AboutModal
            open={aboutOpen}
            onClose={() => setAboutOpen(false)}
            onPartnerClick={() => setContactOpen(true)}
            onRequestAccess={handleFocusEarlyAccess}
            copy={copy.about}
            locale={locale}
          />
        )}
        {(contactOpen || contactSeen) && (
          <ContactModal
            open={contactOpen}
            onClose={() => setContactOpen(false)}
            copy={copy.contact}
            emailErrors={copy.earlyAccess}
            locale={locale}
          />
        )}
      </Suspense>
    </div>
  );
}
