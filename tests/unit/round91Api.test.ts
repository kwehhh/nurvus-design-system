// Round 91, small API fixes reported from an app: PICK_LIST's gaps are spacing steps (a Layout's itemSpacing takes
// them), a Modal can have no padding of its own (flush), and the icon-button's grow reaches a button's own picture,
// ThemeToggle and NavToggle.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PICK_LIST } from '../../src/pickList';
import type { Spacing } from '../../src/spacing';

test('PICK_LIST: its gaps are typed as spacing steps, so Layout itemSpacing takes them', () => {
  // These two lines are the test: they do not compile if the gaps are plain numbers.
  const row: Spacing = PICK_LIST.rowGap;
  const search: Spacing = PICK_LIST.searchGap;
  assert.equal(row, 4);
  assert.equal(search, 12);
});

test('Modal flush: the one padding number goes to 0, so what scrolls is not pulled past the box', () => {
  const css = fs.readFileSync('src/components/Modal/Modal.scss', 'utf8');
  assert.ok(css.includes('[data-flush="true"] > & { --nurvus-modal-pad: 0px; }'));
  // What scrolls, the footer and the line above it all read that number.
  assert.ok(css.includes('margin-inline: calc(-1 * var(--nurvus-modal-pad));'));
  assert.ok(fs.readFileSync('src/components/Modal/Modal.tsx', 'utf8').includes("data-flush={ flush ? 'true' : undefined }"));
  assert.ok(fs.readFileSync('src/respawn/Modal.ts', 'utf8').includes("portal.setAttribute('data-flush', 'true')"));
  assert.ok(fs.readFileSync('native/src/Modal.tsx', 'utf8').includes('const pad = flush ? 0 :'));
});

test('iconGrow: an own picture, ThemeToggle and NavToggle grow by the icon button\'s step, with scale', () => {
  const mixin = fs.readFileSync('src/styles/closeGrow.scss', 'utf8');
  assert.ok(mixin.includes('@mixin own-icon-grow($what, $keep: null)'));
  assert.ok(mixin.includes('scale: $motion-icon-button-grow-scale;'));
  assert.ok(mixin.includes('scale: none;'));
  assert.ok(fs.readFileSync('src/components/Button/Button.scss', 'utf8').includes('&[data-icon-grow="own"] { @include own-icon-grow("> :is(svg, img, .icon)"); }'));
  assert.ok(fs.readFileSync('src/components/ThemeToggle/ThemeToggle.scss', 'utf8').includes('@include own-icon-grow("> .icon"'));
  assert.ok(fs.readFileSync('src/components/NavToggle/NavToggle.scss', 'utf8').includes('@include own-icon-grow("> .nav-toggle-bars"'));
  for (const file of ['src/components/ThemeToggle/ThemeToggle.tsx', 'src/respawn/ThemeToggle.ts', 'src/components/NavToggle/NavToggle.tsx', 'src/respawn/NavToggle.ts', 'native/src/ThemeToggle.tsx', 'native/src/NavToggle.tsx']) {
    assert.ok(fs.readFileSync(file, 'utf8').includes('iconGrow = true'), file);
  }
  for (const file of ['src/components/Button/Button.tsx', 'src/respawn/Button.ts']) {
    assert.ok(fs.readFileSync(file, 'utf8').includes("{ 'data-icon-grow': 'own' }"), file);
  }
});
