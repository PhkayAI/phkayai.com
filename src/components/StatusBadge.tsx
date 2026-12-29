import type { ReactNode } from 'react';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import {
  Alert02Icon,
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  HelpCircleIcon,
  MinusSignCircleIcon,
} from '@hugeicons/core-free-icons';
import { cn } from '@/lib/utils';

export type StatusTone = 'ok' | 'warn' | 'error' | 'unknown' | 'neutral';

const TONE_ICON: Record<StatusTone, IconSvgElement> = {
  ok: CheckmarkCircle02Icon,
  warn: Alert02Icon,
  error: CancelCircleIcon,
  unknown: HelpCircleIcon,
  neutral: MinusSignCircleIcon,
};

const TONE_CLASSES: Record<StatusTone, string> = {
  ok: 'border-[#31af6c]/40 bg-[#31af6c]/10 text-[#69d69a]',
  warn: 'border-[#ff9c42]/40 bg-[#ff9c42]/10 text-[#ffb265]',
  error: 'border-[#ef6b6b]/40 bg-[#ef6b6b]/10 text-[#ff8a8a]',
  unknown: 'border-border bg-white/[0.03] text-muted-foreground',
  neutral: 'border-border bg-white/[0.03] text-[#bdbdbd]',
};

/**
 * Compact status pill ported from phkay-platform's @phkay/ui status-badge,
 * using the Hugeicons UI icon set already bundled in this project.
 */
export function StatusBadge({
  label,
  tone,
  title,
  className,
}: {
  label: string;
  tone: StatusTone;
  title?: string;
  className?: string;
}) {
  const icon = TONE_ICON[tone];
  return (
    <span
      data-tone={tone}
      title={title}
      className={cn(
        'inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md border px-1.5 text-xs font-medium [&>svg]:pointer-events-none [&>svg]:size-3',
        TONE_CLASSES[tone],
        className
      )}
    >
      <HugeiconsIcon icon={icon} size={12} strokeWidth={2} aria-hidden="true" />
      {label}
    </span>
  );
}

export function InlineStatus({
  label,
  tone,
  children,
}: {
  label: string;
  tone: StatusTone;
  children: ReactNode;
}) {
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
      <StatusBadge label={label} tone={tone} />
      {children}
    </span>
  );
}
