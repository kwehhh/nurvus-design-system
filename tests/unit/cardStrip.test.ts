import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARD_STRIP, cardStripAfterAction, cardStripAfterRemove, cardStripArrowRoom, cardStripControl, cardStripEdges, cardStripMove, cardStripPad, cardStripPage, cardStripPinned, cardStripPosition, cardStripRemoves, cardStripReveal, cardStripSlide, cardStripStep, cardStripStop, cardStripStopAt, cardStripStops } from '../../src/cardStrip';

test('CARD_STRIP: the card and its gap are spacing steps; two lines, the padding and the edge make 58 on a phone, 66 on a desk', () => {
  assert.equal(CARD_STRIP.cardWidth, 160);
  assert.equal(CARD_STRIP.gap, 8);
  assert.equal(CARD_STRIP.padding, 8);
  assert.equal(CARD_STRIP.paddingWide, 12);
  assert.equal(2 * (CARD_STRIP.borderWidth + CARD_STRIP.padding + CARD_STRIP.line), 58);
  assert.equal(2 * (CARD_STRIP.borderWidth + CARD_STRIP.paddingWide + CARD_STRIP.line), 66);
  assert.ok(CARD_STRIP.minHeight >= 44);
  // The focus ring: 2 wide, 2 out.
  assert.equal(CARD_STRIP.ringRoom, 4);
});

test('cardStripStep: → on and ← back, stopping at the ends; Home and End; other keys are the page\'s', () => {
  assert.equal(cardStripStep('ArrowRight', 0, 4), 1);
  assert.equal(cardStripStep('ArrowRight', 3, 4), 3);
  assert.equal(cardStripStep('ArrowLeft', 2, 4), 1);
  assert.equal(cardStripStep('ArrowLeft', 0, 4), 0);
  assert.equal(cardStripStep('Home', 2, 4), 0);
  assert.equal(cardStripStep('End', 1, 4), 3);
  assert.equal(cardStripStep('ArrowDown', 1, 4), null);
  assert.equal(cardStripStep('ArrowUp', 1, 4), null);
  assert.equal(cardStripStep('Enter', 1, 4), null);
  assert.equal(cardStripStep('Tab', 1, 4), null);
});

test('cardStripStep: right to left, ← goes on and → goes back; Home is still the first', () => {
  assert.equal(cardStripStep('ArrowLeft', 0, 4, true), 1);
  assert.equal(cardStripStep('ArrowLeft', 3, 4, true), 3);
  assert.equal(cardStripStep('ArrowRight', 2, 4, true), 1);
  assert.equal(cardStripStep('ArrowRight', 0, 4, true), 0);
  assert.equal(cardStripStep('Home', 2, 4, true), 0);
  assert.equal(cardStripStep('End', 0, 4, true), 3);
});

test('cardStripStep: no cards, no move; no card focused, the first', () => {
  assert.equal(cardStripStep('ArrowRight', -1, 0), null);
  assert.equal(cardStripStep('Home', 0, 0), null);
  assert.equal(cardStripStep('ArrowRight', -1, 3), 0);
  assert.equal(cardStripStep('ArrowLeft', -1, 3), 0);
});

test('cardStripRemoves: Delete and Backspace, nothing else', () => {
  assert.equal(cardStripRemoves('Delete'), true);
  assert.equal(cardStripRemoves('Backspace'), true);
  assert.equal(cardStripRemoves('Escape'), false);
  assert.equal(cardStripRemoves('d'), false);
});

test('cardStripAfterRemove: the card that took its place, the new last one, or none', () => {
  // Four cards, the second removed: three left, the focus on the new second.
  assert.equal(cardStripAfterRemove(1, 3), 1);
  // The last of four removed: the new last.
  assert.equal(cardStripAfterRemove(3, 3), 2);
  assert.equal(cardStripAfterRemove(0, 1), 0);
  assert.equal(cardStripAfterRemove(0, 0), null);
});

