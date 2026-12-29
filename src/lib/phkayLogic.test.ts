import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AGENT_TRACE_STEPS,
  API_LANES,
  computeTraceTotals,
  computeTraceTimeline,
  evaluateGuardrails,
  tokenizeCurl,
  validateWorkspaceEmail,
} from './phkayLogic';

test('evaluateGuardrails blocks runaway loop when $1.00 cap is armed and clears when disarmed', () => {
  const allOn = { allow: true, cap: true, sandbox: true, logs: true };
  const blocked = evaluateGuardrails('runaway', allOn);
  assert.equal(blocked.pass, false);
  assert.equal(blocked.blockedBy, 'cap');
  assert.equal(blocked.title, 'Blocked pre-flight');
  assert.match(blocked.note, /Cap decision logged · prompt payload discarded/);

  const cleared = evaluateGuardrails('runaway', { ...allOn, cap: false, logs: false });
  assert.equal(cleared.pass, true);
  assert.equal(cleared.blockedBy, undefined);
  assert.equal(cleared.title, 'Cleared pre-flight');
  assert.match(cleared.note, /prompt payload kept/);
});

test('evaluateGuardrails enforces model allowlist and tool sandbox independently', () => {
  const allOn = { allow: true, cap: true, sandbox: true, logs: true };
  assert.equal(evaluateGuardrails('unlisted', allOn).pass, false);
  assert.equal(evaluateGuardrails('unlisted', allOn).blockedBy, 'allow');
  assert.equal(evaluateGuardrails('unlisted', { ...allOn, allow: false }).pass, true);

  assert.equal(evaluateGuardrails('tool', allOn).pass, false);
  assert.equal(evaluateGuardrails('tool', allOn).blockedBy, 'sandbox');
  assert.equal(evaluateGuardrails('tool', { ...allOn, sandbox: false }).pass, true);

  assert.equal(evaluateGuardrails('research', allOn).pass, true);
});

test('computeTraceTotals aggregates tokens and latency accurately', () => {
  const totals = computeTraceTotals(AGENT_TRACE_STEPS);
  assert.equal(totals.totalTokens, 1420);
  assert.equal(totals.totalLatencyMs, 1123);
  assert.equal(totals.formattedLatency, '1.12s');
});

test('computeTraceTimeline places steps sequentially on the run clock', () => {
  const timeline = computeTraceTimeline(AGENT_TRACE_STEPS);
  assert.deepEqual(
    timeline.map(({ startMs, endMs }) => [startMs, endMs]),
    [
      [0, 3],
      [3, 643],
      [643, 833],
      [833, 1123],
    ]
  );
});

test('tokenizeCurl preserves exact source command text across all lanes', () => {
  for (const lane of API_LANES) {
    const tokens = tokenizeCurl(lane.command);
    assert.equal(
      tokens.map((t) => t.text).join(''),
      lane.command
    );
    assert.equal(tokens[0]?.kind, 'curl');
  }
});

test('validateWorkspaceEmail rejects empty or malformed addresses and accepts valid emails', () => {
  assert.ok(validateWorkspaceEmail(''));
  assert.ok(validateWorkspaceEmail('not-an-email'));
  assert.equal(validateWorkspaceEmail('ops@phkay.ai'), null);
});
