export interface LogoPiece {
  readonly color: string;
  readonly share: number;
  readonly gx0: number;
  readonly gy0: number;
  readonly gw: number;
  readonly centroid: readonly [number, number];
  readonly rows: readonly string[];
}

export const STAR_CONFIG = {
  logoCenter: [84, 73.5] as const,
  logoScale: 0.030937,
  logoPieces: [
    {
      color: '#ff925c',
      share: 0.5002,
      gx0: 79,
      gy0: 14,
      gw: 65,
      centroid: [0.4892, 0.5567] as const,
      rows: [
        'ACAAAAAAAAAA', 'ACAAAAAAAAAA', 'AGAAAAAAAAAA', 'AHAAAAAAAAAA', 'AHAAAAAAAAAA',
        'AHAAAAAAAAAA', 'AHgAAAAAAAAA', 'APgAAAAAAAAA', 'APgAAAAAAAAA', 'APgAAAAAAAAA',
        'APwAAAAAAAAA', 'AfwAAAAAAAAA', 'AfwAAAAAAAAA', 'Af4AAAAAAAAA', 'Af4AAAAAAAAA',
        'Af4AAAAAAAAA', 'A/4AAAAAAAAA', 'A/8AAAAAAAAA', 'A/8AAAAAAAAA', 'A/8AAAAAAAAA',
        'B/+AAAAAAAAA', 'B/+AAAAAAAAA', 'B/+AAAAAAAAA', 'B//AAAAAAAAA', 'D//AAAAAAAAA',
        'D//AAAAAAAAA', 'D//AAAAAAAAA', 'D//gAAAAAAAA', 'D//gAAAAAAAA', 'H//gAAAAAAAA',
        'H//wAAAAAAAA', 'H//wAAAAAAAA', 'H//wAAAAAAAA', 'P//wAAAAAAAA', 'P//4AAAAAAAA',
        'P//4AAAAAAAA', 'P//4AAAAAAAA', 'P//8AAAAAAAA', 'f//8AAAAAAAA', 'f//8AAAAAAAA',
        'f//+AAAAAAAA', 'f//+AAAAAAAA', '////gAAAAAAA', '////+AAAAAAA', '/////wAAAAAA',
        '//////AAAAAA', 'P/////4AAAAA', 'H//////gAAAA', 'D//////8AAAA', 'B///////gAAA',
        'Af//////+AAA', 'AP///////wAA', 'AH////////AA', 'AD////////4A', 'AB////////+A',
        'AA///////+AA', 'AAf//////AAA', 'AAP/////AAAA', 'AAH////AAAAA', 'AAD///gAAAAA',
        'AAB//gAAAAAA', 'AAB/wAAAAAAA', 'AAAwAAAAAAAA',
      ],
    },
    {
      color: '#ffb996',
      share: 0.4998,
      gx0: 25,
      gy0: 72,
      gw: 64,
      centroid: [-0.5074, -0.5859] as const,
      rows: [
        'AAAAAAAMAAA=', 'AAAAAAP+AAA=', 'AAAAAH//AAA=', 'AAAAH///gAA=', 'AAAD////wAA=',
        'AAD/////4AA=', 'AD//////4AA=', 'B///////8AA=', '////////+AA=', 'P////////AA=',
        'B////////gA=', 'AP///////4A=', 'AA///////8A=', 'AAH//////+A=', 'AAAf//////A=',
        'AAAD//////w=', 'AAAAf/////4=', 'AAAAB/////8=', 'AAAAAP////8=', 'AAAAAA////8=',
        'AAAAAAH///8=', 'AAAAAAA///8=', 'AAAAAAA///8=', 'AAAAAAA///4=', 'AAAAAAA///4=',
        'AAAAAAAf//4=', 'AAAAAAAf//4=', 'AAAAAAAf//w=', 'AAAAAAAP//w=', 'AAAAAAAP//w=',
        'AAAAAAAP//w=', 'AAAAAAAH//g=', 'AAAAAAAH//g=', 'AAAAAAAH//g=', 'AAAAAAAH//g=',
        'AAAAAAAD//g=', 'AAAAAAAD//A=', 'AAAAAAAD//A=', 'AAAAAAAB//A=', 'AAAAAAAB//A=',
        'AAAAAAAB/+A=', 'AAAAAAAB/+A=', 'AAAAAAAA/+A=', 'AAAAAAAA/+A=', 'AAAAAAAA/+A=',
        'AAAAAAAAf8A=', 'AAAAAAAAf8A=', 'AAAAAAAAf8A=', 'AAAAAAAAf8A=', 'AAAAAAAAP4A=',
        'AAAAAAAAP4A=', 'AAAAAAAAP4A=', 'AAAAAAAAH4A=', 'AAAAAAAAHwA=', 'AAAAAAAAHwA=',
        'AAAAAAAADwA=', 'AAAAAAAADwA=', 'AAAAAAAADwA=', 'AAAAAAAADgA=', 'AAAAAAAABgA=',
        'AAAAAAAABgA=', 'AAAAAAAABgA=',
      ],
    },
  ] satisfies readonly LogoPiece[],
  pieceShares: { edge: 0.26, fill: 0.6, halo: 0.1 },
  counts: { desktop: 8000, mobile: 5000 },
  sparkColor: '#fff2e4',
  depth: 0.4,
  depthLayers: 5,
  jitterAmp: 0.012,
  sizeRange: [0.013, 0.046] as const,
  floatAmplitude: 0.12,
  floatSpeed: 0.8,
  spin: 0.28,
  follow: { maxY: 0.5, ease: 3.0 },
  repel: { radiusPx: 105, push: 20, spring: 60, damping: 6.0 },
  hoverGlow: 0.1,
  hoverAlpha: 0.8,
  hoverGrow: 0.22,
  hoverRadiusScale: 0.68,
  fov: 40,
  fitMarginV: 1.75,
  fitMarginH: 1.7,
  fitZ: { min: 7.5, max: 16.0 },
  camOffsetY: 0,
  dprCap: 2,
  dprCapMobile: 1.75,
} as const;
