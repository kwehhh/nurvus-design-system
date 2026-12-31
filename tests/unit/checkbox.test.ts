// Checkbox's sizes (src/components/Checkbox/metrics.json): the one copy the stylesheet and React Native both read.
import test from 'node:test';
import assert from 'node:assert/strict';
import metrics from '../../src/components/Checkbox/metrics.json';

const STEPS = [4, 8, 12, 16, 24, 32, 48];

test('Checkbox: the default box is 16 and large is 20, each with its tick', () => {
  assert.deepEqual(Object.keys(metrics.sizes), ['medium', 'large']);
  assert.deepEqual(metrics.sizes.medium, { box: 16, tick: 12 });
  assert.deepEqual(metrics.sizes.large, { box: 20, tick: 14 });
});

test('Checkbox: every size fits the words\' 20 line and is centred on it by whole px', () => {
  assert.equal(metrics.line, 20);
  for (const [name, s] of Object.entries(metrics.sizes)) {
    const drop = (metrics.line - s.box) / 2;
    assert.ok(s.box <= metrics.line, `${name}: the box is no taller than the line`);
    assert.ok(Number.isInteger(drop) && drop >= 0, `${name}: ${drop} down the line`);
    // The tick leaves the same room all round inside the box's 1.5 edge, on whole px.
    assert.ok(Number.isInteger((s.box - s.tick) / 2) && s.tick < s.box, `${name}: its tick is centred`);
  }
  assert.equal((metrics.line - metrics.sizes.medium.box) / 2, 2);
  assert.equal((metrics.line - metrics.sizes.large.box) / 2, 0);
});

test('Checkbox: the row is the same in every size: 8 to the words, 44 to a finger', () => {
  assert.ok(STEPS.includes(metrics.gap));
  assert.equal(metrics.gap, 8);
  assert.equal(metrics.fingerTarget, 44);
  // On a touch screen the row pads the line, not the box, so a smaller box keeps the 44.
  const pad = (metrics.fingerTarget - metrics.line) / 2;
  assert.equal(pad, 12);
  assert.ok(STEPS.includes(pad));
});

// Round 91: a row with a second line is tall enough already, so it takes 4, not the one-line row's 12.
test('Checkbox: on a touch screen a row with a hint is 48, and still a finger tall', () => {
  assert.equal(metrics.touchPadTwoLines, 4);
  assert.ok(STEPS.includes(metrics.touchPadTwoLines));
  const hintLine = 16;
  const row = metrics.line + 4 + hintLine + 2 * metrics.touchPadTwoLines;
  assert.equal(row, 48);
  assert.ok(row >= metrics.fingerTarget);
  // Down a list (rowGap 4) the rows' words are 12 apart.
  assert.equal(2 * metrics.touchPadTwoLines + metrics.list.rowGap, 12);
});
