import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import { PHKAY_RAY, PHKAY_RAY_OPPOSITE } from '../src/components/ProviderIcons';
import { COPY, SITE_META } from '../src/lib/i18n';

const root = path.resolve(import.meta.dirname, '..');
const font = (pkg: string, file: string) =>
  fs.readFileSync(path.join(root, 'node_modules/@fontsource', pkg, 'files', file));

const fonts = [
  { name: 'Space Grotesk', data: font('space-grotesk', 'space-grotesk-latin-700-normal.woff2'), weight: 700 as const, style: 'normal' as const },
  { name: 'Inter', data: font('inter', 'inter-latin-500-normal.woff2'), weight: 500 as const, style: 'normal' as const },
];

const INK = '#191919';
const CREAM = '#F5F1EA';
const ORANGE = '#FF925C';
const PETAL = '#ffb996';

// satori takes a React-element-like object tree; avoids needing JSX in a script.
type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, props: Record<string, unknown>, ...children: unknown[]): Node => ({
  type,
  props: { ...props, children: children.length === 1 ? children[0] : children },
});

function star(size: number): Node {
  return h(
    'svg',
    { width: size, height: size, viewBox: '0 0 105.125 106.969' },
    h('path', { d: PHKAY_RAY, fill: ORANGE }),
    h('path', { d: PHKAY_RAY_OPPOSITE, fill: PETAL }),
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
    kicker: 'AI Gateway & Agent Platform',
    line1: en.hero.headlineLine1,
    line2: `${en.hero.headlinePrefix}${en.hero.headlineAccent}`,
    sub: en.seo.homeDescription,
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
      h('div', { style: { fontSize: 24, color: PETAL } }, SITE_META.domain),
    ),
    h(
      'div',
      { style: { display: 'flex', flexDirection: 'column' } },
      h('div', { style: { fontSize: 26, color: ORANGE, letterSpacing: 0 } }, card.kicker),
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
}
