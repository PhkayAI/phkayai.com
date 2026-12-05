import type { SupabaseClient } from '@supabase/supabase-js';

export type JoinResult = 'joined' | 'duplicate' | 'invalid' | 'failed';

export async function joinEarlyAccess(
  client: Pick<SupabaseClient, 'rpc'> | null,
  email: string
): Promise<JoinResult> {
  if (!client) return 'failed';

  try {
    const { data, error } = await client.rpc('join_early_access', { p_email: email });
    if (error) return 'failed';
    return data === 'joined' || data === 'duplicate' || data === 'invalid' ? data : 'failed';
  } catch {
    return 'failed';
  }
}

const JOINED_KEY = 'phkay.earlyAccess.email';

// Display convenience only: the database remains the source of truth.
// Storage can throw (blocked cookies, private mode, quota), so failures are ignored.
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
