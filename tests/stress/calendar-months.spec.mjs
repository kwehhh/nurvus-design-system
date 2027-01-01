// Calendar with `months`: two or three months side by side, in both twins (the Respawn Calendar, and with ?react the
// React one). The keyboard walks from one month on show into the next with nothing else moving and exactly one tab
// stop; past the first or the last the months move by one; Page Down and the buttons turn them all; a click in the
// last month chooses there and moves nothing. The months are equal columns that wrap where a month would be under 309:
// three in a row at 1040, two and one at 700, a column at 311 (a 393 phone's calendar), the week under that. The
// comparison takes the wrap away (one line of columns, as a row that cannot wrap) and expects the page wider than the
// window again, so a pass means the check can see it. One month is the markup it always was.
import { test, expect } from '../support/test.mjs';

const TWINS = [['Respawn', ''], ['React', '&react']];
const NO_WRAP = '.nurvus.calendar .calendar-months { grid-template-columns: none !important; grid-auto-flow: column !important; grid-auto-columns: 19.3125rem !important; }';

async function open(page, query, viewport) {
  if (viewport) await page.setViewportSize({ width: viewport, height: 820 });
  await page.goto(`/pages/calendar-months.html?${query}`);
  await page.waitForFunction(() => typeof window.read === 'function' && document.querySelector('.calendar-grid'));
  // view="auto" is measured once it is on the page.
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  return page.evaluate(() => window.read());
}
const read = (page) => page.evaluate(() => window.read());
// A key on a day, then the keyboard on the day it moved to: React puts the focus there in an effect, after the months
// are drawn again (a frame later on the repo's React 16), and the next key must land on it as a person's would.
const press = async (page, key) => {
  await page.keyboard.press(key);
  await page.waitForFunction(() => { const stop = document.querySelector('.calendar [role="gridcell"][tabindex="0"]'); return !!stop && document.activeElement === stop; });
};
const RANGE = (from, to) => new RegExp(`^${from}\\s*[–-]\\s*${to}$`);

