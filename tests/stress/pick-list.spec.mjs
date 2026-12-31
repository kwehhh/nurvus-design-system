// Picking several from a list (Patterns; Checkbox's trailing, PICK_LIST, pickListOrder, pickListShown, pickListKey):
// a search, a row with a tick box for each thing, one action that says what it will do. The Respawn and the React
// parts. What is ticked comes first and stays where it is as ticks change; Down and Up go from the search through the
// rows and back; Space ticks; the action's words and colour follow (red when it only removes, Save Changes when it does both); Enter applies from the search
// or a row, once; 126 notes draw 50 rows and say so; a row's Tag is in its description, not its name; the rows are 4
// apart and the search 12 above them; on a touch screen every row is at least 44 tall.
import { test, expect, note } from '../support/test.mjs';
import metrics from '../../src/components/Checkbox/metrics.json' with { type: 'json' };

const PAGES = { respawn: '/pages/pick-list.html?', react: '/pages/pick-list.html?react&', 'react 18': '/pages/pick-list.html?react18&' };
const say = (label, value) => note(test.info(), label, JSON.stringify(value));
const names = (page) => page.locator('#rows .checkbox-label').allTextContents();
const at = (page) => page.evaluate(() => { const a = document.activeElement; return a.type === 'checkbox' ? a.closest('label').querySelector('.checkbox-label').textContent : a.placeholder || a.tagName; });

for (const [name, url] of Object.entries(PAGES)) {
  test(`${name}: ticked rows first; the keys go from row to row; the action says what it will do and Enter applies`, async ({ page }) => {
    await page.goto(url);
    const action = page.locator('#action');
    await expect(action).toBeDisabled();
    await expect(action).toHaveText('Link a Note');
    const order = await names(page);
    expect(order.map((n) => n.slice(0, 6))).toEqual(['Note 2', 'Note 4', 'Note 1', 'Note 3', 'Note 5', 'Note 6']);

    await page.locator('#list input').first().focus();
    // Enter with nothing changed does nothing.
    await page.keyboard.press('Enter');
    expect(await page.evaluate(() => window.applied)).toEqual([]);
    await page.keyboard.press('ArrowDown');
    expect(await at(page)).toBe('Note 2');
    await page.keyboard.press('Space');
    await expect(action).toHaveText('Remove 1');
    await expect(action).toHaveAttribute('data-type', 'danger');
    // The keyboard is still on the row it ticked (a Respawn row keeps its element), and the row has not moved.
    expect(await at(page)).toBe('Note 2');
    expect(await names(page)).toEqual(order);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    expect(await at(page)).toBe('Note 1');
    await page.keyboard.press('Space');
    // It adds and removes: a plain Save Changes, not red (Patterns › Actions, rule 3).
    await expect(action).toHaveText('Save Changes');
    await expect(action).not.toHaveAttribute('data-type', 'danger');
    // Back up: the linked row again, ticked again: it only adds now, and is not red.
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Space');
    await expect(action).toHaveText('Link 1');
    await expect(action).not.toHaveAttribute('data-type', 'danger');
    // Enter on a row applies, once.
    await page.keyboard.press('Enter');
    expect(await page.evaluate(() => window.applied)).toEqual(['Link 1']);
    // Up from the first row is the search; Up there is left to the field; Down from the last row stays.
    await page.keyboard.press('ArrowUp');
    expect(await at(page)).toBe('Search notes');
    await page.keyboard.press('ArrowUp');
    expect(await at(page)).toBe('Search notes');
    for (let i = 0; i < 9; i += 1) await page.keyboard.press('ArrowDown');
    expect(await at(page)).toBe('Note 6');
  });

  test(`${name}: a row's Tag is its description, before the hint; the gaps are the list's; a finger gets 44`, async ({ page }) => {
    await page.goto(url);
    const m = await page.evaluate(() => {
      const rows = [...document.querySelectorAll('#rows label.checkbox')];
      const box = rows.map((r) => r.getBoundingClientRect());
      const input = rows[0].querySelector('input');
      const text = (ids) => (ids || '').split(' ').filter(Boolean).map((id) => document.getElementById(id).textContent);
      // The search's whole field: the part of the column that holds its input.
      let field = document.querySelector('#list input'); const rowsEl = document.getElementById('rows');
      while (field.parentElement && !field.parentElement.contains(rowsEl)) field = field.parentElement;
      const search = field.getBoundingClientRect();
      const wrapped = rows[1];
      const label = wrapped.querySelector('.checkbox-label').getBoundingClientRect(); const tag = wrapped.querySelector('.checkbox-trailing .tag').getBoundingClientRect();
      const first = rows[0].querySelector('.checkbox-label').getBoundingClientRect(); const firstTag = rows[0].querySelector('.checkbox-trailing .tag').getBoundingClientRect();
      return {
        name: text(input.getAttribute('aria-labelledby')), described: text(input.getAttribute('aria-describedby')),
        plain: { labelledby: rows[2].querySelector('input').getAttribute('aria-labelledby') && text(rows[2].querySelector('input').getAttribute('aria-labelledby')), line: rows[2].querySelectorAll('.checkbox-line').length },
        gaps: [...new Set(box.slice(1).map((b, i) => Math.round(b.top - box[i].bottom)))], search: Math.round(box[0].top - search.bottom),
        heights: box.map((b) => Math.round(b.height)), tagGap: Math.round(firstTag.left - first.right),
        wrapped: { lines: Math.round(label.height / 20), tagTop: Math.round(tag.top - label.top), tagInside: tag.right <= wrapped.getBoundingClientRect().right + 0.5 },
        coarse: matchMedia('(pointer: coarse)').matches, wider: document.documentElement.scrollWidth - innerWidth,
      };
    });
    say('rows', m);
    expect(m.name).toEqual(['Note 2']);
    expect(m.described).toEqual(['Linked', 'The words of note 2.']);
    expect(m.plain.line).toBe(0);
    expect(m.gaps).toEqual([metrics.list.rowGap]);
    expect(m.search).toBe(metrics.list.searchGap);
    expect(m.tagGap).toBe(metrics.trailingGap);
    // The long name wraps and its Tag stays on the first line, inside the row.
    expect(m.wrapped.lines).toBeGreaterThan(1);
    expect(Math.abs(m.wrapped.tagTop)).toBeLessThanOrEqual(2);
    expect(m.wrapped.tagInside).toBe(true);
    expect(m.wider).toBeLessThanOrEqual(0);
    if (m.coarse) expect(Math.min(...m.heights)).toBeGreaterThanOrEqual(metrics.fingerTarget);
    // A press on the Tag ticks the row, as the rest of it does.
    await page.locator('#rows .checkbox-trailing').first().click();
    await expect(page.locator('#action')).toHaveText('Remove 1');
  });

  test(`${name}: 126 notes draw 50 rows and say so; a search finds one past them`, async ({ page }) => {
    await page.goto(`${url}n=126`);
    await expect(page.locator('#rows label.checkbox')).toHaveCount(metrics.list.most);
    await expect(page.locator('#more')).toHaveText('Showing 50 of 126');
    await page.locator('#list input').first().fill('Note 120');
    await expect(page.locator('#rows label.checkbox')).toHaveCount(1);
    await expect(page.locator('#more')).toBeHidden();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Space');
    await page.keyboard.press('Enter');
    expect(await page.evaluate(() => window.applied)).toEqual(['Link 1']);
  });
}
