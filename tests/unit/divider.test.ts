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

// Round 91: dashes are drawn from the words' colour at a share (dashInk), not the border colour, and the short piece
// of rule before inset words is dashes too (it was a solid hairline under the dashes on a Divider that folds).
test('dashes are drawn from muted text at 80%, on the web and on a phone', () => {
  assert.equal(metrics.dashInk, 80);
  assert.equal(nativeMetrics.dashInk, 80);
  const css = fs.readFileSync('src/components/Divider/Divider.scss', 'utf8');
  assert.match(css, /color-mix\(in srgb, var\(--nurvus-divider-dash, var\(--nv-text-muted\)\) #\{\$divider-dash-ink \* 1%\}, transparent\)/);
  assert.match(fs.readFileSync('native/src/Divider.tsx', 'utf8'), /seeThrough\(colors\['text-muted'\], metrics\.dashInk \/ 100\)/);
});

test('at that share the dashes are 3:1 on every theme\'s page and surface, and on a ground washed with a quarter of any tone', () => {
  const lum = (hex: string) => { const c = [0, 2, 4].map((i) => parseInt(hex.slice(1 + i, 3 + i), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a: string, b: string) => { const x = lum(a); const y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const blend = (top: string, under: string, share: number) => '#' + [0, 2, 4].map((i) => Math.round(parseInt(top.slice(1 + i, 3 + i), 16) * share + parseInt(under.slice(1 + i, 3 + i), 16) * (1 - share)).toString(16).padStart(2, '0')).join('');
  const hex = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
  let checked = 0;
  for (const file of fs.readdirSync('src/themes').filter((f) => f.endsWith('.json') && !/^(look|roles)\./.test(f))) {
    const c = JSON.parse(fs.readFileSync('src/themes/' + file, 'utf8')).colors as Record<string, string>;
    for (const ground of ['bg', 'surface']) {
      if (!hex(c[ground]) || !hex(c['text-muted'])) continue;
      assert.ok(ratio(blend(c['text-muted'], c[ground], 0.8), c[ground]) >= 3, file + ' ' + ground);
      for (const tone of ['accent', 'danger', 'success', 'warning', 'info']) {
        if (!hex(c[tone])) continue;
        const tint = blend(c[tone], c[ground], 0.24);
        assert.ok(ratio(blend(c['text-muted'], tint, 0.8), tint) >= 3, file + ' ' + ground + ' ' + tone);
        checked += 1;
      }
    }
  }
  assert.ok(checked >= 50);
});

test('dashed and inset on a Divider that folds: the short piece is dashes, set after the line\'s own rule', () => {
  const css = fs.readFileSync('src/components/Divider/Divider.scss', 'utf8');
  const line = css.indexOf('.divider-line { @include divider-labelled; }');
  const dashes = css.indexOf('&[data-variant="dashed"] > .divider-line[data-label]::before');
  assert.ok(line > 0 && dashes > line);
});

// Round 91: the button that folds is a small ghost Button's box, drawn over the line's 20.
test('the fold button is a small ghost Button: its height, sides and corners are Button\'s, its wash the ghost\'s', () => {
  const css = fs.readFileSync('src/components/Divider/Divider.scss', 'utf8');
  const toggle = css.slice(css.indexOf('  .divider-toggle {'), css.indexOf('  // The chevron: the wings'));
  assert.match(toggle, /\$small: map-get\(\$button-sizes, "small"\)/);
  assert.match(toggle, /height: map-get\(\$small, height\)/);
  assert.match(toggle, /padding: 0 map-get\(\$small, padding-x\)/);
  assert.match(toggle, /border-radius: corner\(map-get\(\$small, radius\)\)/);
  assert.match(toggle, /&:hover \{ background-color: color-mix\(in srgb, var\(--nv-text\) 8%, transparent\); \}/);
  assert.match(toggle, /&:active \{ background-color: color-mix\(in srgb, var\(--nv-text\) 14%, transparent\); \}/);
  assert.match(toggle, /&:focus-visible \{ outline: 2px solid var\(--nv-accent\); outline-offset: 2px; \}/);
  assert.equal(metrics.toggleGap, 8);
  assert.equal(nativeMetrics.toggleGap, 8);
  const native = fs.readFileSync('native/src/Divider.tsx', 'utf8');
  assert.match(native, /height: small\.height/);
  assert.match(native, /seeThrough\(colors\.text, 0\.14\)/);
  assert.match(native, /seeThrough\(colors\.text, 0\.08\)/);
});

// Round 91: something after the words, and an app's own mark that keeps its shape.
test('trailing follows the words 8 away, and an own mark is 16 tall with its width its own', () => {
  assert.equal(metrics.trailingGap, 8);
  assert.equal(nativeMetrics.trailingGap, 8);
  const css = fs.readFileSync('src/components/Divider/Divider.scss', 'utf8');
  assert.match(css, /&:not\(\[data-own\]\) > svg \{ width: \$divider-icon-size; height: \$divider-icon-size; \}/);
  assert.match(css, /@include own-mark\(\$divider-icon-size\);/);
  const mark = fs.readFileSync('src/styles/ownMark.scss', 'utf8');
  assert.match(mark, /width: auto;\n\s+height: \$height;/);
  for (const file of ['src/components/Divider/Divider.tsx', 'src/respawn/Divider.ts']) {
    const code = fs.readFileSync(file, 'utf8');
    assert.ok(code.includes('divider-trailing'), file);
    assert.ok(code.includes("'data-own'") || code.includes('data-own='), file);
  }
  assert.ok(fs.readFileSync('native/src/Divider.tsx', 'utf8').includes('ownMark(icon, ink)'));
});

// Round 101: end, one small control after the rule.
test('end is 8 from the rule as the fold button is, as tall as the line, after the rule; on the web, in Respawn and on a phone', () => {
  assert.equal(metrics.endGap, metrics.toggleGap);
  assert.ok(STEPS.includes(metrics.endGap));
  const scss = fs.readFileSync('src/components/Divider/Divider.scss', 'utf8');
  const end = scss.slice(scss.indexOf('  .divider-end {'), scss.indexOf('}', scss.indexOf('  .divider-end {')));
  assert.ok(end.includes('order: 1;'));
  assert.ok(end.includes('height: var(--nv-type-caption-line);'));
  assert.ok(scss.includes('gap: $divider-end-gap;'));
  // A dashed row with an end is a row, not a 1px rule.
  assert.ok(scss.includes('&[data-variant="dashed"]:not([data-label]):not([data-collapsible]):not([data-end])'));
  for (const file of ['src/components/Divider/Divider.tsx', 'src/respawn/Divider.ts']) {
    const src = fs.readFileSync(file, 'utf8');
    assert.ok(src.includes('divider-end'), file);
    assert.ok(src.includes('data-plain'), file);
  }
  const native = fs.readFileSync('native/src/Divider.tsx', 'utf8');
  assert.ok(native.includes('gap: metrics.endGap'));
  assert.ok(native.includes('testID="nurvus-divider-end"'));
});
