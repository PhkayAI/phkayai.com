import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import { COPY, type Locale } from '../lib/i18n';
import { buildConsoleAuthUrl, type LandingStatus } from '../lib/landingControls';
import { localizedPath, useLocale } from '../lib/locale';
import { opticalPaddingStyle, useOpticalTextShift } from '../hooks/useOpticalTextShift';
import { usePrefersReducedMotion } from '../lib/use-prefers-reduced-motion';
import { PhkayMark } from './ProviderIcons';
import './ScrollMorphNavbar.css';

// Compact pill defaults from the Framer "Scroll Morph Navbar" (Menu Only) demo.
const NAV_HEIGHT = 88;
const COMPACT_HEIGHT = 64;
const FLOAT_OFFSET = 20;
const MAX_WIDTH = 1200;
const BREAKPOINT = 810;
const NARROW_BREAKPOINT = 680;
const ROW_HEIGHT = 44;

// The original header stays unchanged until this scroll offset is reached.
const SCROLL_OFFSET = 120;
const SCROLL_HYSTERESIS = 24;

// Fixed compact-pill slots so switching language (or auth state) never
// resizes the pill or shifts its items. Each slot fits the widest label with
// comfortable side padding; the CTA uses a minimum width instead of hugging
// its label.
const COMPACT_LINK_MIN_WIDTHS: Record<string, number> = {
  about: 96,
  apis: 68,
  locale: 64,
};
const COMPACT_LINK_FALLBACK_WIDTH = 72;
const COMPACT_CTA_MIN_WIDTH = 152;

interface NavLink {
  key: string;
  label: string;
  alternateLabel: string;
  href: string;
  sectionId?: string;
  locale?: Locale;
}

interface Sizes {
  root: number;
}

interface Metrics {
  topLabels: number[];
  compactLabels: number[];
  topBrandText: number;
  compactBrandText: number;
  topCtaText: number;
  compactCtaText: number;
}

const EMPTY_METRICS: Metrics = {
  topLabels: [],
  compactLabels: [],
  topBrandText: 0,
  compactBrandText: 0,
  topCtaText: 0,
  compactCtaText: 0,
};

function normalizePath(pathname: string): string {
  return pathname.replace(/\/$/, '') || '/';
}

function getSectionId(href?: string | null): string | null {
  if (!href || typeof window === 'undefined') return null;
  const hashIndex = href.indexOf('#');
  if (hashIndex < 0) return null;
  let id = '';
  try {
    id = decodeURIComponent(href.slice(hashIndex + 1));
  } catch {
    id = href.slice(hashIndex + 1);
  }
  if (!id) return null;
  try {
    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin) return null;
    const samePath = normalizePath(url.pathname) === normalizePath(window.location.pathname);
    return samePath || document.getElementById(id) ? id : null;
  } catch {
    return document.getElementById(id) ? id : null;
  }
}

function translate(x: number, y: number): string {
  return `translate3d(${x}px, ${y}px, 0)`;
}

// Width of the original .page-shell at a given viewport width.
function pageShellWidth(viewportWidth: number): number {
  if (viewportWidth <= NARROW_BREAKPOINT) {
    return Math.min(viewportWidth - 36, 520);
  }
  if (viewportWidth <= 1024) {
    return viewportWidth - 48;
  }
  return viewportWidth * 0.8;
}

