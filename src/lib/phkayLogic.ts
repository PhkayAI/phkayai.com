import { demoModels } from './demoModels';
import { COPY, type Locale } from './i18n';

export type GuardKey = 'allow' | 'cap' | 'sandbox' | 'logs';
type RunScenarioId = 'research' | 'unlisted' | 'runaway' | 'tool';

export interface GuardState {
  allow: boolean;
  cap: boolean;
  sandbox: boolean;
  logs: boolean;
}

interface GuardVerdict {
  pass: boolean;
  blockedBy?: GuardKey;
  title: string;
  body: string;
  note: string;
}

interface RunScenario {
  id: RunScenarioId;
  estimatedHold: string;
}

export const RUN_SCENARIOS: RunScenario[] = [
  { id: 'research', estimatedHold: '$0.31' },
  { id: 'unlisted', estimatedHold: '$0.48' },
  { id: 'runaway', estimatedHold: '$4.20' },
  { id: 'tool', estimatedHold: '$0.22' },
];

export function evaluateGuardrails(
  run: RunScenarioId,
  guards: GuardState,
  locale: Locale = 'en'
): GuardVerdict {
  const verdicts = COPY[locale].preflight.verdicts;
  const buildNote = (capSpecial: boolean) =>
    `${capSpecial ? verdicts.capLogged : verdicts.decisionLogged} · ${
      guards.logs ? verdicts.payloadDiscarded : verdicts.payloadKept
    }`;

  if (run === 'research') {
    return {
      pass: true,
      title: verdicts.clearedTitle,
      body: guards.cap ? verdicts.researchWithCap : verdicts.researchNoCap,
      note: buildNote(false),
    };
  }

  if (run === 'unlisted') {
    return guards.allow
      ? {
          pass: false,
          blockedBy: 'allow',
          title: verdicts.blockedTitle,
          body: verdicts.unlistedBlocked(demoModels.gemini.name),
          note: buildNote(false),
        }
      : {
          pass: true,
          title: verdicts.clearedTitle,
          body: verdicts.unlistedCleared,
          note: buildNote(false),
        };
  }

  if (run === 'runaway') {
    return guards.cap
      ? {
          pass: false,
          blockedBy: 'cap',
          title: verdicts.blockedTitle,
          body: verdicts.runawayBlocked,
          note: buildNote(true),
        }
      : {
          pass: true,
          title: verdicts.clearedTitle,
          body: verdicts.runawayCleared,
          note: buildNote(false),
        };
  }

  return guards.sandbox
    ? {
        pass: false,
        blockedBy: 'sandbox',
        title: verdicts.blockedTitle,
        body: verdicts.toolBlocked,
        note: buildNote(false),
      }
    : {
        pass: true,
        title: verdicts.clearedTitle,
        body: verdicts.toolCleared,
        note: buildNote(false),
      };
}

export interface AgentTraceStep {
  id: string;
  step: string;
  target: string;
  tokens: number;
  latencyMs: number;
  inputTokens?: number;
  settledCost: string;
}

export const AGENT_TRACE_STEPS: AgentTraceStep[] = [
  {
    id: 'step-01',
    step: '01',
    target: 'pk_live_prod-****8a1',
    tokens: 0,
    latencyMs: 3,
    settledCost: '$0.0000',
  },
  {
    id: 'step-02',
    step: '02',
    target: demoModels.sonnet.id,
    tokens: 842,
    latencyMs: 640,
    settledCost: '$0.0068',
  },
  {
    id: 'step-03',
    step: '03',
    target: 'mcp://repo-search',
    tokens: 318,
    latencyMs: 190,
    settledCost: '$0.0000',
  },
  {
    id: 'step-04',
    step: '04',
    target: demoModels.gpt.id,
    tokens: 260,
    latencyMs: 290,
    inputTokens: 182,
    settledCost: '$0.0004',
  },
];

interface AgentTraceTimelineStep {
  step: AgentTraceStep;
  startMs: number;
  endMs: number;
}

/** Places each trace step on a sequential run clock for the waterfall view. */
export function computeTraceTimeline(
  steps: AgentTraceStep[]
): AgentTraceTimelineStep[] {
  let cursor = 0;
  return steps.map((step) => {
    const startMs = cursor;
    cursor += step.latencyMs;
    return { step, startMs, endMs: cursor };
  });
}

