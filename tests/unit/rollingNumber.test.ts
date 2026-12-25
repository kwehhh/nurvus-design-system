import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ROLLING_MS, isDigit, rollingPlaces, rollingWidths } from '../../src/rollingNumber';

const kinds = (text: string, old: string) => rollingPlaces(text, old).map((p) => p.kind);

test('rollingPlaces moves only the digits that changed', () => {
  assert.deepEqual(kinds('264', '263'), ['same', 'same', 'change']);
  assert.deepEqual(kinds('270', '269'), ['same', 'change', 'change']);
  assert.deepEqual(kinds('300', '299'), ['change', 'change', 'change']);
});

test('rollingPlaces opens a place when the count gains a digit, and closes one when it loses it', () => {
  assert.deepEqual(rollingPlaces('10', '9'), [{ fromEnd: 1, next: '1', prev: '', kind: 'come' }, { fromEnd: 0, next: '0', prev: '9', kind: 'change' }]);
  assert.deepEqual(rollingPlaces('9', '10'), [{ fromEnd: 1, next: '', prev: '1', kind: 'go' }, { fromEnd: 0, next: '9', prev: '0', kind: 'change' }]);
  assert.deepEqual(kinds('100', '99'), ['come', 'change', 'change']);
});

test('rollingPlaces keeps every place when nothing changed, and lines places up from the right', () => {
  assert.deepEqual(kinds('42', '42'), ['same', 'same']);
  assert.deepEqual(kinds('1,000', '999'), ['come', 'come', 'change', 'change', 'change']);
  assert.equal(rollingPlaces('1,000', '999')[1].next, ',');
  assert.deepEqual(rollingPlaces('264', '263').map((p) => p.fromEnd), [2, 1, 0]);
});

test('a badge\'s writings roll too: "+2" to "+3", "99" to "99+"', () => {
  assert.deepEqual(kinds('+3', '+2'), ['same', 'change']);
  assert.deepEqual(kinds('99+', '99'), ['come', 'same', 'change']);
});

test('isDigit is true for one digit only', () => {
  assert.deepEqual(['0', '9', ',', '', '10', 'a'].map(isDigit), [true, true, false, false, false, false]);
});

test('rollingWidths: the box changes width smoothly only between writings of digits', () => {
  assert.deepEqual(rollingWidths('10', '9'), { from: 1, to: 2 });
  assert.deepEqual(rollingWidths('9', '10'), { from: 2, to: 1 });
  assert.equal(rollingWidths('11', '10'), null);
  assert.equal(rollingWidths('10', null), null);
  assert.equal(rollingWidths('1,000', '999'), null);
  assert.equal(rollingWidths('99+', '99'), null);
});

test('one time for every count: 300 ms, from motion.json', () => {
  assert.equal(ROLLING_MS, 300);
});
