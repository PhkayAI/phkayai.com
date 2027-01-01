import assert from 'node:assert/strict';
import test from 'node:test';
import {
  earlyAccessConfig,
  isValidEmail,
  joinEarlyAccess,
  loadJoinedEmail,
  normalizeEmail,
  saveJoinedEmail,
} from './earlyAccess.ts';

const config = { url: 'https://abc.supabase.co', key: 'sb_publishable_test' };

function fakeFetch(status: number, body: unknown, seen?: { url?: string; init?: RequestInit }) {
  return (async (url: string | URL | Request, init?: RequestInit) => {
    if (seen) {
      seen.url = String(url);
      seen.init = init;
    }
    return new Response(JSON.stringify(body), { status });
  }) as typeof fetch;
}

test('normalizes and validates emails', () => {
  assert.equal(normalizeEmail('  Dev@Company.COM '), 'dev@company.com');
  assert.equal(isValidEmail('dev@company.com'), true);
  assert.equal(isValidEmail('dev@company'), false);
  assert.equal(isValidEmail(''), false);
  assert.equal(isValidEmail(`${'a'.repeat(250)}@b.co`), false);
});

test('config needs both env vars and an https origin', () => {
  assert.equal(earlyAccessConfig({}), null);
  assert.equal(earlyAccessConfig({ VITE_SUPABASE_URL: 'https://abc.supabase.co' }), null);
  assert.equal(
    earlyAccessConfig({ VITE_SUPABASE_URL: 'http://abc.supabase.co', VITE_SUPABASE_PUBLISHABLE_KEY: 'k' }),
    null,
  );
  assert.deepEqual(
    earlyAccessConfig({ VITE_SUPABASE_URL: 'https://abc.supabase.co/', VITE_SUPABASE_PUBLISHABLE_KEY: ' k ' }),
    { url: 'https://abc.supabase.co', key: 'k' },
  );
});

test('posts the email to the RPC and maps the answer', async () => {
  const seen: { url?: string; init?: RequestInit } = {};
  assert.equal(await joinEarlyAccess(config, 'dev@company.com', fakeFetch(200, 'joined', seen)), 'joined');
  assert.equal(seen.url, 'https://abc.supabase.co/rest/v1/rpc/join_early_access');
  assert.equal(seen.init?.method, 'POST');
  assert.equal(seen.init?.body, JSON.stringify({ p_email: 'dev@company.com' }));
  assert.equal(await joinEarlyAccess(config, 'x', fakeFetch(200, 'duplicate')), 'duplicate');
  assert.equal(await joinEarlyAccess(config, 'x', fakeFetch(200, 'something')), 'failed');
  assert.equal(await joinEarlyAccess(config, 'x', fakeFetch(500, 'joined')), 'failed');
  assert.equal(await joinEarlyAccess(null, 'x', fakeFetch(200, 'joined')), 'failed');
});

test('remembers the joined email when storage works and ignores storage errors', () => {
  const store = new Map<string, string>();
  const storage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
  };
  saveJoinedEmail('dev@company.com', storage);
  assert.equal(loadJoinedEmail(storage), 'dev@company.com');
  const broken = {
    getItem: () => {
      throw new Error('blocked');
    },
    setItem: () => {
      throw new Error('blocked');
    },
  };
  assert.doesNotThrow(() => saveJoinedEmail('a@b.co', broken));
  assert.equal(loadJoinedEmail(broken), null);
});
