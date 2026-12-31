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

// Round 91: ImageViewer's current picture is an accent ring outside a gap of the ground's colour; the numbers are
// metrics.json's, and the ring is 3:1 against the gap in every theme (the page colour, which the strip is drawn in).
test('ImageViewer: the current picture\'s ring is read against its gap, 3:1 or more in every theme', () => {
  const m = JSON.parse(fs.readFileSync('src/components/ImageViewer/metrics.json', 'utf8'));
  assert.deepEqual([m.currentRing, m.currentGap, m.thumbDim, m.focusOffset, m.stripScrollPad], [2, 2, 0.6, 4, 16]);
  assert.equal(m.focusOffset, m.currentGap + m.currentRing);
  const native = JSON.parse(fs.readFileSync('native/src/shared/imageViewerMetrics.json', 'utf8'));
  assert.equal(native.currentRing, 2);
  const css = fs.readFileSync('src/components/ImageViewer/ImageViewer.scss', 'utf8');
  assert.ok(css.includes('&[aria-current="true"] { box-shadow: 0 0 0 $image-viewer-current-gap var(--nv-bg), 0 0 0 #{$image-viewer-current-gap + $image-viewer-current-ring} var(--nv-accent); }'));
  assert.ok(css.includes('&:not([aria-current="true"]) img { opacity: $image-viewer-thumb-dim; }'));
  assert.ok(css.includes('&:focus-visible { outline: 2px solid var(--nv-text); outline-offset: $image-viewer-focus-offset; }'));
  assert.ok(css.includes('scroll-padding-inline: $image-viewer-strip-scroll-pad;'));
  assert.ok(!css.includes('box-shadow: 0 0 0 1px var(--nv-text)'));
  const lum = (hex: string) => { const c = [0, 2, 4].map((i) => parseInt(hex.slice(1 + i, 3 + i), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a: string, b: string) => { const x = lum(a); const y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  let checked = 0;
  for (const file of fs.readdirSync('src/themes').filter((f) => f.endsWith('.json') && !/^(look|roles)\./.test(f))) {
    const c = JSON.parse(fs.readFileSync('src/themes/' + file, 'utf8')).colors as Record<string, string>;
    if (!/^#[0-9a-f]{6}$/i.test(c.accent || '') || !/^#[0-9a-f]{6}$/i.test(c.bg || '')) continue;
    assert.ok(ratio(c.accent, c.bg) >= 3, file + ' ring');
    assert.ok(ratio(c.text, c.bg) >= 3, file + ' focus');
    checked += 1;
  }
  assert.ok(checked >= 8);
});
