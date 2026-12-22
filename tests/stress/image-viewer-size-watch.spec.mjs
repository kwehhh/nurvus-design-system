// ImageViewer (React): its layers changing while the stage changes size, again and again, as Image Diff's Highlight
// does on a phone: no "ResizeObserver loop completed with undelivered notifications". Before 22 Dec 2026 the viewer
// made a new size watcher each time its layers changed, and when one started in the frame the stage got shorter, the
// browser warned (Image Diff on alpha.108, WebKit as an iPhone: 10 of 20 runs). The calibration makes a new watcher at
// each change from the page itself and expects the warning back.
import { test, expect } from '../support/test.mjs';

const TIMES = 20;
test.use({ viewport: { width: 393, height: 659 } }); // a phone's: the row added under the photo takes from the stage

async function toggle(page, url) {
  await page.goto(url);
  await page.waitForFunction(() => { const i = document.querySelector('.image-viewer-stage img'); return window.toggle && i && i.complete && i.naturalWidth > 0; });
  const before = await page.locator('.image-viewer-stage').boundingBox();
  for (let i = 0; i < TIMES; i += 1) {
    await page.evaluate(() => window.toggle());
    await page.waitForTimeout(90 + (i % 4) * 17); // at different moments in the frame
  }
  const after = await page.locator('.image-viewer-stage').boundingBox();
  return { before: Math.round(before.height), after: Math.round(after.height) };
}

const loops = (seen) => seen.filter((e) => /ResizeObserver loop/.test(e)).length;

test(`the layers changed ${TIMES} times as the stage gets shorter and taller: no ResizeObserver loop`, async ({ page, errors }, info) => {
  errors.allow(/ResizeObserver loop/); // counted below, with the number
  const s = await toggle(page, '/pages/image-viewer-react.html');
  info.annotations.push({ type: 'loops', description: `${loops(errors.seen)} in ${TIMES} changes (stage ${s.before} px tall, ${s.after} at the end)` });
  expect(loops(errors.seen)).toBe(0);
});

test('calibration: a new watcher made at each change, as before 22 Dec 2026, the check sees the loop', async ({ page, errors, browserName }, info) => {
  // WebKit gave none on this page in 120 changes, even with a watcher made at each one (Image Diff on alpha.108 as an
  // iPhone did, 10 of 20 runs: timing this page doesn't hit), so it can't show the check sees it there.
  test.skip(browserName === 'webkit', 'WebKit gives no ResizeObserver loop on this page, even the old way');
  errors.allow(/ResizeObserver loop/);
  await toggle(page, '/pages/image-viewer-react.html?old-watcher');
  info.annotations.push({ type: 'loops', description: `${loops(errors.seen)} in ${TIMES} changes` });
  expect(loops(errors.seen)).toBeGreaterThan(0);
});
