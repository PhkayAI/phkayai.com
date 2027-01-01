import { useId, useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import {
  earlyAccessConfig,
  isValidEmail,
  joinEarlyAccess,
  loadJoinedEmail,
  normalizeEmail,
  saveJoinedEmail,
} from '../lib/earlyAccess';
import { useLocale } from '../lib/locale';
import { LocalizedText } from './LocalizedText';

const config = earlyAccessConfig({
  VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL,
  VITE_SUPABASE_PUBLISHABLE_KEY: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
});

interface EarlyAccessFormProps {
  placement: 'hero' | 'footer';
}

/** Shown in place of the sign-up button while the console is "coming soon". */
export function EarlyAccessForm({ placement }: EarlyAccessFormProps) {
  const { copy } = useLocale();
  const text = copy.earlyAccess;
  const inputId = useId();
  const errorId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState('');
  const [error, setError] = useState<'errorEmpty' | 'errorInvalid' | 'errorFailed' | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [joined, setJoined] = useState<string | null>(() => loadJoinedEmail());

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    const normalized = normalizeEmail(email);
    if (!normalized) {
      setError('errorEmpty');
      return;
    }
    if (!isValidEmail(normalized)) {
      setError('errorInvalid');
      return;
    }
    setError(null);
    setSubmitting(true);
    const result = await joinEarlyAccess(config, normalized);
    setSubmitting(false);
    if (result === 'joined' || result === 'duplicate') {
      // A duplicate is still a success for the visitor: they are on the list.
      saveJoinedEmail(normalized);
      setJoined(normalized);
      setEmail('');
      return;
    }
    setError(result === 'invalid' ? 'errorInvalid' : 'errorFailed');
  };

  if (joined) {
    return (
      <div className={`early-access early-access-${placement} is-joined`} role="status" aria-live="polite">
        <p className="early-access-confirmed"><LocalizedText>{c => c.earlyAccess.confirmedTitle}</LocalizedText></p>
        <p className="early-access-email">{joined}</p>
        <button
          type="button"
          className="early-access-another"
          onClick={() => {
            setJoined(null);
            requestAnimationFrame(() => inputRef.current?.focus());
          }}
        >
          <LocalizedText>{c => c.earlyAccess.useAnother}</LocalizedText>
        </button>
      </div>
    );
  }

  return (
    <form
      className={`early-access early-access-${placement}`}
      onSubmit={onSubmit}
      noValidate
      id={placement === 'hero' ? 'early-access' : undefined}
    >
      <label className="sr-only" htmlFor={inputId}>
        {text.inputLabel}
      </label>
      <div className="early-access-row">
        <input
          ref={inputRef}
          id={inputId}
          className="early-access-input"
          type="email"
          name="email"
          inputMode="email"
          autoComplete="email"
          placeholder={text.placeholder}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          maxLength={254}
          required
        />
        <Button type="submit" size="lg" disabled={submitting} className="px-5 font-semibold">
          {submitting ? text.submitting : text.submitButton}
        </Button>
      </div>
      {error ? (
        <p id={errorId} className="early-access-error" role="alert">
          <LocalizedText>{c => c.earlyAccess[error]}</LocalizedText>
        </p>
      ) : (
        <p className="early-access-note">
          <LocalizedText>{({ earlyAccess }, active) => (
            <>
              {earlyAccess.privacyNote}{' '}
              {active ? <a href="/privacy/">{earlyAccess.privacyLink}</a> : earlyAccess.privacyLink}
            </>
          )}</LocalizedText>
        </p>
      )}
    </form>
  );
}
