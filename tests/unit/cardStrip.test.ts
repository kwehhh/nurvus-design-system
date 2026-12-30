import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARD_STRIP, cardStripAfterRemove, cardStripEdges, cardStripPad, cardStripPage, cardStripRemoves, cardStripStep, cardStripStop } from '../../src/cardStrip';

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
