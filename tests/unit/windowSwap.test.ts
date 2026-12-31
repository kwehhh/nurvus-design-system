// One window, a new thing in it (src/windowSwap.ts): the rules of a Modal's and a Sheet's contentKey that have no DOM
// in them. Its numbers are motion.json's (windowSwap.slide), which the stylesheet's variables and React Native read too.
import test from 'node:test';
import assert from 'node:assert/strict';
import motion from '../../src/styles/motion.json';
import nativeMotion from '../../native/src/shared/motion.json';
import { WINDOW_SWAP, swapFar, swapFrames, swapResizes, swapSign } from '../../src/windowSwap';

test('the swap takes a Sidebar\'s time on a Sidebar\'s curve, and moves a Modal\'s 40% turned on its side', () => {
  assert.equal(WINDOW_SWAP.ms, 250);
  assert.equal(WINDOW_SWAP.ms, motion.sidebar.slide.ms);
  assert.deepEqual(WINDOW_SWAP.easing, motion.sidebar.slide.easing);
  assert.equal(WINDOW_SWAP.share, motion.modal.in.from.translateY);
  assert.equal(WINDOW_SWAP.share, 0.4);
  assert.equal(WINDOW_SWAP.fromOpacity, 0);
});

test('React Native reads the same numbers', () => {
  assert.deepEqual(nativeMotion.windowSwap, motion.windowSwap);
});

test('it is no longer than a Modal takes to open: a swap never keeps the reader', () => {
  assert.ok(WINDOW_SWAP.ms <= motion.modal.in.ms);
  assert.ok(WINDOW_SWAP.ms <= motion.sheet.move.ms);
});

test('the new content comes from the end (the right) unless asked, from the left going back; right to left the other way', () => {
  assert.equal(swapSign('end'), 1);
  assert.equal(swapSign('start'), -1);
  assert.equal(swapSign('end', true), -1);
  assert.equal(swapSign('start', true), 1);
});

test('each pane moves 40% of its own width', () => {
  assert.equal(swapFar(460), 184);
  assert.equal(swapFar(640), 256);
  assert.equal(swapFar(0), 0);
});

test('what leaves goes the opposite way to where the new comes from, and the two fades add up to one at both ends', () => {
  const f = swapFrames(1, 400, 600);
  assert.equal(f.leaving[0].transform, 'translateX(0px)');
  assert.equal(f.leaving[1].transform, 'translateX(-160px)');
  assert.equal(f.arriving[0].transform, 'translateX(240px)');
  assert.equal(f.arriving[1].transform, 'translateX(0px)');
  assert.equal(Number(f.leaving[0].opacity) + Number(f.arriving[0].opacity), 1);
  assert.equal(Number(f.leaving[1].opacity) + Number(f.arriving[1].opacity), 1);
  const back = swapFrames(-1, 400, 600);
  assert.equal(back.leaving[1].transform, 'translateX(160px)');
  assert.equal(back.arriving[0].transform, 'translateX(-240px)');
});

test('the box is resized only when its size changes by half a pixel or more', () => {
  const before = { boxWidth: 460, boxHeight: 200 };
  assert.equal(swapResizes(before, 460, 200), false);
  assert.equal(swapResizes(before, 460.3, 200.2), false);
  assert.equal(swapResizes(before, 460, 320), true);
  assert.equal(swapResizes(before, 640, 200), true);
});
