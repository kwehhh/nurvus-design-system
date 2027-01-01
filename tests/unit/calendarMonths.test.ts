import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  Day, MONTHS_GAP, MONTH_MIN, dayForKey, firstOf, monthShown, monthsBetween, monthsFrom, monthsLabel, monthsOf, toYmd, turnsMonths, viewAfter, viewStartFor, weeksOf,
} from '../../src/components/Calendar/month';

const day = (y: number, m: number, d: number): Day => ({ y, m, d });
const ym = (x: Day) => toYmd(x).slice(0, 7);

test('monthsOf: 2 and 3 are drawn; anything else is one month', () => {
  assert.equal(monthsOf(1), 1);
  assert.equal(monthsOf(2), 2);
  assert.equal(monthsOf(3), 3);
  assert.equal(monthsOf(undefined), 1);
  assert.equal(monthsOf(null), 1);
  assert.equal(monthsOf(0), 1);
  assert.equal(monthsOf(4), 1);
  assert.equal(monthsOf(2.5), 1);
});

test('MONTHS_GAP: a spacing step, and two months with it need 642', () => {
  assert.ok([4, 8, 12, 16, 24, 32, 48].includes(MONTHS_GAP));
  assert.equal(2 * MONTH_MIN + MONTHS_GAP, 642);
});

test('monthsBetween: across a year, and back', () => {
  assert.equal(monthsBetween(day(2027, 1, 31), day(2027, 1, 1)), 0);
  assert.equal(monthsBetween(day(2026, 12, 31), day(2027, 1, 1)), 1);
  assert.equal(monthsBetween(day(2027, 1, 1), day(2026, 11, 30)), -2);
  assert.equal(monthsBetween(day(2026, 3, 5), day(2027, 3, 5)), 12);
});

test('monthsFrom: the first of each month on show, in order, over the year\'s end', () => {
  assert.deepEqual(monthsFrom(day(2026, 12, 17), 3).map(toYmd), ['2026-12-01', '2027-01-01', '2027-02-01']);
  assert.deepEqual(monthsFrom(day(2027, 1, 31), 2).map(toYmd), ['2027-01-01', '2027-02-01']);
  assert.deepEqual(monthsFrom(day(2027, 1, 31), 1).map(toYmd), ['2027-01-01']);
});

test('monthShown: the days of the months on show, and none before or after', () => {
  const start = day(2026, 12, 1);
  assert.equal(monthShown(start, 3, day(2026, 12, 1)), true);
  assert.equal(monthShown(start, 3, day(2027, 2, 28)), true);
  assert.equal(monthShown(start, 3, day(2027, 3, 1)), false);
  assert.equal(monthShown(start, 3, day(2026, 11, 30)), false);
  assert.equal(monthShown(start, 1, day(2027, 1, 1)), false);
});

test('viewStartFor: the view stays while the day is on show, and moves one month when an arrow passes an edge', () => {
  const start = day(2027, 1, 1);
  // Inside: January to March stay.
  assert.equal(ym(viewStartFor(start, 3, day(2027, 2, 14))), '2027-01');
  assert.equal(ym(viewStartFor(start, 3, day(2027, 3, 31))), '2027-01');
  // → from 31 March: 1 April becomes the last month, so February is first.
  assert.equal(ym(viewStartFor(start, 3, day(2027, 4, 1))), '2027-02');
  // ← from 1 January: 31 December becomes the first.
  assert.equal(ym(viewStartFor(start, 3, day(2026, 12, 31))), '2026-12');
  // One month: always the day's own, as the calendar has always done.
  assert.equal(ym(viewStartFor(start, 1, day(2027, 2, 1))), '2027-02');
  assert.equal(ym(viewStartFor(start, 1, day(2026, 12, 31))), '2026-12');
  // A day far off: its month is first (before) or last (after).
  assert.equal(ym(viewStartFor(start, 2, day(2028, 6, 9))), '2028-05');
  assert.equal(ym(viewStartFor(start, 2, day(2025, 6, 9))), '2025-06');
  // Always a first of the month.
  assert.equal(viewStartFor(day(2027, 1, 20), 2, day(2027, 1, 25)).d, 1);
});

