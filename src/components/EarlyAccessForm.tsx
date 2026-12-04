import { useState, type RefObject } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { SiteCopy } from '../lib/i18n';
import { validateWaitlistEmail } from '../lib/waitlist';

interface EarlyAccessFormProps {
  inputRef?: RefObject<HTMLInputElement | null>;
  copy: SiteCopy['earlyAccess'];
}

export function EarlyAccessForm({ inputRef, copy }: EarlyAccessFormProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [registeredEmails, setRegisteredEmails] = useState<string[]>([]);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const check = validateWaitlistEmail(email, registeredEmails, {
      empty: copy.errorEmpty,
      invalid: copy.errorInvalid,
      duplicate: copy.errorDuplicate,
    });
    if (!check.valid) {
      setError(check.error);
      return;
    }

    setError(null);
    setRegisteredEmails((prev) => [...prev, check.normalizedEmail]);
    setSubmittedEmail(check.normalizedEmail);
    setEmail('');
  };

  const handleAddAnother = () => {
    setSubmittedEmail(null);
    setError(null);
    requestAnimationFrame(() => {
      inputRef?.current?.focus();
    });
  };

  return (
    <div className="w-full max-w-[490px]">
      <AnimatePresence mode="wait">
        {submittedEmail ? (
          <motion.div
            key="confirmed"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            role="status"
            aria-live="polite"
            className="border border-[#FF925C]/35 bg-[#F5F1EA]/[0.05] rounded-xl px-4 py-3.5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#FF925C] text-[#21182C] shrink-0">
                  <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                </span>
                <div>
                  <p className="text-sm font-medium text-[#F5F1EA] leading-snug">
                    {copy.confirmedTitle}
                  </p>
                  <p className="text-xs font-mono-brand text-[#F5F1EA]/70 mt-1 break-all">
                    {submittedEmail}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleAddAnother}
                className="text-xs text-[#F2B6CD] hover:text-[#F5F1EA] transition-colors whitespace-nowrap shrink-0 cursor-pointer underline underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF925C] rounded"
              >
                {copy.useAnother}
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            onSubmit={handleSubmit}
            noValidate
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <label htmlFor="early-access-email" className="sr-only">
              {copy.inputLabel}
            </label>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-1.5 rounded-xl bg-[#F5F1EA]/[0.05] border border-[#F5F1EA]/16 focus-within:border-[#FF925C]/80 focus-within:bg-[#F5F1EA]/[0.07] transition-all duration-150">
              <input
                ref={inputRef}
                id="early-access-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder={copy.placeholder}
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (error) setError(null);
                }}
                aria-invalid={error ? 'true' : 'false'}
                aria-describedby={error ? 'early-access-error' : undefined}
                className="flex-1 min-h-[42px] px-3.5 py-2 bg-transparent text-sm text-[#F5F1EA] placeholder:text-[#F5F1EA]/42 focus:outline-none"
              />
              <button
                type="submit"
                className="group relative min-h-[42px] inline-flex items-center justify-center gap-2 px-5 py-2 rounded-[9px] bg-[#FF925C] text-[#21182C] font-display text-sm font-semibold tracking-[-0.01em] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_6px_20px_-6px_rgba(255,146,92,0.55)] hover:bg-[#ffa070] active:scale-[0.985] transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F1EA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#21182C]"
              >
                <span>{copy.submitButton}</span>
                <ArrowUpRight
                  className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={2.25}
                  aria-hidden="true"
                />
              </button>
            </div>
            {error && (
              <p
                id="early-access-error"
                role="alert"
                className="mt-2.5 text-xs text-[#F2B6CD] pl-1"
              >
                {error}
              </p>
            )}
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
