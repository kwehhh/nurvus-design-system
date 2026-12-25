import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXPAND_FADE, EXPAND_MS, SHRINK_MS, containedIn, easeAt, expandKeyframes, expandSteps, ramp, sameShape } from '../../src/expandFrom';

const from = { left: 100, top: 200, width: 200, height: 120 };
const to = { left: 400, top: 100, width: 460, height: 300 };
const title = { originAnchor: { x: 16, y: 16, size: 16 }, panelAnchor: { x: 24, y: 24, size: 22 } };
const near = (a: number, b: number, by = 0.01) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);

test('times come from motion.json: 0.28 s to grow, 0.2 s to shrink', () => {
  assert.equal(EXPAND_MS, 280);
  assert.equal(SHRINK_MS, 200);
  assert.deepEqual(EXPAND_FADE.open, [0, 0.4]);
});

test('easeAt starts at 0, ends at 1 and only goes on; ramp is a straight line between its ends', () => {
  assert.equal(easeAt(0), 0);
  assert.equal(easeAt(1), 1);
  let last = 0;
  for (let i = 1; i <= 20; i++) { const v = easeAt(i / 20); assert.ok(v >= last); last = v; }
  assert.equal(ramp(0.1, 0.2, 0.6), 0);
  near(ramp(0.4, 0.2, 0.6), 0.5);
  assert.equal(ramp(0.9, 0.2, 0.6), 1);
});

test('opening: the frame starts on the origin and ends on the panel; the title starts on the origin\'s, at its size', () => {
  const steps = expandSteps({ from, to, ...title, opening: true });
  assert.equal(steps.length, 25);
  assert.deepEqual(steps[0].box, from);
  assert.deepEqual(steps[24].box, to);
  // the anchor: on the origin's title at first (100 + 16, 200 + 16), on the panel's at last (400 + 24, 100 + 24)
  assert.deepEqual([steps[0].anchor.x, steps[0].anchor.y], [116, 216]);
  assert.deepEqual([steps[24].anchor.x, steps[24].anchor.y], [424, 124]);
  near(steps[0].anchor.size, 16);
  near(steps[24].anchor.size, 22);
  near(steps[0].panel.scale, 16 / 22);
  assert.equal(steps[24].panel.scale, 1);
  // the copy is the origin as it was at first, and the panel is in its laid-out place at last
  assert.deepEqual([steps[0].copy.x, steps[0].copy.y, steps[0].copy.scale], [100, 200, 1]);
  near(steps[24].panel.x, 400);
  near(steps[24].panel.y, 100);
});

test('the two fades share one window: together always whole, never an empty box', () => {
  for (const opening of [true, false]) {
    const steps = expandSteps({ from, to, ...title, opening });
    for (const s of steps) near(s.panel.opacity + s.copy.opacity, 1, 1e-9);
    assert.equal(steps[0].panel.opacity, opening ? 0 : 1);
    assert.equal(steps[24].panel.opacity, opening ? 1 : 0);
  }
  // opening: the panel is whole by 40% of the time
  const open = expandSteps({ from, to, ...title, opening: true });
  assert.equal(open.find((s) => s.t >= 0.4)!.panel.opacity, 1);
});

test('closing runs it backwards: from the panel to the origin', () => {
  const steps = expandSteps({ from, to, ...title, opening: false });
  assert.deepEqual(steps[0].box, to);
  assert.deepEqual(steps[24].box, from);
  near(steps[24].anchor.size, 16);
});

test('one picture, the same shape in both: the origin\'s stays whole under the panel\'s until that one is whole', () => {
  const a = { x: 0, y: 0, size: 200, height: 100 };
  const b = { x: 24, y: 60, size: 412, height: 206 };
  assert.equal(sameShape(a, b), true);
  assert.equal(sameShape(a, { ...b, height: 300 }), false);
  assert.equal(sameShape({ x: 0, y: 0, size: 16 }, b), false);
  const steps = expandSteps({ from, to, originAnchor: a, panelAnchor: b, opening: true, samePicture: true });
  // at 40% the panel's picture is whole and the origin's still is; by 60% the origin's has gone
  const at = (t: number) => steps.find((s) => s.t >= t)!;
  assert.ok(at(0.4).copy.picture > 0.9);
  assert.equal(at(0.4).panel.opacity, 1);
  assert.equal(at(0.62).copy.picture, 0);
  // the picture is the same width in both layers at every frame
  for (const s of steps) near(a.size * s.copy.scale, b.size * s.panel.scale, 1e-6);
});

test('a title never makes the panel smaller than a fifth or larger than twice', () => {
  const tiny = expandSteps({ from, to, originAnchor: { x: 0, y: 0, size: 1 }, panelAnchor: { x: 0, y: 0, size: 22 }, opening: true });
  assert.equal(tiny[0].panel.scale, 0.2);
  const big = expandSteps({ from, to, originAnchor: { x: 0, y: 0, size: 99 }, panelAnchor: { x: 0, y: 0, size: 22 }, opening: true });
  assert.equal(big[0].panel.scale, 2);
});

test('keyframes: one per step for every layer; the frame is on the origin first; corners turn from one to the other', () => {
  const steps = expandSteps({ from, to, ...title, opening: true, originRadius: 8, panelRadius: 16 });
  const keys = expandKeyframes(steps, from, to);
  for (const layer of [keys.frame, keys.panel, keys.copy, keys.copyWords, keys.copyPicture]) assert.equal(layer.length, 25);
  assert.deepEqual(keys.frame[0], { offset: 0, left: '100px', top: '200px', width: '200px', height: '120px' });
  assert.equal(keys.copy[0].transform, 'translate(0px, 0px) scale(1)');
  assert.equal(keys.copy[0].clipPath, 'inset(0px 0px 0px 0px round 8px)');
  assert.equal(keys.panel[24].clipPath, 'inset(0px 0px 0px 0px round 16px)');
  assert.equal(keys.panel[24].transform, 'translate(0px, 0px) scale(1)');
  assert.equal(keys.panel[0].background, 'transparent');
});

test('containedIn: where a picture shown whole sits in its box', () => {
  assert.deepEqual(containedIn({ left: 0, top: 0, width: 400, height: 400 }, 1600, 800), { left: 0, top: 100, width: 400, height: 200 });
});
