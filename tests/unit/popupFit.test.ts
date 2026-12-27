import { test } from 'node:test';
import assert from 'node:assert/strict';
import { POPUP_GAP, POPUP_MIN_ROOM, POPUP_PADDING, popupRoom, popupShift, popupSide, popupWidth } from '../../src/popupFit';
import { TOOLTIP_PADDING, tooltipShift, tooltipSide } from '../../src/tooltipFit';

test('padding 8 (Tooltip\'s own) and gap 4, steps of the spacing scale', () => {
  assert.equal(POPUP_PADDING, 8);
  assert.equal(POPUP_PADDING, TOOLTIP_PADDING);
  assert.equal(POPUP_GAP, 4);
});

test('shift: a popup that fits does not move, from either edge of its button', () => {
  assert.equal(popupShift(600, 700, 192, 1440), 0);
  assert.equal(popupShift(600, 700, 192, 1440, 'end'), 0);
});

test('shift: from the button\'s start edge, past the right side, it moves left until it ends 8 inside', () => {
  // A button 1333 to 1432 of 1440, its menu 192 wide: it would end at 1525.
  assert.equal(popupShift(1333, 1432, 192, 1440), -93);
  assert.equal(1333 - 93 + 192, 1432);
});

test('shift: from the button\'s end edge, past the left side, it moves right until it starts 8 inside', () => {
  // A button 8 to 66, its menu 192 wide and ending on the button's end: it would start at -126.
  assert.equal(popupShift(8, 66, 192, 1440, 'end'), 134);
  assert.equal(66 - 192 + 134, 8);
});

test('shift: it is Tooltip\'s shift, on where the popup would sit unmoved', () => {
  assert.equal(popupShift(283, 382, 192, 390), tooltipShift(283, 192, 390));
  assert.equal(popupShift(283, 382, 192, 390, 'end'), tooltipShift(382 - 192, 192, 390));
});

test('flip: under the button where it fits; above where it would pass the foot and above has more room', () => {
  assert.equal(popupSide(72, 112, 171, 900), 'bottom');
  assert.equal(popupSide(852, 892, 171, 900), 'top');
  // Exactly as much as it needs under it: 4 for the gap, 8 for the padding.
  assert.equal(popupSide(100, 140, 171, 140 + 4 + 171 + 8), 'bottom');
  assert.equal(popupSide(400, 440, 171, 140 + 4 + 171 + 7), 'top');
});

test('flip: no room on either side, it takes the one with more', () => {
  assert.equal(popupSide(100, 140, 400, 300), 'bottom');
  assert.equal(popupSide(160, 200, 400, 300), 'top');
});

test('flip: it is Tooltip\'s flip, asked for the side under the button, with a popup\'s gap', () => {
  assert.equal(popupSide(852, 892, 171, 900), tooltipSide('bottom', 852, 892, 171, 900, POPUP_GAP, POPUP_PADDING));
});

test('room: a popup that fits its side is left as tall as it is', () => {
  assert.equal(popupRoom('bottom', 72, 112, 171, 900), null);
  assert.equal(popupRoom('top', 852, 892, 171, 900), null);
});

test('room: taller than its side, it is cut to that side\'s room', () => {
  // A window 320 tall, a button 150 to 190 down: 138 above it (150 less 4 and 8), 118 under it.
  assert.equal(popupRoom('top', 150, 190, 171, 320), 138);
  assert.equal(popupRoom('bottom', 150, 182, 202, 320), 126);
});

test('room: never cut under 120', () => {
  assert.equal(POPUP_MIN_ROOM, 120);
  assert.equal(popupRoom('bottom', 150, 190, 171, 260), 120);
});

test('width: only a popup wider than the window less 8 at each side is cut, to that', () => {
  assert.equal(popupWidth(192, 390), null);
  assert.equal(popupWidth(374, 390), null);
  assert.equal(popupWidth(420, 390), 374);
});
