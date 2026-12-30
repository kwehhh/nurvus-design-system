import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { restScale } from '../../src/floatFit';

// A floating part that is not showing takes no room in the page (src/components/Tooltip, Dropdown, Select .scss): at
// rest it is shrunk to nothing (scale: 0), after its way out, and back at its size the moment it opens. A hidden part
// still counts for how far a page can be slid: closed and at its size, a tooltip in a row of buttons at a phone's
// right edge made the page wider than the window. A browser shows that (tests/stress/float-rest.spec.mjs); here the
// rule itself is held, and the number the placer reads from it.

test('restScale: no scale is 1 by 1', () => {
  assert.deepEqual(restScale('none'), [1, 1]);
  assert.deepEqual(restScale(''), [1, 1]);
  assert.deepEqual(restScale(undefined), [1, 1]);
  assert.deepEqual(restScale(null), [1, 1]);
});

test('restScale: one number is both ways, two are width then height', () => {
  assert.deepEqual(restScale('0'), [0, 0]);
  assert.deepEqual(restScale('1'), [1, 1]);
  assert.deepEqual(restScale('0.5'), [0.5, 0.5]);
  assert.deepEqual(restScale('1 0.5'), [1, 0.5]);
  assert.deepEqual(restScale(' 0  1 '), [0, 1]);
  assert.deepEqual(restScale('0 0 1'), [0, 0]);
});

test('restScale: what is not a number is 1 (nothing taken off twice)', () => {
  assert.deepEqual(restScale('auto'), [1, 1]);
  assert.deepEqual(restScale('0 x'), [0, 0]);
});

// The stylesheets: each part's rule at rest and its rule open, comments left out.
const sheet = (name: string): string => {
  // run.mjs builds the tests into a temporary folder: the stylesheets are read from the repo, where the tests are run.
  const file = path.join(process.cwd(), 'src', 'components', name, `${name}.scss`);
  return fs.readFileSync(file, 'utf8').replace(/\/\/.*$/gm, '');
};
const block = (css: string, opens: string): string => {
  const at = css.indexOf(opens);
  assert.ok(at >= 0, `rule not found: ${opens}`);
  const from = css.indexOf('{', at);
  let depth = 0;
  for (let i = from; i < css.length; i += 1) {
    if (css[i] === '{') depth += 1;
    if (css[i] === '}') { depth -= 1; if (depth === 0) return css.slice(from + 1, i); }
  }
  throw new Error(`rule not closed: ${opens}`);
};

const PARTS: Array<[string, string, string]> = [
  ['Tooltip', '&[data-fixed="true"] .tooltip-bubble[role="tooltip"] {', '&[data-fixed="true"][data-open="true"] .tooltip-bubble[role="tooltip"] {'],
  ['Dropdown', '\n  .dropdown-popup {', '&[data-open="true"] .dropdown-popup {'],
  ['Select', '\n  .select-list {', '&[data-open="true"] .select-list {'],
];

for (const [name, rest, open] of PARTS) {
  test(`${name}: at rest it is shrunk to nothing, open it is its size`, () => {
    const css = sheet(name);
    // A variable with the number as its fallback, never the plain number: a build step that folds a plain `scale`
    // into `transform` (for browsers without the property) would give it transform's timing and hide it from the placer.
    assert.match(block(css, rest), /(^|[\s;])scale:\s*var\(--nv-float-rest-scale,\s*0\)\s*;/, 'nothing at rest');
    assert.match(block(css, open), /(^|[\s;])scale:\s*var\(--nv-float-open-scale,\s*1\)\s*;/, 'its size open');
    assert.doesNotMatch(css, /(^|[\s;{])scale:\s*[0-9.]+\s*;/, 'no plain number for a build step to fold');
  });
}

test('the step to nothing comes after the way out, and going in there is none', () => {
  const tooltip = sheet('Tooltip');
  // Tooltip's lists are on its bubble's own rules (every bubble), so "disabled" and "less motion" still take them off.
  assert.match(block(tooltip, '\n  .tooltip-bubble {'), /transition:[^;]*scale 0s \$tooltip-speed/);
  assert.match(block(tooltip, '&[data-open="true"] .tooltip-bubble {'), /transition:[^;]*scale 0s 0s/);
  for (const [name, rest, open] of PARTS.slice(1)) {
    const css = sheet(name);
    assert.match(block(css, rest), /transition:[^;]*scale 0s \$motion-dropdown-hide-duration/, `${name} at rest`);
    assert.match(block(css, open), /transition:[^;]*scale 0s 0s/, `${name} open`);
  }
});

test('a Tooltip shrinks into its own top left corner, where the placer measures from', () => {
  assert.match(block(sheet('Tooltip'), '&[data-fixed="true"] .tooltip-bubble[role="tooltip"] {'), /transform-origin:\s*0 0\s*;/);
});
