import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COLOR_SWATCH_RECENT, addRecentColor, colorSwatchHex, colorSwatchInk, colorSwatchRecent, colorSwatchStep } from '../../src/colorSwatch';

test('colorSwatchHex: #RGB and #RRGGBB in any case become #RRGGBB in capitals; anything else is null', () => {
  assert.equal(colorSwatchHex('#00a3a3'), '#00A3A3');
  assert.equal(colorSwatchHex(' #0aF '), '#00AAFF');
  assert.equal(colorSwatchHex('sun'), null);
  assert.equal(colorSwatchHex('#12345'), null);
  assert.equal(colorSwatchHex('rgb(1, 2, 3)'), null);
  assert.equal(colorSwatchHex(undefined), null);
});

test('addRecentColor: first, once, six at most; the same list when nothing changes', () => {
  assert.deepEqual(addRecentColor([], '#00a3a3'), ['#00A3A3']);
  assert.deepEqual(addRecentColor(['#111111', '#00A3A3'], '#00a3a3'), ['#00A3A3', '#111111']);
  const list = ['#00A3A3', '#111111'];
  assert.equal(addRecentColor(list, '#00a3a3'), list);
  assert.equal(addRecentColor(list, 'not a color'), list);
  const full = ['#111111', '#222222', '#333333', '#444444', '#555555', '#666666'];
  assert.deepEqual(addRecentColor(full, '#777777'), ['#777777', '#111111', '#222222', '#333333', '#444444', '#555555']);
  assert.equal(COLOR_SWATCH_RECENT, 6);
  assert.deepEqual(addRecentColor(full, '#777777', 2), ['#777777', '#111111']);
});

test('colorSwatchRecent: each readable color once, named by its code; a chosen color the list lacks comes first', () => {
  const options = [{ value: 'sun' }, { value: '#FFFFFF' }];
  assert.deepEqual(colorSwatchRecent(options, ['#00a3a3', '#00A3A3', 'x', '#ffffff'], 'sun'), [{ value: '#00A3A3', name: '#00A3A3', color: '#00A3A3' }]);
  assert.deepEqual(colorSwatchRecent(options, ['#111111'], '#7A4FD6').map((o) => o.value), ['#7A4FD6', '#111111']);
  assert.deepEqual(colorSwatchRecent(options, ['#111111'], '#111111').map((o) => o.value), ['#111111']);
  // Choosing one the list holds never moves a dot.
  assert.deepEqual(colorSwatchRecent(options, ['#111111', '#222222'], '#222222').map((o) => o.value), ['#111111', '#222222']);
  assert.deepEqual(colorSwatchRecent(options, undefined, undefined), []);
  assert.deepEqual(colorSwatchRecent(options, undefined, 'gone'), []);
});

test('colorSwatchStep: the arrow keys go round, Home and End to the ends', () => {
  assert.equal(colorSwatchStep('ArrowRight', 5, 6), 0);
  assert.equal(colorSwatchStep('ArrowLeft', 0, 6), 5);
  assert.equal(colorSwatchStep('ArrowDown', 1, 6), 2);
  assert.equal(colorSwatchStep('Home', 4, 6), 0);
  assert.equal(colorSwatchStep('End', 1, 6), 5);
  assert.equal(colorSwatchStep('a', 1, 6), null);
  assert.equal(colorSwatchStep('ArrowRight', 0, 0), null);
});

test('colorSwatchInk: black on a pale dot, white on a dark one, null for a variable', () => {
  assert.equal(colorSwatchInk('#FFEFBA'), '#000000');
  assert.equal(colorSwatchInk('#1F2329'), '#FFFFFF');
  assert.equal(colorSwatchInk('var(--note-sun)'), null);
});
