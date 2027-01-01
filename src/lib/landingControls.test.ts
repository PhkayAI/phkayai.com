import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildConsoleAuthUrl,
  parseUiControls,
  validateConsoleOrigin,
} from './landingControls';

test('parseUiControls accepts valid public settings and rejects malformed payloads', () => {
  assert.deepEqual(
    parseUiControls({
      github_visible: true,
      google_visible: false,
      landing_status: 'coming_soon',
    }),
    {
      github_visible: true,
      google_visible: false,
      landing_status: 'coming_soon',
    },
  );
  assert.deepEqual(
    parseUiControls({
      github_visible: false,
      google_visible: true,
      landing_status: 'register',
    }),
    {
      github_visible: false,
      google_visible: true,
      landing_status: 'register',
    },
  );

  for (const invalid of [
    null,
    [],
    'coming_soon',
    {},
    { github_visible: 'true', google_visible: false, landing_status: 'register' },
    { github_visible: true, google_visible: 0, landing_status: 'register' },
    { github_visible: true, google_visible: false, landing_status: 'beta' },
    { github_visible: true, google_visible: false },
  ]) {
    assert.equal(parseUiControls(invalid), null);
  }
});

test('validateConsoleOrigin allows loopback HTTP only outside production and requires HTTPS in production', () => {
  assert.equal(validateConsoleOrigin(undefined, false), 'http://localhost:3010');
  assert.equal(validateConsoleOrigin(undefined, true), null);
  assert.equal(validateConsoleOrigin('http://localhost:3010', false), 'http://localhost:3010');
  assert.equal(validateConsoleOrigin('http://127.0.0.1:3010', false), 'http://127.0.0.1:3010');
  assert.equal(validateConsoleOrigin('http://localhost:3010', true), null);
  assert.equal(validateConsoleOrigin('http://console.phkayai.com', false), null);
  assert.equal(validateConsoleOrigin('https://console.phkayai.com', true), 'https://console.phkayai.com');
  assert.equal(validateConsoleOrigin('https://console.phkayai.com/path', true), null);
  assert.equal(validateConsoleOrigin('javascript:alert(1)', false), null);
});

test('buildConsoleAuthUrl maps signin and signup paths safely', () => {
  assert.equal(
    buildConsoleAuthUrl('signin', 'http://localhost:3010', false),
    'http://localhost:3010/sign-in',
  );
  assert.equal(
    buildConsoleAuthUrl('signup', 'https://console.phkayai.com', true),
    'https://console.phkayai.com/sign-up',
  );
  assert.equal(buildConsoleAuthUrl('signin', 'http://evil.example', true), null);
});
