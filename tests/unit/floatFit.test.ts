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

// Beside the control (left and right): the same rules turned a quarter. A tooltip 94 by 28 and a control 32 square,
// as in a column of icon buttons; a window 1440 by 900.
const RIGHT = { ...FLOATS.tooltip, side: 'right' as const };
const LEFT = { ...FLOATS.tooltip, side: 'left' as const };

test('beside: at the right it starts 8 from the control\'s right edge, centred on its height', () => {
  assert.deepEqual(floatFit({ left: 16, top: 300, right: 48, bottom: 332 }, 94, 28, 1440, 900, RIGHT), { side: 'right', shift: 0, left: 56, top: 302, width: null, room: null });
});

test('beside: at the left it ends 8 from the control\'s left edge, centred on its height', () => {
  const fit = floatFit({ left: 1392, top: 300, right: 1424, bottom: 332 }, 94, 28, 1440, 900, LEFT);
  assert.deepEqual(fit, { side: 'left', shift: 0, left: 1290, top: 302, width: null, room: null });
  assert.equal(fit.left + 94 + 8, 1392);
});

test('beside: align start puts the top edges level, end the bottom edges, center the middles', () => {
  // A control 48 tall, 300 to 348 down; a tooltip on two lines, 28 tall.
  const control = { left: 16, top: 300, right: 48, bottom: 348 };
  assert.equal(floatFit(control, 94, 28, 1440, 900, { ...RIGHT, align: 'start' }).top, 300);
  assert.equal(floatFit(control, 94, 28, 1440, 900, { ...RIGHT, align: 'center' }).top, 310);
  assert.equal(floatFit(control, 94, 28, 1440, 900, { ...RIGHT, align: 'end' }).top, 320);
  assert.equal(floatFit(control, 94, 28, 1440, 900, { ...LEFT, align: 'end' }).top + 28, 348);
  // It never changes how far across it is.
  for (const align of ['start', 'center', 'end'] as const) assert.equal(floatFit(control, 94, 28, 1440, 900, { ...RIGHT, align }).left, 56);
});

test('beside: past the top of the window it moves down until it starts 8 inside', () => {
  // A control 2 to 18 down (half under a header): a tooltip 28 tall centred on it would start at -4.
  const fit = floatFit({ left: 16, top: 2, right: 48, bottom: 18 }, 94, 28, 1440, 900, RIGHT);
  assert.deepEqual(fit, { side: 'right', shift: 12, left: 56, top: 8, width: null, room: null });
});

test('beside: past the foot of the window it moves up until it ends 8 inside', () => {
  // A tooltip on two lines, 48 tall, beside a control 864 to 896 down: it would end at 904 of 900.
  const fit = floatFit({ left: 16, top: 864, right: 48, bottom: 896 }, 94, 48, 1440, 900, RIGHT);
  assert.deepEqual(fit, { side: 'right', shift: -12, left: 56, top: 844, width: null, room: null });
  assert.equal(fit.top + 48, 900 - 8);
});

test('beside: the shift is the one every part keeps, asked down the window', () => {
  assert.equal(floatFit({ left: 16, top: 864, right: 48, bottom: 896 }, 94, 48, 1440, 900, RIGHT).shift, floatShift(floatStart(864, 896, 48, 'center'), 48, 900));
  // Taller than the window, it starts 8 from the top, so its first line shows.
  assert.equal(floatFit({ left: 16, top: 100, right: 48, bottom: 132 }, 94, 400, 1440, 300, RIGHT).top, 8);
});

test('beside: the right has no room, the left has: it goes to the left', () => {
  // A control 1392 to 1424 of 1440: 0 of room at its right (16 less the gap and the padding), a tooltip 94 wide.
  const fit = floatFit({ left: 1392, top: 300, right: 1424, bottom: 332 }, 94, 28, 1440, 900, RIGHT);
  assert.equal(fit.side, 'left');
  assert.equal(fit.left, 1392 - 8 - 94);
  assert.equal(fit.top, 302);
});

test('beside: the left has no room, the right has: it goes to the right', () => {
  const fit = floatFit({ left: 16, top: 300, right: 48, bottom: 332 }, 94, 28, 1440, 900, LEFT);
  assert.equal(fit.side, 'right');
  assert.equal(fit.left, 56);
});

test('beside: it just fits, it stays (room is measured to the padding); no room on either side, it keeps the one with more', () => {
  // 94 wide, 8 from the control and ending 8 inside a window 390 wide: the control ends at 280.
  assert.equal(floatFit({ left: 248, top: 300, right: 280, bottom: 332 }, 94, 28, 390, 844, RIGHT).side, 'right');
  assert.equal(floatFit({ left: 249, top: 300, right: 281, bottom: 332 }, 94, 28, 390, 844, RIGHT).side, 'left');
  // A window 200 wide, a tooltip 180: neither side holds it. 84 at the control's left, 68 at its right.
  assert.equal(floatFit({ left: 100, top: 300, right: 116, bottom: 316 }, 180, 28, 200, 844, RIGHT).side, 'left');
  assert.equal(floatFit({ left: 100, top: 300, right: 116, bottom: 316 }, 180, 28, 200, 844, LEFT).side, 'left');
  assert.equal(floatFit({ left: 60, top: 300, right: 76, bottom: 316 }, 180, 28, 200, 844, LEFT).side, 'right');
});

test('beside: it never takes the top or the bottom, and one under or over its control never goes beside it', () => {
  // No room at either side, and a whole window above and below: still left or right.
  assert.ok(['left', 'right'].includes(floatFit({ left: 100, top: 400, right: 116, bottom: 416 }, 180, 28, 200, 844, RIGHT).side));
  // No room above or below, and a whole window at each side: still top or bottom.
  assert.ok(['top', 'bottom'].includes(floatFit({ left: 600, top: 14, right: 632, bottom: 46 }, 94, 28, 1440, 70, FLOATS.tooltip).side));
});

test('beside: the flip is the one every part keeps, asked across the window', () => {
  assert.equal(floatSide('right', 1392, 1424, 94, 1440, TOOLTIP_GAP), 'left');
  assert.equal(floatSide('left', 16, 48, 94, 1440, TOOLTIP_GAP), 'right');
  assert.equal(floatSide('right', 16, 48, 94, 1440, TOOLTIP_GAP), 'right');
  assert.equal(floatSide('left', 1392, 1424, 94, 1440, TOOLTIP_GAP), 'left');
});

test('beside: a part that may be cut is cut to the window\'s height less 8 at each end, and starts 8 down', () => {
  const list = floatFit({ left: 16, top: 150, right: 48, bottom: 190 }, 142, 400, 1440, 320, { ...FLOATS.times, side: 'right' });
  assert.deepEqual(list, { side: 'right', shift: -142, left: 52, top: 8, width: null, room: 304 });
  assert.equal(floatRoom('right', 150, 190, 200, 320, 4), null);
});