test('cardStripEdges: which ends have more, within 1px; a right-to-left strip counts down from 0', () => {
  assert.deepEqual(cardStripEdges(0, 300, 300), { back: false, on: false });
  assert.deepEqual(cardStripEdges(0, 300, 900), { back: false, on: true });
  assert.deepEqual(cardStripEdges(168, 300, 900), { back: true, on: true });
  assert.deepEqual(cardStripEdges(600, 300, 900), { back: true, on: false });
  assert.deepEqual(cardStripEdges(599.5, 300, 900), { back: true, on: false });
  assert.deepEqual(cardStripEdges(0.5, 300, 900), { back: false, on: true });
  assert.deepEqual(cardStripEdges(-168, 300, 900), { back: true, on: true });
  assert.deepEqual(cardStripEdges(-600, 300, 900), { back: true, on: false });
});

test('cardStripPage: the whole cards that fit, never less than one', () => {
  // 358 of content on a 390 phone, bled 16: 390 shows, less 16 at each side: two cards (160 + 8 + 160 = 328).
  assert.equal(cardStripPage(390, 16), 336);
  assert.equal(cardStripPage(846, 4), 840);
  assert.equal(cardStripPage(100, 4), 168);
  assert.equal(cardStripPage(0), 168);
  assert.equal(cardStripPage(NaN), 168);
});

test('cardStripStop: the card last focused while it is there, else the current one, else the first', () => {
  const items = [{ id: 'a' }, { id: 'b', current: true }, { id: 'c' }];
  assert.equal(cardStripStop(items), 1);
  assert.equal(cardStripStop(items, 'c'), 2);
  assert.equal(cardStripStop(items, 'gone'), 1);
  assert.equal(cardStripStop([{ id: 'a' }, { id: 'b' }]), 0);
  assert.equal(cardStripStop([{ id: 'a' }, { id: 'b' }], null), 0);
  assert.equal(cardStripStop([]), -1);
});

test('cardStripPad: the bleed, and never less than the ring needs', () => {
  assert.equal(cardStripPad(), 4);
  assert.equal(cardStripPad(0), 4);
  assert.equal(cardStripPad(16), 16);
  assert.equal(cardStripPad(-8), 4);
  assert.equal(cardStripPad(NaN), 4);
});

test('CARD_STRIP: the arrows\' room, the control that stays and a card\'s own button are spacing steps', () => {
  assert.equal(CARD_STRIP.arrowInset, 0);
  assert.equal(CARD_STRIP.arrowGap, 8);
  assert.equal(cardStripArrowRoom(), 40);
  assert.equal(CARD_STRIP.pinnedGap, 8);
  // One whole card and 32 of the next.
  assert.equal(CARD_STRIP.pinnedKeep, CARD_STRIP.cardWidth + CARD_STRIP.gap + 32);
  assert.equal(CARD_STRIP.actionButton, 32);
  assert.equal(CARD_STRIP.actionInset, 4);
  assert.equal(CARD_STRIP.actionGap, 4);
  // A card with actions keeps 40 at its end; its words are 110 wide on a phone and 106 from 640 up.
  const kept = CARD_STRIP.actionInset + CARD_STRIP.actionButton + CARD_STRIP.actionGap;
  assert.equal(kept, 40);
  assert.equal(CARD_STRIP.cardWidth - CARD_STRIP.borderWidth - CARD_STRIP.padding - kept - 1, 110);
  assert.equal(CARD_STRIP.cardWidth - CARD_STRIP.borderWidth - CARD_STRIP.paddingWide - kept - 1, 106);
  // To a finger the button is 44: 6 past the 32 on every side, so 2 past the card's end, inside the 8 between cards.
  assert.equal((44 - CARD_STRIP.actionButton) / 2 - CARD_STRIP.actionInset, 2);
  assert.ok((44 - CARD_STRIP.actionButton) / 2 - CARD_STRIP.actionInset < CARD_STRIP.gap);
});

