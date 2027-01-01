import { useLocale } from '../lib/locale';

/** The offer ends with January 31, 2027 in Phnom Penh. The bar hides itself after that. */
const OFFER_ENDS_AT = Date.parse('2027-02-01T00:00:00+07:00');

export function NotificationBar({ signupUrl }: { signupUrl: string | null }) {
  const { copy } = useLocale();
  if (Date.now() >= OFFER_ENDS_AT) return null;

  return (
    <aside className="promo-bar" aria-label={copy.notification.ariaLabel} data-testid="promo-bar">
      <div className="promo-bar-inner">
        <p className="promo-bar-message">{copy.notification.message}</p>
        <a className="promo-bar-signup" href={signupUrl ?? '#early-access'}>
          {signupUrl ? copy.nav.getStarted : copy.earlyAccess.submitButton}
        </a>
      </div>
    </aside>
  );
}
