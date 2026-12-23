// ImageViewer, a huge picture opened: while its lighter copy is made (src/imageViewerLight.ts), the page never waits.
// Firefox's worker held the page up 230–250 ms opening the picture's file (22 Dec 2026), so there the page opens it and
// hands it over; the calibration takes that away (the worker's way again) and expects the hold-up back, and the copy
// made either way must be the same to the last px.
import { test, expect, watchFrames, note, BUDGET } from '../support/test.mjs';
import { BIG } from '../support/pictures.mjs';

const STAGE = '.image-viewer-stage';

/** Opens the viewer at `picture` and times the page until its lighter copy is drawn. */
async function openAndTime(page, picture) {
  await page.goto(`/pages/image-viewer.html?pictures=${picture}`);
  await page.waitForFunction(() => window.viewer);
  await page.waitForTimeout(500); // the page at rest first
  const stop = await watchFrames(page);
  await page.evaluate(() => window.viewer.update({ index: 0 }));
  await expect(page.locator(STAGE)).toHaveAttribute('data-light-ready', /.*/);
  await page.waitForTimeout(300); // the copy's first frames
  return stop();
}

/** The lighter copy's px (its size, and a SHA-256 of its pixels). */
function copyPixels(page) {
  return page.evaluate(async () => {
    // The photo's copy: the picture's own <img> again, from its lighter copy (or, with layers, a copy of them).
    const img = document.querySelector('img.image-viewer-copy') || document.querySelector('.image-viewer-copy img');
    const bitmap = await createImageBitmap(await (await fetch(img.src)).blob());
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const g = canvas.getContext('2d');
    g.drawImage(bitmap, 0, 0);
    const sum = await crypto.subtle.digest('SHA-256', g.getImageData(0, 0, bitmap.width, bitmap.height).data);
    return { src: img.src.slice(0, 5), w: bitmap.width, h: bitmap.height, sum: [...new Uint8Array(sum)].map((b) => b.toString(16).padStart(2, '0')).join('') };
  });
}

/** Firefox as if it were not: the worker's own way (the one used before 22 Dec 2026), for the calibrations. */
async function asBefore(page) {
  await page.addInitScript(() => { for (const o of [window, Window.prototype]) { try { delete o.mozInnerScreenX; } catch { /* not there */ } } });
}

for (const [picture, { w, h }] of Object.entries(BIG)) {
  test(`${picture} (${w} × ${h}) opened: no frame or timer waits over ${BUDGET} ms, its lighter copy made and drawn`, async ({ page, browserName }, info) => {
    // Known, 22 Dec 2026, not the copy being made (WebKit makes it in the worker, 18 ms at most): WebKit's page waits
    // 83–206 ms as the huge picture is first drawn and about 60 ms as its copy takes over. Found out since: WebKit opens
    // a picture on the page's own thread when it is in a layer's very first drawing (the viewer and a picture already
    // in the cache appearing together, as here; a bare picture put on a page a moment after its box: 18 ms, with it:
    // 93–95 ms). Opening it first (decode()) made that worse, 124–151 ms. No fix yet; an unexpected pass says it changed.
    test.fail(browserName === 'webkit', 'WebKit waits as a huge picture is first drawn: known, being found out');
    // Chrome, the same, smaller (22 Dec 2026, 10 runs: 37–58 ms): the frame falls while the worker makes the copy, with
    // none of the page's code in it: the full picture's first drawing, before its copy. Held to twice BUDGET so it
    // can't grow unseen, till it is found out with WebKit's.
    const limit = browserName === 'chromium' ? 2 * BUDGET : BUDGET;
    if (limit !== BUDGET) note(info, 'known', `Chrome: the full picture's first drawing, held to ${limit} ms till found out`);
    const t = await openAndTime(page, picture);
    note(info, 'longest', `frame ${t.frame} ms, timer ${t.timer} ms, ${t.frames} frames`);
    const copy = await copyPixels(page);
    expect(copy.src).toBe('blob:');
    expect(copy.w * copy.h).toBeLessThanOrEqual(8_000_000);
    expect(t.frame).toBeLessThanOrEqual(limit);
    expect(t.timer).toBeLessThanOrEqual(limit);
  });

  test(`${picture}: Firefox's copy is the same to the last px as the worker's own way`, async ({ page, browser, browserName }, info) => {
    test.skip(browserName !== 'firefox', 'Firefox only: the others make it the one way');
    await openAndTime(page, picture);
    const now = await copyPixels(page);
    const before = await browser.newPage({ viewport: page.viewportSize() });
    await asBefore(before);
    await openAndTime(before, picture);
    const then = await copyPixels(before);
    await before.close();
    note(info, 'copy', `${now.w} × ${now.h}, sha-256 ${now.sum.slice(0, 12)}…`);
    expect(now).toEqual(then);
  });
}

test('calibration: Firefox made to use the worker\'s own way again, the check sees the hold-up', async ({ page, browserName }, info) => {
  test.skip(browserName !== 'firefox', 'Firefox only: the hold-up is Firefox\'s');
  await asBefore(page);
  const t = await openAndTime(page, 'phone-page');
  expect(await page.evaluate(() => 'mozInnerScreenX' in window), 'the calibration could not take the marker away').toBe(false);
  note(info, 'longest', `frame ${t.frame} ms, timer ${t.timer} ms (the fixed way: under ${BUDGET})`);
  expect(t.frame).toBeGreaterThan(2 * BUDGET);
  expect(t.timer).toBeGreaterThan(2 * BUDGET);
});
