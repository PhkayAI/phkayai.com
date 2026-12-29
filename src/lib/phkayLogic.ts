import { demoModels } from './demoModels';

export type GuardKey = 'allow' | 'cap' | 'sandbox' | 'logs';
export type RunScenarioId = 'research' | 'unlisted' | 'runaway' | 'tool';

export interface GuardState {
  allow: boolean;
  cap: boolean;
  sandbox: boolean;
  logs: boolean;
}

export interface GuardVerdict {
  pass: boolean;
  blockedBy?: GuardKey;
  title: string;
  body: string;
  note: string;
}

export interface RunScenario {
  id: RunScenarioId;
  label: string;
  model: string;
  estimatedHold: string;
  alertByDefault?: boolean;
}

export const RUN_SCENARIOS: RunScenario[] = [
  {
    id: 'research',
    label: `Research · ${demoModels.sonnet.name}`,
    model: demoModels.sonnet.id,
    estimatedHold: '$0.31',
  },
  {
    id: 'unlisted',
    label: `Unlisted · ${demoModels.gemini.name}`,
    model: demoModels.gemini.id,
    estimatedHold: '$0.48',
  },
  {
    id: 'runaway',
    label: 'Runaway Loop · $4.20 burst',
    model: demoModels.gpt.id,
    estimatedHold: '$4.20',
    alertByDefault: true,
  },
  {
    id: 'tool',
    label: 'Agent Tool · Unscoped shell',
    model: demoModels.opus.id,
    estimatedHold: '$0.22',
  },
];

export function evaluateGuardrails(
  run: RunScenarioId,
  guards: GuardState
): GuardVerdict {
  const buildNote = (capSpecial: boolean) =>
    (capSpecial ? 'Cap decision logged' : 'Decision logged') +
    (guards.logs ? ' · prompt payload discarded' : ' · prompt payload kept');

  if (run === 'research') {
    return {
      pass: true,
      title: 'Cleared pre-flight',
      body: guards.cap
        ? 'Hold of $0.31 fits the $1.00 per-run cap — sandbox and allowlist checks passed.'
        : 'No run cap set — hold of $0.31 applies with sandbox and allowlist checks passed.',
      note: buildNote(false),
    };
  }

  if (run === 'unlisted') {
    return guards.allow
      ? {
          pass: false,
          blockedBy: 'allow',
          title: 'Blocked pre-flight',
          body: `${demoModels.gemini.name} is not on this key's model allowlist.`,
          note: buildNote(false),
        }
      : {
          pass: true,
          title: 'Cleared pre-flight',
          body: 'Model allowlist is off — the unlisted model routes unchecked.',
          note: buildNote(false),
        };
  }

  if (run === 'runaway') {
    return guards.cap
      ? {
          pass: false,
          blockedBy: 'cap',
          title: 'Blocked pre-flight',
          body: 'Estimated hold ($4.20) exceeds the $1.00 per-run budget cap.',
          note: buildNote(true),
        }
      : {
          pass: true,
          title: 'Cleared pre-flight',
          body: 'Run cap is off — the $4.20 burst settles against workspace balance.',
          note: buildNote(false),
        };
  }

  return guards.sandbox
    ? {
        pass: false,
        blockedBy: 'sandbox',
        title: 'Blocked pre-flight',
        body: 'Unscoped shell fails the active tool sandbox.',
        note: buildNote(false),
      }
    : {
        pass: true,
        title: 'Cleared pre-flight',
        body: 'Tool sandbox is off — the unscoped shell runs unguarded.',
        note: buildNote(false),
      };
}

export interface AgentTraceStep {
  id: string;
  step: string;
  operation: string;
  target: string;
  tokens: number;
  latencyMs: number;
  status: 'Verified' | 'Settled' | 'Sandboxed';
  details: {
    requestId: string;
    lane: string;
    connection: 'Platform-managed' | 'BYOK' | 'Local policy';
    policyCheck: string;
    budgetHold: string;
    settledCost: string;
    promptBody: string;
    metadataExpiry: string;
    breakdown: Array<{ label: string; value: string }>;
  };
}

