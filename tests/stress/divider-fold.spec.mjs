// Divider, collapsible: a section that folds under its heading. The label is a button with a chevron; a press folds
// what the Divider holds and opens it again, the height running to nothing and back in 0.3s (motion.json,
// fold.section), with no jump: what comes after moves up with it, frame by frame. Folded, what it held takes no
// Tab and is hidden; the button says expanded or collapsed and which section it controls. The Respawn and the React
// parts, holding the state themselves or given it (open + onToggle). The comparison: with less motion asked for the
// same check sees one step, no frames between.
import { test, expect, note } from '../support/test.mjs';
import motion from '../../src/styles/motion.json' with { type: 'json' };

const MS = motion.fold.section.ms;
const say = (label, value) => note(test.info(), label, JSON.stringify(value));
const PAGES = { respawn: '/pages/divider-fold.html?', react: '/pages/divider-fold.html?react&', 'react 18': '/pages/divider-fold.html?react18&' };

/** Does `act` in the page and reads the section's height in every frame until it has been still for a moment. */
async function during(page, act) {
  const stop = await page.evaluateHandle(() => window.watch());
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(r)));
  await act();
  await page.waitForTimeout(MS + 250);
  return page.evaluate((s) => s(), stop);
}
const moved = (frames) => {
  const hs = frames.map((f) => f.h);
  const at = frames.filter((f, i) => i > 0 && f.h !== frames[i - 1].h);
  return { between: new Set(hs).size - 2, ms: at.length ? Math.round(at[at.length - 1].t - at[0].t) : 0, biggest: Math.max(0, ...hs.slice(1).map((h, i) => Math.abs(h - hs[i]))), from: hs[0], to: hs[hs.length - 1] };
};

for (const [name, url] of Object.entries(PAGES)) {
  for (const held of [false, true]) {
    const how = held ? 'the page holds open' : 'it holds open itself';
    test(`${name}, ${how}: a press folds the section with no jump and opens it again`, async ({ page }) => {
      await page.goto(`${url}${held ? 'held' : ''}`);
      const button = page.getByRole('button', { name: 'Mesh' });
      await expect(button).toHaveAttribute('aria-expanded', 'true');
      const content = page.locator('.divider-content');
      await expect(page.locator(`#${await button.getAttribute('aria-controls')}`)).toHaveCount(1);
      const full = (await content.boundingBox()).height;
      expect(full).toBeGreaterThan(40);
      // Open and at rest nothing is cut: a focus ring at the section's edge is whole.
      expect(await page.locator('.divider-fold').evaluate((el) => getComputedStyle(el).overflow)).toBe('visible');

      const shut = moved(await during(page, () => button.click()));
      say('folding', shut);
      expect(shut.from).toBeCloseTo(full, 0);
      expect(shut.to).toBe(0);
      expect(shut.between).toBeGreaterThan(3);
      expect(shut.biggest).toBeLessThan(full * 0.5);
      expect(Math.abs(shut.ms - MS)).toBeLessThan(120);
      await expect(button).toHaveAttribute('aria-expanded', 'false');
      expect(await page.evaluate(() => window.toggles)).toEqual([false]);
      // Folded: hidden, and the keyboard goes from the heading straight to what follows.
      expect(await page.locator('.divider-fold').evaluate((el) => getComputedStyle(el).visibility)).toBe('hidden');
      // Which buttons can take the keyboard (WebKit keeps Tab to fields unless Option is held, so the page is asked).
      const next = await page.evaluate(() => {
        const stops = [...document.querySelectorAll('button')].filter((b) => b.checkVisibility ? b.checkVisibility({ visibilityProperty: true }) : getComputedStyle(b).visibility !== 'hidden');
        return stops.map((b) => b.className || b.id);
      });
      expect(next).toEqual(['before', 'divider-toggle', 'after']);

      // The keyboard opens it: Enter, then Space folds it again, then Enter.
      await button.focus();
      const opened = moved(await during(page, () => page.keyboard.press('Enter')));
      say('opening', opened);
      expect(opened.from).toBe(0);
      expect(opened.to).toBeCloseTo(full, 0);
      expect(opened.between).toBeGreaterThan(3);
      expect(opened.biggest).toBeLessThan(full * 0.5);
      await expect(button).toHaveAttribute('aria-expanded', 'true');
      await page.keyboard.press('Space');
      await expect(button).toHaveAttribute('aria-expanded', 'false');
      await page.keyboard.press('Enter');
      await expect(button).toHaveAttribute('aria-expanded', 'true');
      expect(await page.evaluate(() => window.toggles)).toEqual([false, true, false, true]);
      await page.waitForTimeout(MS + 150);
      expect((await content.boundingBox()).height).toBeCloseTo(full, 0);
      expect(await page.locator('.divider-fold').evaluate((el) => getComputedStyle(el).overflow)).toBe('visible');
      await expect(page.locator('#inside')).toBeVisible();
    });
  }

  test(`${name}: pressed again before it has shut, it turns round from where it is`, async ({ page }) => {
    await page.goto(url);
    const button = page.getByRole('button', { name: 'Mesh' });
    const full = (await page.locator('.divider-content').boundingBox()).height;
    const frames = await during(page, async () => { await button.click(); await page.waitForTimeout(120); await button.click(); });
    const hs = frames.map((f) => f.h);
    const low = Math.min(...hs);
    say('turned round', { low, full, biggest: moved(frames).biggest });
    expect(low).toBeGreaterThan(0);
    expect(low).toBeLessThan(full);
    expect(hs[hs.length - 1]).toBeCloseTo(full, 0);
    expect(moved(frames).biggest).toBeLessThan(full * 0.5);
    await expect(button).toHaveAttribute('aria-expanded', 'true');
  });

  test(`${name}: the app folds it (open) and it moves the same way; started folded, it is folded with nothing to reach`, async ({ page }) => {
    await page.goto(`${url}held`);
    const full = (await page.locator('.divider-content').boundingBox()).height;
    const shut = moved(await during(page, () => page.evaluate(() => window.setOpen(false))));
    say('folded by the app', shut);
    expect(shut.to).toBe(0);
    expect(shut.between).toBeGreaterThan(3);
    expect(shut.biggest).toBeLessThan(full * 0.5);
    // The app's own change is not a press: onToggle is not called.
    expect(await page.evaluate(() => window.toggles)).toEqual([]);
    await page.goto(`${url}folded`);
    await expect(page.getByRole('button', { name: 'Mesh' })).toHaveAttribute('aria-expanded', 'false');
    expect((await page.locator('.divider-content').boundingBox()).height).toBe(0);
    await expect(page.locator('#inside')).toBeHidden();
  });

  test(`${name}, less motion asked for: it shuts and opens in one step`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(url);
    const button = page.getByRole('button', { name: 'Mesh' });
    const shut = moved(await during(page, () => button.click()));
    say('less motion', shut);
    expect(shut.to).toBe(0);
    expect(shut.between).toBe(0);
    const opened = moved(await during(page, () => button.click()));
    expect(opened.between).toBe(0);
    expect(opened.to).toBeGreaterThan(40);
  });
}