export function computeTraceTotals(steps: AgentTraceStep[]): {
  totalTokens: number;
  totalLatencyMs: number;
  formattedLatency: string;
} {
  const totalTokens = steps.reduce((sum, step) => sum + step.tokens, 0);
  const totalLatencyMs = steps.reduce((sum, step) => sum + step.latencyMs, 0);
  return {
    totalTokens,
    totalLatencyMs,
    formattedLatency: `${(totalLatencyMs / 1000).toFixed(2)}s`,
  };
}

export type ApiLaneId = 'chat' | 'responses' | 'anthropic';

interface ApiLane {
  id: ApiLaneId;
  endpoint: string;
  command: string;
}

export const API_LANES: ApiLane[] = [
  {
    id: 'chat',
    endpoint: 'POST /v1/chat/completions',
    command: [
      'curl "https://i.phkayai.com/v1/chat/completions" \\',
      '  -H "Authorization: Bearer $PHKAY_API_KEY" \\',
      '  -H "Content-Type: application/json" \\',
      "  -d '{",
      `    "model": "${demoModels.gpt.id}",`,
      '    "messages": [{"role": "user", "content": "Hello"}],',
      '    "stream": false',
      "  }'",
    ].join('\n'),
  },
  {
    id: 'responses',
    endpoint: 'POST /v1/responses',
    command: [
      'curl "https://i.phkayai.com/v1/responses" \\',
      '  -H "Authorization: Bearer $PHKAY_API_KEY" \\',
      '  -H "Content-Type: application/json" \\',
      "  -d '{",
      `    "model": "${demoModels.gpt.id}",`,
      '    "input": "Hello",',
      '    "stream": false',
      "  }'",
    ].join('\n'),
  },
  {
    id: 'anthropic',
    endpoint: 'POST /v1/messages',
    command: [
      'curl "https://i.phkayai.com/v1/messages" \\',
      '  -H "Authorization: Bearer $PHKAY_API_KEY" \\',
      '  -H "anthropic-version: 2023-06-01" \\',
      '  -H "Content-Type: application/json" \\',
      "  -d '{",
      `    "model": "${demoModels.sonnet.id}",`,
      '    "messages": [{"role": "user", "content": "Hello"}],',
      '    "max_tokens": 64,',
      '    "stream": false',
      "  }'",
    ].join('\n'),
  },
];

export type CurlTokenKind =
  | 'plain'
  | 'curl'
  | 'flag'
  | 'gateway'
  | 'key'
  | 'string'
  | 'literal'
  | 'punctuation';

export interface CurlToken {
  text: string;
  kind: CurlTokenKind;
}

export function tokenizeCurl(value: string): CurlToken[] {
  const tokenPattern =
    /(curl\b|\\|-[A-Za-z][A-Za-z-]*|"(?:[^"\\]|\\.)*"|PHKAY_[A-Z_]+|\b(?:true|false|null|-?\d+(?:\.\d+)?)\b|[{}[\],:'])/g;

  const tokens: CurlToken[] = [];
  let cursor = 0;

  for (const match of value.matchAll(tokenPattern)) {
    const index = match.index ?? 0;
    if (index > cursor) {
      tokens.push({ text: value.slice(cursor, index), kind: 'plain' });
    }
    const text = match[0];
    let kind: CurlTokenKind = 'plain';

    if (text === 'curl') {
      kind = 'curl';
    } else if (text === '\\') {
      kind = 'punctuation';
    } else if (text.startsWith('-')) {
      kind = 'flag';
    } else if (text.includes('PHKAY_')) {
      kind = 'gateway';
    } else if (/^"(?:[^"\\]|\\.)*"$/u.test(text)) {
      const after = value.slice(index + text.length).trimStart();
      kind = after.startsWith(':') ? 'key' : 'string';
    } else if (/^(?:true|false|null|-?\d+(?:\.\d+)?)$/u.test(text)) {
      kind = 'literal';
    } else if (/[{}[\],:']/u.test(text)) {
      kind = 'punctuation';
    }

    tokens.push({ text, kind });
    cursor = index + text.length;
  }

  if (cursor < value.length) {
    tokens.push({ text: value.slice(cursor), kind: 'plain' });
  }

  return tokens;
}

export function validateWorkspaceEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) {
    return 'Enter your work email address to continue.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return 'Enter a valid email address (for example, team@company.com).';
  }
  return null;
}
