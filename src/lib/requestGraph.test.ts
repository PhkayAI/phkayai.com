import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CHECK_CARDS,
  REQUEST_PATH_VIEWS,
  buildOrthogonalPath,
  buildStarConnectors,
} from './requestGraph';

test('buildOrthogonalPath produces rounded quadratic corners for orthogonal waypoints', () => {
  const d = buildOrthogonalPath(
    [
      { x: 100, y: 100 },
      { x: 100, y: 200 },
      { x: 240, y: 200 },
    ],
    8
  );
  assert.match(d, /^M 100 100 L 100\.0 192\.0 Q 100 200 108\.0 200\.0 L 240 200$/);
});

test('buildStarConnectors connects left check rail into Phkay hub and fans out to right rail', () => {
  const left = [
    { left: 0, right: 190, cy: 40 },
    { left: 0, right: 190, cy: 110 },
    { left: 0, right: 190, cy: 180 },
    { left: 0, right: 190, cy: 250 },
  ];
  const hub = { left: 260, right: 312, cy: 145 };
  const right = [
    { left: 380, right: 600, cy: 65 },
    { left: 380, right: 600, cy: 145 },
    { left: 380, right: 600, cy: 225 },
  ];

  const connectors = buildStarConnectors(left, hub, right);
  assert.equal(connectors.length, 7);

  const leftConnectors = connectors.filter((c) => c.side === 'left');
  const rightConnectors = connectors.filter((c) => c.side === 'right');
  assert.equal(leftConnectors.length, 4);
  assert.equal(rightConnectors.length, 3);

  // Middle right card shares hub.cy so it uses a direct straight path (no Q bend)
  assert.equal(rightConnectors[1].points.length, 2);
  assert.ok(!rightConnectors[1].d.includes('Q'));

  // Off-center cards use crisp 90-degree rounded elbows (Q curves)
  assert.ok(leftConnectors[0].d.includes('Q'));
  assert.ok(rightConnectors[0].d.includes('Q'));
});

test('all request path views preserve original checks and valid default active runs', () => {
  assert.equal(CHECK_CARDS.length, 4);
  for (const view of Object.values(REQUEST_PATH_VIEWS)) {
    const ids = new Set(view.cards.map((c) => c.id));
    assert.ok(ids.has(view.defaultActiveRunId), `${view.id}: defaultActiveRunId must exist`);
  }
});
