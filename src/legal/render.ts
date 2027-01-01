// Renders a legal page as a standalone static HTML document (no React bundle),
// so it loads instantly and reads the same for people, crawlers and AI agents.
import { LEGAL_DOCS, LEGAL_FACTS, LEGAL_STATUS, type LegalBlock, type LegalDoc } from './legal.ts';

export interface LegalSite {
  siteUrl: string;
  brand: string;
  email: string;
}

const esc = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Unfilled [[...]] markers stand out so nobody publishes a gap by mistake. */
const text = (value: string): string =>
  esc(value).replace(/\[\[(.+?)\]\]/g, '<mark class="todo">[$1]</mark>');

export const legalPath = (doc: Pick<LegalDoc, 'slug'>): string => `/${doc.slug}/`;

function block(b: LegalBlock): string {
  if (b.kind === 'p') return `<p>${text(b.text)}</p>`;
  if (b.kind === 'list') return `<ul>${b.items.map((item) => `<li>${text(item)}</li>`).join('')}</ul>`;
  const head = b.head.map((h) => `<th scope="col">${text(h)}</th>`).join('');
  const rows = b.rows
    .map((row) => `<tr>${row.map((cell, i) => (i === 0 ? `<th scope="row">${text(cell)}</th>` : `<td>${text(cell)}</td>`)).join('')}</tr>`)
    .join('');
  return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

const STYLE = `
@font-face{font-family:"Inter";src:url("/fonts/inter.woff2") format("woff2");font-weight:400 700;font-display:swap}
@font-face{font-family:"Space Grotesk";src:url("/fonts/space-grotesk.woff2") format("woff2");font-weight:400 700;font-display:swap}
:root{color-scheme:dark;--bg:#191919;--fg:#f5f1ea;--muted:#a1a1aa;--line:rgba(245,241,234,.12);--ember:#ff925c;--petal:#ffb996}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.7 "Inter",ui-sans-serif,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
a{color:var(--petal);text-underline-offset:3px}
a:hover,a:focus-visible{color:var(--ember)}
.shell{max-width:760px;margin:0 auto;padding:0 24px}
header.top{border-bottom:1px solid var(--line)}
header.top .shell{display:flex;align-items:center;justify-content:space-between;height:64px}
.brand{display:inline-flex;align-items:center;gap:10px;color:var(--fg);font:700 20px "Space Grotesk",sans-serif;text-decoration:none}
.brand svg{width:22px;height:22px}
.draft{margin:32px 0 0;padding:12px 16px;border:1px solid rgba(255,146,92,.45);border-radius:10px;background:rgba(255,146,92,.08);font-size:14px}
h1{margin:40px 0 4px;font:700 clamp(32px,5vw,44px)/1.1 "Space Grotesk",sans-serif;letter-spacing:-.02em}
h2{margin:40px 0 10px;font:600 21px/1.3 "Space Grotesk",sans-serif}
.updated{margin:0;color:var(--muted);font-size:14px}
.intro{margin:24px 0 0;font-size:17px}
nav.toc{margin:28px 0 0;padding:18px 20px;border:1px solid var(--line);border-radius:12px}
nav.toc h2{margin:0 0 8px;font-size:15px}
nav.toc ol{margin:0;padding-left:20px;columns:2;column-gap:32px;font-size:15px}
nav.toc a{color:var(--fg);text-decoration:none}
nav.toc a:hover,nav.toc a:focus-visible{color:var(--petal)}
section p,section li{color:#d9d4cc}
ul{padding-left:20px}
li{margin:6px 0}
.table-wrap{overflow-x:auto}
table{width:100%;border-collapse:collapse;font-size:14px;line-height:1.55}
th,td{padding:12px 10px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}
thead th{color:var(--muted);font-weight:600}
tbody th{font-weight:500;color:var(--fg)}
mark.todo{background:rgba(255,146,92,.18);color:var(--ember);padding:0 3px;border-radius:4px}
footer.bottom{margin-top:64px;border-top:1px solid var(--line)}
footer.bottom .shell{display:flex;flex-wrap:wrap;gap:8px 20px;justify-content:space-between;padding-top:24px;padding-bottom:40px;color:var(--muted);font-size:14px}
footer.bottom nav{display:flex;flex-wrap:wrap;gap:8px 20px}
footer.bottom a{color:var(--muted);text-decoration:none}
footer.bottom a[aria-current]{color:var(--fg)}
@media (max-width:560px){nav.toc ol{columns:1}}
`.trim();

const STAR = `<svg viewBox="0 0 105.125 106.969" aria-hidden="true"><path fill="#ff925c" d="M57.094 0.031 67.969 37.188 105.125 48.063 64.344 55.313 57.094 47.156 48.031 39.906Z"/><path fill="#ffb996" d="M48.031 106.969 37.156 69.813 0 58.938 40.781 51.688 48.031 59.844 57.094 67.094Z"/></svg>`;

export function renderLegalPage(doc: LegalDoc, site: LegalSite, year: number): string {
  const draft = LEGAL_STATUS === 'draft';
  const canonical = `${site.siteUrl}${legalPath(doc)}`;
  const title = `${doc.title} | ${site.brand}`;
  const toc = doc.sections
    .map((s) => `<li><a href="#${s.id}">${esc(s.title)}</a></li>`)
    .join('');
  const sections = doc.sections
    .map((s, i) => `<section id="${s.id}" aria-labelledby="${s.id}-title"><h2 id="${s.id}-title">${i + 1}. ${esc(s.title)}</h2>${s.blocks.map(block).join('')}</section>`)
    .join('\n');
  const links = LEGAL_DOCS.map(
    (d) => `<a href="${legalPath(d)}"${d.slug === doc.slug ? ' aria-current="page"' : ''}>${esc(d.title)}</a>`,
  ).join('');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(doc.description)}" />
    <meta name="robots" content="${draft ? 'noindex,follow' : 'index,follow'}" />
    <link rel="canonical" href="${canonical}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${esc(site.brand)}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(doc.description)}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image" content="${site.siteUrl}/og/home.png" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="theme-color" content="#191919" />
    <link rel="icon" href="/favicon.ico" sizes="any" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=4" />
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
    <link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin />
    <style>${STYLE}</style>
  </head>
  <body>
    <header class="top"><div class="shell"><a class="brand" href="/">${STAR}<span>${esc(site.brand)}</span></a><a href="/">Home</a></div></header>
    <main class="shell">
      ${draft ? `<p class="draft" role="note"><strong>Draft.</strong> This page is not final and is waiting for legal review. Highlighted items are still to be confirmed.</p>` : ''}
      <h1>${esc(doc.title)}</h1>
      <p class="updated">Last updated ${text(LEGAL_FACTS.updated)}</p>
      <p class="intro">${text(doc.intro)}</p>
      <nav class="toc" aria-label="Contents"><h2>Contents</h2><ol>${toc}</ol></nav>
      ${sections}
    </main>
    <footer class="bottom"><div class="shell"><span>© ${year} ${esc(site.brand)} · <a href="mailto:${site.email}">${esc(site.email)}</a></span><nav aria-label="Legal">${links}</nav></div></footer>
  </body>
</html>
`;
}
