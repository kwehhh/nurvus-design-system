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

/**
 * A twin for a motion that has no old, slow way to put back: the page held up on purpose for `ms` at the `nth` event
 * of `type` (a busy loop in a listener, once). The check must see it, so a pass means it can see a wait during that
 * motion in that browser, not that it is blind.
 */
export async function holdUpOnce(page, type, nth = 5, ms = 120) {
  await page.evaluate(([t, n, wait]) => {
    let seen = 0;
    const on = () => {
      seen += 1;
      if (seen < n) return;
      window.removeEventListener(t, on, true);
      const end = performance.now() + wait;
      while (performance.now() < end) { /* held up on purpose */ }
    };
    window.addEventListener(t, on, true);
  }, [type, nth, ms]);
}

/**
 * Huge pictures (over 16 million px, or a side over 16,384) drawn at least 8 times smaller than they are, without a
 * layer of their own (will-change transform or opacity): each new frame may draw them again from the full picture
 * (Image Diff's divider froze 57–133 ms from two of them, 22 Dec 2026). Pictures hidden or not drawn don't count.
 */
export function hugeShownSmall(page) {
  return page.evaluate(() => [...document.images].filter((i) => {
    const r = i.getBoundingClientRect();
    const cs = getComputedStyle(i);
    const huge = Math.max(i.naturalWidth, i.naturalHeight) > 16384 || i.naturalWidth * i.naturalHeight > 16e6;
    const drawn = r.width > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0;
    return huge && drawn && i.naturalWidth / r.width >= 8 && !/transform|opacity/.test(cs.willChange);
  }).map((i) => `${i.className || i.localName} ${i.naturalWidth}×${i.naturalHeight} drawn ${Math.round(i.getBoundingClientRect().width)} wide`));
}
