import assert from 'node:assert/strict';
import test from 'node:test';
import { LEGAL_DOCS, LEGAL_STATUS } from '../legal/legal.ts';
import { legalPath, renderLegalPage } from '../legal/render.ts';

const site = { siteUrl: 'https://www.phkayai.com', brand: 'Phkay', email: 'hi@phkayai.com' };

test('every legal page has a unique slug and section ids', () => {
  const slugs = LEGAL_DOCS.map((doc) => doc.slug);
  assert.deepEqual(slugs, ['terms', 'privacy', 'acceptable-use']);
  for (const doc of LEGAL_DOCS) {
    const ids = doc.sections.map((s) => s.id);
    assert.equal(new Set(ids).size, ids.length, `${doc.slug} has duplicate section ids`);
    assert.equal(legalPath(doc), `/${doc.slug}/`);
  }
});

test('renders a complete page with canonical, contents and cross links', () => {
  const html = renderLegalPage(LEGAL_DOCS[0], site, 2027);
  assert.match(html, /<link rel="canonical" href="https:\/\/www\.phkayai\.com\/terms\/" \/>/);
  assert.match(html, /<h1>Terms of Service<\/h1>/);
  assert.match(html, /<nav class="toc" aria-label="Contents">/);
  assert.match(html, /href="\/privacy\/"/);
  assert.match(html, /href="\/acceptable-use\/"/);
  assert.match(html, /aria-current="page">Terms of Service</);
  assert.ok(!html.includes('<script'), 'legal pages ship no JavaScript');
});

test('drafts are noindex and show the draft banner and open items', () => {
  const html = renderLegalPage(LEGAL_DOCS[1], site, 2027);
  if (LEGAL_STATUS === 'draft') {
    assert.match(html, /<meta name="robots" content="noindex,follow" \/>/);
    assert.match(html, /class="draft"/);
    assert.match(html, /<mark class="todo">/);
  } else {
    assert.match(html, /<meta name="robots" content="index,follow" \/>/);
    assert.ok(!html.includes('[['), 'published pages must not contain unfilled [[...]] markers');
  }
});

test('escapes HTML in content', () => {
  const doc = {
    ...LEGAL_DOCS[0],
    intro: 'A <b>bold</b> "claim"',
  };
  const html = renderLegalPage(doc, site, 2027);
  assert.match(html, /A &lt;b&gt;bold&lt;\/b&gt; &quot;claim&quot;/);
});
