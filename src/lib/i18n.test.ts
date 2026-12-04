import test from 'node:test';
import assert from 'node:assert/strict';
import { COPY, SITE_META } from './i18n';

test('site metadata matches Phkay startup contact and organization requirements', () => {
  assert.equal(SITE_META.email, 'hi@phkayai.com');
  assert.equal(SITE_META.githubUrl, 'https://github.com/PhkayAI');
  assert.equal(SITE_META.domain, 'phkayai.com');
  assert.equal(SITE_META.brandKhmer, 'ផ្កាយ');
  assert.equal('xUrl' in SITE_META, false);
});

test('copy excludes In Development status, builders origin wording, and interactive slop labels', () => {
  const enSerialized = JSON.stringify(COPY.en).toLowerCase();
  assert.equal(enSerialized.includes('in development'), false);
  assert.equal(enSerialized.includes('interactive'), false);
  assert.equal(enSerialized.includes('click to route'), false);
  assert.equal(COPY.en.footer.origin.toLowerCase().includes('builders'), false);
  assert.equal(COPY.en.about.origin.toLowerCase().includes('builders'), false);
});

test('Khmer copy omits ។ punctuation for clean modern display', () => {
  const kmSerialized = JSON.stringify(COPY.km);
  assert.equal(kmSerialized.includes('។'), false);
  assert.equal(COPY.km.star.buttonAria('ផ្លូវសមតុល្យ').includes('។'), false);
});

test('Khmer and English dictionaries provide all 3 routing modes and pillars', () => {
  for (const locale of ['en', 'km'] as const) {
    assert.equal(COPY[locale].hero.pillars.length, 3);
    assert.ok(COPY[locale].star.routes.default.summary.length > 10);
    assert.ok(COPY[locale].star.routes.latency.summary.length > 10);
    assert.ok(COPY[locale].star.routes.failover.summary.length > 10);
    assert.ok(COPY[locale].about.title.length > 5);
    assert.ok(COPY[locale].contact.title.length > 5);
  }
});
