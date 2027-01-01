import type { ProviderKey } from '../components/ProviderIcons';
import { demoModels } from './demoModels';

type RequestPathViewId = 'live';

interface GraphPoint {
  x: number;
  y: number;
}

interface AnchorRect {
  left: number;
  right: number;
  cy: number;
}

interface OrthogonalConnector {
  id: string;
  index: number;
  side: 'left' | 'right';
  points: GraphPoint[];
  d: string;
  startDot: GraphPoint;
}

interface CheckCardItem {
  id: string;
}

interface RunCardItem {
  id: string;
  model: string;
  provider: ProviderKey;
}

interface RequestPathViewSpec {
  id: RequestPathViewId;
  defaultActiveRunId: string;
  cards: RunCardItem[];
}

export const CHECK_CARDS: CheckCardItem[] = [
  { id: 'key-permissions' },
  { id: 'allowed-models' },
  { id: 'spend-rate-caps' },
  { id: 'budget-check' },
];

export const REQUEST_PATH_VIEWS: Record<RequestPathViewId, RequestPathViewSpec> = {
  live: {
    id: 'live',
    defaultActiveRunId: 'billing-sync',
    cards: [
      { id: 'billing-sync', model: demoModels.gpt.name, provider: 'openai' },
      { id: 'privacy-check', model: demoModels.sonnet.name, provider: 'anthropic' },
      { id: 'search-rerank', model: demoModels.gemini.name, provider: 'gemini' },
    ],
  },
};

/**
 * Generates an SVG path string with crisp rounded 90-degree elbows from an
 * ordered list of orthogonal waypoints.
 */
export function buildOrthogonalPath(points: GraphPoint[], radius = 7): string {
  if (points.length < 2) return '';
  if (points.length === 2) {
    return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
  }

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const next = points[i + 1];

    const v1x = curr.x - prev.x;
    const v1y = curr.y - prev.y;
    const len1 = Math.hypot(v1x, v1y);

    const v2x = next.x - curr.x;
    const v2y = next.y - curr.y;
    const len2 = Math.hypot(v2x, v2y);

    if (len1 === 0 || len2 === 0) {
      d += ` L ${curr.x} ${curr.y}`;
      continue;
    }

    const r = Math.min(radius, len1 / 2, len2 / 2);
    const p1x = curr.x - (v1x / len1) * r;
    const p1y = curr.y - (v1y / len1) * r;
    const p2x = curr.x + (v2x / len2) * r;
    const p2y = curr.y + (v2y / len2) * r;

    d += ` L ${p1x.toFixed(1)} ${p1y.toFixed(1)} Q ${curr.x} ${curr.y} ${p2x.toFixed(1)} ${p2y.toFixed(1)}`;
  }

  const last = points[points.length - 1];
  d += ` L ${last.x} ${last.y}`;
  return d;
}

/**
 * Computes crisp orthogonal rounded-elbow connectors converging from the left
 * pre-flight check rail into the central Phkay star hub and branching out to
 * the right destination cards.
 */
export function buildStarConnectors(
  leftCards: AnchorRect[],
  hub: AnchorRect,
  rightCards: AnchorRect[],
  radius = 7
): OrthogonalConnector[] {
  const connectors: OrthogonalConnector[] = [];

  leftCards.forEach((card, index) => {
    const startX = card.right;
    const endX = hub.left - 3;
    const midX = Math.round((startX + endX) / 2);
    const points: GraphPoint[] =
      Math.abs(card.cy - hub.cy) < 2
        ? [
            { x: startX, y: card.cy },
            { x: endX, y: hub.cy },
          ]
        : [
            { x: startX, y: card.cy },
            { x: midX, y: card.cy },
            { x: midX, y: hub.cy },
            { x: endX, y: hub.cy },
          ];

    connectors.push({
      id: `left-${index}`,
      index,
      side: 'left',
      points,
      d: buildOrthogonalPath(points, radius),
      startDot: { x: startX, y: card.cy },
    });
  });

  rightCards.forEach((card, index) => {
    const startX = hub.right;
    const endX = card.left - 4;
    const midX = Math.round((startX + endX) / 2);
    const points: GraphPoint[] =
      Math.abs(card.cy - hub.cy) < 2
        ? [
            { x: startX, y: hub.cy },
            { x: endX, y: card.cy },
          ]
        : [
            { x: startX, y: hub.cy },
            { x: midX, y: hub.cy },
            { x: midX, y: card.cy },
            { x: endX, y: card.cy },
          ];

    connectors.push({
      id: `right-${index}`,
      index,
      side: 'right',
      points,
      d: buildOrthogonalPath(points, radius),
      startDot: { x: startX, y: hub.cy },
    });
  });

  return connectors;
}
