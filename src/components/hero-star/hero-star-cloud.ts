import { STAR_CONFIG, type LogoPiece } from './hero-star-data';

type Rgb = readonly [number, number, number];

interface PaletteEntry {
  readonly color: Rgb;
  readonly weight: number;
}

interface DecodedPiece {
  readonly piece: LogoPiece;
  readonly cells: readonly number[];
  readonly edges: readonly number[];
  readonly palette: readonly PaletteEntry[];
  readonly maxRadius: number;
}

export interface ParticleCloud {
  readonly home: Float32Array;
  readonly pos: Float32Array;
  readonly vel: Float32Array;
  readonly colors: Float32Array;
  readonly sizes: Float32Array;
  readonly alphas: Float32Array;
  readonly seeds: Float32Array;
  readonly count: number;
  readonly fitRadius: number;
}

function hexToRgb(hex: string): Rgb {
  const clean = hex.startsWith('#') ? hex.slice(1) : hex;
  const num = Number.parseInt(clean, 16);
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

function lerpRgb(a: Rgb, b: Rgb, t: number): Rgb {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function buildPalette(hex: string): readonly PaletteEntry[] {
  const base = hexToRgb(hex);
  const warm = hexToRgb('#fff4e8');
  const dark = hexToRgb('#2a1a1a');
  return [
    { color: base, weight: 0.72 },
    { color: lerpRgb(base, warm, 0.12), weight: 0.17 },
    { color: lerpRgb(base, dark, 0.2), weight: 0.08 },
    { color: lerpRgb(base, warm, 0.28), weight: 0.03 },
  ];
}

function pickEntry(palette: readonly PaletteEntry[]): PaletteEntry {
  let pick = Math.random();
  for (const entry of palette) {
    pick -= entry.weight;
    if (pick <= 0) return entry;
  }
  return palette[0] ?? { color: [1, 1, 1], weight: 1 };
}

function decodeRows(rows: readonly string[], gw: number): number[] {
  const cells: number[] = [];
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    if (!row) continue;
    const bin = atob(row);
    for (let ix = 0; ix < gw; ix++) {
      if ((bin.charCodeAt(ix >> 3) >> (7 - (ix & 7))) & 1) cells.push(ix, r);
    }
  }
  return cells;
}

function decodePiece(piece: LogoPiece): DecodedPiece {
  const [cx, cy] = STAR_CONFIG.logoCenter;
  const s = STAR_CONFIG.logoScale;
  const cells = decodeRows(piece.rows, piece.gw);
  const has = new Set<number>();
  let maxRadius = 0;
  for (let i = 0; i < cells.length; i += 2) {
    const ix = cells[i] ?? 0;
    const iy = cells[i + 1] ?? 0;
    has.add(iy * piece.gw + ix);
    maxRadius = Math.max(maxRadius, Math.hypot((piece.gx0 + ix - cx) * s, (cy - (piece.gy0 + iy)) * s));
  }
  const edges: number[] = [];
  const dirs: readonly (readonly [number, number])[] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let i = 0; i < cells.length; i += 2) {
    const ix = cells[i] ?? 0;
    const iy = cells[i + 1] ?? 0;
    for (const [dx, dy] of dirs) {
      if (!has.has((iy + dy) * piece.gw + (ix + dx))) {
        edges.push(ix, iy, dx, dy);
        break;
      }
    }
  }
  return { piece, cells, edges, palette: buildPalette(piece.color), maxRadius };
}

function createGauss() {
  let spare: number | null = null;
  return () => {
    if (spare !== null) {
      const value = spare;
      spare = null;
      return value;
    }
    let u = 0;
    let v = 0;
    let s = 0;
    do {
      u = Math.random() * 2 - 1;
      v = Math.random() * 2 - 1;
      s = u * u + v * v;
    } while (s >= 1 || s === 0);
    const mul = Math.sqrt((-2 * Math.log(s)) / s);
    spare = v * mul;
    return u * mul;
  };
}

interface DotInput {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly color: Rgb;
  readonly sizeMul: number;
  readonly alpha: number;
}

interface FillOptions {
  readonly entry: DecodedPiece;
  readonly nPiece: number;
  readonly fitRadius: number;
  readonly gauss: () => number;
  readonly addDot: (dot: DotInput) => void;
}

