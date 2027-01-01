import { useLocale } from '../lib/locale';

export function NotificationBar() {
  const { copy } = useLocale();
  const note = copy.notification;

  return (
    <aside className="promo-bar" aria-label={note.ariaLabel} data-testid="promo-bar">
      <div className="promo-bar-inner">
        <p className="promo-bar-message">
          {note.message}{' '}
          <span className="promo-bar-emoji" aria-hidden="true">🎉</span>{' '}
          {note.validUntil}
        </p>
        <a className="promo-bar-signup" href="#early-access">
          {note.signup}
        </a>
      </div>
    </aside>
  );
}
