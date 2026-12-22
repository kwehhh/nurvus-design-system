// What every stress test shares: `test` fails on any error on the page, browser notices included ("ResizeObserver loop
// completed with undelivered notifications" is a design fault to fix, not noise); watchFrames times the page while
// something happens; BUDGET is the most any frame or timer may wait.
import { test as base, expect } from '@playwright/test';

export { expect };

/** ms: three frames missed at 60 Hz. A person sees a stall from about here. */
export const BUDGET = 50;

export const test = base.extend({
  errors: [async ({ page }, use) => {
    const seen = [];
    const allowed = [/favicon/];
    page.on('pageerror', (e) => seen.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') seen.push(m.text()); });
    await use({ seen, allow: (re) => allowed.push(re) });
    expect(seen.filter((e) => !allowed.some((re) => re.test(e))), 'errors on the page').toEqual([]);
  }, { auto: true }],
});

/**
 * Starts timing the page: every frame (requestAnimationFrame) and a timer that asks to run every 4 ms (it waits when the
 * page's own code is held up, so clicks and keys would too). Returns stop(): the longest of each, in ms, and the frames
 * over BUDGET.
 */
export async function watchFrames(page) {
  await page.evaluate(() => {
    const w = { frames: [], timers: [], on: true };
    window.__watch = w;
    let lastFrame = performance.now();
    let lastTimer = lastFrame;
    const frame = () => { const t = performance.now(); w.frames.push(t - lastFrame); lastFrame = t; if (w.on) requestAnimationFrame(frame); };
    const timer = () => { const t = performance.now(); w.timers.push(t - lastTimer); lastTimer = t; if (w.on) setTimeout(timer, 4); };
    requestAnimationFrame(frame);
    setTimeout(timer, 4);
  });
  return () => page.evaluate((budget) => {
    const w = window.__watch;
    w.on = false;
    const most = (a) => Math.round(Math.max(0, ...a));
    return { frame: most(w.frames), timer: most(w.timers), frames: w.frames.length, over: w.frames.filter((g) => g > budget).map(Math.round) };
  }, BUDGET);
}

/** Notes a measurement in the report beside the test. */
export function note(info, type, description) {
  info.annotations.push({ type, description });
}
