import assert from 'node:assert/strict';
import test from 'node:test';
import {
  HEADER_SCROLL_HYSTERESIS,
  HEADER_SCROLL_OFFSET,
  nextHeaderScrolledState,
} from './headerScroll';

test('header scrolled state morphs after the offset and un-morphs with hysteresis', () => {
  assert.equal(nextHeaderScrolledState(false, 0), false);
  assert.equal(nextHeaderScrolledState(false, HEADER_SCROLL_OFFSET), false);
  assert.equal(nextHeaderScrolledState(false, HEADER_SCROLL_OFFSET + 1), true);

  const releasePoint = HEADER_SCROLL_OFFSET - HEADER_SCROLL_HYSTERESIS;
  assert.equal(nextHeaderScrolledState(true, releasePoint), true);
  assert.equal(nextHeaderScrolledState(true, releasePoint - 1), false);
  assert.equal(nextHeaderScrolledState(true, releasePoint + 1), true);
  assert.equal(nextHeaderScrolledState(true, HEADER_SCROLL_OFFSET + 1), true);
});
