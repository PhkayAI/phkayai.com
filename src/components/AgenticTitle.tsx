import { useEffect, useRef, type CSSProperties } from 'react';
import { LocalizedText } from './LocalizedText';
import { usePrefersReducedMotion } from '@/src/lib/use-prefers-reduced-motion';
import { CodeRevealBackground } from './CodeRevealBackground';
import { ParticleLogo } from './ParticleLogo';

// The square coordinate system lets the same paths run vertically on phones.
const threads = Array.from({ length: 31 }, (_, index) => {
  const spread = (index - 15) * 28;
  const y = 500 + spread;
  const bend = 270 + 68 * Math.sin(index / 5);
  return `M0 ${y} C${bend} ${y} ${500 - bend} 500 500 500 S${1000 - bend} ${1000 - y} 1000 ${1000 - y}`;
});

// Brand palette shared with the hero starfield and provider accents.
const TRAFFIC_COLORS = [
  '#fff2e4', // spark cream
  '#ffb996', // petal
  '#ff925c', // ember
  '#f7b7cc', // brand pink
  '#8fb2ff', // cool starlight
  '#f5f1ea', // warm white
];

function trafficColor(index: number): string {
  const value = Math.abs(Math.sin((index + 1) * 12.9898) * 43758.5453) % 1;
  if (value < 0.28) return TRAFFIC_COLORS[2];
  if (value < 0.54) return TRAFFIC_COLORS[1];
  if (value < 0.74) return TRAFFIC_COLORS[0];
  if (value < 0.89) return TRAFFIC_COLORS[3];
  if (value < 0.96) return TRAFFIC_COLORS[4];
  return TRAFFIC_COLORS[5];
}

function GatewayArt() {
  return (
    <div className="agentic-art" aria-hidden="true">
      <CodeRevealBackground />
      <svg className="agentic-flow" viewBox="0 0 1000 1000" preserveAspectRatio="none">
        <g>
          {threads.map(path => <path key={path} className="agentic-thread" d={path} />)}
          {threads.map((path, i) => (
            <path
              key={path}
              className="agentic-pulse"
              d={path}
              style={
                {
                  animationDelay: `-${i * 1.37}s`,
                  '--pulse-color': trafficColor(i),
                } as CSSProperties
              }
            />
          ))}
        </g>
      </svg>
      <div className="agentic-core"><ParticleLogo /></div>
    </div>
  );
}

export function AgenticTitle() {
  const heading = useRef<HTMLHeadingElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  // Resolve direct links after the fonts above the panel have settled.
  useEffect(() => {
    if (window.location.hash !== '#about') return;
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (cancelled) return;
      if (window.location.hash === '#about' && window.scrollY === 0) {
        heading.current?.closest('#about')?.scrollIntoView({ behavior: 'instant' });
      }
    });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const element = heading.current;
    if (!element || reducedMotion || typeof IntersectionObserver === 'undefined') return;

    // The full title stays readable even before the entrance animation runs.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      element.animate([{ opacity: 0.5 }, { opacity: 1 }], {
        duration: 400,
        easing: 'ease-out',
      });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [reducedMotion]);

  return (
    <>
      <h2 id="about-title" ref={heading} className="agentic-title">
        <LocalizedText>{({ agentic }) => (
          <>
            {agentic.titleLine1}{' '}<br />
            {agentic.titlePrefix}<span className="agentic-title-accent">{agentic.titleAccent}</span>
          </>
        )}</LocalizedText>
      </h2>
      <GatewayArt />
    </>
  );
}