test('cardStripControl: no actions, no button; one is a button on the card; two or more are a menu', () => {
  assert.equal(cardStripControl({}), 'none');
  assert.equal(cardStripControl({ actions: null }), 'none');
  assert.equal(cardStripControl({ actions: [] }), 'none');
  assert.equal(cardStripControl({ actions: [{}] }), 'action');
  assert.equal(cardStripControl({ actions: [{}, {}] }), 'menu');
  assert.equal(cardStripControl({ actions: [{}, {}, {}] }), 'menu');
});

test('cardStripStops and cardStripMove: → goes card, its button, the next card; Home and End are cards; it stops at the ends', () => {
  const items = [{ actions: [{}] }, {}, { actions: [{}, {}] }];
  const stops = cardStripStops(items);
  assert.deepEqual(stops, [{ card: 0, part: 'card' }, { card: 0, part: 'actions' }, { card: 1, part: 'card' }, { card: 2, part: 'card' }, { card: 2, part: 'actions' }]);
  assert.equal(cardStripMove('ArrowRight', 0, stops), 1);
  assert.equal(cardStripMove('ArrowRight', 1, stops), 2);
  assert.equal(cardStripMove('ArrowRight', 2, stops), 3);
  assert.equal(cardStripMove('ArrowRight', 4, stops), 4);
  assert.equal(cardStripMove('ArrowLeft', 2, stops), 1);
  assert.equal(cardStripMove('ArrowLeft', 0, stops), 0);
  assert.equal(cardStripMove('Home', 4, stops), 0);
  // End is the last card, not its button.
  assert.equal(cardStripMove('End', 0, stops), 3);
  assert.equal(cardStripMove('ArrowDown', 1, stops), null);
  assert.equal(cardStripMove('Enter', 1, stops), null);
  // Right to left, ← goes on.
  assert.equal(cardStripMove('ArrowLeft', 0, stops, true), 1);
  assert.equal(cardStripMove('ArrowRight', 1, stops, true), 0);
  assert.equal(cardStripMove('ArrowRight', 0, [], false), null);
  // With no actions it is cardStripStep.
  const plain = cardStripStops([{}, {}, {}]);
  for (const key of ['ArrowRight', 'ArrowLeft', 'Home', 'End', 'x']) for (const at of [0, 1, 2]) assert.equal(cardStripMove(key, at, plain), cardStripStep(key, at, 3));
});

test('cardStripStopAt: the part last focused while its card and its button are there', () => {
  const items = [{ id: 'a' }, { id: 'b', current: true, actions: [{}] }, { id: 'c' }];
  assert.deepEqual(cardStripStopAt(items), { card: 1, part: 'card' });
  assert.deepEqual(cardStripStopAt(items, { id: 'b', part: 'actions' }), { card: 1, part: 'actions' });
  assert.deepEqual(cardStripStopAt(items, { id: 'c', part: 'actions' }), { card: 2, part: 'card' });
  assert.deepEqual(cardStripStopAt(items, { id: 'gone', part: 'actions' }), { card: 1, part: 'card' });
  assert.equal(cardStripStopAt([]), null);
});

test('cardStripAfterAction: a card that moved keeps the focus on its button; one that went hands it to the card in its place', () => {
  assert.deepEqual(cardStripAfterAction(1, 2, 4), { card: 2, part: 'actions' });
  assert.deepEqual(cardStripAfterAction(1, 0, 4), { card: 0, part: 'actions' });
  assert.deepEqual(cardStripAfterAction(1, -1, 3), { card: 1, part: 'card' });
  assert.deepEqual(cardStripAfterAction(3, -1, 3), { card: 2, part: 'card' });
  assert.equal(cardStripAfterAction(0, -1, 0), null);
});