function MorphCta({
  placement,
  label,
  href,
  disabled,
  onNavigate,
}: {
  placement: 'bar' | 'menu';
  label: string;
  href: string | null;
  disabled: boolean;
  onNavigate?: () => void;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const shift = useOpticalTextShift(ref, [label, placement]);
  const setRef = (node: HTMLElement | null) => {
    ref.current = node;
  };
  const className = `smn-cta${placement === 'menu' ? ' smn-cta-full' : ''}${
    disabled ? ' is-disabled' : ''
  }`;
  const style = opticalPaddingStyle(shift);
  const content = (
    <>
      <span aria-hidden="true" className="smn-cta-glow" />
      <span className="smn-cta-label">{label}</span>
    </>
  );

  if (href) {
    return (
      <a ref={setRef} className={className} href={href} style={style} onClick={onNavigate}>
        {content}
      </a>
    );
  }
  return (
    <button ref={setRef} type="button" className={className} disabled style={style}>
      {content}
    </button>
  );
}

export function ScrollMorphNavbar({ landingStatus }: { landingStatus: LandingStatus }) {
  const reducedMotion = usePrefersReducedMotion();
  const { copy, locale, switchLocale } = useLocale();
  const otherLocale: Locale = locale === 'en' ? 'km' : 'en';
  const localeHref =
    typeof window === 'undefined'
      ? localizedPath(otherLocale, '/')
      : `${localizedPath(otherLocale, window.location.pathname)}${window.location.search}${window.location.hash}`;

  const links = useMemo<NavLink[]>(
    () => [
      {
        key: 'about',
        label: copy.nav.models,
        alternateLabel: COPY[otherLocale].nav.models,
        href: '#about',
        sectionId: 'about',
      },
      {
        key: 'apis',
        label: copy.nav.api,
        alternateLabel: COPY[otherLocale].nav.api,
        href: '#apis',
        sectionId: 'apis',
      },
      {
        key: 'locale',
        label: COPY[otherLocale].localeLabel,
        alternateLabel: copy.localeLabel,
        href: localeHref,
        locale: otherLocale,
      },
    ],
    [copy, localeHref, otherLocale],
  );
  const linksKey = useMemo(
    () => links.map((link) => `${link.key}|${link.label}|${link.href}`).join(','),
    [links],
  );

  const cta = useMemo(() => {
    if (landingStatus === 'register') {
      const href = buildConsoleAuthUrl(
        'signin',
        import.meta.env.VITE_CONSOLE_ORIGIN,
        import.meta.env.PROD,
      );
      return { label: copy.nav.signIn, href, disabled: !href };
    }
    return { label: copy.nav.comingSoon, href: null, disabled: true };
  }, [landingStatus, copy]);

  const alternateCta = landingStatus === 'register'
    ? COPY[otherLocale].nav.signIn
    : COPY[otherLocale].nav.comingSoon;

  const rootRef = useRef<HTMLDivElement | null>(null);

  // Hidden measurement nodes for both the original header and the compact pill.
  const measureBrandTopRef = useRef<HTMLSpanElement | null>(null);
  const measureBrandCompactRef = useRef<HTMLSpanElement | null>(null);
  const measureLinkTopRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const measureLinkCompactRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const measureCtaTopRef = useRef<HTMLSpanElement | null>(null);
  const measureCtaCompactRef = useRef<HTMLSpanElement | null>(null);

  const rootWidthRef = useRef(0);
  const metricsRef = useRef<Metrics>(EMPTY_METRICS);
  const resizeTimerRef = useRef<number | null>(null);

  const [sizes, setSizes] = useState<Sizes>({ root: 0 });
  const [metrics, setMetrics] = useState<Metrics>(EMPTY_METRICS);
  const [resizing, setResizing] = useState(false);
  const [transitionsOn, setTransitionsOn] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState(-1);

  const [menuOpen, setMenuOpen] = useState(false);
  const [panelMounted, setPanelMounted] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const panelMountedRef = useRef(false);
  const panelTimerRef = useRef<number | null>(null);

  const markResizing = () => {
    setResizing(true);
    if (resizeTimerRef.current !== null) {
      window.clearTimeout(resizeTimerRef.current);
    }
    resizeTimerRef.current = window.setTimeout(() => {
      resizeTimerRef.current = null;
      setResizing(false);
    }, 200);
  };

  // Track the root width (drives the 810px menu breakpoint and 680px header breakpoint).
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const update = () => {
      const width = root.offsetWidth;
      if (rootWidthRef.current === width) return;
      if (rootWidthRef.current > 0) markResizing();
      rootWidthRef.current = width;
      setSizes({ root: width });
    };
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(update);
    observer.observe(root);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rootW = sizes.root;
  const isMobile = rootW > 0 && rootW < BREAKPOINT;
  const narrow = rootW > 0 && rootW <= NARROW_BREAKPOINT;

  // Measure hidden spans for both canonical layouts.
  useLayoutEffect(() => {
    const read = (el: HTMLElement | null | undefined) =>
      el ? el.getBoundingClientRect().width : 0;

    const measure = () => {
      const next: Metrics = {
        topLabels: links.map((_, index) => read(measureLinkTopRefs.current[index])),
        compactLabels: links.map((_, index) =>
          read(measureLinkCompactRefs.current[index]),
        ),
        topBrandText: read(measureBrandTopRef.current),
        compactBrandText: read(measureBrandCompactRef.current),
        topCtaText: read(measureCtaTopRef.current),
        compactCtaText: read(measureCtaCompactRef.current),
      };
      const prev = metricsRef.current;
      if (
        prev.topBrandText === next.topBrandText &&
        prev.compactBrandText === next.compactBrandText &&
        prev.topCtaText === next.topCtaText &&
        prev.compactCtaText === next.compactCtaText &&
        prev.topLabels.length === next.topLabels.length &&
        prev.topLabels.every((w, i) => w === next.topLabels[i]) &&
        prev.compactLabels.length === next.compactLabels.length &&
        prev.compactLabels.every((w, i) => w === next.compactLabels[i])
      ) {
        return;
      }
      if (rootWidthRef.current > 0) markResizing();
      metricsRef.current = next;
      setMetrics(next);
    };

    measure();
    if (document.fonts?.ready) {
      document.fonts.ready.then(measure).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rootW, narrow, cta.label, linksKey]);

  // Enable morph transitions only after the first measurement frame.
  useEffect(() => {
    if (transitionsOn || rootW === 0) return;
    const raf = window.requestAnimationFrame(() => setTransitionsOn(true));
    return () => window.cancelAnimationFrame(raf);
  }, [rootW, transitionsOn]);

  // Compaction state with hysteresis: morph after SCROLL_OFFSET, revert below offset - 24.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = Math.max(0, window.scrollY);
      setScrolled((prev) => {
        let next = prev;
        if (!prev && y > SCROLL_OFFSET) next = true;
        else if (prev && y < Math.max(0, SCROLL_OFFSET - SCROLL_HYSTERESIS)) next = false;
        return next === prev ? prev : next;
      });
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  // Scrollspy: section under 40% of the viewport is the active one.
  useEffect(() => {
    const sectionLinks = links
      .map((link, index) => ({ id: link.sectionId ?? null, index }))
      .filter((item): item is { id: string; index: number } => Boolean(item.id));
    if (!sectionLinks.length) {
      setActiveSection(-1);
      return;
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.4;
      let active = -1;
      let lastValid = -1;
      sectionLinks.forEach(({ id, index }) => {
        const el = document.getElementById(id);
        if (!el) return;
        lastValid = index;
        const rect = el.getBoundingClientRect();
        if (rect.top <= line && rect.bottom > line) active = index;
      });
      const doc = document.documentElement;
      if (
        lastValid >= 0 &&
        window.innerHeight + window.scrollY >= doc.scrollHeight - 2
      ) {
        active = lastValid;
      }
      setActiveSection((prev) => (prev === active ? prev : active));
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linksKey]);

  // Close + reset the mobile menu whenever we leave the mobile breakpoint.
  useEffect(() => {
    if (isMobile) return;
    if (panelTimerRef.current !== null) {
      window.clearTimeout(panelTimerRef.current);
      panelTimerRef.current = null;
    }
    panelMountedRef.current = false;
    setMenuOpen(false);
    setPanelOpen(false);
    setPanelMounted(false);
  }, [isMobile]);

  // Mobile menu mount / exit choreography (AnimatePresence equivalent).
  useEffect(() => {
    if (panelTimerRef.current !== null) {
      window.clearTimeout(panelTimerRef.current);
      panelTimerRef.current = null;
    }

    if (menuOpen) {
      if (!isMobile) return;
      if (!panelMountedRef.current) {
        panelMountedRef.current = true;
        setPanelMounted(true);
        setPanelOpen(false);
      }
      if (reducedMotion) {
        setPanelOpen(true);
        return;
      }
      let raf2 = 0;
      const raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => setPanelOpen(true));
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        window.cancelAnimationFrame(raf2);
      };
    }

    if (!panelMountedRef.current) return;
    setPanelOpen(false);
    if (reducedMotion) {
      panelMountedRef.current = false;
      setPanelMounted(false);
      return;
    }
    panelTimerRef.current = window.setTimeout(() => {
      panelTimerRef.current = null;
      panelMountedRef.current = false;
      setPanelMounted(false);
    }, 380);
    return () => {
      if (panelTimerRef.current !== null) {
        window.clearTimeout(panelTimerRef.current);
        panelTimerRef.current = null;
      }
    };
  }, [menuOpen, isMobile, reducedMotion]);

  // Escape / outside pointerdown closes the mobile menu.
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      const root = rootRef.current;
      if (root && !root.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [menuOpen]);

  useEffect(
    () => () => {
      if (panelTimerRef.current !== null) window.clearTimeout(panelTimerRef.current);
      if (resizeTimerRef.current !== null) window.clearTimeout(resizeTimerRef.current);
    },
    [],
  );

  const animated = transitionsOn && !reducedMotion && !resizing;
  const menuForcesMorph = menuOpen && isMobile;
  const morphed = scrolled || menuForcesMorph;

  // ---- Geometry -------------------------------------------------------------
  // Original header (pre-scroll) metrics.
  const topH = narrow ? 76 : NAV_HEIGHT;
  const shellW = rootW > 0 ? pageShellWidth(rootW) : 0;
  const shellX = (rootW - shellW) / 2;
  const headerPad = narrow ? 12 : 24;
  const topGap = narrow
    ? Math.min(18, Math.max(10, (rootW * 3) / 100))
    : Math.min(36, Math.max(18, (rootW * 3) / 100));
  const topRowY = topH / 2 - ROW_HEIGHT / 2;
  const rightEdge = shellX + shellW - headerPad;

  const ctaWTop = metrics.topCtaText + 34;
  const groupWTop =
    metrics.topLabels.reduce((sum, width) => sum + width, 0) +
    topGap * Math.max(0, links.length - 1);

  const logoXTop = shellX + headerPad;
  const linksXTop = rightEdge - ctaWTop - topGap - groupWTop;
  const ctaXTop = rightEdge - ctaWTop;

  // On very narrow phones the full top row (brand + links + CTA) cannot fit.
  // Fall back to brand + burger there; the menu carries the links and CTA.
  const topBrandW =
    (narrow ? 26 + 8 : 30 + 11) + metrics.topBrandText;
  const topCompact =
    isMobile &&
    metrics.topCtaText > 0 &&
    groupWTop + 2 * topGap + ctaWTop > rightEdge - (logoXTop + topBrandW);

  // Compact pill metrics (Framer component math).
  const compactLogoW = 26 + 8 + metrics.compactBrandText;
  const compactLinkWidths = links.map((link, index) =>
    Math.max(
      COMPACT_LINK_MIN_WIDTHS[link.key] ?? COMPACT_LINK_FALLBACK_WIDTH,
      (metrics.compactLabels[index] ?? 0) + 36,
    ),
  );
  const groupWCompact =
    compactLinkWidths.reduce((sum, width) => sum + width, 0) +
    2 * Math.max(0, links.length - 1);
  const ctaWCompact = Math.max(COMPACT_CTA_MIN_WIDTH, metrics.compactCtaText + 44);
  const compactPillW = Math.min(
    Math.ceil(26 + compactLogoW + 36 + groupWCompact + 24 + ctaWCompact + 10),
    Math.min(rootW, MAX_WIDTH),
  );

  let pillXCompact = (rootW - compactPillW) / 2;
  let pillWCompact = compactPillW;
  let logoXCompact = pillXCompact + 26;
  let linksXCompact = logoXCompact + compactLogoW + 36;
  let ctaXCompact = linksXCompact + groupWCompact + 24;
  let burgerXCompact = rootW - 12 - 10 - ROW_HEIGHT;

  if (isMobile) {
    pillXCompact = 12;
    pillWCompact = rootW - 24;
    logoXCompact = 38;
    burgerXCompact = rootW - 66;
  }

  const compactRowY = FLOAT_OFFSET + COMPACT_HEIGHT / 2 - ROW_HEIGHT / 2;

  const pillX = morphed ? pillXCompact : shellX;
  const pillW = morphed ? pillWCompact : shellW;
  const pillY = morphed ? FLOAT_OFFSET : 0;
  const pillH = morphed ? COMPACT_HEIGHT : topH;
  const pillRadius = morphed ? 32 : 0;
  const rowY = morphed ? compactRowY : topRowY;
  const logoX = morphed ? logoXCompact : logoXTop;
  const linksX = morphed ? linksXCompact : linksXTop;
  const ctaX = morphed ? ctaXCompact : ctaXTop;
  const burgerX = morphed
    ? burgerXCompact
    : topCompact
      ? rightEdge - ROW_HEIGHT
      : burgerXCompact;

  // The compact bar shows links + CTA on desktop/tablet, logo + burger below 810px.
  const linksHidden = isMobile && (morphed || topCompact);
  const burgerHidden = !isMobile || (!morphed && !topCompact);

  // Active section link from scrollspy.
  const activeIndex = activeSection;

  // ---- Handlers ------------------------------------------------------------
  const handleLinkClick = (
    event: ReactMouseEvent<HTMLAnchorElement>,
    href?: string | null,
  ) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    const id = getSectionId(href);
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
    try {
      window.history.replaceState(null, '', `#${id}`);
    } catch {
      // Ignore history failures in sandboxed contexts.
    }
  };

  const handleLocaleClick = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    switchLocale(otherLocale);
  };

  const rootClassName = [
    'smn-root',
    animated ? 'is-animated' : '',
    reducedMotion ? 'is-reduced' : '',
    morphed ? 'is-morphed' : '',
    narrow ? 'is-narrow' : '',
    isMobile ? 'is-mobile' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="smn-sticky">
      <div
        ref={rootRef}
        className={rootClassName}
        style={
          {
            height: topH,
            '--smn-top-cta-w': `${ctaWTop}px`,
            '--smn-compact-cta-w': `${ctaWCompact}px`,
          } as CSSProperties
        }
      >
        {/* Original header chrome, contained in the page body width: visible before scrolling only. */}
        <div
          aria-hidden="true"
          className="smn-top-shell"
          style={{ height: topH, opacity: morphed ? 0 : 1 }}
        />

        <nav aria-label={copy.nav.mainNavAria} className="smn-nav">
          {/* Morphing backdrop: header frame at top -> floating glass pill when scrolled. */}
          <div
            aria-hidden="true"
            className="smn-pill smn-morph"
            style={{
              transform: translate(pillX, pillY),
              width: pillW,
              height: pillH,
              borderRadius: pillRadius,
            }}
          >
            <div
              className="smn-pill-layer smn-pill-glass smn-morph"
              style={{ opacity: morphed ? 1 : 0 }}
            />
          </div>

          <div
            className="smn-item smn-morph"
            style={{ transform: translate(logoX, rowY) }}
          >
            <a className="smn-logo" href="#" aria-label={copy.nav.homeAria}>
              <PhkayMark className="smn-logo-mark" />
              <span className="smn-logo-text">{copy.brand}</span>
            </a>
          </div>

          <div
            className={`smn-links smn-morph${linksHidden ? ' is-hidden' : ''}`}
            style={{ transform: translate(linksX, rowY), gap: morphed ? 2 : topGap }}
            aria-hidden={linksHidden || undefined}
            inert={linksHidden ? true : undefined}
          >
            {links.map((link, index) => {
              const isActive = index === activeIndex;
              return (
                <a
                  key={link.key}
                  className="smn-link"
                  href={link.href}
                  lang={link.locale}
                  hrefLang={link.locale}
                  aria-label={link.locale ? copy.switchLanguageAria : undefined}
                  aria-current={isActive ? 'location' : undefined}
                  tabIndex={linksHidden ? -1 : undefined}
                  style={
                    {
                      '--smn-top-w': `${metrics.topLabels[index] ?? 0}px`,
                      '--smn-compact-w': `${compactLinkWidths[index] ?? COMPACT_LINK_FALLBACK_WIDTH}px`,
                    } as CSSProperties
                  }
                  onClick={(event) => {
                    if (link.locale) handleLocaleClick(event);
                    else handleLinkClick(event, link.href);
                  }}
                >
                  <span className="smn-link-label">{link.label}</span>
                </a>
              );
            })}
          </div>

          <div
            className={`smn-cta-wrap smn-morph${linksHidden ? ' is-hidden' : ''}`}
            style={{ transform: translate(ctaX, rowY) }}
            aria-hidden={linksHidden || undefined}
            inert={linksHidden ? true : undefined}
          >
            <MorphCta
              placement="bar"
              label={cta.label}
              href={cta.href}
              disabled={cta.disabled}
            />
          </div>

          {isMobile && (
            <div
              className={`smn-burger-wrap smn-morph${burgerHidden ? ' is-hidden' : ''}`}
              style={{ transform: translate(burgerX, rowY) }}
              aria-hidden={burgerHidden || undefined}
              inert={burgerHidden ? true : undefined}
            >
              <button
                type="button"
                className="smn-burger"
                aria-label={menuOpen ? copy.nav.closeMenu : copy.nav.openMenu}
                aria-expanded={menuOpen}
                tabIndex={burgerHidden ? -1 : undefined}
                onClick={() => setMenuOpen((open) => !open)}
              >
                <span
                  className={`smn-burger-line smn-burger-line-first${
                    menuOpen ? ' is-open' : ''
                  }`}
                />
                <span
                  className={`smn-burger-line smn-burger-line-second${
                    menuOpen ? ' is-open' : ''
                  }`}
                />
              </button>
            </div>
          )}

          {isMobile && panelMounted && (
            <div className={`smn-menu${panelOpen ? ' is-open' : ''}`}>
              {links.map((link, index) => {
                const isActive = index === activeIndex;
                return (
                  <a
                    key={link.key}
                    className="smn-menu-item"
                    href={link.href}
                    lang={link.locale}
                    hrefLang={link.locale}
                    aria-label={link.locale ? copy.switchLanguageAria : undefined}
                    aria-current={isActive ? 'location' : undefined}
                    style={{ '--smn-item-index': index } as CSSProperties}
                    onClick={(event) => {
                      setMenuOpen(false);
                      if (link.locale) handleLocaleClick(event);
                      else handleLinkClick(event, link.href);
                    }}
                  >
                    {link.label}
                  </a>
                );
              })}
              <div
                className="smn-menu-cta"
                style={{ '--smn-item-index': links.length } as CSSProperties}
              >
                <MorphCta
                  placement="menu"
                  label={cta.label}
                  href={cta.href}
                  disabled={cta.disabled}
                  onNavigate={() => setMenuOpen(false)}
                />
              </div>
            </div>
          )}
        </nav>

        {/* Hidden measurement row for both layout states. */}
        <div className="smn-measure" aria-hidden="true">
          <span ref={measureBrandTopRef} className="smn-measure-brand-top">
            {copy.brand}
          </span>
          <span ref={measureBrandCompactRef} className="smn-measure-brand-compact">
            {copy.brand}
          </span>
          {links.map((link, index) => (
            <span
              key={`top-${link.key}`}
              ref={(el) => {
                measureLinkTopRefs.current[index] = el;
              }}
              className="smn-measure-link-top"
            >
              <span>{link.label}</span>
              <span>{link.alternateLabel}</span>
            </span>
          ))}
          {links.map((link, index) => (
            <span
              key={`compact-${link.key}`}
              ref={(el) => {
                measureLinkCompactRefs.current[index] = el;
              }}
              className="smn-measure-link-compact"
            >
              <span>{link.label}</span>
              <span>{link.alternateLabel}</span>
            </span>
          ))}
          <span ref={measureCtaTopRef} className="smn-measure-cta-top">
            <span>{cta.label}</span>
            <span>{alternateCta}</span>
          </span>
          <span ref={measureCtaCompactRef} className="smn-measure-cta-compact">
            <span>{cta.label}</span>
            <span>{alternateCta}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
