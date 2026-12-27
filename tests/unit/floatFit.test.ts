import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FLOATS, FLOAT_MIN_ROOM, FLOAT_PADDING, floatFit, floatRoom, floatShift, floatSide, floatStart, floatWidth } from '../../src/floatFit';
import type { FloatSide } from '../../src/floatFit';

// One file of rules for everything that floats (src/floatFit.ts). The names below are each part's own numbers put
// into the shared rules, so the cases read as the part they are about: a tooltip, 8 from its control; a popup
// (Dropdown's menu, Select's list), 4 from its button.
const TOOLTIP_PADDING = FLOAT_PADDING;
const TOOLTIP_GAP = FLOATS.tooltip.gap;
const POPUP_PADDING = FLOAT_PADDING;
const POPUP_GAP = FLOATS.dropdown.gap;
const POPUP_MIN_ROOM = FLOAT_MIN_ROOM;
const tooltipShift = floatShift;
const tooltipSide = (side: FloatSide, top: number, bottom: number, height: number, windowHeight: number, gap: number = TOOLTIP_GAP, padding: number = TOOLTIP_PADDING) => floatSide(side, top, bottom, height, windowHeight, gap, padding);
const popupWidth = floatWidth;
const popupShift = (left: number, right: number, width: number, windowWidth: number, align: 'start' | 'end' = 'start') => floatShift(floatStart(left, right, width, align), width, windowWidth);
const popupSide = (top: number, bottom: number, height: number, windowHeight: number) => floatSide('bottom', top, bottom, height, windowHeight, POPUP_GAP);
const popupRoom = (side: FloatSide, top: number, bottom: number, height: number, windowHeight: number) => floatRoom(side, top, bottom, height, windowHeight, POPUP_GAP);

// Tooltip: its shift and its flip.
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

// Popups (Dropdown, Select): the same shift and flip with a gap of 4, and the room.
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

test('one set of numbers per part: the gap, the side, the edge, and whether it may be cut', () => {
  assert.deepEqual(FLOATS.tooltip, { gap: 8, side: 'bottom', align: 'center', cut: false });
  assert.deepEqual(FLOATS.dropdown, { gap: 4, side: 'bottom', align: 'start', cut: true });
  assert.deepEqual(FLOATS.select, FLOATS.dropdown);
  assert.deepEqual(FLOATS.calendar, FLOATS.dropdown);
  assert.deepEqual(FLOATS.times, { gap: 4, side: 'bottom', align: 'start', cut: true });
});

test('start: from the control\'s start edge, its middle, or its end edge', () => {
  assert.equal(floatStart(100, 200, 60), 100);
  assert.equal(floatStart(100, 200, 60, 'center'), 120);
  assert.equal(floatStart(100, 200, 60, 'end'), 140);
});

test('fit: with room it sits where its part\'s numbers put it, unmoved and uncut', () => {
  // A field 100 to 264 across, 324 to 364 down a window 1440 by 900; a month 278 by 274.
  assert.deepEqual(floatFit({ left: 100, top: 324, right: 264, bottom: 364 }, 278, 274, 1440, 900, FLOATS.calendar), { side: 'bottom', shift: 0, left: 100, top: 368, width: null, room: null });
  // A control 100 to 138; a tooltip 94 by 28, centred under it, 8 down.
  assert.deepEqual(floatFit({ left: 100, top: 300, right: 138, bottom: 332 }, 94, 28, 1440, 900, FLOATS.tooltip), { side: 'bottom', shift: 0, left: 72, top: 340, width: null, room: null });
});

test('fit: at the foot and the right side it flips above and moves in, by the same rules for every part', () => {
  // The same field at the bottom right corner: 1268 to 1432 across, 832 to 872 down.
  const month = floatFit({ left: 1268, top: 832, right: 1432, bottom: 872 }, 278, 274, 1440, 900, FLOATS.calendar);
  assert.deepEqual(month, { side: 'top', shift: -114, left: 1154, top: 554, width: null, room: null });
  const times = floatFit({ left: 1290, top: 832, right: 1432, bottom: 872 }, 142, 262, 1440, 900, FLOATS.times);
  assert.deepEqual(times, { side: 'top', shift: 0, left: 1290, top: 566, width: null, room: null });
});

test('fit: 8 from the foot counts as no room, for a calendar as for a menu', () => {
  // A field ending 622 down a window 900 tall: a month 274 tall would end at 900, on the foot itself.
  assert.equal(floatFit({ left: 100, top: 582, right: 264, bottom: 622 }, 278, 274, 1440, 900, FLOATS.calendar).side, 'top');
  // Ending 614: it ends 8 from the foot, and stays under the field.
  assert.equal(floatFit({ left: 100, top: 574, right: 264, bottom: 614 }, 278, 274, 1440, 900, FLOATS.calendar).side, 'bottom');
});

test('fit: in a window too short for it, a list and a month are cut to their side\'s room and a tooltip is not', () => {
  // A field 150 to 190 down a window 320 tall: 138 above it (150 less the gap 4 and the padding 8), 118 under it.
  const times = floatFit({ left: 8, top: 150, right: 150, bottom: 190 }, 142, 262, 1440, 320, FLOATS.times);
  assert.deepEqual(times, { side: 'top', shift: 0, left: 8, top: 8, width: null, room: 138 });
  const month = floatFit({ left: 8, top: 150, right: 172, bottom: 190 }, 278, 274, 1440, 320, FLOATS.calendar);
  assert.deepEqual(month, { side: 'top', shift: 0, left: 8, top: 8, width: null, room: 138 });
  const tip = floatFit({ left: 8, top: 150, right: 172, bottom: 190 }, 278, 274, 1440, 320, FLOATS.tooltip);
  assert.equal(tip.side, 'top');
  assert.equal(tip.room, null);
  assert.equal(tip.top, 150 - 8 - 274);
});

test('fit: wider than the window, it is cut to the window less 8 at each side and starts 8 in', () => {
  const list = floatFit({ left: 40, top: 100, right: 200, bottom: 132 }, 520, 162, 390, 844, FLOATS.select);
  assert.deepEqual(list, { side: 'bottom', shift: -32, left: 8, top: 136, width: 374, room: null });
});

test('fit: a part\'s own side and edge are asked for first', () => {
  const above = floatFit({ left: 600, top: 400, right: 640, bottom: 432 }, 94, 28, 1440, 900, { ...FLOATS.tooltip, side: 'top', align: 'end' });
  assert.deepEqual(above, { side: 'top', shift: 0, left: 546, top: 364, width: null, room: null });
});
