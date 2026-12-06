import type { SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

let clientPromise: Promise<SupabaseClient | null> | undefined;

/**
 * Loads the Supabase SDK on demand so it stays out of the initial bundle.
 * Resolves to null when the env vars are missing, so a misconfigured build still renders the page.
 */
export function getSupabase(): Promise<SupabaseClient | null> {
  if (!url || !publishableKey) return Promise.resolve(null);
  clientPromise ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(url, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    }),
  );
  return clientPromise;
}
