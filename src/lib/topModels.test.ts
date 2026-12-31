import assert from 'node:assert/strict';
import test from 'node:test';
import {
  TOP_MODELS,
  TOP_MODELS_PROVIDER_COUNT,
  TOP_MODELS_SCALE_MAX,
  TOP_MODELS_TICKS,
  TOP_MODELS_TOTAL_REQUESTS,
  TOP_MODEL_CHART_SPECS,
  TOP_MODEL_FILTERS,
  formatCompactDollar,
  formatCompactNumber,
  formatTopModelTick,
  formatTopModelValue,
  topModelBarPercent,
  valueToBarPercent,
} from './topModels';

test('top models are ranked by request count and shares total 100%', () => {
  assert.equal(TOP_MODELS.length, 20);
  assert.equal(TOP_MODELS_TOTAL_REQUESTS, 2_541_000);
  assert.equal(TOP_MODELS_PROVIDER_COUNT, 6);

  for (let i = 1; i < TOP_MODELS.length; i++) {
    assert.ok(
      TOP_MODELS[i - 1].requests > TOP_MODELS[i].requests,
      `${TOP_MODELS[i - 1].id} must rank above ${TOP_MODELS[i].id}`
    );
    assert.ok(TOP_MODELS[i - 1].health > TOP_MODELS[i].health);
    assert.ok(TOP_MODELS[i - 1].costSaved > TOP_MODELS[i].costSaved);
  }

  const shareTotal = TOP_MODELS.reduce((sum, model) => sum + model.share, 0);
  assert.equal(Number(shareTotal.toFixed(1)), 100);
});

test('every model has its own solid bar colour', () => {
  const colors = TOP_MODELS.map((model) => model.color);
  assert.equal(new Set(colors).size, TOP_MODELS.length);
  for (const color of colors) assert.match(color, /^#[0-9a-f]{6}$/i);
});

test('chart labels always render model names on exactly two lines', () => {
  for (const model of TOP_MODELS) {
    assert.equal(model.labelLines.length, 2);
    assert.ok(model.labelLines[0].trim().length > 0);
    assert.ok(model.labelLines[1].trim().length > 0);
    assert.equal(model.labelLines.join(' '), model.name);
  }
});

test('each chart filter has a matching scale and bar heights stay within the plot', () => {
  assert.deepEqual(TOP_MODEL_FILTERS, ['model', 'health', 'costSaved']);
  assert.equal(TOP_MODELS_SCALE_MAX, 12);
  assert.deepEqual(TOP_MODELS_TICKS, [0, 2, 4, 6, 8, 10, 12]);
  assert.deepEqual(TOP_MODEL_CHART_SPECS.health, {
    min: 90,
    max: 100,
    ticks: [90, 92, 94, 96, 98, 100],
  });
  assert.deepEqual(TOP_MODEL_CHART_SPECS.costSaved, {
    min: 0,
    max: 500_000,
    ticks: [0, 100_000, 200_000, 300_000, 400_000, 500_000],
  });

  for (const filter of TOP_MODEL_FILTERS) {
    const top = topModelBarPercent(TOP_MODELS[0], filter);
    const second = topModelBarPercent(TOP_MODELS[1], filter);
    assert.ok(top > 0 && top <= 100, `${filter}: top bar must fit the plot`);
    assert.ok(top > second, `${filter}: top bar must be taller than second`);
  }

  assert.equal(valueToBarPercent(12, 'model'), 100);
  assert.equal(valueToBarPercent(90, 'health'), 0);
  assert.equal(valueToBarPercent(100, 'health'), 100);
  assert.equal(valueToBarPercent(500_000, 'costSaved'), 100);
  assert.equal(valueToBarPercent(-5, 'model'), 0);
});

test('chart values and ticks format compactly for each filter', () => {
  assert.equal(formatCompactNumber(2_541_000), '2.54M');
  assert.equal(formatCompactNumber(268_000), '268K');
  assert.equal(formatCompactNumber(950), '950');
  assert.equal(formatCompactDollar(0), '$0');
  assert.equal(formatCompactDollar(426_000), '$426K');

  assert.equal(formatTopModelValue(TOP_MODELS[0], 'model'), '10.5%');
  assert.equal(formatTopModelValue(TOP_MODELS[0], 'health'), '99.9%');
  assert.equal(formatTopModelValue(TOP_MODELS[0], 'costSaved'), '$426K');
  assert.equal(formatTopModelTick('model', 12), '12%');
  assert.equal(formatTopModelTick('health', 90), '90%');
  assert.equal(formatTopModelTick('costSaved', 100_000), '$100K');
});
