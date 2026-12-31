// Picking several from a list (src/pickList.ts, src/pickListKeys.ts): its numbers, its rows' order, its 50 rows, and
// the keys that go from row to row. The keys are tested on stand-ins for the page's inputs: they only need to be
// found, focused and compared.
import test from 'node:test';
import assert from 'node:assert/strict';
import metrics from '../../src/components/Checkbox/metrics.json';
import nativeMetrics from '../../native/src/shared/checkboxMetrics.json';
import { PICK_LIST, pickListOrder, pickListShown } from '../../src/pickList';
import { pickListKey } from '../../src/pickListKeys';

const STEPS = [4, 8, 12, 16, 24, 32, 48];

test('the rows are 4 apart, the search 12 above them, 50 rows at most: spacing steps, from Checkbox\'s metrics', () => {
  assert.deepEqual(PICK_LIST, { rowGap: 4, searchGap: 12, most: 50 });
  assert.equal(PICK_LIST, metrics.list);
  assert.ok(STEPS.includes(PICK_LIST.rowGap) && STEPS.includes(PICK_LIST.searchGap) && STEPS.includes(metrics.trailingGap));
  assert.deepEqual(nativeMetrics, metrics);
});

test('what is ticked comes first, each part in the order given', () => {
  const rows = [{ id: 'a' }, { id: 'b', on: true }, { id: 'c' }, { id: 'd', on: true }];
  assert.deepEqual(pickListOrder(rows, (r) => !!r.on).map((r) => r.id), ['b', 'd', 'a', 'c']);
  assert.deepEqual(pickListOrder(rows, () => false), rows);
  assert.deepEqual(pickListOrder([], () => true), []);
});

test('at most 50 rows are drawn, and it says how many more match', () => {
  const rows = Array.from({ length: 126 }, (_, i) => i);
  assert.deepEqual(pickListShown(rows), { rows: rows.slice(0, 50), more: 76 });
  assert.deepEqual(pickListShown(rows.slice(0, 50)), { rows: rows.slice(0, 50), more: 0 });
  assert.deepEqual(pickListShown(rows, 3), { rows: [0, 1, 2], more: 123 });
  assert.deepEqual(pickListShown([]), { rows: [], more: 0 });
});

/** A list of stand-in inputs: the search, then three rows, the second disabled. */
function page() {
  let focused: unknown = null;
  const input = (name: string, disabled = false) => ({ name, disabled, focus() { focused = this; } });
  const stops = [input('search'), input('one'), input('two', true), input('three')];
  const list = { querySelectorAll: () => stops } as unknown as Element;
  const key = (name: string, target: unknown, more: object = {}) => {
    let prevented = false;
    const took = pickListKey({ key: name, target: target as EventTarget, preventDefault: () => { prevented = true; }, ...more }, list, () => { applied += 1; });
    return { took, prevented };
  };
  let applied = 0;
  return { stops, key, list, at: () => (focused as { name: string } | null)?.name, applied: () => applied };
}

test('Down and Up go from row to row, over a row that cannot be ticked; Up from the first row is the search', () => {
  const p = page();
  assert.deepEqual(p.key('ArrowDown', p.stops[0]), { took: true, prevented: true });
  assert.equal(p.at(), 'one');
  p.key('ArrowDown', p.stops[1]);
  assert.equal(p.at(), 'three');
  p.key('ArrowUp', p.stops[3]);
  assert.equal(p.at(), 'one');
  p.key('ArrowUp', p.stops[1]);
  assert.equal(p.at(), 'search');
});

test('at an end the key is left alone, and so is a key from outside the list or with a modifier', () => {
  const p = page();
  assert.deepEqual(p.key('ArrowUp', p.stops[0]), { took: false, prevented: false });
  assert.deepEqual(p.key('ArrowDown', p.stops[3]), { took: false, prevented: false });
  assert.deepEqual(p.key('ArrowDown', { name: 'a button' }), { took: false, prevented: false });
  assert.deepEqual(p.key('ArrowDown', p.stops[0], { metaKey: true }), { took: false, prevented: false });
  assert.deepEqual(p.key(' ', p.stops[1]), { took: false, prevented: false });
});

test('Enter applies from the search or a row, once; with no apply given it is left alone', () => {
  const p = page();
  assert.deepEqual(p.key('Enter', p.stops[0]), { took: true, prevented: true });
  assert.deepEqual(p.key('Enter', p.stops[3]), { took: true, prevented: true });
  assert.equal(p.applied(), 2);
  assert.equal(p.key('Enter', { name: 'Cancel' }).took, false);
  assert.equal(p.applied(), 2);
  let prevented = false;
  assert.equal(pickListKey({ key: 'Enter', target: p.stops[0] as unknown as EventTarget, preventDefault: () => { prevented = true; } }, p.list), false);
  assert.equal(prevented, false);
});
