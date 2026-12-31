// Divider's numbers (src/components/Divider/metrics.json) and the fold's motion (motion.json, fold.section): one copy,
// read by the stylesheet, by React Native, and by a Menu's sections, which fold the same way.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import metrics from '../../src/components/Divider/metrics.json';
import nativeMetrics from '../../native/src/shared/dividerMetrics.json';
import motion from '../../src/styles/motion.json';
import nativeMotion from '../../native/src/shared/motion.json';

const STEPS = [4, 8, 12, 16, 24, 32, 48];

test('every gap in a Divider is a spacing step', () => {
  for (const key of ['labelGap', 'inset', 'iconGap', 'iconSize', 'dash', 'dashGap', 'chevronGap', 'chevronBox', 'contentAbove'] as const) {
    assert.ok(STEPS.includes(metrics[key]), `${key} is ${metrics[key]}`);
  }
  assert.equal(metrics.fingerTarget, 44);
});

test('React Native reads the same numbers', () => {
  assert.deepEqual(nativeMetrics, metrics);
  assert.deepEqual(nativeMotion.fold, motion.fold);
});

test('a section folds in the time its chevron takes to turn', () => {
  assert.equal(motion.fold.section.ms, motion.wings.fold.ms);
  assert.equal(motion.fold.section.ms, 300);
});

test('the stylesheet reads them: no number of its own for the fold, the dashes or the gaps', () => {
  const scss = fs.readFileSync('src/components/Divider/Divider.scss', 'utf8');
  assert.match(scss, /\$motion-fold-section-duration \$motion-fold-section-easing/);
  for (const name of ['$divider-label-gap', '$divider-inset', '$divider-icon-size', '$divider-icon-gap', '$divider-dash', '$divider-dash-gap', '$divider-chevron-box', '$divider-chevron-gap', '$divider-content-above', '$divider-finger-target']) assert.ok(scss.includes(name), name);
  const menu = fs.readFileSync('src/components/Menu/Menu.scss', 'utf8');
  assert.match(menu, /\$menu-speed: \$motion-fold-section-duration;/);
});
