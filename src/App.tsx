import { AgentStarMesh } from './components/AgentStarMesh';
import { AgenticTitle } from './components/AgenticTitle';
import { ApiLanesSection } from './components/ApiLanesSection';
import { HeroStar3D } from './components/HeroStar3D';
import { EarlyAccessForm } from './components/EarlyAccessForm';
import { GetStartedButton } from './components/GetStartedButton';
import { LocalizedText } from './components/LocalizedText';
import { NotificationBar } from './components/NotificationBar';
import { PreflightSimulator } from './components/PreflightSimulator';
import { FEATURED_PROVIDERS, ProviderIcon } from './components/ProviderIcons';
import { RequestPathSection } from './components/RequestPathSection';
import { RequestTrace } from './components/RequestTrace';
import { ScrollMorphNavbar } from './components/ScrollMorphNavbar';
import { SiteFooter } from './components/SiteFooter';
import { StarfieldCanvas } from './components/StarfieldCanvas';
import { UsageAndFaqSection } from './components/UsageAndFaqSection';
import { useLandingControls } from './hooks/useLandingControls';
import { buildConsoleAuthUrl } from './lib/landingControls';
import { useLocale } from './lib/locale';

export default function App() {
  const landingStatus = useLandingControls();
  // Null until the console accepts sign-ups. Every call to action then leads to the early access form.
  const signupUrl =
    landingStatus === 'register'
      ? buildConsoleAuthUrl('signup', import.meta.env.VITE_CONSOLE_ORIGIN, import.meta.env.PROD)
      : null;
  const { copy } = useLocale();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <NotificationBar signupUrl={signupUrl} />

      <div className="site-header">
        {/* Scroll Morph Navbar — original header that folds into a floating glass pill */}
        <ScrollMorphNavbar signupUrl={signupUrl} />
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
                {signupUrl ? (
                  <GetStartedButton href={signupUrl} />
                ) : (
                  <EarlyAccessForm placement="hero" />
                )}
                <a className="hero-link" href="#apis">{copy.hero.viewApi}</a>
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

        <RequestPathSection />

        <section className="agentic-title-panel" id="about" aria-labelledby="about-title">
          <div className="agentic-title-inner">
            <AgenticTitle />
          </div>
        </section>

        <div className="about-shell">
          <div className="page-shell">
            <section className="about agentic-details" aria-label={copy.agentic.sectionAria}>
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
                <RequestTrace />
              </div>
            </section>
          </div>
        </div>

        {/* Native API Lanes Section */}
        <ApiLanesSection />

        {/* Usage Controls & FAQ Accordion */}
        <UsageAndFaqSection />
      </main>

      <SiteFooter signupUrl={signupUrl} />
    </div>
  );
}
