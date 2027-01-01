import { Button } from '@/components/ui/button';
import { useLocale } from '../lib/locale';

export function GetStartedButton({ href }: { href: string }) {
  const { copy } = useLocale();
  return (
    <Button size="lg" nativeButton={false} render={<a href={href} />} className="px-5 font-semibold">
      {copy.nav.getStarted}
    </Button>
  );
}
