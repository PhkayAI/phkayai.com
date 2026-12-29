import { useEffect, useRef, useState } from 'react';

export type CopyStatus = 'idle' | 'copied' | 'blocked';

/** Clipboard helper ported from phkay-platform's copy-button. */
export function useCopy(value: string, timeoutMs = 1800) {
  const [status, setStatus] = useState<CopyStatus>('idle');
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(value);
      setStatus('copied');
      timer.current = window.setTimeout(() => {
        setStatus('idle');
      }, timeoutMs);
    } catch {
      setStatus('blocked');
    }
  };

  return { status, copy };
}

export function CopyStatus({
  status,
  copiedMessage = 'Copied',
  blockedMessage = 'Couldn’t copy automatically. Select the text to copy it.',
  className,
}: {
  status: CopyStatus;
  copiedMessage?: string;
  blockedMessage?: string;
  className?: string;
}) {
  const message =
    status === 'copied' ? copiedMessage : status === 'blocked' ? blockedMessage : '';
  return (
    <span
      role="status"
      aria-live="polite"
      className={status === 'blocked' ? (className ?? 'text-xs text-muted-foreground') : 'sr-only'}
    >
      {message}
    </span>
  );
}