test('the heading: 24 of rule, 8, a ghost button 32 tall over the 20 line, the icon 16 and 8 from the words, the chevron 8 after them in a 16 box, the rule running on; a finger gets 44', async ({ page }) => {
  await page.goto('/pages/divider-fold.html?');
  const m = await page.evaluate(() => {
    const box = (sel) => document.querySelector(sel).getBoundingClientRect();
    const line = box('.divider-line'); const btn = box('.divider-toggle'); const icon = box('.divider-icon'); const label = box('.divider-label'); const chev = box('.divider-chevron');
    const reach = getComputedStyle(document.querySelector('.divider-toggle'), '::before');
    return { inset: btn.left - line.left - 8, button: btn.height, side: icon.left - btn.left, icon: icon.width, iconGap: label.left - icon.right, chevronGap: chev.left - label.right, chevron: chev.width, lineHeight: line.height, above: box('.divider-inner').top - line.bottom, innerPad: parseFloat(getComputedStyle(document.querySelector('.divider-inner')).paddingTop), coarse: matchMedia('(pointer: coarse)').matches, reach: reach.content !== 'none' ? parseFloat(reach.height) : 0 };
  });
  say('heading', m);
  // Round 91: the button is a small ghost Button's box (32 tall, 12 at its sides) drawn over the line's 20; the rule
  // stops 8 from the box.
  expect(m.inset).toBeCloseTo(24, 0);
  expect(m.button).toBeCloseTo(32, 0);
  expect(m.side).toBeCloseTo(12, 0);
  expect(m.lineHeight).toBeCloseTo(20, 0);
  expect(m.icon).toBeCloseTo(16, 0);
  expect(m.iconGap).toBeCloseTo(8, 0);
  expect(m.chevronGap).toBeCloseTo(8, 0);
  expect(m.chevron).toBeCloseTo(16, 0);
  expect(m.innerPad).toBe(12);
  if (m.coarse) expect(m.reach).toBeCloseTo(44, 0);
});
