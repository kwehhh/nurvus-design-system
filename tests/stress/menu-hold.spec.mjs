// Press and hold on a Menu's row and on an app's own element (Patterns › Press and Hold; a Menu item's onHold and
// holdTime, useHold, watchHold). The Respawn and the React parts. A short press follows the link or calls onSelect as
// ever; held, onHold runs and the press that ends it does neither; the ring is a Button's, drawn inside a row and 3
// out round an app's element; moving 10px lets go; a disabled row is not held; a key is always the press; with
// reduced motion the ring is whole at once; a mouse's right click keeps the browser's menu on a link row.
import { test, expect, note } from '../support/test.mjs';
import metrics from '../../src/components/Button/metrics.json' with { type: 'json' };

const PAGES = { respawn: '/pages/menu-hold.html?', react: '/pages/menu-hold.html?react&', 'react 18': '/pages/menu-hold.html?react18&' };
const { time, ringDelay, cancelMove } = metrics.hold;
const say = (label, value) => note(test.info(), label, JSON.stringify(value));
const log = (page) => page.evaluate(() => window.log);
const row = (page, name) => page.locator('.menu-item', { hasText: name });
const middle = async (locator) => { const b = await locator.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
/** The ring as drawn right now on `el`'s pseudo-element. */
const ring = (locator, pseudo) => locator.evaluate((el, p) => {
  const s = getComputedStyle(el, p);
  return { holding: el.hasAttribute('data-holding'), time: el.style.getPropertyValue('--nurvus-hold-time'), content: s.content, position: s.position, top: s.top, left: s.left, padding: s.paddingTop, radius: s.borderTopLeftRadius, animation: s.animationName, sweep: s.getPropertyValue('--nurvus-hold-p').trim() };
}, pseudo);
/** Presses on `locator`, waits, and lets go. */
async function hold(page, locator, ms) {
  const [x, y] = await middle(locator);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.waitForTimeout(ms);
  await page.mouse.up();
  await page.waitForTimeout(100);
}

for (const [name, url] of Object.entries(PAGES)) {
  test(`${name}: a link row: a press follows it; held, onHold runs and the link is not followed; the ring is inside the row`, async ({ page }) => {
    await page.goto(url);
    const reminders = row(page, 'Reminders');
    await expect(reminders).toHaveAttribute('data-hold', '');
    await expect(reminders).toHaveAttribute('draggable', 'false');
    await expect(row(page, 'Notes')).not.toHaveAttribute('data-hold', '');

    // Held: no ring before its wait, the ring after it, onHold at the hold's time, and nothing more on letting go.
    const [x, y] = await middle(reminders);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.waitForTimeout(ringDelay / 2);
    expect((await ring(reminders, '::after')).holding).toBe(false);
    await page.waitForTimeout(ringDelay);
    const drawn = await ring(reminders, '::after');
    const own = await reminders.evaluate((el) => getComputedStyle(el).borderTopLeftRadius);
    say('the ring on a row', drawn);
    expect(drawn).toMatchObject({ holding: true, time: `${time - ringDelay}ms`, position: 'absolute', top: '0px', left: '0px', padding: '2px', radius: own, animation: 'nurvus-button-hold' });
    expect(await log(page)).toEqual([]);
    await page.waitForTimeout(time - ringDelay);
    expect(await log(page)).toEqual(['hold:reminders']);
    expect((await ring(reminders, '::after')).holding).toBe(false);
    await page.mouse.up();
    await page.waitForTimeout(100);
    expect(await log(page)).toEqual(['hold:reminders']);
    expect(await page.evaluate(() => location.hash)).toBe('');

    // A short press is the link, as ever, and shows no ring.
    await reminders.click();
    expect(await log(page)).toEqual(['hold:reminders', 'navigate:#/reminders']);
    expect(await page.evaluate(() => location.hash)).toBe('#/reminders');
    // A key is always the press.
    await row(page, 'Notes').focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    expect(await log(page)).toEqual(['hold:reminders', 'navigate:#/reminders', 'navigate:#/reminders']);
  });

  test(`${name}: moving ${cancelMove}px lets go; holdTime is the row's own; a disabled row is not held`, async ({ page }) => {
    await page.goto(url);
    const reminders = row(page, 'Reminders');
    const [x, y] = await middle(reminders);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.waitForTimeout(ringDelay + 100);
    expect((await ring(reminders, '::after')).holding).toBe(true);
    await page.mouse.move(x + cancelMove, y);
    expect((await ring(reminders, '::after')).holding).toBe(false);
    await page.waitForTimeout(time);
    expect(await log(page)).toEqual([]);
    await page.mouse.up();

    // Sync holds 500: its ring fills the 200 left, and a press is still onSelect.
    await page.evaluate(() => { window.log.length = 0; });
    const sync = row(page, 'Sync');
    const [sx, sy] = await middle(sync);
    await page.mouse.move(sx, sy);
    await page.mouse.down();
    await page.waitForTimeout(ringDelay + 80);
    expect((await ring(sync, '::after'))).toMatchObject({ holding: true, time: '200ms' });
    await page.waitForTimeout(250);
    await page.mouse.up();
    await page.waitForTimeout(100);
    expect(await log(page)).toEqual(['hold:sync']);
    await sync.click();
    expect(await log(page)).toEqual(['hold:sync', 'select:sync']);

    // Disabled: no hold on it at all, in navigation and in a menu of actions.
    await page.evaluate(() => { window.log.length = 0; });
    for (const off of ['Locked', 'Remove']) {
      await expect(row(page, off)).not.toHaveAttribute('data-hold', '');
      await hold(page, row(page, off), time + 200);
    }
    expect(await log(page)).toEqual([]);
  });

  test(`${name}: an action's row: held, onHold and not onSelect; pressed, onSelect`, async ({ page }) => {
    await page.goto(url);
    const duplicate = row(page, 'Duplicate');
    await hold(page, duplicate, time + 150);
    expect(await log(page)).toEqual(['hold:duplicate']);
    await duplicate.click();
    expect(await log(page)).toEqual(['hold:duplicate', 'select:duplicate']);
    await duplicate.focus();
    await page.keyboard.press('Space');
    expect(await log(page)).toEqual(['hold:duplicate', 'select:duplicate', 'select:duplicate']);
  });

  test(`${name}: an app's own element: the same hold, its ring 3 out with its corner + 3; a Button's ring as it was`, async ({ page }) => {
    await page.goto(url);
    const own = page.locator('#own');
    await expect(own).toHaveAttribute('data-hold', '');
    expect(await own.evaluate((el) => getComputedStyle(el).position)).toBe('relative');
    for (const [id, radius] of [['#own', '15px'], ['#button', '15px']]) {
      const el = page.locator(id);
      const [x, y] = await middle(el);
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.waitForTimeout(ringDelay + 150);
      const drawn = await ring(el, '::before');
      say(`the ring on ${id}`, drawn);
      expect(drawn).toMatchObject({ holding: true, time: `${time - ringDelay}ms`, position: 'absolute', top: '-3px', left: '-3px', padding: '2px', radius, animation: 'nurvus-button-hold' });
      await page.waitForTimeout(time - ringDelay);
      await page.mouse.up();
      await page.waitForTimeout(100);
    }
    expect(await log(page)).toEqual(['hold:own', 'hold:button']);
    await own.click();
    await page.locator('#button').click();
    expect(await log(page)).toEqual(['hold:own', 'hold:button', 'click:own', 'click:button']);
  });

  test(`${name}: reduced motion: the ring is whole at once; a right click keeps the browser's menu on a link row only`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(url);
    const reminders = row(page, 'Reminders');
    const [x, y] = await middle(reminders);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.waitForTimeout(ringDelay + 100);
    expect(await ring(reminders, '::after')).toMatchObject({ holding: true, animation: 'none', sweep: '100%' });
    await page.mouse.up();
    await page.waitForTimeout(100);

    // Whether each element let the browser's own menu open, on a mouse's right click.
    await page.evaluate(() => { window.menus = {}; document.addEventListener('contextmenu', (e) => { window.menus[e.target.closest('.menu-item, #own, #button').textContent] = !e.defaultPrevented; e.preventDefault(); }); });
    for (const el of [reminders, row(page, 'Sync'), page.locator('#own'), page.locator('#button')]) await el.click({ button: 'right' });
    expect(await page.evaluate(() => window.menus)).toEqual({ Reminders: true, Sync: false, Own: false, Add: false });
  });
}

test('respawn: watchHold gives back a function that takes the hold off again', async ({ page }) => {
  await page.goto(PAGES.respawn);
  const own = page.locator('#own');
  await page.evaluate(() => window.unwatch());
  await expect(own).not.toHaveAttribute('data-hold', '');
  await hold(page, own, time + 150);
  // Not held any more, so the press that ends is a click.
  expect(await log(page)).toEqual(['click:own']);
});
