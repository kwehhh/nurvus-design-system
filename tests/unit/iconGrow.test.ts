// An icon-alone ghost Button's icon grows a little (motion.json, iconButton.grow): one copy of the numbers, read by the
// stylesheet and by React Native; smaller than a close X's step; and the three Buttons take the same prop.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import motion from '../../src/styles/motion.json';
import nativeMotion from '../../native/src/shared/motion.json';

test('the step is 1.15 in 0.2s, smaller than a close X\'s, and React Native reads the same numbers', () => {
  assert.deepEqual(motion.iconButton.grow, { ms: 200, easing: [0.2, 0.8, 0.2, 1], scale: 1.15 });
  assert.ok(motion.iconButton.grow.scale < motion.close.grow.scale);
  assert.deepEqual(nativeMotion.iconButton, motion.iconButton);
  const scss = fs.readFileSync('src/styles/motion.scss', 'utf8');
  assert.match(scss, /\$motion-icon-button-grow-duration: 0\.2s;/);
  assert.match(scss, /\$motion-icon-button-grow-scale: 1\.15;/);
});

test('only the icon moves, never a close X, never a disabled or busy button, and not with less motion', () => {
  const css = fs.readFileSync('src/styles/closeGrow.scss', 'utf8').split('@mixin icon-grow')[1];
  assert.match(css, /> \.icon:not\(\[data-icon="close"\]\) \{ transition: transform/);
  assert.match(css, /@media \(hover: hover\)/);
  assert.match(css, /:not\(:disabled\):not\(\[aria-disabled="true"\]\):not\(\[aria-busy="true"\]\):hover/);
  assert.match(css, /prefers-reduced-motion: reduce[\s\S]*transform: none/);
});

test('on for an icon-alone ghost, off for the rest, and iconGrow says otherwise', () => {
  const css = fs.readFileSync('src/components/Button/Button.scss', 'utf8');
  assert.match(css, /&\[data-icon-only\]\[data-type="ghost"\]:not\(\[data-icon-grow="false"\]\),\n\s*&\[data-icon-only\]\[data-icon-grow=""\] \{ @include icon-grow; \}/);
  for (const file of ['src/components/Button/Button.tsx', 'src/respawn/Button.ts', 'native/src/Button.tsx']) assert.match(fs.readFileSync(file, 'utf8'), /iconGrow\?: boolean;/);
});
