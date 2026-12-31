// Divider, end: one small control at the row's end, after the rule (an icon-alone ghost Button, a Tag, a short text
// Button). It is 8 from the rule's end (metrics.json, endGap), at the row's end edge, centred on the rule, and the row
// is no taller for it (the 32 ghost box hangs over the 20 line as the fold button does). With labelAlign start, inset
// and centre, solid and dashed, on a section that folds and on a plain labelled rule; left to right and right to left;
// the Respawn and the React parts. It is a control of its own: outside the fold button and outside the separator,
// after the fold button in the tab order, and still there while the section is folded.
import { test, expect, note } from '../support/test.mjs';
import metrics from '../../src/components/Divider/metrics.json' with { type: 'json' };

const say = (label, value) => note(test.info(), label, JSON.stringify(value));
const PAGES = { respawn: '/pages/divider-end.html?', react: '/pages/divider-end.html?react&', 'react 18': '/pages/divider-end.html?react18&' };
const LINE = 20;

const read = (page) => page.evaluate(() => [...document.querySelectorAll('[data-case]')].map((box) => {
  const root = box.firstElementChild;
  const line = root.matches('[data-label]') ? root : root.querySelector('.divider-line');
  const row = root.matches('[data-end]') ? root : line;
  const end = root.querySelector('.divider-end');
  const rtl = getComputedStyle(root).direction === 'rtl';
  const r = (el) => el.getBoundingClientRect();
  const px = (v) => parseFloat(v) || 0;
  const after = getComputedStyle(line, '::after'); const before = getComputedStyle(line, '::before');
  const kids = [...line.children].filter((k) => !k.classList.contains('divider-end'));
  const held = end && end.firstElementChild;
  // Where the rule's last piece ends: the line's far edge, less the end and its gap when the end is in the line.
  const far = (el) => (rtl ? r(el).left : r(el).right);
  const near = (el) => (rtl ? r(el).right : r(el).left);
  const sign = rtl ? -1 : 1;
  const lastKid = kids[kids.length - 1];
  const ruleStart = far(lastKid) + sign * px(getComputedStyle(line).columnGap);
  const ruleEnd = ruleStart + sign * px(after.width);
  return {
    key: box.dataset.case,
    rowHeight: r(row).height, lineHeight: r(line).height, boxHeight: r(root).height - (root.querySelector('.divider-content') ? r(root.querySelector('.divider-content')).height : 0),
    rule: px(after.width), ruleTall: px(after.borderTopWidth) + px(after.height), inset: before.content !== 'none' ? px(before.width) : 0,
    end: end ? {
      gap: Math.round(sign * (near(end) - ruleEnd) * 100) / 100,
      atEdge: Math.round(Math.abs(far(end) - far(box)) * 100) / 100,
      slot: r(end).height,
      held: held ? { w: r(held).width, h: r(held).height, tag: held.tagName, name: held.getAttribute('aria-label') || held.textContent } : null,
      offRule: held ? Math.round(Math.abs((r(held).top + r(held).bottom) / 2 - (r(line).top + r(line).bottom) / 2) * 100) / 100 : null,
      inToggle: !!end.closest('.divider-toggle'), inSeparator: !!end.closest('[role="separator"]'),
    } : null,
    toggle: root.querySelector('.divider-toggle') ? root.querySelector('.divider-toggle').textContent : null,
    separator: root.querySelector('[role="separator"]') ? root.querySelector('[role="separator"]').getAttribute('aria-label') : root.getAttribute('role') === 'separator' ? root.getAttribute('aria-label') : null,
    wider: document.documentElement.scrollWidth - innerWidth,
  };
}));

