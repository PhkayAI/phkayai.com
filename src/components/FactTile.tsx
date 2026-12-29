import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface FactTileProps {
  label: string;
  value: ReactNode;
  mono?: boolean;
  wide?: boolean;
  leadingSnug?: boolean;
  wrap?: 'anywhere' | 'break-word';
  valueClassName?: string;
}

/** Label/value tile ported from phkay-platform's @phkay/ui fact-tile. */
export function FactTile({
  label,
  value,
  mono = true,
  wide = false,
  leadingSnug = false,
  wrap = 'break-word',
  valueClassName,
}: FactTileProps) {
  return (
    <div
      className={cn(
        'grid min-w-0 content-start gap-1 rounded-sm bg-muted px-2.5 py-2',
        wide && 'col-span-full'
      )}
    >
      <dt className="text-[11.5px] leading-snug text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          'm-0 min-w-0 font-medium',
          mono
            ? 'font-mono text-xs [overflow-wrap:anywhere]'
            : wrap === 'anywhere'
              ? 'text-[13px] [overflow-wrap:anywhere]'
              : 'text-[13px] [overflow-wrap:break-word]',
          leadingSnug && 'leading-snug',
          valueClassName
        )}
      >
        {value}
      </dd>
    </div>
  );
}
