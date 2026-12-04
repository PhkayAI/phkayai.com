import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ROUTING_MODES,
  computeStarKinematics,
  getNextRoutingMode,
  getRoutingMode,
  normalizePointer,
} from './starEngine';

test('cycles through routing modes deterministically', () => {
  assert.equal(getNextRoutingMode('default'), 'latency');
  assert.equal(getNextRoutingMode('latency'), 'failover');
  assert.equal(getNextRoutingMode('failover'), 'default');
});

test('returns matching mode metadata for each routing id', () => {
  assert.equal(ROUTING_MODES.length, 3);
  assert.equal(getRoutingMode('default').strategy, 'Cost-optimized');
  assert.equal(getRoutingMode('latency').strategy, 'Lowest latency');
  assert.equal(getRoutingMode('failover').strategy, 'Auto failover');
});

test('normalizes and clamps pointer coordinates within [-1, 1]', () => {
  const rect = { left: 100, top: 200, width: 400, height: 200 };
  assert.deepEqual(normalizePointer(300, 300, rect), { x: 0, y: 0 });
  assert.deepEqual(normalizePointer(500, 400, rect), { x: 1, y: 1 });
  assert.deepEqual(normalizePointer(-50, 999, rect), { x: -1, y: 1 });
  assert.deepEqual(normalizePointer(100, 100, { left: 0, top: 0, width: 0, height: 0 }), {
    x: 0,
    y: 0,
  });
});

test('computes opposite diagonal separation for Ember and Petal star paths', () => {
  const hovered = computeStarKinematics({ x: 0.5, y: -0.5 }, 'failover', true, false);
  const idle = computeStarKinematics({ x: 0, y: 0 }, 'default', false, false);

  assert.ok(hovered.emberDx > idle.emberDx, 'Ember path should open outward on hover/failover');
  assert.ok(hovered.petalDx < idle.petalDx, 'Petal path should open opposite to Ember path');
  assert.notEqual(hovered.rotate, idle.rotate);
});

test('respects reduced motion by zeroing cursor parallax and rotation', () => {
  const reduced = computeStarKinematics({ x: 1, y: -1 }, 'latency', true, true);
  assert.equal(reduced.translateX, 0);
  assert.equal(reduced.translateY, 0);
  assert.equal(reduced.rotate, 0);
  assert.equal(reduced.emberDx, -reduced.petalDx);
});