for (const [name, url] of Object.entries(PAGES)) {
  for (const dir of ['ltr', 'rtl']) {
    test(`${name}, ${dir}: the end is 8 after the rule, at the row's end edge, centred on the rule; the row is no taller`, async ({ page }) => {
      await page.goto(url + 'dir=' + dir);
      const all = await read(page);
      say('rows', all.filter((c) => c.end).map((c) => [c.key, c.rowHeight, c.end.gap, c.end.atEdge, c.end.offRule, c.end.held && c.end.held.h]));
      expect(all.length).toBe(40);
      const byKey = Object.fromEntries(all.map((c) => [c.key, c]));
      for (const c of all) {
        const bare = byKey[c.key.replace(/-(icon|tag|text)$/, '-none')];
        // The row is the words' line, with an end or without.
        expect(c.rowHeight, c.key).toBe(LINE);
        expect(c.boxHeight, c.key).toBe(bare.boxHeight);
        expect(c.wider, c.key).toBeLessThanOrEqual(0);
        if (!c.end) continue;
        expect(c.end.gap, c.key).toBe(metrics.endGap);
        expect(c.end.atEdge, c.key).toBeLessThanOrEqual(0.5);
        expect(c.end.slot, c.key).toBe(LINE);
        expect(c.end.offRule, c.key).toBeLessThanOrEqual(0.5);
        // The rule gives up only the control and its gap.
        // (Centred, the two pieces of rule share it.)
        const pieces = c.key.startsWith('center') ? 2 : 1;
        expect(Math.abs((bare.rule - c.rule) * pieces - c.end.held.w - metrics.endGap), c.key).toBeLessThanOrEqual(0.5);
        expect(c.rule, c.key).toBeGreaterThan(60);
        // Outside the fold button and outside the separator; neither's name holds the control's.
        expect(c.end.inToggle, c.key).toBe(false);
        expect(c.end.inSeparator, c.key).toBe(false);
        if (c.toggle !== null) expect(c.toggle, c.key).toBe('Mesh3');
        else expect(c.separator, c.key).toBe('Mesh');
      }
      // An icon-alone small ghost Button is the 32 box: it hangs 6 over the 20 line above and below.
      expect(byKey['inset-dashed-folds-icon'].end.held).toMatchObject({ w: 32, h: 32, tag: 'BUTTON', name: 'Link a Note' });
    });
  }

  test(`${name}: Tab goes from the fold button to the end; folded, the end stays and still works`, async ({ page, browserName }) => {
    // WebKit keeps Tab to fields unless Option is held.
    const TAB = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
    await page.goto(url);
    const box = page.locator('[data-case="inset-dashed-folds-icon"]');
    const toggle = box.locator('.divider-toggle'); const end = box.locator('.divider-end button');
    await toggle.focus();
    await page.keyboard.press(TAB);
    await expect(end).toBeFocused();
    await page.keyboard.press(TAB);
    await expect(box.locator('.inside')).toBeFocused();
    // A press on the end does not fold the section.
    await end.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(await page.evaluate(() => window.pressed)).toEqual(['inset-dashed-folds-icon']);
    // Folded: the end is still shown, still takes the Tab after the button, and what was inside takes none.
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await page.waitForTimeout(450);
    await expect(end).toBeVisible();
    await toggle.focus();
    await page.keyboard.press(TAB);
    await expect(end).toBeFocused();
    await page.keyboard.press('Enter');
    expect(await page.evaluate(() => window.pressed)).toEqual(['inset-dashed-folds-icon', 'inset-dashed-folds-icon']);
    await page.keyboard.press(TAB);
    await expect(box.locator('.inside')).not.toBeFocused();
    // A plain labelled rule: the separator is named by the label alone, the control beside it.
    const plain = page.locator('[data-case="start-solid-plain-text"]');
    await expect(plain.locator('[role="separator"]')).toHaveAttribute('aria-label', 'Mesh');
    expect(await plain.locator('[role="separator"] button').count()).toBe(0);
    await plain.locator('.divider-end button').click();
    expect((await page.evaluate(() => window.pressed)).pop()).toBe('start-solid-plain-text');
  });
}