function fillPieceParticles({ entry, nPiece, fitRadius, gauss, addDot }: FillOptions) {
  const [cx, cy] = STAR_CONFIG.logoCenter;
  const s = STAR_CONFIG.logoScale;
  const layerStep = (STAR_CONFIG.depth * 2) / Math.max(1, STAR_CONFIG.depthLayers - 1);
  const depthFor = (x: number, y: number, spread: number) => {
    const frac = Math.min(1, Math.hypot(x, y) / (fitRadius * 1.02));
    const half = STAR_CONFIG.depth * Math.sqrt(Math.max(0, 1 - frac * frac));
    const z = Math.round((gauss() * half * spread) / layerStep) * layerStep;
    return Math.max(-half, Math.min(half, z + gauss() * layerStep * 0.35));
  };
  const nEdge = Math.round(nPiece * STAR_CONFIG.pieceShares.edge);
  const nFill = Math.round(nPiece * STAR_CONFIG.pieceShares.fill);
  const nHalo = Math.round(nPiece * STAR_CONFIG.pieceShares.halo);
  const nSpark = Math.max(0, nPiece - nEdge - nFill - nHalo);
  const nCells = Math.max(1, entry.cells.length / 2);
  const nEdgeCells = Math.max(1, entry.edges.length / 4);
  const sparkColor = hexToRgb(STAR_CONFIG.sparkColor);
  const edgeAt = (idx: number): readonly [number, number, number, number] => {
    const k = idx * 4;
    return [(entry.piece.gx0 + (entry.edges[k] ?? 0) - cx) * s, (cy - (entry.piece.gy0 + (entry.edges[k + 1] ?? 0))) * s, entry.edges[k + 2] ?? 0, -(entry.edges[k + 3] ?? 0)];
  };
  for (let i = 0; i < nEdge; i++) {
    const [wx, wy, odx, ody] = edgeAt(i % nEdgeCells);
    const x = wx + odx * (0.25 + Math.random() * 0.45) * s + gauss() * s * 0.4;
    const y = wy + ody * (0.25 + Math.random() * 0.45) * s + gauss() * s * 0.4;
    addDot({ x, y, z: depthFor(x, y, 0.85), color: pickEntry(entry.palette).color, sizeMul: 1 + Math.random() * 0.4, alpha: 0.88 + Math.random() * 0.12 });
  }
  for (let i = 0; i < nFill; i++) {
    const k = (i % nCells) * 2;
    const x = (entry.piece.gx0 + (entry.cells[k] ?? 0) - cx) * s + (Math.random() - 0.5) * s * 0.9;
    const y = (cy - (entry.piece.gy0 + (entry.cells[k + 1] ?? 0))) * s + (Math.random() - 0.5) * s * 0.9;
    addDot({ x, y, z: depthFor(x, y, 1), color: pickEntry(entry.palette).color, sizeMul: 0.85 + Math.random() * 0.55, alpha: 0.58 + Math.random() * 0.34 });
  }
  for (let i = 0; i < nSpark; i++) {
    const k = ((Math.random() * nCells) | 0) * 2;
    const x = (entry.piece.gx0 + (entry.cells[k] ?? 0) - cx) * s + (Math.random() - 0.5) * s;
    const y = (cy - (entry.piece.gy0 + (entry.cells[k + 1] ?? 0))) * s + (Math.random() - 0.5) * s;
    addDot({ x, y, z: depthFor(x, y, 0.9), color: sparkColor, sizeMul: 1.5 + Math.random() * 0.6, alpha: 0.85 + Math.random() * 0.15 });
  }
  for (let i = 0; i < nHalo; i++) {
    const [ex, ey, odx, ody] = edgeAt((Math.random() * nEdgeCells) | 0);
    const out = 0.03 + Math.pow(Math.random(), 1.7) * 0.36;
    const dist = Math.hypot(ex, ey) || 1;
    const rx = odx * 0.55 + (ex - entry.piece.centroid[0]) / dist;
    const ry = ody * 0.55 + (ey - entry.piece.centroid[1]) / dist;
    const rl = Math.hypot(rx, ry) || 1;
    addDot({ x: ex + (rx / rl) * out, y: ey + (ry / rl) * out, z: gauss() * 0.1, color: pickEntry(entry.palette).color, sizeMul: 0.7 + Math.random() * 0.5, alpha: 0.38 + Math.random() * 0.3 });
  }
}

export function createParticleCloud(count: number): ParticleCloud {
  const pieces = STAR_CONFIG.logoPieces.map(decodePiece);
  const totalShare = STAR_CONFIG.logoPieces.reduce((sum, p) => sum + p.share, 0);
  const fitRadius = Math.max(...pieces.map((p) => p.maxRadius));
  const home = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const alphas = new Float32Array(count);
  const seeds = new Float32Array(count);
  const [minSize, maxSize] = STAR_CONFIG.sizeRange;
  let v = 0;
  const addDot = (dot: DotInput) => {
    if (v >= count) return;
    const jitter = 0.88 + Math.random() * 0.24;
    colors[v * 3] = Math.min(1, dot.color[0] * jitter);
    colors[v * 3 + 1] = Math.min(1, dot.color[1] * jitter);
    colors[v * 3 + 2] = Math.min(1, dot.color[2] * jitter);
    sizes[v] = (minSize + Math.pow(Math.random(), 2) * (maxSize - minSize)) * dot.sizeMul;
    alphas[v] = dot.alpha;
    seeds[v] = Math.random();
    home[v * 3] = dot.x;
    home[v * 3 + 1] = dot.y;
    home[v * 3 + 2] = dot.z;
    v += 1;
  };
  const gauss = createGauss();
  let remaining = count;
  for (let p = 0; p < pieces.length; p++) {
    const entry = pieces[p];
    if (!entry) continue;
    const nPiece = p === pieces.length - 1 ? remaining : Math.round(count * (entry.piece.share / totalShare));
    remaining -= nPiece;
    fillPieceParticles({ entry, nPiece, fitRadius, gauss, addDot });
  }
  return {
    home,
    pos: new Float32Array(home),
    vel: new Float32Array(count * 3),
    colors,
    sizes,
    alphas,
    seeds,
    count: v,
    fitRadius: fitRadius * 1.03,
  };
}

export function buildPerspectiveMatrix(fovDeg: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1 / Math.tan(((fovDeg * Math.PI) / 180) / 2);
  const nf = 1 / (near - far);
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]);
}

export function buildModelViewMatrix(rotY: number, floatY: number, camZ: number): Float32Array {
  const c = Math.cos(rotY);
  const s = Math.sin(rotY);
  return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, floatY, -camZ, 1]);
}
