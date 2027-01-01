import test from 'node:test';
import assert from 'node:assert/strict';
import {
  API_LANES,
  TRACE_STEPS,
  computeTraceTotals,
  computeTraceTimeline,
  evaluateGuardrails,
  tokenizeCurl,
  validateWorkspaceEmail,
} from './phkayLogic';

test('each limit blocks its own scenario, and only while it is on', () => {
  const allOn = { allow: true, cap: true, rate: true };
  for (const [run, guard] of [
    ['unlisted', 'allow'],
    ['runaway', 'cap'],
    ['burst', 'rate'],
  ] as const) {
    const blocked = evaluateGuardrails(run, allOn);
    assert.equal(blocked.pass, false);
    assert.equal(blocked.blockedBy, guard);
    assert.equal(blocked.title, 'Request blocked');

    const allowed = evaluateGuardrails(run, { ...allOn, [guard]: false });
    assert.equal(allowed.pass, true);
    assert.equal(allowed.blockedBy, undefined);
    assert.equal(allowed.title, 'Request allowed');
    assert.notEqual(allowed.body, blocked.body);
  }
  assert.equal(evaluateGuardrails('research', allOn).pass, true);
});

test('computeTraceTotals aggregates tokens and latency accurately', () => {
  const totals = computeTraceTotals(TRACE_STEPS);
  assert.equal(totals.totalTokens, 260);
  assert.equal(totals.totalLatencyMs, 803);
  assert.equal(totals.formattedLatency, '0.80s');
});

test('computeTraceTimeline places steps sequentially on the run clock', () => {
  const timeline = computeTraceTimeline(TRACE_STEPS);
  assert.deepEqual(
    timeline.map(({ startMs, endMs }) => [startMs, endMs]),
    [
      [0, 3],
      [3, 123],
      [123, 163],
      [163, 803],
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