export const AGENT_TRACE_STEPS: AgentTraceStep[] = [
  {
    id: 'step-01',
    step: '01',
    operation: 'Key scope & budget hold',
    target: 'pk_live_prod-****8a1',
    tokens: 0,
    latencyMs: 3,
    status: 'Verified',
    details: {
      requestId: 'req_01j9pk8x2a7q',
      lane: 'Pre-flight gateway',
      connection: 'Local policy',
      policyCheck: 'Allowlist matched · RPM 14/60 · $1.00 cap active',
      budgetHold: '$0.12 reserved',
      settledCost: '$0.0000',
      promptBody: 'Never stored (discarded at edge)',
      metadataExpiry: 'Raw metadata expires in 30 days',
      breakdown: [
        { label: 'Key scope', value: 'workspace:prod / agent-runner' },
        { label: 'Rate ceiling', value: '60 RPM · 120k TPM' },
        { label: 'Concurrency slot', value: '2 of 12 active' },
      ],
    },
  },
  {
    id: 'step-02',
    step: '02',
    operation: 'Planner model invocation',
    target: demoModels.sonnet.id,
    tokens: 842,
    latencyMs: 640,
    status: 'Settled',
    details: {
      requestId: 'req_01j9pk8x9m4e',
      lane: 'POST /v1/messages (SSE)',
      connection: 'Platform-managed',
      policyCheck: 'Native Anthropic lane · zero protocol translation',
      budgetHold: '$0.0450 held',
      settledCost: '$0.0068',
      promptBody: 'Never stored (forwarded directly to provider)',
      metadataExpiry: 'Raw metadata expires in 30 days',
      breakdown: [
        { label: 'Input tokens', value: '614 tok (cached 420)' },
        { label: 'Output tokens', value: '228 tok' },
        { label: 'Time to first token', value: '218ms TTFT' },
      ],
    },
  },
  {
    id: 'step-03',
    step: '03',
    operation: 'Sandboxed tool execution',
    target: 'mcp://repo-search',
    tokens: 318,
    latencyMs: 190,
    status: 'Sandboxed',
    details: {
      requestId: 'req_01j9pk8y4v1c',
      lane: 'MCP Tool Sandbox',
      connection: 'Local policy',
      policyCheck: 'Read-only repo scope · shell egress blocked',
      budgetHold: '$0.0000',
      settledCost: '$0.0000',
      promptBody: 'Never stored (tool arguments redacted)',
      metadataExpiry: 'Raw metadata expires in 30 days',
      breakdown: [
        { label: 'Tool call', value: 'search_symbols (read-only)' },
        { label: 'Matched files', value: '4 references indexed' },
        { label: 'Isolation', value: 'Ephemeral sandbox · no network' },
      ],
    },
  },
  {
    id: 'step-04',
    step: '04',
    operation: 'Final response & settle',
    target: demoModels.gpt.id,
    tokens: 260,
    latencyMs: 290,
    status: 'Settled',
    details: {
      requestId: 'req_01j9pk8z0r8k',
      lane: 'POST /v1/responses (JSON)',
      connection: 'BYOK',
      policyCheck: 'BYOK key used · zero workspace credits drawn',
      budgetHold: '$0.0150 released',
      settledCost: '$0.0004',
      promptBody: 'Never stored (usage settled from provider header)',
      metadataExpiry: 'Raw metadata expires in 30 days',
      breakdown: [
        { label: 'Input tokens', value: '182 tok' },
        { label: 'Output tokens', value: '78 tok' },
        { label: 'Ledger settlement', value: 'Hold reconciled in 11ms' },
      ],
    },
  },
];

export interface AgentTraceTimelineStep {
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

export interface ApiLane {
  id: ApiLaneId;
  title: string;
  endpoint: string;
  subtitle: string;
  command: string;
}

export const API_LANES: ApiLane[] = [
  {
    id: 'chat',
    title: 'OpenAI-compatible Chat',
    endpoint: 'POST /v1/chat/completions',
    subtitle: 'JSON and server-sent events.',
    command: [
      'curl "$PHKAY_BASE_URL/v1/chat/completions" \\',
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
    title: 'OpenAI Responses',
    endpoint: 'POST /v1/responses',
    subtitle: 'JSON and server-sent events.',
    command: [
      'curl "$PHKAY_BASE_URL/v1/responses" \\',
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
    title: 'Anthropic Messages',
    endpoint: 'POST /v1/messages',
    subtitle: 'JSON and server-sent events.',
    command: [
      'curl "$PHKAY_BASE_URL/v1/messages" \\',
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
