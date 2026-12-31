import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GUIDE_REACH, RULER_LABEL_ROOM, RULER_SIZE, guideAt, guideGaps, guideSays, rulerNumberCovered, rulerSteps, tidyGuides } from '../../src/imageViewerRulers';

test('RULER_SIZE: 24, the least a pointer target should be; a guide is taken by an odd strip, its line in the middle', () => {
  assert.equal(RULER_SIZE, 24);
  assert.equal(GUIDE_REACH % 2, 1);
});

test('rulerSteps: the numbered ticks are a round number of the photo\'s px, never closer than RULER_LABEL_ROOM on screen', () => {
  [0.02, 0.1, 0.25, 0.59, 1, 1.28, 2, 4, 8, 16, 64].forEach((scale) => {
    const { major, minor } = rulerSteps(scale);
    assert.ok(major * scale >= RULER_LABEL_ROOM || major === 50000, `major ${major} at ${scale}`);
    assert.ok(Number.isInteger(major) && Number.isInteger(minor), `whole pixels at ${scale}`);
    assert.equal(major % minor, 0, `minor ${minor} divides major ${major}`);
    assert.ok(minor === major || minor * scale >= 5, `small ticks 5 apart or more at ${scale}`);
  });
  assert.deepEqual(rulerSteps(1), { major: 100, minor: 10 });
  assert.deepEqual(rulerSteps(0.59), { major: 200, minor: 20 });
  // Zoomed far in: a tick on every pixel, never a part of one.
  assert.deepEqual(rulerSteps(64), { major: 1, minor: 1 });
  assert.deepEqual(rulerSteps(16), { major: 5, minor: 1 });
});

test('rulerSteps: a scale that is not one is taken as 1', () => {
  assert.deepEqual(rulerSteps(0), rulerSteps(1));
  assert.deepEqual(rulerSteps(NaN), rulerSteps(1));
});

test('guideAt: a whole pixel, kept on the photo', () => {
  assert.equal(guideAt(120.4, 1600), 120);
  assert.equal(guideAt(120.5, 1600), 121);
  assert.equal(guideAt(-30, 1600), 0);
  assert.equal(guideAt(5000, 1600), 1600);
});

test('tidyGuides: in order, each once, each on the photo', () => {
  assert.deepEqual(tidyGuides({ x: [500, 120, 120.2, -4, 9000], y: [] }, 1600, 1000), { x: [0, 120, 500, 1600], y: [] });
  assert.deepEqual(tidyGuides({ x: [], y: [200, 1200] }, 1600, 1000), { x: [], y: [200, 1000] });
});

test('guideGaps: between each two neighbours, the gap and where its middle is', () => {
  assert.deepEqual(guideGaps([]), []);
  assert.deepEqual(guideGaps([120]), []);
  assert.deepEqual(guideGaps([520, 120, 600]), [{ at: 320, gap: 400 }, { at: 560, gap: 80 }]);
});

test('guideSays: what a guide says of itself', () => {
  assert.equal(guideSays('x', 120), '120 px from the left');
  assert.equal(guideSays('y', 200), '200 px from the top');
});

test('rulerNumberCovered: a ruler leaves out its own number where a guide\'s number lies over it', () => {
  // The ruler\'s "100" from 103 to 121; a guide at 120 takes 120 to 150.
  assert.equal(rulerNumberCovered(103, 18, [[120, 150]]), true);
  // The "200" is clear of it.
  assert.equal(rulerNumberCovered(203, 18, [[120, 150]]), false);
  // Touching is not covering; no guides, nothing covered.
  assert.equal(rulerNumberCovered(100, 20, [[120, 150]]), false);
  assert.equal(rulerNumberCovered(103, 18, []), false);
});
