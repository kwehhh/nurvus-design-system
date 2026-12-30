// A floating part that is not showing takes no room in the page. A Tooltip's bubble, a Dropdown's popup and a Select's
// list wait in the page, hidden, and a hidden part still counts for how far a page can be slid: beside a control at a
// phone's right edge each made the page wider than the window (a Tooltip inside a box with a transform, which is what
// its "fixed" is then fixed to; a popup and a list anywhere). At rest each is shrunk to nothing (scale: 0) once it
// has left; open, it lands where it always did. The comparison puts the old way back (their size kept at rest) and
// expects the page to be wider again, so a pass means the check can see it.
import { test, expect } from '../support/test.mjs';

const WIDTHS = [320, 390];
const BOXES = ['plain', 'moved']; // the row of controls as it is, and with a transform
const OLD_WAY = '.nurvus .tooltip-bubble, .nurvus .dropdown-popup, .nurvus .select-list { scale: 1 !important; transition: none !important; }';

async function open(page, width, query) {
  await page.setViewportSize({ width, height: 700 });
  await page.goto(`/pages/float-rest.html?${query}`);
  await page.waitForFunction(() => typeof window.read === 'function' && window.read().bubbles.length > 0);
  return page.evaluate(() => window.read());
}

test.setTimeout(60_000);

for (const width of WIDTHS) {
  for (const box of BOXES) {
    test(`${width} wide, ${box} row: three unshown tooltips at the right edge leave the page as wide as the window`, async ({ page }) => {
      const rest = await open(page, width, `box=${box}`);
      expect(rest.page, 'the page is no wider than the window').toBeLessThanOrEqual(rest.window);
      for (const b of rest.bubbles) expect(b.width * b.height, 'an unshown bubble takes no room').toBe(0);
    });

    test(`${width} wide, ${box} row: a closed Dropdown and a closed Select at the right edge leave the page as wide as the window`, async ({ page }) => {
      for (const part of ['dropdown', 'select']) {
        const rest = await open(page, width, `box=${box}&part=${part}`);
        expect(rest.page, `${part}: the page is no wider than the window`).toBeLessThanOrEqual(rest.window);
        expect(rest.bubbles[0].width * rest.bubbles[0].height, `${part}: closed, it takes no room`).toBe(0);
      }
    });
  }

  test(`${width} wide: a tooltip shown in a row with a transform lands inside the window, where it lands in a plain row`, async ({ page }) => {
    const places = {};
    for (const box of BOXES) {
      await open(page, width, `box=${box}`);
      await page.hover('#b2');
      await page.waitForFunction(() => window.read().bubbles[2].opacity === '1');
      const shown = await page.evaluate(() => window.read());
      const b = shown.bubbles[2];
      expect(b.width, 'shown, it is its size').toBeGreaterThan(100);
      // within half a pixel: the placer rounds where a bubble starts, and its width is not a whole number
      expect(b.left, '8 inside the left side').toBeGreaterThanOrEqual(8 - 0.5);
      expect(b.right, '8 inside the right side').toBeLessThanOrEqual(shown.window - 8 + 0.5);
      expect(shown.page, 'the page is no wider with it shown').toBeLessThanOrEqual(shown.window);
      places[box] = [b.left, b.top, b.right, b.bottom].map((n) => Math.round(n * 100) / 100);
      // gone: it fades out at its size first, then takes no room again
      await page.mouse.move(5, 500);
      await page.waitForFunction(() => { const q = window.read().bubbles[2]; return q.opacity === '0' && q.width === 0; });
      expect((await page.evaluate(() => window.read())).page).toBeLessThanOrEqual(shown.window);
    }
    expect(places.moved, 'the same place in both rows').toEqual(places.plain);
  });

  test(`${width} wide: a Dropdown and a Select opened at the right edge are their size, inside the window`, async ({ page }) => {
    for (const [part, trigger] of [['dropdown', '.dropdown-trigger'], ['select', '.select-trigger']]) {
      await open(page, width, `box=moved&part=${part}`);
      await page.locator(trigger).first().click();
      await page.waitForFunction(() => window.read().bubbles[0].opacity === '1');
      const shown = await page.evaluate(() => window.read());
      const b = shown.bubbles[0];
      expect(b.width, `${part}: open, it is its size`).toBeGreaterThan(100);
      expect(b.left, `${part}: 8 inside the left side`).toBeGreaterThanOrEqual(8 - 0.5);
      expect(b.right, `${part}: 8 inside the right side`).toBeLessThanOrEqual(shown.window - 8 + 0.5);
      expect(shown.page, `${part}: the page is no wider with it open`).toBeLessThanOrEqual(shown.window);
    }
  });
}

test('the way out is as it was: a tooltip fades at its size, and only then takes no room', async ({ page }) => {
  await open(page, 390, 'box=moved');
  await page.hover('#b1');
  await page.waitForFunction(() => window.read().bubbles[1].opacity === '1');
  await page.mouse.move(5, 500);
  // sampled every frame until it is at rest: every frame that is still seen (opacity over 0) is at its full size
  const frames = await page.evaluate(() => new Promise((done) => {
    const seen = [];
    const frame = () => {
      const q = window.read().bubbles[1];
      seen.push([Number(q.opacity), Math.round(q.width)]);
      if (q.width === 0 || seen.length > 120) done(seen); else requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }));
  const fading = frames.filter(([opacity, width]) => opacity > 0.02 && width > 0);
  expect(frames[frames.length - 1][1], 'it ends taking no room').toBe(0);
  expect(fading.length, 'frames seen on the way out').toBeGreaterThan(2);
  expect(frames.filter(([opacity, width]) => opacity > 0.02 && width === 0), 'never shrunk while it can still be seen').toEqual([]);
  test.info().annotations.push({ type: 'measured', description: `${fading.length} frames fading at ${fading[0][1]} wide, then nothing` });
});

test('the comparison: with their size kept at rest (the old way), the page is wider than the window again', async ({ page, browserName }) => {
  await page.addInitScript((css) => {
    const add = () => { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); };
    if (document.head) add(); else document.addEventListener('DOMContentLoaded', add);
  }, OLD_WAY);
  const seen = {};
  for (const part of ['dropdown', 'select']) {
    const rest = await open(page, 390, `box=plain&part=${part}`);
    seen[part] = rest.page;
    expect(rest.page, `${part}: wider than the window, as it was`).toBeGreaterThan(rest.window);
  }
  const tips = await open(page, 390, 'box=moved');
  seen.tooltip = tips.page;
  // Its whole width is past the row's corner again, past the window's right side ...
  expect(Math.max(...tips.bubbles.map((b) => b.right)), 'an unshown bubble passes the window').toBeGreaterThan(tips.window);
  // ... which Chrome and Firefox count as page to slide to. Safari's engine does not count this one (measured: 390).
  if (browserName !== 'webkit') expect(tips.page, 'tooltips: wider than the window, as it was').toBeGreaterThan(tips.window);
  test.info().annotations.push({ type: 'measured', description: `page at 390 wide the old way: ${JSON.stringify(seen)}` });
});
