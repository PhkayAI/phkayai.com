import fs from 'node:fs';
import path from 'node:path';
import { generateOgImages } from './og';
import { COPY, SITE_META } from '../src/lib/i18n';
import { PAGES, SITE_URL, absoluteUrl, getPageMeta, pathFor, type PageRoute } from '../src/lib/seo';
import { LEGAL_DOCS, LEGAL_STATUS } from '../src/legal/legal';
import { legalPath, renderLegalPage } from '../src/legal/render';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const today = new Date().toISOString().slice(0, 10);

const esc = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Self-hosted brand fonts paint the first screen, so fetch them early. */
function fontPreloads(route: PageRoute): string[] {
  const fonts = ['/fonts/space-grotesk.woff2', '/fonts/inter.woff2'];
  if (route.locale === 'km') {
    fonts.push('/fonts/khmer-os-muol-light.woff2', '/fonts/khmer-os-siem-reap.woff2');
  }
  return fonts.map(
    (font) => `<link rel="preload" href="${font}" as="font" type="font/woff2" crossorigin />`,
  );
}

function headBlock(route: PageRoute): string {
  const m = getPageMeta(route);
  const ldJson = JSON.stringify(m.jsonLd).replace(/</g, '\\u003c');
  return [
    `<title>${esc(m.title)}</title>`,
    `<meta name="color-scheme" content="dark" />`,
    ...fontPreloads(route),
    `<meta name="description" content="${esc(m.description)}" />`,
    `<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1" />`,
    `<link rel="canonical" href="${m.canonical}" />`,
    ...m.alternates.map((a) => `<link rel="alternate" hreflang="${a.hreflang}" href="${a.href}" />`),
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(COPY[route.locale].brand)}" />`,
    `<meta property="og:title" content="${esc(m.title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    `<meta property="og:url" content="${m.canonical}" />`,
    `<meta property="og:locale" content="${m.ogLocale}" />`,
    `<meta property="og:locale:alternate" content="${m.ogLocaleAlternate}" />`,
    `<meta property="og:image" content="${m.ogImage}" />`,
    `<meta property="og:image:type" content="image/png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(m.ogImageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:site" content="${SITE_META.twitterHandle}" />`,
    `<meta name="twitter:title" content="${esc(m.title)}" />`,
    `<meta name="twitter:description" content="${esc(m.description)}" />`,
    `<meta name="twitter:image" content="${m.ogImage}" />`,
    `<meta name="twitter:image:alt" content="${esc(m.ogImageAlt)}" />`,
    `<script type="application/ld+json">${ldJson}</script>`,
  ].join('\n    ');
}

function sectionsHtml(copy: (typeof COPY)['en']): string {
  const sections = copy.content.sections
    .map(
      (sec) =>
        `<section id="${sec.id}"><h2>${esc(sec.title)}</h2>${sec.paragraphs.map((t) => `<p>${esc(t)}</p>`).join('')}${
          sec.items
            ? `<dl>${sec.items.map((i) => `<dt>${esc(i.title)}</dt><dd>${esc(i.body)}</dd>`).join('')}</dl>`
            : ''
        }</section>`,
    )
    .join('\n');
  const faq = `<section id="faq"><h2>${esc(copy.seo.faqTitle)}</h2>${copy.usage.faqs
    .map((f) => `<details open><summary>${esc(f.question)}</summary><p>${esc(f.answer)}</p></details>`)
    .join('')}</section>`;
  return `${sections}\n${faq}`;
}

/** Crawlable semantic HTML. React's createRoot replaces it as soon as the app mounts. */
function bodyBlock(route: PageRoute): string {
  const copy = COPY[route.locale];
  const home = pathFor(route.locale, 'home');
  const other = route.locale === 'en' ? 'km' : 'en';
  const nav = `<nav aria-label="${esc(copy.nav.mainNavAria)}"><a href="${home}">${esc(copy.brand)}</a> <a href="${home}#about">${esc(copy.nav.models)}</a> <a href="${home}#apis">${esc(copy.nav.api)}</a> <a href="${pathFor(other, route.id)}" hreflang="${other}" lang="${other}">${esc(COPY[other].localeLabel)}</a></nav>`;

  const sectionLinks = [
    `<a href="${home}#request-path">${esc(copy.footer.requestPath)}</a>`,
    `<a href="${home}#apis">${esc(copy.footer.apiDocs)}</a>`,
    `<a href="${home}#usage">${esc(copy.footer.usageAndData)}</a>`,
    `<a href="${home}#faq">${esc(copy.footer.commonQuestions)}</a>`,
  ].join(' ');
  const legalLinks = [
    `<a href="/terms/">${esc(copy.footer.terms)}</a>`,
    `<a href="/privacy/">${esc(copy.footer.privacy)}</a>`,
    `<a href="/acceptable-use/">${esc(copy.footer.acceptableUse)}</a>`,
  ].join(' ');
  const footer = `<footer><p>${sectionLinks}</p><p>${legalLinks}</p><p>© ${new Date().getFullYear()} ${esc(copy.brand)} · <a href="mailto:${SITE_META.email}">${SITE_META.email}</a> · <a href="${SITE_META.githubUrl}">GitHub</a></p></footer>`;

  const hero = copy.hero;
  const main = `<main>
<h1>${esc(hero.headlineLine1)} ${esc(hero.headlinePrefix)}${esc(hero.headlineAccent)}</h1>
<p>${esc(hero.description)}</p>
<p><a href="${home}#apis">${esc(hero.readApiDocs)}</a></p>
${sectionsHtml(copy)}
</main>`;
  return `<div id="seo-static" style="max-width:720px;margin:0 auto;padding:24px;line-height:1.6"><header>${nav}</header>${main}${footer}</div>`;
}

function renderPage(template: string, route: PageRoute): string {
  let html = template.replace(/<!--seo:start-->[\s\S]*?<!--seo:end-->/, headBlock(route));
  html = html.replace('<html lang="en">', `<html lang="${route.locale}">`);
  html = html.replace('<div id="root"></div>', `<div id="root">${bodyBlock(route)}</div>`);
  return html;
}

function sitemap(): string {
  const urls = PAGES.map((route) => {
    const alts = getPageMeta(route)
      .alternates.map((a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${a.href}" />`)
      .join('\n');
    const priority = route.locale === 'en' ? '1.0' : '0.9';
    return `  <url>\n    <loc>${absoluteUrl(route.path)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${priority}</priority>\n${alts}\n  </url>`;
  });
  // Legal pages join the sitemap only after legal review (LEGAL_STATUS = 'published').
  const legal =
    LEGAL_STATUS === 'published'
      ? LEGAL_DOCS.map(
          (doc) => `  <url>\n    <loc>${absoluteUrl(legalPath(doc))}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>yearly</changefreq>\n    <priority>0.3</priority>\n  </url>`,
        )
      : [];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${[...urls, ...legal].join('\n')}\n</urlset>\n`;
}

const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'CCBot'];

function robots(): string {
  const bots = AI_BOTS.map((bot) => `User-agent: ${bot}\nAllow: /\n`).join('\n');
  return `User-agent: *\nAllow: /\n\n${bots}\nSitemap: ${SITE_URL}/sitemap.xml\n`;
}

function llmsTxt(): string {
  const en = COPY.en;
  const km = COPY.km;
  return `# ${SITE_META.brand}

