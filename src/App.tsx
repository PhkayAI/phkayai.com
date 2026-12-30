import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Button } from '@/components/ui/button';
import { AgentStarMesh } from './components/AgentStarMesh';
import { AgenticTitle } from './components/AgenticTitle';
import { AgentTrace } from './components/AgentTrace';
import { ApiLanesSection } from './components/ApiLanesSection';
import { HeroStar3D } from './components/HeroStar3D';
import { EarlyAccessForm } from './components/EarlyAccessForm';
import { LandingAuthButton } from './components/LandingAuthButton';
import { PreflightSimulator } from './components/PreflightSimulator';
import {
  FEATURED_PROVIDERS,
  PhkayMark,
  ProviderIcon,
} from './components/ProviderIcons';
import { RequestPathSection } from './components/RequestPathSection';
import { SiteFooter } from './components/SiteFooter';
import { StarfieldCanvas } from './components/StarfieldCanvas';
import { UsageAndFaqSection } from './components/UsageAndFaqSection';
import { useLandingControls } from './hooks/useLandingControls';
import { usePrefersReducedMotion } from './lib/use-prefers-reduced-motion';
import { COPY } from './lib/i18n';
import { localizedPath, useLocale } from './lib/locale';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const landingStatus = useLandingControls();
  const { copy, locale, switchLocale } = useLocale();
  const otherLocale = locale === 'en' ? 'km' : 'en';
  const requestStackRef = useRef<HTMLDivElement | null>(null);
  const requestPinRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLElement | null>(null);
  const detailsRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  // GSAP stacking:
  // 1. Request Path pins while the title page slides over it and hides.
  // 2. The details page sits behind the title page and pins at the back while
  //    the title page scrolls away, then continues in normal flow.
  useEffect(() => {
    const stack = requestStackRef.current;
    const pin = requestPinRef.current;
    const title = titleRef.current;
    const details = detailsRef.current;
    if (!stack || !pin || !title || !details || prefersReducedMotion) return;

    const headerOffset = () => (window.matchMedia('(max-width: 680px)').matches ? 76 : 88);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: pin,
        start: () => `top ${headerOffset()}px`,
        endTrigger: title,
        end: () => 'top 0px',
        pin: true,
        pinSpacing: false,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onLeave: () => {
          pin.style.visibility = 'hidden';
        },
        onEnterBack: () => {
          pin.style.visibility = '';
        },
      });

      ScrollTrigger.create({
        trigger: details,
        start: () => `top ${headerOffset()}px`,
        end: () => `+=${Math.max(0, title.offsetHeight)}`,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        // Reserve the pin spacing before later pinned sections (Usage) measure.
        refreshPriority: 1,
      });
    }, stack);

    return () => {
      pin.style.visibility = '';
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  // The hero form and translated text can shift the usage cards after first paint.
  useEffect(() => {
    if (prefersReducedMotion) return;
    const refresh = () => ScrollTrigger.refresh();
    const raf = window.requestAnimationFrame(refresh);
    document.fonts?.addEventListener('loadingdone', refresh);
    return () => {
      window.cancelAnimationFrame(raf);
      document.fonts?.removeEventListener('loadingdone', refresh);
    };
  }, [landingStatus, locale, prefersReducedMotion]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header — exact original structure with properly sized shadcn Button */}
      <div className="site-header-shell">
        <div className="page-shell">
          <header className="site-header">
            <a className="brand" href="#" aria-label={copy.nav.homeAria}>
              <PhkayMark className="brand-mark" />
              <span>Phkay</span>
            </a>

            <nav className="site-nav" aria-label={copy.nav.mainNavAria}>
              <a href="#about">{copy.nav.models}</a>
              <a href="#apis">{copy.nav.api}</a>
              <a
                href={`${localizedPath(otherLocale, window.location.pathname)}${window.location.search}${window.location.hash}`}
                hrefLang={otherLocale}
                lang={otherLocale}
                aria-label={copy.switchLanguageAria}
                onClick={(event) => {
                  event.preventDefault();
                  switchLocale(otherLocale);
                }}
              >
                {COPY[otherLocale].localeLabel}
              </a>
              <LandingAuthButton
                status={landingStatus}
                action="signin"
                placement="header"
              />
            </nav>
          </header>
        </div>
      </div>

      <main>
        {/* Hero — exact original layout & typography with shadcn Buttons and interactive 3D star */}
        <section className="hero" aria-labelledby="hero-title">
          <StarfieldCanvas mode="hero" className="starfield" />

          <div className="hero-layout">
            <div className="hero-content">
              <h1 id="hero-title">
                {copy.hero.headlineLine1}{' '}
                <br />
                {copy.hero.headlinePrefix}
                <span>{copy.hero.headlineAccent}</span>
              </h1>
              <p className="hero-copy">{copy.hero.description}</p>

              <div className="hero-actions">
                {landingStatus === 'register' ? (
                  <LandingAuthButton
                    status={landingStatus}
                    action="signup"
                    placement="hero"
                  />
                ) : (
                  <EarlyAccessForm placement="hero" />
                )}
                <Button
                  variant="ghost"
                  size="lg"
                  nativeButton={false}
                  render={<a href="#apis" />}
                  className="px-4 font-medium text-foreground hover:bg-white/5 hover:text-foreground"
                >
                  {copy.hero.readApiDocs}
                </Button>
              </div>
            </div>

            <div className="runner-visual" aria-hidden="true" data-star-stage>
              <HeroStar3D />
            </div>

            <div
              className="provider-marquee"
              role="group"
              aria-label={copy.hero.providersAria}
            >
              <div className="provider-track">
                {[0, 1].map((dup) => (
                  <ul
                    key={dup}
                    aria-hidden={dup === 1 || undefined}
                    className="provider-list"
                  >
                    {FEATURED_PROVIDERS.map((p) => (
                      <li key={`${dup}-${p.key}`} className="provider-item">
                        <ProviderIcon
                          provider={p.key}
                          className={`provider-logo provider-logo-${p.key}`}
                        />
                        <span>{p.name}</span>
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Request Path pins while the title page slides over it */}
        <div className="request-agentic-stack" ref={requestStackRef}>
          <div className="request-pin" ref={requestPinRef}>
            {/* Request Path Section */}
            <RequestPathSection />
          </div>

          {/* Title-only full-bleed floating page */}
          <div className="agentic-title-track">
            <section
              ref={titleRef}
              className="agentic-title-panel"
              id="about"
              aria-labelledby="about-title"
            >
              <div className="agentic-title-inner">
                <AgenticTitle />
              </div>
            </section>
          </div>
        </div>

        {/* Detail rows sit behind the title page, pinned at the back until it passes */}
        <div
          ref={detailsRef}
          className={`agentic-details-track${prefersReducedMotion ? ' is-static' : ''}`}
        >
          <div className="about-shell agentic-details-shell">
            <div className="page-shell">
              <section
                className="about agentic agentic-details"
                aria-label={copy.agentic.sectionAria}
              >
              <div className="agentic-row model-row">
                <div className="agentic-copy">
                  <h3>{copy.agentic.rows.models.title}</h3>
                  <p>{copy.agentic.rows.models.body}</p>
                </div>
                <AgentStarMesh />
              </div>

              <div className="agentic-row guard-row">
                <div className="agentic-copy">
                  <h3>{copy.agentic.rows.guards.title}</h3>
                  <p>{copy.agentic.rows.guards.body}</p>
                </div>
                <PreflightSimulator />
              </div>

              <div className="agentic-row audit-row">
                <div className="agentic-copy">
                  <h3>{copy.agentic.rows.audit.title}</h3>
                  <p>{copy.agentic.rows.audit.body}</p>
                </div>
                <AgentTrace />
              </div>
              </section>
            </div>
          </div>
        </div>

        {/* Native API Lanes Section */}
        <ApiLanesSection />

        {/* Usage Controls & FAQ Accordion */}
        <UsageAndFaqSection />
      </main>

      <SiteFooter landingStatus={landingStatus} />
    </div>
  );
}
