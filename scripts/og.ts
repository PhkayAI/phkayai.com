import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import { COPY, SITE_META } from '../src/lib/i18n';

const root = path.resolve(import.meta.dirname, '..');
const font = (pkg: string, file: string) =>
  fs.readFileSync(path.join(root, 'node_modules/@fontsource', pkg, 'files', file));

const fonts = [
  { name: 'Space Grotesk', data: font('space-grotesk', 'space-grotesk-latin-700-normal.woff'), weight: 700 as const, style: 'normal' as const },
  { name: 'Inter', data: font('inter', 'inter-latin-500-normal.woff'), weight: 500 as const, style: 'normal' as const },
];

const INK = '#21182C';
const CREAM = '#F5F1EA';
const ORANGE = '#FF925C';
const PINK = '#F2B6CD';

// satori takes a React-element-like object tree; avoids needing JSX in a script.
type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, props: Record<string, unknown>, ...children: unknown[]): Node => ({
  type,
  props: { ...props, children: children.length === 1 ? children[0] : children },
});

function star(size: number): Node {
  return h(
    'svg',
    { width: size, height: size, viewBox: '0 0 100 100' },
    h('path', { d: 'M51 9C53 35 65 47 91 49L46.5 46.5Z', fill: ORANGE }),
    h('path', { d: 'M49 91C47 65 35 53 9 51L53.5 53.5Z', fill: PINK }),
  );
}

interface Card {
  file: string;
  kicker: string;
  line1: string;
  line2: string;
  sub: string;
}

// Satori cannot shape Khmer, so every card uses English text (the mark and brand stay).
const en = COPY.en;
const cards: Card[] = [
  {
    file: 'home',
    kicker: `${en.hero.eyebrowPrimary} / ${en.hero.eyebrowSecondary}`,
    line1: en.hero.headlineLine1,
    line2: en.hero.headlineLine2,
    sub: 'One API for leading AI models. Smart routing, failover and budget control.',
  },
  {
    file: 'about',
    kicker: 'ABOUT PHKAY',
    line1: 'A guiding star for',
    line2: 'modern AI products.',
    sub: 'AI infrastructure startup. Built in Cambodia.',
  },
];

function tree(card: Card): Node {
  return h(
    'div',
    {
      style: {
        width: 1200, height: 630, display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
        boxSizing: 'border-box', background: INK, color: CREAM, padding: 72, fontFamily: 'Inter',
      },
    },
    h(
      'div',
      { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' } },
      h(
        'div',
        { style: { display: 'flex', alignItems: 'center' } },
        star(56),
        h('div', { style: { marginLeft: 16, fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 40, letterSpacing: -1 } }, SITE_META.brand),
      ),
      h('div', { style: { fontSize: 24, color: PINK } }, SITE_META.domain),
    ),
    h(
      'div',
      { style: { display: 'flex', flexDirection: 'column' } },
      h('div', { style: { fontSize: 26, color: ORANGE, letterSpacing: 3, textTransform: 'uppercase' } }, card.kicker),
      h(
        'div',
        { style: { display: 'flex', flexDirection: 'column', marginTop: 20, fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 92, lineHeight: 1.02, letterSpacing: -3 } },
        h('div', {}, card.line1),
        h('div', {}, card.line2),
      ),
      h('div', { style: { marginTop: 28, fontSize: 30, color: 'rgba(245,241,234,0.75)' } }, card.sub),
    ),
  );
}

async function render(node: Node, width: number): Promise<Buffer> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const svg = await satori(node as any, { width: 1200, height: 630, fonts });
  return new Resvg(svg, { fitTo: { mode: 'width', value: width } }).render().asPng();
}

export async function generateOgImages(distDir: string): Promise<void> {
  const out = path.join(distDir, 'og');
  fs.mkdirSync(out, { recursive: true });
  for (const card of cards) {
    const png = await render(tree(card), 1200);
    // The Khmer pages share the English-text card (see note above).
    fs.writeFileSync(path.join(out, `${card.file}.png`), png);
    fs.writeFileSync(path.join(out, `${card.file}-km.png`), png);
  }

  // Square brand icons (logo for JSON-LD, apple-touch-icon, PWA).
  const iconNode = (size: number): Node =>
    h(
      'div',
      { style: { width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center', background: INK } },
      star(Math.round(size * 0.62)),
    );
  for (const [name, size] of [['icon-512.png', 512], ['apple-touch-icon.png', 180]] as const) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const svg = await satori(iconNode(size) as any, { width: size, height: size, fonts });
    fs.writeFileSync(path.join(distDir, name), new Resvg(svg).render().asPng());
  }
}
