import test from 'node:test';
import assert from 'node:assert/strict';
import { joinEarlyAccess, loadJoinedEmail, saveJoinedEmail } from './earlyAccess';

const clientReturning = (response: { data: unknown; error: unknown }) =>
  ({ rpc: async () => response }) as never;

test('passes through known results from the database', async () => {
  for (const result of ['joined', 'duplicate', 'invalid'] as const) {
    const client = clientReturning({ data: result, error: null });
    assert.equal(await joinEarlyAccess(client, 'dev@example.com'), result);
  }
});

test('never reports success when the request fails', async () => {
  const errored = clientReturning({ data: null, error: { message: 'boom' } });
  const unexpected = clientReturning({ data: null, error: null });
  const offline = { rpc: async () => Promise.reject(new Error('offline')) } as never;

  for (const client of [errored, unexpected, offline, null]) {
    assert.equal(await joinEarlyAccess(client, 'dev@example.com'), 'failed');
  }
});

test('remembers the joined email and tolerates unavailable storage', () => {
  const items = new Map<string, string>();
  const storage = {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
  };
  assert.equal(loadJoinedEmail(storage), null);
  saveJoinedEmail('dev@example.com', storage);
  assert.equal(loadJoinedEmail(storage), 'dev@example.com');

  const blocked = () => {
    throw new Error('blocked');
  };
  assert.equal(loadJoinedEmail({ getItem: blocked }), null);
  assert.doesNotThrow(() => saveJoinedEmail('dev@example.com', { setItem: blocked }));
});
