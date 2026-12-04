import { useEffect, useState } from 'react';
import { Check, Copy, Mail, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { SITE_META, type Locale, type SiteCopy } from '../lib/i18n';
import { validateContactForm } from '../lib/waitlist';

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
  copy: SiteCopy['contact'];
  emailErrors: SiteCopy['earlyAccess'];
  locale: Locale;
}

export function ContactModal({
  open,
  onClose,
  copy,
  emailErrors,
  locale,
}: ContactModalProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{ email?: string; message?: string }>({});
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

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

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_META.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const check = validateContactForm(email, message, {
      email: {
        empty: emailErrors.errorEmpty,
        invalid: emailErrors.errorInvalid,
        duplicate: emailErrors.errorDuplicate,
      },
      messageShort: copy.errorMessageShort,
    });
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }
    setErrors({});
    setSubmitted(true);
    setEmail('');
    setMessage('');
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-phkay-title"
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
            className={`canvas-scroll relative z-10 w-full max-w-lg rounded-2xl bg-[#F5F1EA] text-[#21182C] p-5 sm:p-8 shadow-2xl border border-[#21182C]/10 max-h-[90dvh] overflow-y-auto ${
              locale === 'km' ? 'locale-km' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-mono-brand tracking-wider text-[#21182C]/55">
                  {copy.kicker}
                </p>
                <h2
                  id="contact-phkay-title"
                  className={`mt-1.5 font-bold tracking-tight text-[#21182C] ${
                    locale === 'km'
                      ? 'text-2xl leading-[1.35]'
                      : 'text-2xl sm:text-3xl'
                  }`}
                >
                  {copy.title}
                </h2>
                <p
                  className={`mt-1.5 text-xs text-[#21182C]/70 ${
                    locale === 'km' ? 'leading-[1.65]' : 'leading-relaxed'
                  }`}
                >
                  {copy.subtitle}
                </p>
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

            {/* Direct Email Bar — hi@phkayai.com */}
            <div className="mt-5 flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-[#21182C]/5 border border-[#21182C]/10">
              <a
                href={`mailto:${SITE_META.email}`}
                className="inline-flex items-center gap-2 text-sm font-mono-brand text-[#21182C] hover:underline underline-offset-4"
              >
                <Mail className="w-4 h-4 text-[#21182C]/65" aria-hidden="true" />
                <span>{SITE_META.email}</span>
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#21182C]/75 hover:text-[#21182C] cursor-pointer px-2 py-1 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF925C]"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{copy.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{copy.copy}</span>
                  </>
                )}
              </button>
            </div>

            {submitted ? (
              <div
                role="status"
                aria-live="polite"
                className="mt-6 p-5 rounded-xl bg-[#21182C] text-[#F5F1EA]"
              >
                <p className="text-base font-semibold">{copy.receivedTitle}</p>
                <p className="mt-1 text-sm text-[#F5F1EA]/75">{copy.receivedBody}</p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-4 text-xs font-medium text-[#FF925C] hover:underline underline-offset-4 cursor-pointer"
                >
                  {copy.sendAnother}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-medium text-[#21182C]/75 mb-1.5"
                  >
                    {copy.emailLabel}
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    placeholder={copy.emailPlaceholder}
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      if (errors.email)
                        setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    aria-invalid={errors.email ? 'true' : 'false'}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-lg bg-white border border-[#21182C]/18 text-sm text-[#21182C] placeholder:text-[#21182C]/40 focus:outline-none focus:border-[#21182C] focus:ring-1 focus:ring-[#21182C]"
                  />
                  {errors.email && (
                    <p role="alert" className="mt-1 text-xs text-[#9E2A4B]">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-[#21182C]/75 mb-1.5"
                  >
                    {copy.messageLabel}
                  </label>
                  <textarea
                    id="contact-message"
                    rows={3}
                    placeholder={copy.messagePlaceholder}
                    value={message}
                    onChange={(event) => {
                      setMessage(event.target.value);
                      if (errors.message)
                        setErrors((prev) => ({ ...prev, message: undefined }));
                    }}
                    aria-invalid={errors.message ? 'true' : 'false'}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#21182C]/18 text-sm text-[#21182C] placeholder:text-[#21182C]/40 focus:outline-none focus:border-[#21182C] focus:ring-1 focus:ring-[#21182C] resize-none"
                  />
                  {errors.message && (
                    <p role="alert" className="mt-1 text-xs text-[#9E2A4B]">
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="pt-1 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[42px] px-4 py-2 text-sm text-[#21182C]/70 hover:text-[#21182C] cursor-pointer"
                  >
                    {copy.cancel}
                  </button>
                  <button
                    type="submit"
                    className="min-h-[42px] px-5 py-2 rounded-lg bg-[#21182C] text-[#F5F1EA] text-sm font-medium hover:bg-[#312442] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF925C]"
                  >
                    {copy.submit}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
