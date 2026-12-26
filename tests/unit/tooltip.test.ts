import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TOOLTIP_GAP, TOOLTIP_PADDING, tooltipShift, tooltipSide } from '../../src/tooltip';

test('padding and gap are 8, steps of the spacing scale', () => {
  assert.equal(TOOLTIP_PADDING, 8);
  assert.equal(TOOLTIP_GAP, 8);
});

test('shift: a tooltip that fits does not move', () => {
  assert.equal(tooltipShift(600, 105, 1440), 0);
  assert.equal(tooltipShift(8, 105, 1440), 0);
  assert.equal(tooltipShift(1327, 105, 1440), 0);
});

test('shift: past the right side it moves left until it ends 8 inside', () => {
  // An avatar at the right end of a header: a centred tooltip 105 wide would end at 1465 of 1440.
  assert.equal(tooltipShift(1360, 105, 1440), -33);
  assert.equal(1360 - 33 + 105, 1432);
});

test('shift: past the left side it moves right until it starts 8 inside', () => {
  assert.equal(tooltipShift(-30, 105, 1440), 38);
  assert.equal(tooltipShift(0, 105, 1440), 8);
});

test('shift: wider than the window, it starts 8 from the left, so its first words show', () => {
  assert.equal(tooltipShift(40, 400, 390), -32);
  assert.equal(tooltipShift(-100, 400, 390), 108);
});

test('shift: the padding can be another step', () => {
  assert.equal(tooltipShift(1360, 105, 1440, 16), -41);
});

test('flip: the side asked for where it fits', () => {
  assert.equal(tooltipSide('bottom', 100, 132, 28, 900), 'bottom');
  assert.equal(tooltipSide('top', 100, 132, 28, 900), 'top');
});

test('flip: below has no room, above has: it goes above', () => {
  // A control ending 20 above the foot of the window: 4 of room below, a tooltip 28 tall.
  assert.equal(tooltipSide('bottom', 848, 880, 28, 900), 'top');
});

test('flip: above has no room, below has: it goes below', () => {
  assert.equal(tooltipSide('top', 12, 44, 28, 900), 'bottom');
});

test('flip: no room on either side, it keeps the side with more', () => {
  assert.equal(tooltipSide('bottom', 14, 46, 28, 70), 'bottom');
  assert.equal(tooltipSide('top', 10, 42, 28, 70), 'bottom');
});

test('flip: it just fits, it stays (room is measured to the padding)', () => {
  assert.equal(tooltipSide('bottom', 824, 856, 28, 900), 'bottom');
  assert.equal(tooltipSide('bottom', 825, 857, 28, 900), 'top');
});
