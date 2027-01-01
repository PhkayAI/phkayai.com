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
import { LocalizedText } from './components/LocalizedText';
import { NotificationBar } from './components/NotificationBar';
import { PreflightSimulator } from './components/PreflightSimulator';
import { FEATURED_PROVIDERS, ProviderIcon } from './components/ProviderIcons';
import { RequestPathSection } from './components/RequestPathSection';
import { ScrollMorphNavbar } from './components/ScrollMorphNavbar';
import { SiteFooter } from './components/SiteFooter';
import { StarfieldCanvas } from './components/StarfieldCanvas';
import { TopModelsSection } from './components/TopModelsSection';
import { UsageAndFaqSection } from './components/UsageAndFaqSection';
import { useLandingControls } from './hooks/useLandingControls';
import { usePrefersReducedMotion } from './lib/use-prefers-reduced-motion';
import { useLocale } from './lib/locale';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const landingStatus = useLandingControls();
  const { copy, locale } = useLocale();
  const requestStackRef = useRef<HTMLDivElement | null>(null);
  const requestPinRef = useRef<HTMLDivElement | null>(null);
  const underlayPagesRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLElement | null>(null);
  const detailsRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  // GSAP stacking:
  // 1. Request Path and Top Models share the pinned base layer. Scrolling moves
  //    Top Models up beneath the header, then the title page floats over it
  //    and hides the pinned base.
  // 2. The details page sits behind the title page and pins at the back while
  //    the title page scrolls away, then continues in normal flow.
  useEffect(() => {
    const stack = requestStackRef.current;
    const pin = requestPinRef.current;
    const pages = underlayPagesRef.current;
    const title = titleRef.current;
    const details = detailsRef.current;
    if (!stack || !pin || !pages || !title || !details || prefersReducedMotion) return;

    const headerOffset = () => (window.matchMedia('(max-width: 680px)').matches ? 76 : 88);
    const requestPageHeight = () =>
      pages.querySelector<HTMLElement>('[data-underlay-page="request-path"]')?.offsetHeight ?? 0;

    const ctx = gsap.context(() => {
      const syncPages = (self: ScrollTrigger) => {
        const shift = requestPageHeight();
        const travel = Math.min(Math.max(0, self.progress * (self.end - self.start)), shift);
        pages.style.transform = `translate3d(0, ${-travel}px, 0)`;
      };

      const baseTrigger = ScrollTrigger.create({
        trigger: pin,
        start: () => `top ${headerOffset()}px`,
        endTrigger: title,
        end: 'top top',
        pin: true,
        pinSpacing: false,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onRefresh: syncPages,
        onUpdate: syncPages,
        onLeave: () => {
          pin.style.visibility = 'hidden';
        },
        onEnterBack: (self) => {
          pin.style.visibility = '';
          syncPages(self);
        },
      });
      syncPages(baseTrigger);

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
      ctx.revert();
      pin.style.visibility = '';
      pages.style.transform = '';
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
      <NotificationBar />

      <div className="site-header">
        {/* Scroll Morph Navbar — original header that folds into a floating glass pill */}
        <ScrollMorphNavbar />
      </div>

      <main>
        {/* Hero — exact original layout & typography with shadcn Buttons and interactive 3D star */}
        <section className="hero" aria-labelledby="hero-title">
          <StarfieldCanvas mode="hero" className="starfield" />

          <div className="hero-layout">
            <div className="hero-content">
              <h1 id="hero-title">
                <LocalizedText>{({ hero }) => (
                  <>
                    {hero.headlineLine1}{' '}<br />
                    {hero.headlinePrefix}<span className="hero-accent">{hero.headlineAccent}</span>
                  </>
                )}</LocalizedText>
              </h1>
              <p className="hero-copy"><LocalizedText>{c => c.hero.description}</LocalizedText></p>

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

        {/* Request Path and Top Models share the base layer beneath the title page */}
        <div
          className={`request-agentic-stack${prefersReducedMotion ? ' is-static' : ''}`}
          ref={requestStackRef}
        >
          <div className="request-pin" ref={requestPinRef}>
            <div className="request-underlay-stage">
              <div className="request-underlay-pages" ref={underlayPagesRef}>
                <div className="request-underlay-page" data-underlay-page="request-path">
                  <RequestPathSection />
                </div>
                <div className="request-underlay-page" data-underlay-page="top-models">
                  <TopModelsSection />
                </div>
              </div>
            </div>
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
                  <h3><LocalizedText>{c => c.agentic.rows.models.title}</LocalizedText></h3>
                  <p><LocalizedText>{c => c.agentic.rows.models.body}</LocalizedText></p>
                </div>
                <AgentStarMesh />
              </div>

              <div className="agentic-row guard-row">
                <div className="agentic-copy">
                  <h3><LocalizedText>{c => c.agentic.rows.guards.title}</LocalizedText></h3>
                  <p><LocalizedText>{c => c.agentic.rows.guards.body}</LocalizedText></p>
                </div>
                <PreflightSimulator />
              </div>

              <div className="agentic-row audit-row">
                <div className="agentic-copy">
                  <h3><LocalizedText>{c => c.agentic.rows.audit.title}</LocalizedText></h3>
                  <p><LocalizedText>{c => c.agentic.rows.audit.body}</LocalizedText></p>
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