test('the arrows cross from one month on show into the next and the view does not move', () => {
  const start = day(2027, 1, 1);
  const at = day(2027, 1, 31);
  const right = dayForKey('ArrowRight', false, at, 0) as Day;
  assert.equal(toYmd(right), '2027-02-01');
  assert.equal(ym(viewAfter(start, 2, at, right, turnsMonths('ArrowRight'))), '2027-01');
  const down = dayForKey('ArrowDown', false, day(2027, 1, 28), 0) as Day;
  assert.equal(toYmd(down), '2027-02-04');
  assert.equal(ym(viewAfter(start, 2, day(2027, 1, 28), down, false)), '2027-01');
  // Past the last: ↓ from 26 February shows February and March.
  const past = dayForKey('ArrowDown', false, day(2027, 2, 26), 0) as Day;
  assert.equal(toYmd(past), '2027-03-05');
  assert.equal(ym(viewAfter(start, 2, day(2027, 2, 26), past, false)), '2027-02');
  // Past the first: ↑ from 3 January shows December and January.
  const before = dayForKey('ArrowUp', false, day(2027, 1, 3), 0) as Day;
  assert.equal(toYmd(before), '2026-12-27');
  assert.equal(ym(viewAfter(start, 2, day(2027, 1, 3), before, false)), '2026-12');
});

test('viewAfter, turn: Page Down and the buttons turn every month by one, the day in the column it was in', () => {
  const start = day(2027, 1, 1);
  assert.equal(turnsMonths('PageDown'), true);
  assert.equal(turnsMonths('PageUp'), true);
  assert.equal(turnsMonths('ArrowRight'), false);
  assert.equal(turnsMonths('Home'), false);
  // The day in the first of three: Page Down shows February to April, the day in February.
  const next = dayForKey('PageDown', false, day(2027, 1, 31), 0) as Day;
  assert.equal(toYmd(next), '2027-02-28');
  assert.equal(ym(viewAfter(start, 3, day(2027, 1, 31), next, true)), '2027-02');
  // The day in the last of three: Page Up shows December to February, the day in February.
  const back = dayForKey('PageUp', false, day(2027, 3, 10), 0) as Day;
  assert.equal(ym(viewAfter(start, 3, day(2027, 3, 10), back, true)), '2026-12');
  // With Shift, a year.
  const year = dayForKey('PageDown', true, day(2027, 2, 10), 0) as Day;
  assert.equal(ym(viewAfter(start, 3, day(2027, 2, 10), year, true)), '2028-01');
  // One month: the day's own.
  assert.equal(ym(viewAfter(start, 1, day(2027, 1, 31), next, true)), '2027-02');
  // Not a turn: a click in the third month leaves the view where it is.
  assert.equal(ym(viewAfter(start, 3, day(2027, 1, 5), day(2027, 3, 20), false)), '2027-01');
});

test('no day is drawn twice: each month on show draws only its own days, blanks outside them', () => {
  const seen = new Map<string, number>();
  monthsFrom(day(2026, 12, 1), 3).forEach((of) => weeksOf(of, 'month', 0).forEach((week) => week.forEach((d) => {
    if (!d) return;
    assert.equal(ym(d), ym(of));
    seen.set(toYmd(d), (seen.get(toYmd(d)) ?? 0) + 1);
  })));
  assert.equal(seen.size, 31 + 31 + 28);
  assert.ok([...seen.values()].every((n) => n === 1));
  assert.equal(firstOf(day(2027, 2, 28)).d, 1);
});

test('monthsLabel: one month by its name; several as the range the language writes', () => {
  assert.equal(monthsLabel('en-US', day(2026, 12, 8), 1), 'December 2026');
  // Intl's own range: the year once when both ends share it, a dash between (with or without thin spaces).
  assert.match(monthsLabel('en-US', day(2027, 1, 20), 3), /^January\s*[–-]\s*March 2027$/);
  assert.match(monthsLabel('en-US', day(2026, 12, 1), 3), /^December 2026\s*[–-]\s*February 2027$/);
  assert.match(monthsLabel('en-US', day(2027, 1, 1), 2), /^January\s*[–-]\s*February 2027$/);
  assert.match(monthsLabel('tr', day(2027, 1, 1), 3), /^Ocak\s*[–-]\s*Mart 2027$/);
});
