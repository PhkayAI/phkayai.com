import { useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { SITE_META, type Locale, type SiteCopy } from '../lib/i18n';
import { PhkayStarMark } from './PhkayStarMark';

interface AboutModalProps {
  open: boolean;
  onClose: () => void;
  onPartnerClick: () => void;
  onRequestAccess: () => void;
  copy: SiteCopy['about'];
  locale: Locale;
}

export function AboutModal({
  open,
  onClose,
  onPartnerClick,
  onRequestAccess,
  copy,
  locale,
}: AboutModalProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="about-phkay-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#140E1C]/82 backdrop-blur-xs"
            aria-hidden="true"
          />

          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 14, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 10, scale: 0.98 }
            }
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className={`canvas-scroll relative z-10 w-full max-w-2xl rounded-2xl bg-[#F5F1EA] text-[#21182C] p-6 sm:p-10 shadow-2xl border border-[#21182C]/10 max-h-[90dvh] overflow-y-auto ${
              locale === 'km' ? 'locale-km' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <PhkayStarMark className="w-7 h-7" variant="duotone" />
                <div className="text-xs font-mono-brand tracking-wider text-[#21182C]/65">
                  {copy.kicker} ·{' '}
                  <span className="font-khmer font-medium">{SITE_META.brandKhmer}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={copy.closeAria}
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg text-[#21182C]/70 hover:text-[#21182C] hover:bg-[#21182C]/8 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF925C]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <h2
              id="about-phkay-title"
              className={`mt-6 font-bold tracking-tight text-[#21182C] [text-wrap:balance] ${
                locale === 'km'
                  ? 'text-2xl sm:text-3xl leading-[1.35]'
                  : 'text-3xl sm:text-4xl leading-[1.08]'
              }`}
            >
              {copy.title}
            </h2>

            <p
              className={`mt-4 text-base text-[#21182C]/80 ${
                locale === 'km' ? 'leading-[1.75]' : 'leading-relaxed'
              }`}
            >
              <strong className="font-semibold text-[#21182C]">
                {copy.leadPrefix}
              </strong>{' '}
              (<span className="font-khmer">{SITE_META.brandKhmer}</span>,{' '}
              {copy.leadMiddle}) {copy.leadSuffix}
            </p>

            {/* Concise 2-Column Investor & Partner Scope */}
            <div className="mt-7 pt-6 border-t border-[#21182C]/12 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <p className="text-xs font-mono-brand tracking-wider text-[#21182C]/55">
                  {copy.pillar1Kicker}
                </p>
                <h3
                  className={`mt-1.5 text-lg font-semibold tracking-tight text-[#21182C] ${
                    locale === 'km' ? 'leading-[1.45]' : ''
                  }`}
                >
                  {copy.pillar1Title}
                </h3>
                <p
                  className={`mt-1.5 text-sm text-[#21182C]/75 ${
                    locale === 'km' ? 'leading-[1.7]' : 'leading-relaxed'
                  }`}
                >
                  {copy.pillar1Body}
                </p>
              </div>
              <div>
                <p className="text-xs font-mono-brand tracking-wider text-[#21182C]/55">
                  {copy.pillar2Kicker}
                </p>
                <h3
                  className={`mt-1.5 text-lg font-semibold tracking-tight text-[#21182C] ${
                    locale === 'km' ? 'leading-[1.45]' : ''
                  }`}
                >
                  {copy.pillar2Title}
                </h3>
                <p
                  className={`mt-1.5 text-sm text-[#21182C]/75 ${
                    locale === 'km' ? 'leading-[1.7]' : 'leading-relaxed'
                  }`}
                >
                  {copy.pillar2Body}
                </p>
              </div>
            </div>

            {/* Footer Origin & Partner Actions */}
            <div className="mt-8 pt-6 border-t border-[#21182C]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-xs text-[#21182C]/65">
                <span className="font-mono-brand">{SITE_META.domain}</span>
                <span className="mx-2" aria-hidden="true">
                  ·
                </span>
                <span>{copy.origin}</span>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onRequestAccess();
                  }}
                  className="min-h-[44px] sm:min-h-[42px] px-4 py-2 rounded-lg border border-[#21182C]/20 text-[#21182C] text-sm font-medium hover:border-[#21182C] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF925C]"
                >
                  {copy.secondaryAction}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onPartnerClick();
                  }}
                  className="group min-h-[44px] sm:min-h-[42px] inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-lg bg-[#21182C] text-[#F5F1EA] text-sm font-medium hover:bg-[#312442] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF925C]"
                >
                  <span>{copy.primaryAction}</span>
                  <ArrowUpRight
                    className="w-4 h-4 text-[#FF925C] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
