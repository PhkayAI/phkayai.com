import { useEffect, useRef, useState } from 'react';
import type { LandingStatus } from '../lib/landingControls';
import { usePrefersReducedMotion } from '../lib/use-prefers-reduced-motion';
import { CursorStarfield } from './CursorStarfield';
import { EarlyAccessForm } from './EarlyAccessForm';
import { LandingAuthButton } from './LandingAuthButton';
import { SITE_META } from '../lib/i18n';
import { mountHeroStar } from './hero-star/hero-star';
import { createWordmarkCloud } from './hero-star/wordmark-cloud';
import { PhkayMark } from './ProviderIcons';
import { StarfieldCanvas } from './StarfieldCanvas';
import { useLocale } from '../lib/locale';
import { LocalizedText } from './LocalizedText';

function FooterWordmark({ brand }: { brand: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas || reducedMotion) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      await document.fonts.ready;
      if (disposed) return;
      const wordmark = createWordmarkCloud(stage);
      if (!wordmark) return;
      setActive(true);
      cleanup = mountHeroStar(stage, canvas, {
        wordmark,
        draggable: false,
        tilt: false,
        draggingClass: 'is-dragging',
        gatherMs: 620,
        onFallback: () => setActive(false),
      });
    }, { rootMargin: '200px' });
    observer.observe(stage);
    return () => {
      disposed = true;
      observer.disconnect();
      cleanup?.();
      setActive(false);
    };
  }, [reducedMotion, brand]);

  return (
    <div ref={stageRef} className="footer-wordmark" data-active={active || undefined}>
      <PhkayMark className="footer-wordmark-mark" focusable="false" />
      <span>{brand}</span>
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
}

export function SiteFooter({ landingStatus }: { landingStatus: LandingStatus }) {
  const { copy } = useLocale();
  return (
    <footer className="site-footer" id="docs">
      <CursorStarfield />
      <StarfieldCanvas mode="closing" className="closing-starfield" />
      <div className="footer-upper">
        <div className="footer-main page-shell">
          <section className="closing-cta" aria-labelledby="closing-title">
            <h2 id="closing-title"><LocalizedText>{c => c.footer.closingTitle}</LocalizedText></h2>
          </section>

          <nav className="footer-nav" aria-label={copy.footer.navAria}>
            <div className="footer-cta-column">
              <span className="brand">{copy.brand}</span>
              <p className="footer-cta-copy">
                <LocalizedText>{({ footer }) => landingStatus === 'coming_soon'
                  ? footer.comingSoon
                  : footer.registerCopy}</LocalizedText>
              </p>
              {landingStatus === 'register' ? (
                <LandingAuthButton
                  status={landingStatus}
                  action="signup"
                  placement="footer"
                />
              ) : (
                <EarlyAccessForm placement="footer" />
              )}
            </div>
            <div>
              <h3>{copy.footer.platform}</h3>
              <a href="#about"><LocalizedText>{c => c.footer.models}</LocalizedText></a>
              <a href="#request-path"><LocalizedText>{c => c.footer.requestPath}</LocalizedText></a>
              <a href="#usage"><LocalizedText>{c => c.footer.usageAndData}</LocalizedText></a>
            </div>
            <div>
              <h3>{copy.footer.resources}</h3>
              <a href="#apis"><LocalizedText>{c => c.footer.apiDocs}</LocalizedText></a>
              <a href="#faq"><LocalizedText>{c => c.footer.commonQuestions}</LocalizedText></a>
            </div>
          </nav>
        </div>
      </div>
      <div className="footer-brand-section">
        <div className="footer-brand">
          <FooterWordmark brand={copy.brand} />
        </div>
      </div>
      <div className="footer-bottom-shell">
        <div className="footer-bottom page-shell">
          <p>© {new Date().getFullYear()} {copy.brand}</p>
          <nav className="footer-legal" aria-label={copy.footer.legalAria}>
            <a href="/terms/"><LocalizedText>{c => c.footer.terms}</LocalizedText></a>
            <a href="/privacy/"><LocalizedText>{c => c.footer.privacy}</LocalizedText></a>
            <a href="/acceptable-use/"><LocalizedText>{c => c.footer.acceptableUse}</LocalizedText></a>
            <a href={`mailto:${SITE_META.email}`}><LocalizedText>{c => c.footer.contact}</LocalizedText></a>
          </nav>
          <p aria-hidden="true" />
        </div>
      </div>
    </footer>
  );
}
