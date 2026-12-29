import { useEffect, useRef, useState } from 'react';
import type { LandingStatus } from '../lib/landingControls';
import { usePrefersReducedMotion } from '../lib/use-prefers-reduced-motion';
import { CursorStarfield } from './CursorStarfield';
import { LandingAuthButton } from './LandingAuthButton';
import { mountHeroStar } from './hero-star/hero-star';
import { createWordmarkCloud } from './hero-star/wordmark-cloud';
import { PhkayMark } from './ProviderIcons';
import { StarfieldCanvas } from './StarfieldCanvas';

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
  return (
    <footer className="site-footer" id="docs">
      <CursorStarfield />
      <StarfieldCanvas mode="closing" className="closing-starfield" />
      <div className="footer-upper">
        <div className="footer-main page-shell">
          <section className="closing-cta" aria-labelledby="closing-title">
            <h2 id="closing-title">Ready to connect your first model?</h2>
          </section>

          <nav className="footer-nav" aria-label="Footer">
            <div className="footer-cta-column">
              <span className="brand">Phkay</span>
              <p className="footer-cta-copy">
                {landingStatus === 'coming_soon'
                  ? 'Phkay will be available soon.'
                  : 'Create an account, set up a workspace, then issue a scoped key.'}
              </p>
              <LandingAuthButton
                status={landingStatus}
                action="signup"
                placement="footer"
              />
            </div>
            <div>
              <h3>Platform</h3>
              <a href="#about">Models</a>
              <a href="#request-path">Request path</a>
              <a href="#usage">Usage and data</a>
            </div>
            <div>
              <h3>Resources</h3>
              <a href="#apis">API documentation</a>
              <a href="#faq">Common questions</a>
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
          <p>© 2026 Phkay</p>
          <div className="footer-legal">
            <span>Term</span>
            <span>Privacy</span>
          </div>
          <p aria-hidden="true" />
        </div>
      </div>
    </footer>
  );
}
