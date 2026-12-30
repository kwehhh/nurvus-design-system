// CardStrip with more cards than fit, in a narrow window: the page stays as wide as the window (the strip slides
// inside itself), the keyboard's one Tab stop moves along every card and each comes into view with its ring whole,
// Delete hands the focus to the next card, and 200 cards never hold the page up. In every engine: how a box that
// scrolls is measured, where a right-to-left one counts from, and what a focus scrolls into view differ between them.
// The comparison lets the list show what passes its edge (no scrolling, the plain row a strip replaces) and expects
// the page to be wider than the window again, so a pass means the check can see it.
import { test, expect, watchFrames, note, BUDGET } from '../support/test.mjs';

const WIDTHS = [320, 390];
const EACH = 168; // a card and the gap after it (metrics.json: 160 + 8)
const OLD_WAY = '.nurvus.card-strip .card-strip-track { overflow: visible !important; }';

async function open(page, query, width) {
  if (width) await page.setViewportSize({ width, height: 700 });
  await page.goto(`/pages/card-strip.html?${query}`);
  await page.waitForFunction(() => typeof window.read === 'function' && document.querySelector('.card-strip-track'));
  // The arrows are read a frame after it is drawn.
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  return page.evaluate(() => window.read());
}
const read = (page) => page.evaluate(() => window.read());
const settle = (page) => page.waitForTimeout(250);

test.setTimeout(90_000);

for (const width of WIDTHS) {
  for (const bleed of [0, 16]) {
    test(`${width} wide, bleed ${bleed}: 20 cards leave the page as wide as the window, the first card on the content's line`, async ({ page }) => {
      const at = await open(page, `count=20&bleed=${bleed}`, width);
      expect(at.cards).toBe(20);
      expect(at.page, 'the page is no wider than the window').toBeLessThanOrEqual(at.window);
      expect(at.most, 'the strip slides inside itself').toBeGreaterThan(1000);
      expect(at.card[0], 'a card is 160 wide').toBe(160);
      expect(at.between, '8 between cards').toBe(8);
      expect(at.firstLeft, 'the first card rests on the content line, 16 in').toBe(16);
      // What scrolls reaches 4 past the strip for the ring, or as far as the bleed: to the window's edge with 16.
      expect(at.trackLeft, 'what scrolls starts at the bleed').toBe(bleed === 16 ? 0 : 12);
      expect(at.trackRight).toBe(bleed === 16 ? width : width - 12);
      // Slid to its end, the page is still no wider, and the last card rests 16 from the window's side.
      await page.evaluate(() => { const t = document.querySelector('.card-strip-track'); t.scrollLeft = t.scrollWidth; });
      await settle(page);
      const end = await read(page);
      expect(end.page).toBeLessThanOrEqual(end.window);
      expect(end.slid, 'slid to the end').toBeGreaterThanOrEqual(end.most - 1);
    });
  }

  test(`${width} wide, right to left: the first card is at the right, the page no wider, ← goes on`, async ({ page }) => {
    const at = await open(page, 'count=20&dir=rtl', width);
    expect(at.page).toBeLessThanOrEqual(at.window);
    expect(at.firstRight, 'the first card rests on the content line at the right').toBe(width - 16);
    await page.locator('.card-strip-card').first().focus();
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    expect((await read(page)).focus).toBe(2);
    await page.keyboard.press('ArrowRight');
    expect((await read(page)).focus).toBe(1);
    await page.keyboard.press('End');
    await settle(page);
    const end = await read(page);
    expect(end.focus).toBe(19);
    expect(end.ringWhole, 'the last card is in view with its ring whole').toBe(true);
    expect(end.page).toBeLessThanOrEqual(end.window);
  });
}

