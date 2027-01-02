// Divider, center: one small thing set into the middle of the line, the rule on both sides of it and 8 from it
// (metrics.json, centerGap). At the middle of the whole row while the label and the end leave it the room; never over
// them; on a narrow row its words are cut with an ellipsis, its controls keep their size, and nothing wraps under the
// line. With and without a label, solid and dashed, on a section that folds and on a plain rule, with and without an
// end; left to right and right to left; the Respawn and the React parts.
import { test, expect, note } from '../support/test.mjs';
import metrics from '../../src/components/Divider/metrics.json' with { type: 'json' };

const say = (label, value) => note(test.info(), label, JSON.stringify(value));
const PAGES = { respawn: '/pages/divider-center.html?', react: '/pages/divider-center.html?react&', 'react 18': '/pages/divider-center.html?react18&' };
const LINE = 20;

const read = (page) => page.evaluate(() => [...document.querySelectorAll('[data-case]')].map((box) => {
  const root = box.firstElementChild;
  const row = root.querySelector('.divider-row');
  const r = (el) => { const b = el.getBoundingClientRect(); return { left: b.left, right: b.right, top: b.top, bottom: b.bottom, width: b.width, height: b.height }; };
  const [start, center, end] = [...row.children];
  const rules = [...row.querySelectorAll('.divider-rule')];
  const words = center.querySelector(':scope > span');
  const held = (side) => [...side.children].filter((el) => !el.classList.contains('divider-rule'));
  const span = (els) => (els.length ? { left: Math.min(...els.map((el) => r(el).left)), right: Math.max(...els.map((el) => r(el).right)) } : null);
  const content = root.querySelector('.divider-content');
  return {
    key: box.dataset.case,
    box: r(box), row: r(row), center: r(center), start: r(start), end: r(end),
    rules: rules.map((rule) => ({ ...r(rule), tall: parseFloat(getComputedStyle(rule).borderTopWidth) + parseFloat(getComputedStyle(rule).height), dashed: getComputedStyle(rule).backgroundImage !== 'none' })),
    startHeld: span(held(start)), endHeld: span(held(end)),
    kids: [...center.children].map((el) => ({ tag: el.tagName, ...r(el) })),
    words: words ? { text: words.textContent, cut: words.scrollWidth > words.clientWidth + 0.5, ...r(words) } : null,
    rootHeight: r(root).height - (content ? r(content).height : 0),
    separator: root.querySelector('[role="separator"]') ? root.querySelector('[role="separator"]').getAttribute('aria-label') || '' : null,
    inSeparator: !!center.closest('[role="separator"]') || !!(root.querySelector('.divider-end') && root.querySelector('.divider-end').closest('[role="separator"]')),
    toggle: root.querySelector('.divider-toggle') ? root.querySelector('.divider-toggle').getAttribute('aria-expanded') : null,
    wider: document.documentElement.scrollWidth - innerWidth,
  };
}));

