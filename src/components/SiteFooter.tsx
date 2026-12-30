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

function FooterWordmark() {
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
  }, [reducedMotion]);

  return (
    <div ref={stageRef} className="footer-wordmark" data-active={active || undefined}>
      <PhkayMark className="footer-wordmark-mark" focusable="false" />
      <span>Phkay</span>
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
            <h2 id="closing-title">{copy.footer.closingTitle}</h2>
          </section>

          <nav className="footer-nav" aria-label={copy.footer.navAria}>
            <div className="footer-cta-column">
              <span className="brand">Phkay</span>
              <p className="footer-cta-copy">
                {landingStatus === 'coming_soon'
                  ? copy.footer.comingSoon
                  : copy.footer.registerCopy}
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
              <a href="#about">{copy.footer.models}</a>
              <a href="#request-path">{copy.footer.requestPath}</a>
              <a href="#usage">{copy.footer.usageAndData}</a>
            </div>
            <div>
              <h3>{copy.footer.resources}</h3>
              <a href="#apis">{copy.footer.apiDocs}</a>
              <a href="#faq">{copy.footer.commonQuestions}</a>
            </div>
          </nav>
        </div>
      </div>
      <div className="footer-brand-section">
        <div className="footer-brand">
          <FooterWordmark />
        </div>
      </div>
      <div className="footer-bottom-shell">
        <div className="footer-bottom page-shell">
          <p>© {new Date().getFullYear()} Phkay</p>
          <nav className="footer-legal" aria-label={copy.footer.legalAria}>
            <a href="/terms/">{copy.footer.terms}</a>
            <a href="/privacy/">{copy.footer.privacy}</a>
            <a href="/acceptable-use/">{copy.footer.acceptableUse}</a>
            <a href={`mailto:${SITE_META.email}`}>{copy.footer.contact}</a>
          </nav>
          <p aria-hidden="true" />
        </div>
      </div>
    </footer>
  );
}
