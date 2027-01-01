// Early-access sign-up while the console is not open yet.
// The browser can only call the join_early_access() function (see supabase/migrations);
// it has no read or write access to the table itself.

export type JoinResult = 'joined' | 'duplicate' | 'invalid' | 'failed';

export interface EarlyAccessConfig {
  /** Supabase project origin, e.g. https://abc.supabase.co */
  url: string;
  /** Publishable (anon) key. Safe to ship to the browser. */
  key: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return email.length <= 254 && EMAIL_PATTERN.test(email);
}

/** Returns null when the env vars are missing or not an https origin, so the form can fall back to email. */
export function earlyAccessConfig(env: {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_PUBLISHABLE_KEY?: string;
}): EarlyAccessConfig | null {
  const rawUrl = env.VITE_SUPABASE_URL?.trim();
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!rawUrl || !key) return null;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return null;
    return { url: parsed.origin, key };
  } catch {
    return null;
  }
}

/** Calls the RPC over plain fetch, so the Supabase SDK stays out of the bundle. */
export async function joinEarlyAccess(
  config: EarlyAccessConfig | null,
  email: string,
  fetchImpl: typeof fetch = fetch,
): Promise<JoinResult> {
  if (!config) return 'failed';
  try {
    const response = await fetchImpl(`${config.url}/rest/v1/rpc/join_early_access`, {
      method: 'POST',
      headers: { apikey: config.key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_email: email }),
      credentials: 'omit',
      cache: 'no-store',
    });
    if (!response.ok) return 'failed';
    const data: unknown = await response.json();
    return data === 'joined' || data === 'duplicate' || data === 'invalid' ? data : 'failed';
  } catch {
    return 'failed';
  }
}

const JOINED_KEY = 'phkay.earlyAccess.email';

// Display convenience only: the database stays the source of truth.
// Storage can throw (blocked cookies, private mode), so failures are ignored.
export function loadJoinedEmail(storage?: Pick<Storage, 'getItem'>): string | null {
  try {
    return (storage ?? window.localStorage).getItem(JOINED_KEY) || null;
  } catch {
    return null;
  }
}

export function saveJoinedEmail(email: string, storage?: Pick<Storage, 'setItem'>): void {
  try {
    (storage ?? window.localStorage).setItem(JOINED_KEY, email);
  } catch {
    // The sign-up already succeeded; only the reminder is lost.
  }
}
