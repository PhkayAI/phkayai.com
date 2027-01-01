import { Button } from '@/components/ui/button';
import {
  buildConsoleAuthUrl,
  type LandingStatus,
} from '../lib/landingControls';
import { useLocale } from '../lib/locale';

interface LandingAuthButtonProps {
  status: LandingStatus;
  action: 'signin' | 'signup';
  placement: 'header' | 'hero' | 'footer';
}

const BUTTON_CLASS: Record<LandingAuthButtonProps['placement'], string> = {
  header:
    'border-ember bg-transparent px-4 font-semibold text-foreground hover:bg-[#9a4524] hover:text-white',
  hero: 'px-5 font-semibold',
  footer: 'footer-cta-button px-5 font-semibold',
};

export function LandingAuthButton({
  status,
  action,
  placement,
}: LandingAuthButtonProps) {
  const { copy } = useLocale();
  const isHeader = placement === 'header';
  const variant = isHeader ? 'outline' : 'default';
  const size = isHeader ? 'default' : 'lg';
  const className = BUTTON_CLASS[placement];

  const href =
    status === 'register'
      ? buildConsoleAuthUrl(
          action,
          import.meta.env.VITE_CONSOLE_ORIGIN,
          import.meta.env.PROD,
        )
      : null;

  if (!href) {
    return (
      <Button
        type="button"
        variant={variant}
        size={size}
        disabled
        className={className}
      >
        {copy.nav.comingSoon}
      </Button>
    );
  }

  return (
    <Button
      variant={variant}
      size={size}
      nativeButton={false}
      render={<a href={href} />}
      className={className}
    >
      {isHeader ? copy.nav.signIn : copy.nav.getStarted}
    </Button>
  );
}