> ${en.seo.homeDescription}

${SITE_META.brand} (Khmer: ${SITE_META.brandKhmer}, "star") is an AI infrastructure startup from Cambodia. Contact: ${SITE_META.email}

## Pages
- [Home](${absoluteUrl('/')}): ${en.hero.headlineLine1} ${en.hero.headlinePrefix}${en.hero.headlineAccent}
- [Khmer home](${absoluteUrl('/km/')}): ${km.hero.headlineLine1} ${km.hero.headlinePrefix}${km.hero.headlineAccent}
${LEGAL_STATUS === 'published' ? LEGAL_DOCS.map((doc) => `- [${doc.title}](${absoluteUrl(legalPath(doc))}): ${doc.description}`).join('\n') + '\n' : ''}
## Optional
- [Full content](${absoluteUrl('/llms-full.txt')})
- [GitHub](${SITE_META.githubUrl})
`;
}

function llmsFull(): string {
  const en = COPY.en;
  const sections = en.content.sections
    .map((section) => {
      const paragraphs = section.paragraphs.join('\n\n');
      const items = section.items
        ? `\n\n${section.items.map((item) => `- ${item.title}: ${item.body}`).join('\n')}`
        : '';
      return `## ${section.title}\n${paragraphs}${items}`;
    })
    .join('\n\n');
  const faq = en.usage.faqs.map((f) => `### ${f.question}\n${f.answer}`).join('\n\n');
  return `# ${SITE_META.brand} — full content

${en.seo.homeDescription}

## ${en.hero.headlineLine1} ${en.hero.headlinePrefix}${en.hero.headlineAccent}
${en.hero.description}

${sections}

## ${en.seo.faqTitle}

${faq}

## Contact
${SITE_META.email} · ${SITE_META.githubUrl}
`;
}

async function main(): Promise<void> {
  const templatePath = path.join(dist, 'index.html');
  const template = fs.readFileSync(templatePath, 'utf8');
  if (!template.includes('<!--seo:start-->')) throw new Error('dist/index.html is missing SEO markers');

  for (const route of PAGES) {
    const dir = path.join(dist, route.path);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), renderPage(template, route));
  }

  const year = new Date().getFullYear();
  for (const doc of LEGAL_DOCS) {
    const dir = path.join(dist, legalPath(doc));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      path.join(dir, 'index.html'),
      renderLegalPage(doc, { siteUrl: SITE_URL, brand: SITE_META.brand, email: SITE_META.email }, year),
    );
  }

  fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap());
  fs.writeFileSync(path.join(dist, 'robots.txt'), robots());
  fs.writeFileSync(path.join(dist, 'llms.txt'), llmsTxt());
  fs.writeFileSync(path.join(dist, 'llms-full.txt'), llmsFull());
  await generateOgImages(dist);
  console.log(`prerendered ${PAGES.length} pages, ${LEGAL_DOCS.length} legal pages (${LEGAL_STATUS}), sitemap, robots, llms.txt, og images`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
