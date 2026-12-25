import { test } from 'node:test';
import assert from 'node:assert/strict';
import motion from '../../src/styles/motion.json';

// floatUp.ts and copyField.ts import styles or touch the page; their numbers are motion.json's, checked here.
test('float up: 28px in 0.7s, 0.08s apart for three steps, in view at 18%', () => {
  assert.deepEqual(motion.floatUp.rise.from, { opacity: 0, translatePx: 28 });
  assert.equal(motion.floatUp.rise.ms, 700);
  assert.deepEqual(motion.floatUp.stagger, { stepMs: 80, maxSteps: 3 });
  assert.equal(motion.floatUp.view.threshold, 0.18);
});

test('a popup grows from 65% in 0.18s and leaves to 65% in 0.15s; a tooltip keeps its 4px slide', () => {
  assert.equal(motion.dropdown.show.from.scale, 0.65);
  assert.equal(motion.dropdown.hide.to.scale, 0.65);
  assert.equal(motion.dropdown.show.ms, 180);
  assert.equal(motion.dropdown.hide.ms, 150);
  assert.deepEqual(motion.tooltip.show.from, { opacity: 0, translatePx: -4 });
  assert.equal(motion.tooltip.show.ms, 150);
});

test('Copied lasts 1.5 seconds', () => {
  assert.equal(motion.copyField.copied.ms, 1500);
});

test('every motion says what it is, what moves and what less motion does', () => {
  for (const [key, part] of Object.entries(motion as Record<string, any>)) {
    if (key === 'about') continue;
    assert.ok(part.about && part.docs && part.docs.name && part.docs.moves && part.docs.reduced, key);
  }
});
