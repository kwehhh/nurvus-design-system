// Anchor and Calendar (React): each makes a new size watcher when what it shows changes (Anchor: its labels and
// links; Calendar: `view`), the way the ImageViewer did when it warned "ResizeObserver loop completed with undelivered
// notifications" (22 Dec 2026). Here what they show and the size of what they watch change together, again and again:
// no warning. The calibration makes a watcher on the page itself that changes a size each time it is told, and expects
// the warning, so a 0 means the check can see one.
import { test, expect } from '../support/test.mjs';

const TIMES = 20;
const loops = (seen) => seen.filter((e) => /ResizeObserver loop/.test(e)).length;

async function toggle(page, url) {
  await page.goto(url);
  await page.waitForFunction(() => window.toggle && document.querySelector('#box').firstElementChild);
  const sizes = new Set();
  for (let i = 0; i < TIMES; i += 1) {
    await page.evaluate(() => window.toggle());
    await page.waitForTimeout(90 + (i % 4) * 17); // at different moments in the frame
    const b = await page.locator('#box > *').first().boundingBox();
    sizes.add(`${Math.round(b.width)} × ${Math.round(b.height)}`);
  }
  return [...sizes];
}

for (const part of ['anchor', 'calendar']) {
  test(`${part}: what it shows and its size changed ${TIMES} times: no ResizeObserver loop`, async ({ page, errors }, info) => {
    errors.allow(/ResizeObserver loop/); // counted below, with the number
    const sizes = await toggle(page, `/pages/size-watchers-react.html?part=${part}`);
    info.annotations.push({ type: 'loops', description: `${loops(errors.seen)} in ${TIMES} changes (sizes: ${sizes.join(', ')})` });
    expect(sizes.length, 'its size changes each time').toBeGreaterThan(1);
    expect(loops(errors.seen)).toBe(0);
  });

  test(`calibration: ${part}, a watcher that changes a size each time it is told: the check sees the loop`, async ({ page, errors }, info) => {
    errors.allow(/ResizeObserver loop/);
    await toggle(page, `/pages/size-watchers-react.html?part=${part}&old-watcher`);
    info.annotations.push({ type: 'loops', description: `${loops(errors.seen)} in ${TIMES} changes` });
    expect(loops(errors.seen)).toBeGreaterThan(0);
  });
}
