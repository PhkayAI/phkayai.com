import test from 'node:test';
import assert from 'node:assert/strict';
import { PAGES, getPageMeta, routeFromPath, pathFor } from './seo';

test('every page has a distinct title, a sane description and a self-canonical URL', () => {
  const titles = new Set<string>();
  for (const route of PAGES) {
    const meta = getPageMeta(route);
    titles.add(meta.title);
    assert.ok(meta.title.length > 10);
    if (route.locale === 'en') {
      assert.ok(meta.title.length <= 60, `title too long: ${meta.title}`);
      assert.ok(meta.description.length >= 100 && meta.description.length <= 160, meta.description);
    }
    assert.equal(meta.canonical, `https://www.phkayai.com${route.path}`);
    assert.ok(meta.canonical.endsWith('/'));
  }
  assert.equal(titles.size, PAGES.length);
});

test('hreflang alternates are symmetric and include x-default', () => {
  for (const route of PAGES) {
    const { alternates } = getPageMeta(route);
    assert.deepEqual(alternates.map((a) => a.hreflang), ['en', 'km', 'x-default']);
    const self = alternates.find((a) => a.hreflang === route.locale);
    assert.equal(self?.href, getPageMeta(route).canonical);
  }
});

test('JSON-LD serialises and the home pages carry a FAQPage', () => {
  for (const route of PAGES) {
    const meta = getPageMeta(route);
    const parsed = JSON.parse(JSON.stringify(meta.jsonLd));
    const types = parsed['@graph'].map((n: { '@type': string }) => n['@type']);
    assert.ok(types.includes('Organization'));
    assert.equal(types.includes('FAQPage'), route.id === 'home');
    assert.equal(types.includes('BreadcrumbList'), route.id === 'about');
  }
});

test('routeFromPath round-trips with pathFor and falls back to home', () => {
  for (const route of PAGES) {
    assert.deepEqual(routeFromPath(route.path), route);
    assert.deepEqual(routeFromPath(route.path.slice(0, -1) || '/'), route);
  }
  assert.equal(routeFromPath('/nope').path, '/');
  assert.equal(pathFor('km', 'about'), '/km/about/');
});
