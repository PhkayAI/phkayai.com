import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeEmail,
  validateContactForm,
  validateWaitlistEmail,
} from './waitlist';

test('normalizes whitespace and case in email addresses', () => {
  assert.equal(normalizeEmail('  Builder@PhkayAI.com  '), 'builder@phkayai.com');
});

test('rejects empty and malformed waitlist emails', () => {
  const empty = validateWaitlistEmail('   ');
  assert.equal(empty.valid, false);
  assert.ok(empty.error);

  const malformed = validateWaitlistEmail('not-an-email');
  assert.equal(malformed.valid, false);
  assert.ok(malformed.error);
});

test('accepts valid email and guards against duplicate entries', () => {
  const first = validateWaitlistEmail('dev@phkayai.com', []);
  assert.equal(first.valid, true);
  assert.equal(first.normalizedEmail, 'dev@phkayai.com');
  assert.equal(first.error, null);

  const duplicate = validateWaitlistEmail('DEV@phkayai.com', ['dev@phkayai.com']);
  assert.equal(duplicate.valid, false);
  assert.match(duplicate.error ?? '', /already/i);
});

test('validates contact inquiry email and message length', () => {
  const invalid = validateContactForm('bad', 'hi');
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.message);

  const valid = validateContactForm(
    'founder@startup.io',
    'Interested in piloting the Phkay gateway.'
  );
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});
