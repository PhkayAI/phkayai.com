import type { ProviderKey } from '../components/ProviderIcons';
import { demoModels } from './demoModels';

export type RequestPathViewId = 'apis' | 'agents' | 'live';

export type CheckAccent = 'violet' | 'sky' | 'teal' | 'amber';
export type RunStatusTone = 'running' | 'done' | 'needs-you' | 'native';

export interface GraphPoint {
  x: number;
  y: number;
}

export interface AnchorRect {
  left: number;
  right: number;
  cy: number;
}

export interface OrthogonalConnector {
  id: string;
  index: number;
  side: 'left' | 'right';
  points: GraphPoint[];
  d: string;
  startDot: GraphPoint;
}

export interface CheckCardItem {
  id: string;
  name: string;
  sub: string;
  accent: CheckAccent;
}

export interface RunCardItem {
  id: string;
  name: string;
  model: string;
  provider: ProviderKey;
  status: string;
  tone: RunStatusTone;
}

export interface RequestPathViewSpec {
  id: RequestPathViewId;
  tabLabel: string;
  panelTitle: string;
  panelBadge: string;
  summaryText: string;
  defaultActiveRunId: string;
  cards: RunCardItem[];
}

export const CHECK_CARDS: CheckCardItem[] = [
  {
    id: 'key-permissions',
    name: 'Key permissions',
    sub: 'Workspace policy',
    accent: 'violet',
  },
  {
    id: 'allowed-models',
    name: 'Allowed models',
    sub: 'Key allowlist',
    accent: 'sky',
  },
  {
    id: 'spend-rate-caps',
    name: 'Spend & rate caps',
    sub: 'Budget · RPM · TPM',
    accent: 'teal',
  },
  {
    id: 'budget-check',
    name: 'Budget check',
    sub: 'Pre-flight hold',
    accent: 'amber',
  },
];

export const REQUEST_PATH_VIEWS: Record<RequestPathViewId, RequestPathViewSpec> = {
  live: {
    id: 'live',
    tabLabel: 'Live routing',
    panelTitle: 'Live routing',
    panelBadge: '4 checks · 3 routes',
    summaryText: '3 active',
    defaultActiveRunId: 'billing-sync',
    cards: [
      {
        id: 'billing-sync',
        name: 'Billing sync',
        model: demoModels.gpt.name,
        provider: 'openai',
        status: 'Running',
        tone: 'running',
      },
      {
        id: 'privacy-check',
        name: 'Privacy check',
        model: demoModels.sonnet.name,
        provider: 'anthropic',
        status: 'Done',
        tone: 'done',
      },
      {
        id: 'search-rerank',
        name: 'Search rerank',
        model: demoModels.gemini.name,
        provider: 'gemini',
        status: 'Running',
        tone: 'running',
      },
    ],
  },
  agents: {
    id: 'agents',
    tabLabel: 'Agent runs',
    panelTitle: 'Agent runs',
    panelBadge: '4 checks · 4 agents',
    summaryText: '4 bounded',
    defaultActiveRunId: 'planner-agent',
    cards: [
      {
        id: 'planner-agent',
        name: 'Planner agent',
        model: demoModels.opus.name,
        provider: 'anthropic',
        status: 'Running',
        tone: 'running',
      },
      {
        id: 'tool-runner',
        name: 'Tool runner',
        model: demoModels.gpt.name,
        provider: 'openai',
        status: 'Done',
        tone: 'done',
      },
      {
        id: 'code-reviewer',
        name: 'Code reviewer',
        model: demoModels.sonnet.name,
        provider: 'anthropic',
        status: 'Running',
        tone: 'running',
      },
      {
        id: 'agent-budget-cap',
        name: 'Agent budget cap',
        model: demoModels.gemini.name,
        provider: 'gemini',
        status: 'Needs you',
        tone: 'needs-you',
      },
    ],
  },
  apis: {
    id: 'apis',
    tabLabel: 'Native APIs',
    panelTitle: 'Native APIs',
    panelBadge: 'JSON · SSE',
    summaryText: '3 native lanes',
    defaultActiveRunId: 'chat-completions',
    cards: [
      {
        id: 'chat-completions',
        name: 'Chat completions',
        model: 'POST /v1/chat/completions',
        provider: 'openai',
        status: 'Native',
        tone: 'native',
      },
      {
        id: 'responses',
        name: 'Responses',
        model: 'POST /v1/responses',
        provider: 'openai',
        status: 'Native',
        tone: 'native',
      },
      {
        id: 'messages',
        name: 'Messages',
        model: 'POST /v1/messages',
        provider: 'anthropic',
        status: 'Native',
        tone: 'native',
      },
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
