import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Button } from '@/components/ui/button';
import { AgentStarMesh } from './components/AgentStarMesh';
import { AgenticTitle } from './components/AgenticTitle';
import { AgentTrace } from './components/AgentTrace';
import { ApiLanesSection } from './components/ApiLanesSection';
import { HeroStar3D } from './components/HeroStar3D';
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

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const landingStatus = useLandingControls();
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
        end: () => `top ${headerOffset()}px`,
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

    const refresh = () => ScrollTrigger.refresh();
    const raf = window.requestAnimationFrame(refresh);
    if (document.fonts?.ready) {
      document.fonts.ready.then(refresh).catch(() => {});
    }
    return () => {
      window.cancelAnimationFrame(raf);
      pin.style.visibility = '';
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header — exact original structure with properly sized shadcn Button */}
      <div className="site-header-shell">
        <div className="page-shell">
          <header className="site-header">
            <a className="brand" href="#" aria-label="Phkay home">
              <PhkayMark className="brand-mark" />
              <span>Phkay</span>
            </a>

            <nav className="site-nav" aria-label="Main navigation">
              <a href="#about">Models</a>
              <a href="#docs">Pricing</a>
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
                One API.{' '}
                <br />
                More ways <span>to build.</span>
              </h1>
              <p className="hero-copy">
                Phkay connects teams and products to leading AI models through a
                single, reliable platform—optimizing speed, cost, and uptime as
                your business scales.
              </p>

              <div className="hero-actions">
                <LandingAuthButton
                  status={landingStatus}
                  action="signup"
                  placement="hero"
                />
                <Button
                  variant="ghost"
                  size="lg"
                  nativeButton={false}
                  render={<a href="#apis" />}
                  className="px-4 font-medium text-foreground hover:bg-white/5 hover:text-foreground"
                >
                  Read API docs
                </Button>
              </div>
            </div>

            <div className="runner-visual" aria-hidden="true" data-star-stage>
              <HeroStar3D />
            </div>

            <div
              className="provider-marquee"
              role="group"
              aria-label="Featured AI providers"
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
                aria-label="Agentic platform details"
              >
              <div className="agentic-row model-row">
                <div className="agentic-copy">
                  <h3>One gateway for <span className="whitespace-nowrap">multi-model</span> agents</h3>
                  <p>
                    Choose an agent role to see which model handles the
                    task and how Phkay routes it through one gateway.
                  </p>
                </div>
                <AgentStarMesh />
              </div>

              <div className="agentic-row guard-row">
                <div className="agentic-copy">
                  <h3>Enforce spend and scope before execution</h3>
                  <p>
                    Adjust the safeguards to see which requests Phkay
                    blocks before calling a model.
                  </p>
                </div>
                <PreflightSimulator />
              </div>

              <div className="agentic-row audit-row">
                <div className="agentic-copy">
                  <h3>Audit every tool call, store zero prompts</h3>
                  <p>
                    Track timing, tokens, and cost from the first access
                    check to the final response. Prompt content stays out of the trace.
                  </p>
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
