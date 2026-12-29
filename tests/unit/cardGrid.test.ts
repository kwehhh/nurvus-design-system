import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARD_GRID, GOLDEN_RATIO, cardGridColumns, cardGridGoldenMax, cardGridPlaces, cardGridRange } from '../../src/cardGrid';

const at = (width: number, more: Partial<Parameters<typeof cardGridColumns>[0]> = {}) => cardGridColumns({ width, ...more });

test('as many 260 columns as fit, 16 apart; the cards share the row', () => {
  assert.equal(at(288).columns, 1);
  assert.equal(at(288).cardWidth, 288);
  assert.equal(at(535).columns, 1);
  assert.equal(at(535).cardWidth, 535);
  assert.equal(at(536).columns, 2);
  assert.equal(at(536).cardWidth, 260);
  assert.equal(at(812).columns, 3); // 3 × 260 + 2 × 16
  assert.equal(at(811).columns, 2);
  assert.deepEqual([at(1128).columns, at(1128).cardWidth], [4, 270]);
});

test('the widest card is one px before another column fits: 535, 398, 352, 329', () => {
  assert.deepEqual(cardGridRange(1), { from: 260, to: 535 });
  assert.equal(cardGridRange(2).to, 398);
  assert.equal(cardGridRange(3).to, 352);
  assert.equal(cardGridRange(4).to, 329);
  // and the grid agrees, at every width from a phone to a 4K screen
  for (let width = 260; width <= 3840; width += 1) {
    const g = at(width);
    assert.ok(g.widths[0] <= cardGridRange(g.columns).to, `${width}: ${g.widths[0]}`);
    assert.ok(g.cardWidth >= 260, `${width}: ${g.cardWidth}`);
  }
  assert.equal(at(811).widths[0], 398);
});

test('the px left over go one each to the first columns, so the row ends on the grid\'s edge', () => {
  const g = at(811); // 2 columns: 795 to share
  assert.deepEqual(g.widths, [398, 397]);
  assert.deepEqual(g.lefts, [0, 414]);
  assert.equal(g.leftover, 1);
  for (let width = 136; width <= 2000; width += 7) {
    const each = at(width);
    assert.equal(each.lefts[each.columns - 1] + each.widths[each.columns - 1], width);
    assert.ok(each.leftover < each.columns);
  }
});

test('a phone: the gap is 8 for one column under 640 and for two small columns, each 136 or more', () => {
  assert.deepEqual([at(358).columns, at(358).compact], [1, false]);
  assert.equal(at(358).gap, 8); // one column on a phone: the cards are 8 apart down the page
  const phone = at(358, { compactMin: CARD_GRID.compactMin }); // a 390 phone, 16 at each side
  assert.deepEqual([phone.columns, phone.gap, phone.compact, phone.cardWidth], [2, 8, true, 175]);
  assert.equal(CARD_GRID.compactGap, 8); // a phone's step for cards: what a card keeps inside
  assert.equal(CARD_GRID.gap, 16); // a desk's is as it was
  assert.equal(at(358, { compactMin: 136, gap: 4 }).gap, 4); // never wider than the grid's own gap
  assert.equal(at(358, { compactMin: 136, gap: 24 }).gap, 8);
  assert.deepEqual([at(358, { compactMin: 136, compactGap: 16 }).gap, at(358, { compactMin: 136, compactGap: 16 }).cardWidth], [16, 171]); // given, it is read
  assert.equal(at(358, { compactGap: 12 }).gap, 12); // one column too
  assert.equal(at(280, { compactMin: 136 }).columns, 2); // 2 × 136 + 8
  assert.equal(at(279, { compactMin: 136 }).columns, 1);
  assert.equal(at(279, { compactMin: 136 }).gap, 8);
  // where two full columns fit, they are full ones, 16 apart: a desk is as it was
  assert.deepEqual([at(536, { compactMin: 136 }).compact, at(536, { compactMin: 136 }).gap], [false, 16]);
  assert.deepEqual([at(535).columns, at(535).gap, at(536).columns, at(536).gap], [1, 8, 2, 16]);
  // one column in a grid 640 wide or more (a list on a desk: its narrowest card is the grid's width) keeps the desk's gap
  assert.deepEqual([at(1000, { min: 1000 }).columns, at(1000, { min: 1000 }).gap], [1, 16]);
  assert.deepEqual([at(640, { min: 640 }).gap, at(639, { min: 639 }).gap], [16, 8]);
});

test('max holds a card; the room left over goes to the two sides', () => {
  const g = at(535, { max: 400 });
  assert.deepEqual([g.columns, g.cardWidth, g.leftover], [1, 400, 135]);
  assert.deepEqual(g.lefts, [67]);
  // under the cap nothing changes
  assert.deepEqual(at(1128, { max: 400 }), at(1128));
  // fixed columns: min and max the same
  const fixed = at(1128, { min: 320, max: 320 });
  assert.deepEqual([fixed.columns, fixed.cardWidth, fixed.leftover], [3, 320, 136]);
  assert.deepEqual(fixed.lefts, [68, 404, 740]);
});

test('the golden cap: the narrowest × 1.618', () => {
  assert.ok(Math.abs(GOLDEN_RATIO - 1.618) < 0.001);
  assert.equal(cardGridGoldenMax(), 421);
  assert.equal(cardGridGoldenMax(240), 388);
  // it only ever holds a single column: two or more are 398 at most
  assert.ok(cardGridRange(2).to < cardGridGoldenMax());
});

test('odd numbers do no harm', () => {
  assert.deepEqual([at(0).columns, at(0).cardWidth], [1, 0]);
  assert.equal(at(-5).columns, 1);
  assert.equal(at(NaN).columns, 1);
  assert.equal(at(600, { gap: 0 }).columns, 2);
  assert.equal(at(600.9).cardWidth, 292);
});

test('each card goes into the shortest column, in order', () => {
  const grid = at(812); // 3 columns of 260
  const { places, height } = cardGridPlaces([100, 200, 50, 80, 10, 300], grid);
  assert.deepEqual(places.map((p) => p.column), [0, 1, 2, 2, 0, 0]);
  assert.deepEqual(places.map((p) => p.x), [0, 276, 552, 552, 0, 0]);
  assert.deepEqual(places.map((p) => p.y), [0, 0, 0, 66, 116, 142]);
  assert.equal(height, 442);
});

test('columns as short as each other fill from the left; a fraction of a px is rounded up; no cards, no height', () => {
  const grid = at(536);
  assert.deepEqual(cardGridPlaces([40, 40, 40, 40], grid).places.map((p) => p.column), [0, 1, 0, 1]);
  assert.equal(cardGridPlaces([99.2], grid).height, 100);
  assert.deepEqual(cardGridPlaces([], grid), { places: [], height: 0 });
  // a card added at the end moves no other
  const before = cardGridPlaces([120, 80, 60], grid).places;
  assert.deepEqual(cardGridPlaces([120, 80, 60, 500], grid).places.slice(0, 3), before);
});
