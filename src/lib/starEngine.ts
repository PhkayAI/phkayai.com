export type RoutingModeId = 'default' | 'latency' | 'failover';

export interface RoutingMode {
  id: RoutingModeId;
  label: string;
  shortLabel: string;
  strategy: string;
  roleLabel: string;
  endpointPath: string;
  summary: string;
  primaryPathColor: string;
  secondaryPathColor: string;
  /** Offset magnitude (in SVG units) applied diagonally along the routing channel */
  channelGap: number;
  /** Subtle resting rotation (degrees) for the star geometry */
  restingRotation: number;
  /** Emphasis weights for upper-right (Ember) and lower-left (Petal) paths */
  emberScale: number;
  petalScale: number;
}

export const ROUTING_MODES: readonly RoutingMode[] = [
  {
    id: 'default',
    label: 'Balanced route',
    shortLabel: 'Balanced',
    strategy: 'Cost-optimized',
    roleLabel: 'Primary',
    endpointPath: 'https://api.phkayai.com/v1/chat/completions',
    summary: 'Automatically pairs quality and token efficiency for everyday product workloads.',
    primaryPathColor: '#FF925C',
    secondaryPathColor: '#F2B6CD',
    channelGap: 0,
    restingRotation: 0,
    emberScale: 1.03,
    petalScale: 0.98,
  },
  {
    id: 'latency',
    label: 'Fastest route',
    shortLabel: 'Fastest',
    strategy: 'Lowest latency',
    roleLabel: 'Edge',
    endpointPath: 'https://api.phkayai.com/v1/responses',
    summary: 'Directs live chat, voice, and customer-facing apps to the quickest model region.',
    primaryPathColor: '#F2B6CD',
    secondaryPathColor: '#FF925C',
    channelGap: 3.5,
    restingRotation: -8,
    emberScale: 0.97,
    petalScale: 1.05,
  },
  {
    id: 'failover',
    label: 'Resilient route',
    shortLabel: 'Resilient',
    strategy: 'Auto failover',
    roleLabel: 'Failover',
    endpointPath: 'https://api.phkayai.com/v1/agents/run',
    summary: 'Switches seamlessly to healthy backup providers so critical AI agents stay online.',
    primaryPathColor: '#FF925C',
    secondaryPathColor: '#F2B6CD',
    channelGap: 6,
    restingRotation: 8,
    emberScale: 1.01,
    petalScale: 1.01,
  },
] as const;

export const ROUTING_MODE_ORDER: readonly RoutingModeId[] = [
  'default',
  'latency',
  'failover',
] as const;

export function getRoutingMode(id: RoutingModeId): RoutingMode {
  return ROUTING_MODES.find((mode) => mode.id === id) ?? ROUTING_MODES[0];
}

export function getNextRoutingMode(current: RoutingModeId): RoutingModeId {
  const index = ROUTING_MODE_ORDER.indexOf(current);
  if (index === -1) {
    return ROUTING_MODE_ORDER[0];
  }
  return ROUTING_MODE_ORDER[(index + 1) % ROUTING_MODE_ORDER.length];
}

export interface NormalizedPointer {
  /** -1 (left edge) to +1 (right edge) */
  x: number;
  /** -1 (top edge) to +1 (bottom edge) */
  y: number;
}

export interface StarKinematics {
  /** Whole star translation in px */
  translateX: number;
  translateY: number;
  /** Tilt rotation in degrees */
  rotate: number;
  /** Upper-right Ember path offset in SVG units */
  emberDx: number;
  emberDy: number;
  /** Lower-left Petal path offset in SVG units */
  petalDx: number;
  petalDy: number;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Converts pointer coordinates inside a bounding box into clamped [-1, 1] space.
 */
export function normalizePointer(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number }
): NormalizedPointer {
  if (rect.width <= 0 || rect.height <= 0) {
    return { x: 0, y: 0 };
  }
  const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
  const ny = ((clientY - rect.top) / rect.height) * 2 - 1;
  return {
    x: clamp(nx, -1, 1),
    y: clamp(ny, -1, 1),
  };
}

/**
 * Computes spring targets for the interactive two-path Routing Star.
 * When reducedMotion is enabled, pointer parallax is zeroed out while preserving
 * clear resting geometry per routing mode.
 */
export function computeStarKinematics(
  pointer: NormalizedPointer,
  modeId: RoutingModeId,
  isHovered: boolean,
  reducedMotion: boolean
): StarKinematics {
  const mode = getRoutingMode(modeId);

  if (reducedMotion) {
    const gap = mode.channelGap * 0.5;
    return {
      translateX: 0,
      translateY: 0,
      rotate: 0,
      emberDx: gap,
      emberDy: -gap,
      petalDx: -gap,
      petalDy: gap,
    };
  }

  const px = clamp(pointer.x, -1, 1);
  const py = clamp(pointer.y, -1, 1);
  const distanceFromCenter = Math.min(1, Math.hypot(px, py));
  const hoverSplit = isHovered ? 3.2 + distanceFromCenter * 2.4 : 0;
  const diagonalGap = (mode.channelGap + hoverSplit) * 0.55;

  return {
    translateX: Number((px * 14).toFixed(2)),
    translateY: Number((py * 14).toFixed(2)),
    rotate: Number((mode.restingRotation + px * 7 - py * 4).toFixed(2)),
    emberDx: Number((diagonalGap + px * 2.4).toFixed(2)),
    emberDy: Number((-diagonalGap + py * 2.4).toFixed(2)),
    petalDx: Number((-diagonalGap - px * 1.8).toFixed(2)),
    petalDy: Number((diagonalGap - py * 1.8).toFixed(2)),
  };
}