test('one Tab stop: the arrow keys reach every card, each comes into view with its ring whole, and they stop at the ends', async ({ page, browserName }) => {
  await open(page, 'count=20&after=1', 390);
  await page.locator('.card-strip-card').first().focus();
  for (let i = 1; i < 20; i += 1) {
    await page.keyboard.press('ArrowRight');
    await page.waitForFunction((n) => window.read().focus === n, i);
    await page.waitForFunction(() => window.read().ringWhole === true);
    expect((await read(page)).stops, 'one Tab stop').toBe(1);
  }
  await page.keyboard.press('ArrowRight');
  expect((await read(page)).focus, '→ stops at the last card').toBe(19);
  await page.keyboard.press('Home');
  await page.waitForFunction(() => window.read().focus === 0 && window.read().ringWhole === true);
  await page.keyboard.press('ArrowLeft');
  expect((await read(page)).focus, '← stops at the first card').toBe(0);
  await page.keyboard.press('Enter');
  expect(await page.evaluate(() => window.opened)).toEqual(['c1']);
  // Tab leaves the cards for what follows them, in one press. (Safari's Tab skips buttons unless its "Press Tab to
  // highlight each item" is on; Option+Tab is its key for every control.)
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  expect((await read(page)).focusId).toBe('add');
});

test('Delete and Backspace: the card goes, the focus takes the card in its place, then what follows the cards', async ({ page }) => {
  await open(page, 'count=3&after=1', 390);
  await page.locator('.card-strip-card').nth(1).focus();
  await page.keyboard.press('Delete');
  await page.waitForFunction(() => window.read().cards === 2 && window.read().focus === 1);
  await page.keyboard.press('Backspace');
  await page.waitForFunction(() => window.read().cards === 1 && window.read().focus === 0);
  await page.keyboard.press('Delete');
  await page.waitForFunction(() => window.read().cards === 0 && window.read().focusId === 'add');
  expect(await page.evaluate(() => window.removed)).toEqual(['c2', 'c3', 'c1']);
  expect((await read(page)).page).toBeLessThanOrEqual(390);
});

test('with a mouse: an arrow only at an end that has more, and a press slides whole cards', async ({ page, isMobile }) => {
  test.skip(!!isMobile, 'a finger slides the cards: no arrows are drawn');
  const at = await open(page, 'count=20');
  expect(at.arrows).toBe('- next');
  await page.locator('.card-strip-arrow[data-side="next"] button').click();
  await page.waitForFunction(() => window.read().arrows === 'previous next');
  await page.waitForTimeout(900);
  const on = await read(page);
  expect(on.slid, 'slid by whole cards').toBeGreaterThan(0);
  expect(on.slid % EACH, 'a card rests on the line').toBe(0);
  expect(on.page).toBeLessThanOrEqual(on.window);
  await page.locator('.card-strip-arrow[data-side="previous"] button').click();
  await page.waitForFunction(() => window.read().arrows === '- next');
  // Cards that fit: neither arrow.
  expect((await open(page, 'count=3')).arrows).toBe('- -');
});

test('under a finger: no arrows', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'a mouse has the arrows');
  expect((await open(page, 'count=20')).arrows).toBe('- -');
});

test('200 cards: the keys from one end to the other and back never hold the page up', async ({ page }, info) => {
  await open(page, 'count=200', 390);
  await page.locator('.card-strip-card').first().focus();
  await page.waitForTimeout(300);
  const stop = await watchFrames(page);
  for (let i = 0; i < 40; i += 1) await page.keyboard.press('ArrowRight');
  await page.keyboard.press('End');
  await page.waitForFunction(() => window.read().focus === 199);
  for (let i = 0; i < 20; i += 1) await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Home');
  await page.waitForFunction(() => window.read().focus === 0);
  await page.waitForTimeout(300);
  const seen = await stop();
  note(info, 'measured', `longest: frame ${seen.frame} ms, timer ${seen.timer} ms, over ${seen.frames} frames`);
  expect(seen.timer, 'the page\'s own code is never held up').toBeLessThanOrEqual(BUDGET);
  expect((await read(page)).page).toBeLessThanOrEqual(390);
});

test('the comparison: a row that shows what passes its edge (the old way) makes the page wider than the window', async ({ page }, info) => {
  await page.addInitScript((css) => {
    const add = () => { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); };
    if (document.head) add(); else document.addEventListener('DOMContentLoaded', add);
  }, OLD_WAY);
  const at = await open(page, 'count=20', 390);
  expect(at.page, 'wider than the window, as a plain row is').toBeGreaterThan(at.window + 1000);
  note(info, 'measured', `page ${at.page} wide in a window of ${at.window}`);
});
