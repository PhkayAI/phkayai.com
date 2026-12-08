import fs from 'node:fs';
import path from 'node:path';
import { generateOgImages } from './og';
import { COPY, SITE_META } from '../src/lib/i18n';
import { PAGES, SITE_URL, absoluteUrl, getPageMeta, pathFor, type PageRoute } from '../src/lib/seo';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const today = new Date().toISOString().slice(0, 10);

const esc = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Latin Space Grotesk 700 (headline) and Inter 400 (body) paint the first screen, so fetch them early. */
function fontPreloads(route: PageRoute): string[] {
  const assets = fs.readdirSync(path.join(dist, 'assets'));
  const wanted = [/^space-grotesk-latin-700-normal-.*\.woff2$/, /^inter-latin-400-normal-.*\.woff2$/];
  if (route.locale === 'km') wanted.push(/^noto-sans-khmer-khmer-700-normal-.*\.woff2$/);
  return wanted.flatMap((pattern) => {
    const file = assets.find((name) => pattern.test(name));
    return file
      ? [`<link rel="preload" href="/assets/${file}" as="font" type="font/woff2" crossorigin />`]
      : [];
  });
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
    `<meta property="og:site_name" content="${SITE_META.brand}" />`,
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
        `<section id="${sec.id}"><h2>${esc(sec.title)}</h2>${sec.paragraphs.map((t) => `<p>${esc(t)}</p>`).join('')}${sec.items ? `<dl>${sec.items.map((i) => `<dt>${esc(i.title)}</dt><dd>${esc(i.body)}</dd>`).join('')}</dl>` : ''}</section>`,
    )
    .join('\n');
  const faq = `<section id="faq"><h2>${esc(copy.seo.faqTitle)}</h2>${copy.seo.faq
    .map((f) => `<details open><summary>${esc(f.question)}</summary><p>${esc(f.answer)}</p></details>`)
    .join('')}</section>`;
  return `${sections}\n${faq}`;
}

/** Crawlable semantic HTML. React's createRoot replaces it as soon as the app mounts. */
function bodyBlock(route: PageRoute): string {
  const copy = COPY[route.locale];
  const home = pathFor(route.locale, 'home');
  const about = pathFor(route.locale, 'about');
  const other = route.locale === 'en' ? 'km' : 'en';
  const nav = `<nav aria-label="Primary"><a href="${home}">${esc(SITE_META.brand)}</a> <a href="${about}">${esc(copy.nav.about)}</a> <a href="mailto:${SITE_META.email}">${esc(copy.nav.contact)}</a> <a href="${pathFor(other, route.id)}" hreflang="${other}" lang="${other}">${esc(COPY[other].localeLabel)}</a></nav>`;

  const sectionLinks = copy.content.sections
    .map((sec) => `<a href="${home}#${sec.id}">${esc(sec.title)}</a>`)
    .join(' ');
  const footer = `<footer><p>${sectionLinks} <a href="${home}#faq">${esc(copy.seo.faqTitle)}</a></p><p>© ${new Date().getFullYear()} ${SITE_META.brand} · ${esc(copy.footer.origin)} · <a href="${SITE_META.githubUrl}">${esc(copy.footer.github)}</a> · <a href="mailto:${SITE_META.email}">${SITE_META.email}</a></p></footer>`;

  let main: string;
  if (route.id === 'about') {
    const a = copy.about;
    main = `<main><article>
<p>${esc(a.kicker)}</p>
<h1>${esc(a.title)}</h1>
<p>${esc(a.leadPrefix)} (${esc(a.leadMiddle)}) ${esc(a.leadSuffix)}</p>
<section><h2>${esc(a.pillar1Title)}</h2><p>${esc(a.pillar1Body)}</p></section>
<section><h2>${esc(a.pillar2Title)}</h2><p>${esc(a.pillar2Body)}</p></section>
<p>${esc(a.origin)}</p>
<p><a href="${home}">${esc(a.secondaryAction)}</a></p>
</article>
${sectionsHtml(copy)}
</main>`;
  } else {
    const hero = copy.hero;
    main = `<main>
<p>${esc(hero.eyebrowPrimary)} / ${esc(hero.eyebrowSecondary)}</p>
<h1>${esc(hero.headlineLine1)} ${esc(hero.headlineLine2)}</h1>
<p>${esc(hero.description)}</p>
<ul>${hero.pillars.map((p) => `<li><strong>${esc(p.label)}</strong>: ${esc(p.value)}</li>`).join('')}</ul>
${sectionsHtml(copy)}
</main>`;
  }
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
    const priority = route.id === 'home' ? (route.locale === 'en' ? '1.0' : '0.9') : '0.7';
    return `  <url>\n    <loc>${absoluteUrl(route.path)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${priority}</priority>\n${alts}\n  </url>`;
  }).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;
}

const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'CCBot'];

function robots(): string {
  const bots = AI_BOTS.map((bot) => `User-agent: ${bot}\nAllow: /\n`).join('\n');
  return `User-agent: *\nAllow: /\n\n${bots}\nSitemap: ${SITE_URL}/sitemap.xml\n`;
}

function llmsTxt(): string {
  const en = COPY.en;
  return `# ${SITE_META.brand}

> ${en.seo.homeDescription}

${SITE_META.brand} (Khmer: ${SITE_META.brandKhmer}, "star") is an AI infrastructure startup from Cambodia. Contact: ${SITE_META.email}

## Pages
- [Home](${absoluteUrl('/')}): ${en.hero.headlineLine1} ${en.hero.headlineLine2}
- [About](${absoluteUrl('/about/')}): ${en.seo.aboutDescription}
- [Khmer home](${absoluteUrl('/km/')}): ខ្មែរ
- [Khmer about](${absoluteUrl('/km/about/')}): ខ្មែរ

## Optional
- [Full content](${absoluteUrl('/llms-full.txt')})
- [GitHub](${SITE_META.githubUrl})
`;
}

function llmsFull(): string {
  const en = COPY.en;
  const routes = Object.values(en.star.routes)
    .map((r) => `- ${r.label} (${r.strategy}): ${r.summary}`)
    .join('\n');
  const pillars = en.hero.pillars.map((p) => `- ${p.label}: ${p.value}`).join('\n');
  const faq = en.seo.faq.map((f) => `### ${f.question}\n${f.answer}`).join('\n\n');
  return `# ${SITE_META.brand} — full content

${en.seo.homeDescription}

## ${en.hero.headlineLine1} ${en.hero.headlineLine2}
${en.hero.description}

${pillars}

## Routing modes
${routes}

## About
${en.about.leadPrefix} (${en.about.leadMiddle}) ${en.about.leadSuffix}

### ${en.about.pillar1Title}
${en.about.pillar1Body}

### ${en.about.pillar2Title}
${en.about.pillar2Body}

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

  fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap());
  fs.writeFileSync(path.join(dist, 'robots.txt'), robots());
  fs.writeFileSync(path.join(dist, 'llms.txt'), llmsTxt());
  fs.writeFileSync(path.join(dist, 'llms-full.txt'), llmsFull());
  await generateOgImages(dist);
  console.log(`prerendered ${PAGES.length} pages, sitemap, robots, llms.txt, og images`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