for (const [name, url] of Object.entries(PAGES)) {
  for (const dir of ['ltr', 'rtl']) {
    test(`${name}, ${dir}: with room, the middle is the row's middle, the rule is on both sides and 8 from it, and the row is no taller`, async ({ page }) => {
      await page.setViewportSize({ width: 900, height: 900 });
      await page.goto(url + 'width=720&dir=' + dir);
      const all = (await read(page)).filter((c) => !c.key.endsWith('-long'));
      expect(all.length).toBe(20);
      say('rows', all.slice(0, 6).map((c) => [c.key, c.row.height, Math.round((c.center.left + c.center.right) / 2 - (c.row.left + c.row.right) / 2), c.rules.map((rule) => Math.round(rule.width))]));
      for (const c of all) {
        expect(c.row.height, `${c.key}: the row is the words' line`).toBe(LINE);
        expect(c.rootHeight, `${c.key}: and the Divider no taller`).toBe(LINE);
        expect(Math.abs((c.center.left + c.center.right) / 2 - (c.row.left + c.row.right) / 2), `${c.key}: at the row's middle`).toBeLessThanOrEqual(0.5);
        expect(c.rules.length).toBe(2);
        const [first, second] = dir === 'rtl' ? [c.rules[1], c.rules[0]] : c.rules;
        expect(c.center.left - first.right, `${c.key}: the rule ends ${metrics.centerGap} before it`).toBeCloseTo(metrics.centerGap, 1);
        expect(second.left - c.center.right, `${c.key}: and begins ${metrics.centerGap} after it`).toBeCloseTo(metrics.centerGap, 1);
        for (const rule of c.rules) {
          expect(rule.width, `${c.key}: a piece of rule each side`).toBeGreaterThan(24);
          expect(rule.tall, `${c.key}: a hairline`).toBe(1);
          expect(rule.dashed, `${c.key}: dashes on both sides, or on neither`).toBe(c.key.includes('-dashed-'));
          expect(Math.abs((rule.top + rule.bottom) / 2 - (c.row.top + c.row.bottom) / 2), `${c.key}: on the row's middle line`).toBeLessThanOrEqual(1);
        }
        for (const kid of c.kids) expect(Math.abs((kid.top + kid.bottom) / 2 - (c.row.top + c.row.bottom) / 2), `${c.key}: what it holds is centred on the rule`).toBeLessThanOrEqual(0.5);
        if (c.key.includes('stepper')) expect(c.kids.map((kid) => [kid.tag, Math.round(kid.height)]), `${c.key}: a 32 button hangs over the 20 line`).toEqual([['BUTTON', 32], ['SPAN', 20], ['BUTTON', 32]]);
        expect(c.words.cut, `${c.key}: nothing is cut`).toBe(false);
        expect(c.inSeparator, `${c.key}: the middle and the end are beside the separator, not in it`).toBe(false);
        if (c.key.startsWith('label') && !c.key.includes('folds')) expect(c.separator).toBe('Linked Notes');
        if (c.key.startsWith('none')) expect(c.separator, 'a separator with no name').toBe('');
        expect(c.wider).toBeLessThanOrEqual(0);
      }
    });

    test(`${name}, ${dir}: as the row narrows the middle moves over before it is ever on the label or the end, then its words are cut; nothing wraps`, async ({ page }) => {
      const told = [];
      for (const width of [520, 420, 360, 300, 260]) {
        await page.setViewportSize({ width: width + 64, height: 900 });
        await page.goto(url + `width=${width}&dir=${dir}`);
        const all = await read(page);
        for (const c of all) {
          expect(c.row.height, `${width} ${c.key}: one line`).toBe(LINE);
          expect(c.rootHeight, `${width} ${c.key}`).toBe(LINE);
          const lo = dir === 'rtl' ? c.endHeld : c.startHeld;
          const hi = dir === 'rtl' ? c.startHeld : c.endHeld;
          if (lo) expect(c.center.left, `${width} ${c.key}: not over what is before it`).toBeGreaterThanOrEqual(lo.right + metrics.centerGap - 0.5);
          if (hi) expect(c.center.right, `${width} ${c.key}: not over what is after it`).toBeLessThanOrEqual(hi.left - metrics.centerGap + 0.5);
          for (const kid of c.kids) if (kid.tag === 'BUTTON') expect(Math.round(kid.width), `${width} ${c.key}: a control keeps its size`).toBe(32);
          // Wide enough for its controls, the row holds everything inside itself.
          if (c.center.width >= c.kids.filter((kid) => kid.tag === 'BUTTON').length * 32) {
            expect(c.center.left, `${width} ${c.key}: inside the row`).toBeGreaterThanOrEqual(c.row.left - 0.5);
            expect(c.center.right).toBeLessThanOrEqual(c.row.right + 0.5);
            expect(c.wider, `${width} ${c.key}: the page is no wider`).toBeLessThanOrEqual(0);
          }
        }
        const long = all.find((c) => c.key === 'label-dashed-folds-end-long');
        told.push([width, Math.round(long.center.width), long.words.cut, Math.round((long.center.left + long.center.right) / 2 - (long.row.left + long.row.right) / 2)]);
        if (width <= 420) expect(long.words.cut, `${width}: the long words are cut with an ellipsis`).toBe(true);
      }
      say('label-dashed-folds-end-long: width, the middle\'s width, cut, off the row\'s middle', told);
    });
  }

  test(`${name}: the middle's controls and the end are pressed by themselves, after the fold button in the tab order, and stay while the section is folded`, async ({ page, isMobile, browserName }) => {
    // WebKit keeps Tab to fields unless Option is held.
    const TAB = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
    await page.setViewportSize({ width: 900, height: 900 });
    await page.goto(url + 'width=720');
    const key = 'label-dashed-folds-end-stepper';
    const box = page.locator(`[data-case="${key}"]`);
    await box.getByRole('button', { name: 'Next Note' }).click();
    await box.getByRole('button', { name: 'Link a Note' }).click();
    expect(await page.evaluate(() => window.pressed)).toEqual([`${key} next`, `${key} end`]);
    expect(await box.locator('.divider-toggle').getAttribute('aria-expanded'), 'a press in the middle folds nothing').toBe('true');
    await box.locator('.divider-toggle').click();
    await expect(box.locator('.divider-toggle')).toHaveAttribute('aria-expanded', 'false');
    await expect(box.getByRole('button', { name: 'Previous Note' })).toBeVisible();
    await box.getByRole('button', { name: 'Previous Note' }).click();
    expect((await page.evaluate(() => window.pressed)).pop()).toBe(`${key} back`);
    if (!isMobile) {
      await box.locator('.divider-toggle').focus();
      const order = [];
      for (let i = 0; i < 3; i += 1) { await page.keyboard.press(TAB); order.push(await page.evaluate(() => document.activeElement.getAttribute('aria-label'))); }
      expect(order).toEqual(['Previous Note', 'Next Note', 'Link a Note']);
    }
    expect(await box.locator('.divider-toggle').textContent(), 'the fold button is named by the words and the count alone').toBe('Linked Notes8');
  });
}