for (const [twin, q] of TWINS) {
  test(`${twin}: three months, each under its own name, one name and one pair of buttons for all, one tab stop`, async ({ page }) => {
    const at = await open(page, `months=3${q}`);
    expect(at.view).toBe('month');
    expect(at.names).toEqual(['January 2027', 'February 2027', 'March 2027']);
    expect(at.grids.map((g) => g.name), 'each grid is named by its own month').toEqual(at.names);
    expect(at.title).toMatch(RANGE('January', 'March 2027'));
    expect(at.role).toBe('group');
    expect(at.name, 'the group is named by the months on show').toBe(at.title);
    expect(at.buttons).toEqual(['Previous month', 'Next month']);
    expect(at.days, 'every day of the three months').toBe(31 + 28 + 31);
    expect(at.twice, 'no day is drawn twice').toBe(0);
    expect(at.stops, 'one tab stop over all the months').toEqual(['2027-01-31']);
    expect(at.today).toEqual(['2027-01-15']);
    expect(at.counts, 'a count in the second month').toEqual(['2027-02-10']);
    expect(at.day, 'a day is 52 and its hairline, as in one month').toBe(53);
    // Three equal columns in a row, 24 between: (1040 - 48) / 3.
    expect(new Set(at.months.map((m) => m.top)).size).toBe(1);
    expect(at.months.map((m) => m.width)).toEqual([331, 331, 331]);
    expect(at.months[1].left - at.months[0].left - at.months[0].width).toBe(24);
    expect(at.grids.map((g) => g.width), 'a grid fills its column').toEqual([331, 331, 331]);
  });

  test(`${twin}: the arrows cross from one month into the next and the view stays; past an edge it moves one month`, async ({ page }) => {
    await open(page, `months=3${q}`);
    await page.locator('[role="gridcell"][tabindex="0"]').focus();
    // 31 January → 1 February: the same three months.
    await press(page, 'ArrowRight');
    let at = await read(page);
    expect(at.focus).toBe('2027-02-01');
    expect(at.stops).toEqual(['2027-02-01']);
    expect(at.names[0]).toBe('January 2027');
    expect(at.turned, 'the months did not move').toEqual([]);
    // ← back across the edge, ↓ a week across it.
    await press(page, 'ArrowLeft');
    expect((await read(page)).focus).toBe('2027-01-31');
    await press(page, 'ArrowDown');
    at = await read(page);
    expect(at.focus).toBe('2027-02-07');
    expect(at.names[0]).toBe('January 2027');
    // On through February and March: four weeks to 7 March, four more to 4 April, past the last month on show.
    for (let i = 0; i < 4; i += 1) await press(page, 'ArrowDown');
    at = await read(page);
    expect(at.focus).toBe('2027-03-07');
    expect(at.turned).toEqual([]);
    for (let i = 0; i < 4; i += 1) await press(page, 'ArrowDown');
    at = await read(page);
    expect(at.focus, 'the keyboard is on the day').toBe('2027-04-04');
    expect(at.names, 'the months moved by one').toEqual(['February 2027', 'March 2027', 'April 2027']);
    expect(at.turned).toEqual(['2027-02']);
    expect(at.stops).toEqual(['2027-04-04']);
    expect(at.twice).toBe(0);
    // Back past the first: ↑ from 1 February to 25 January.
    for (let i = 0; i < 9; i += 1) await press(page, 'ArrowUp');
    at = await read(page);
    expect(at.focus).toBe('2027-01-31');
    expect(at.names).toEqual(['January 2027', 'February 2027', 'March 2027']);
    expect(at.turned).toEqual(['2027-02', '2027-01']);
    // Home and End: the week's ends, across the months' edge too (31 January is a Sunday: End is 6 February).
    await press(page, 'End');
    at = await read(page);
    expect(at.focus).toBe('2027-02-06');
    expect(at.names[0]).toBe('January 2027');
  });

  test(`${twin}: Page Down and the buttons turn every month by one; a click in the last month moves nothing`, async ({ page }) => {
    await open(page, `months=3${q}`);
    await page.locator('[role="gridcell"][tabindex="0"]').focus();
    await press(page, 'PageDown');
    let at = await read(page);
    expect(at.focus, 'the day goes with the months (31 January: February\'s last)').toBe('2027-02-28');
    expect(at.names).toEqual(['February 2027', 'March 2027', 'April 2027']);
    expect(at.title).toMatch(RANGE('February', 'April 2027'));
    expect(at.turned).toEqual(['2027-02']);
    await press(page, 'PageUp');
    at = await read(page);
    expect(at.focus).toBe('2027-01-28');
    expect(at.names[0]).toBe('January 2027');
    // A click on a day in the third month: chosen there, the same three months.
    await page.locator('td[data-day="2027-03-17"]').click();
    at = await read(page);
    expect(at.chosen).toEqual(['2027-03-17']);
    expect(at.selected).toEqual(['2027-03-17']);
    expect(at.focus).toBe('2027-03-17');
    expect(at.stops).toEqual(['2027-03-17']);
    expect(at.names, 'the view did not jump').toEqual(['January 2027', 'February 2027', 'March 2027']);
    expect(at.turned).toEqual(['2027-02', '2027-01']);
    // Enter chooses the focused day where it is.
    await press(page, 'ArrowRight');
    await press(page, 'Enter');
    at = await read(page);
    expect(at.chosen).toEqual(['2027-03-17', '2027-03-18']);
    expect(at.names[0]).toBe('January 2027');
    // The buttons: one month each, the day still in the third column; over the year's end the name says both years.
    await page.locator('.calendar-head [data-step="1"]').click();
    at = await read(page);
    expect(at.names).toEqual(['February 2027', 'March 2027', 'April 2027']);
    expect(at.stops).toEqual(['2027-04-18']);
    await page.locator('.calendar-head [data-step="-1"]').click();
    await page.locator('.calendar-head [data-step="-1"]').click();
    at = await read(page);
    expect(at.names).toEqual(['December 2026', 'January 2027', 'February 2027']);
    expect(at.title).toMatch(RANGE('December 2026', 'February 2027'));
    expect(at.stops).toEqual(['2027-02-18']);
    expect(at.selected, 'the chosen day is off the page, still chosen').toEqual([]);
    expect(at.turned).toEqual(['2027-02', '2027-01', '2027-02', '2027-01', '2026-12']);
  });

  test(`${twin}: the months wrap where a month would be under 309: two and one at 700, a column at 311`, async ({ page }) => {
    // 700: two columns of (700 - 24) / 2, the third month under the first and as wide.
    let at = await open(page, `months=3&width=700${q}`);
    expect(at.months.map((m) => m.width)).toEqual([338, 338, 338]);
    expect(at.months[1].top).toBe(at.months[0].top);
    expect(at.months[2].top).toBeGreaterThan(at.months[0].top);
    expect(at.months[2].left).toBe(at.months[0].left);
    // Two months need 2 × 309 + 24 = 642: a row at 642, a column at 641.
    at = await open(page, `months=2&width=642${q}`);
    expect(at.months.map((m) => m.width)).toEqual([309, 309]);
    expect(at.months[1].top).toBe(at.months[0].top);
    at = await open(page, `months=2&width=641${q}`);
    expect(at.months.map((m) => m.width)).toEqual([641, 641]);
    expect(at.months[1].top).toBeGreaterThan(at.months[0].top);
    // A 393 phone: the calendar 311 wide, three months in a column, the page no wider than the window.
    at = await open(page, `months=3&width=311${q}`, 393);
    expect(at.view).toBe('month');
    expect(at.months.map((m) => m.width)).toEqual([311, 311, 311]);
    expect(new Set(at.months.map((m) => m.left)).size).toBe(1);
    expect(at.months[1].top).toBeGreaterThan(at.months[0].top);
    expect(at.months[2].top).toBeGreaterThan(at.months[1].top);
    expect(at.page, 'the page is no wider than the window').toBeLessThanOrEqual(at.window);
    expect(at.stops).toEqual(['2027-01-31']);
    // The keyboard walks down the column the same way.
    await page.locator('[role="gridcell"][tabindex="0"]').focus();
    await press(page, 'ArrowRight');
    at = await read(page);
    expect(at.focus).toBe('2027-02-01');
    expect(at.names[0]).toBe('January 2027');
    // The comparison: with the wrap taken away the three months pass the window.
    await page.addStyleTag({ content: NO_WRAP });
    at = await read(page);
    expect(at.page, 'without the wrap the page is wider than the window').toBeGreaterThan(at.window);
    // view="month" in a box under 309: a column of months as wide as the box, nothing past it.
    at = await open(page, `months=2&width=280&view=month${q}`, 393);
    expect(at.months.map((m) => m.width)).toEqual([280, 280]);
    expect(at.page).toBeLessThanOrEqual(at.window);
  });

  test(`${twin}: narrower than a month it is the week, one grid, whatever months is`, async ({ page, errors, browserName }) => {
    // A Respawn Calendar first drawn under 309 wide is built again as the week from inside its size watcher, and
    // WebKit answers that with a "ResizeObserver loop" notice. It does so with one month too (?months=1&width=300),
    // so it is the watcher's fault, not the months': allowed here, in that one case, until the watcher is mended.
    if (twin === 'Respawn' && browserName === 'webkit') errors.allow(/ResizeObserver loop/);
    const at = await open(page, `months=3&width=300${q}`, 393);
    expect(at.view).toBe('week');
    expect(at.months).toEqual([]);
    expect(at.grids.length).toBe(1);
    expect(at.role).toBe(null);
    expect(at.days).toBe(7);
    expect(at.stops).toEqual(['2027-01-31']);
  });

  test(`${twin}: one month is the markup it was: no group, no months' box, the grid named by the title`, async ({ page }) => {
    const at = await open(page, `months=1&width=420${q}`);
    expect(at.role).toBe(null);
    expect(at.months).toEqual([]);
    expect(at.names).toEqual([]);
    expect(at.title).toBe('January 2027');
    expect(at.day).toBe(53);
    expect(at.grids).toEqual([{ left: 16, top: at.grids[0].top, width: 420, name: 'January 2027' }]);
    expect(await page.evaluate(() => [...document.querySelector('.calendar').children].map((el) => el.className))).toEqual(['calendar-head', 'calendar-grid']);
    expect(await page.evaluate(() => document.querySelector('.calendar').hasAttribute('data-months'))).toBe(false);
    await page.locator('[role="gridcell"][tabindex="0"]').focus();
    await press(page, 'ArrowRight');
    const next = await read(page);
    expect(next.focus).toBe('2027-02-01');
    expect(next.title).toBe('February 2027');
    expect(next.turned).toEqual(['2027-02']);
  });
}