test('cardStripPinned: beside the cards while they keep 200, else under them', () => {
  // 390 wide with 16 at its sides, a button of 111: 358 - 111 - 8 = 239.
  assert.equal(cardStripPinned(358, 111), 'beside');
  // 320 wide: 288 - 111 - 8 = 169.
  assert.equal(cardStripPinned(288, 111), 'under');
  // An icon alone, 32: 288 - 32 - 8 = 248.
  assert.equal(cardStripPinned(288, 32), 'beside');
  assert.equal(cardStripPinned(319, 111), 'beside');
  assert.equal(cardStripPinned(318, 111), 'under');
  // Not measured yet.
  assert.equal(cardStripPinned(0, 111), 'beside');
  assert.equal(cardStripPinned(288, 0), 'beside');
  assert.equal(cardStripPinned(NaN, NaN), 'beside');
});

test('cardStripReveal: a card whole in view stays; one that is not goes to where it rests', () => {
  // What scrolls is 366 wide with 44 kept at each side (4 and an arrow's 40).
  assert.equal(cardStripReveal(44, 204, 366, 44, 44), 0);
  // Cut by the end: its start goes to the line.
  assert.equal(cardStripReveal(212, 372, 366, 44, 44), 168);
  // Before the start.
  assert.equal(cardStripReveal(-124, 36, 366, 44, 44), -168);
  // The first card on the content's line, with no arrow: asked back by the room, which the browser stops at the start.
  assert.equal(cardStripReveal(4, 164, 366, 44, 44), -40);
  // Under a finger there is no arrow's room.
  assert.equal(cardStripReveal(4, 164, 366, 4, 4), 0);
});

test('cardStripSlide: an arrow lands where a card rests, clear of Previous; the start and the end are places too', () => {
  // 1296 wide with 4 at each side: 1296 - 8 - 80 + 8 = 1216, seven cards (1176).
  assert.equal(cardStripSlide(0, 1, 1296, 4, 5000), 7 * 168 - 40);
  assert.equal(cardStripSlide(7 * 168 - 40, 1, 1296, 4, 5000), 14 * 168 - 40);
  assert.equal(cardStripSlide(7 * 168 - 40, -1, 1296, 4, 5000), 0);
  assert.equal(cardStripSlide(14 * 168 - 40, -1, 1296, 4, 5000), 7 * 168 - 40);
  // Never past the end.
  assert.equal(cardStripSlide(14 * 168 - 40, 1, 1296, 4, 2500), 2500);
  // A narrow window: one card at a time.
  assert.equal(cardStripSlide(0, 1, 296, 4, 3000), 128);
  assert.equal(cardStripSlide(128, 1, 296, 4, 3000), 296);
  assert.equal(cardStripSlide(128, -1, 296, 4, 3000), 0);
  // Slid by hand to between two rests: from the nearest.
  assert.equal(cardStripSlide(150, 1, 296, 4, 3000), 296);
});

// 20 cards of 160, 8 apart, 4 before the first and after the last (3360 in all), seen through 366: it slides 2994.
const edgesOf = (count: number, pad: number = 4) => {
  const starts = Array.from({ length: count }, (_, i) => pad + i * (CARD_STRIP.cardWidth + CARD_STRIP.gap));
  return { starts, ends: starts.map((start) => start + CARD_STRIP.cardWidth), all: pad * 2 + count * (CARD_STRIP.cardWidth + CARD_STRIP.gap) - CARD_STRIP.gap };
};

test('CARD_STRIP.positionGap: the caption is a spacing step under the cards, clear of the focus ring', () => {
  assert.equal(CARD_STRIP.positionGap, 8);
  assert.ok(CARD_STRIP.positionGap > CARD_STRIP.ringRoom);
});

test('cardStripPosition: the first card at rest, the last at the end, whatever fits in the view', () => {
  for (const view of [288, 366, 700, 1408]) {
    const { starts, ends, all } = edgesOf(20);
    const most = all - view;
    assert.equal(cardStripPosition(0, view, most, starts, ends), 0, `${view}: at rest`);
    assert.equal(cardStripPosition(most, view, most, starts, ends), 19, `${view}: at the end`);
    // Past an end (a browser's bounce): still the end.
    assert.equal(cardStripPosition(most + 80, view, most, starts, ends), 19);
    assert.equal(cardStripPosition(-80, view, most, starts, ends), 0);
  }
});

test('cardStripPosition: every card is passed on the way, in order, and sliding on never goes back', () => {
  for (const [count, view] of [[20, 366], [8, 624], [3, 288], [200, 366], [12, 1408]] as const) {
    const { starts, ends, all } = edgesOf(count);
    const most = all - view;
    if (most <= 0) continue;
    const seen: number[] = [];
    for (let slid = 0; slid <= most; slid += 1) {
      const at = cardStripPosition(slid, view, most, starts, ends);
      if (seen[seen.length - 1] !== at) seen.push(at);
    }
    assert.deepEqual(seen, Array.from({ length: count }, (_, i) => i), `${count} cards in ${view}`);
  }
});

test('cardStripPosition: the point crosses the view with the slide; in a gap, the nearer card', () => {
  const { starts, ends, all } = edgesOf(20);
  const most = all - 366;
  // Half way: the point is half across the view, 1497 + 183 = 1680, in the gap after the tenth card (1516 to 1676):
  // 4 from it, and 4 from the eleventh (1684). As near: the earlier.
  assert.equal(cardStripPosition(most / 2, 366, most, starts, ends), 9);
  assert.equal(cardStripPosition(most / 2 + 1, 366, most, starts, ends), 10);
  // A sixth of the way: 499 + 61 = 560, on the fourth card (508 to 668).
  assert.equal(cardStripPosition(most / 6, 366, most, starts, ends), 3);
  // The bleed (16 before the first card): at rest the point is before the first card, and it is the first.
  const wide = edgesOf(20, 16);
  assert.equal(cardStripPosition(0, 390, wide.all - 390, wide.starts, wide.ends), 0);
  // Something after the last card (120 more): at the end the point is past the last card, and it is the last.
  assert.equal(cardStripPosition(most + 120, 366, most + 120, starts, ends), 19);
});

test('cardStripPosition: a row that fits whole is at its first card; no cards, no place', () => {
  const { starts, ends, all } = edgesOf(3);
  assert.equal(cardStripPosition(0, 1408, all - 1408, starts, ends), 0);
  assert.equal(cardStripPosition(0, all, 0, starts, ends), 0);
  // Not measured yet.
  assert.equal(cardStripPosition(0, 0, 0, starts, ends), 0);
  assert.equal(cardStripPosition(NaN, NaN, NaN, starts, ends), 0);
  assert.equal(cardStripPosition(0, 366, 100, [], []), -1);
  assert.equal(cardStripPosition(50, 366, 100, [], [], 2), -1);
});

test('cardStripPosition: the card with the keyboard\'s focus is the one while any of it shows', () => {
  const { starts, ends, all } = edgesOf(20);
  const most = all - 366;
  // At rest the first two cards show whole and 26 of the third (340 to 366).
  assert.equal(cardStripPosition(0, 366, most, starts, ends, 1), 1);
  assert.equal(cardStripPosition(0, 366, most, starts, ends, 2), 2);
  // The fourth starts at 508, out of sight: the row says where it is slid to.
  assert.equal(cardStripPosition(0, 366, most, starts, ends, 3), 0);
  // Slid on by a finger until the focused card has gone: the slide again.
  assert.equal(cardStripPosition(331, 366, most, starts, ends, 1), 1);
  assert.equal(cardStripPosition(333, 366, most, starts, ends, 1), 2);
  // A card that is not there, and no focus.
  assert.equal(cardStripPosition(0, 366, most, starts, ends, 20), 0);
  assert.equal(cardStripPosition(0, 366, most, starts, ends, -1), 0);
  // Not measured yet: the focus is all there is to go by.
  assert.equal(cardStripPosition(0, 0, 0, starts, ends, 5), 5);
});
