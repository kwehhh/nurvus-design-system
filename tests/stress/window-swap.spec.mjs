// One window, a new thing in it (Modal and Sheet, contentKey; src/windowSwap.ts): what a window holds is swapped
// for another thing while the window and the dimmed page behind it stay. In every frame of the swap: one dimmed
// page at its own strength (0.3), never a frame with no content in the window, the box going from the old size to
// the new with no jump, in 0.25s. Afterwards one pane, the keyboard in the new content, and Esc still closes it,
// mid-swap too. The Respawn and the React parts, a Modal and a Sheet, left to right and right to left. The
// comparison: with swap="none" the same check sees no motion at all (one frame to the next, the new size).
import { test, expect, note } from '../support/test.mjs';
import motion from '../../src/styles/motion.json' with { type: 'json' };

const MS = motion.windowSwap.slide.ms;
// React twice: the repo's own (16) and React 18 with createRoot, which batches and renders differently.
const PAGES = { respawn: '/pages/window-swap.html?', react: '/pages/window-swap-react.html?', 'react 18': '/pages/window-swap-react.html?react18&' };
const DIM = 0.3;

async function open(page, url) {
  await page.goto(url);
  await page.locator('#opener').click();
  await expect(page.getByRole('dialog', { name: 'Trip ideas' })).toBeVisible();
  // Open and at rest: its own opening is over.
  await page.waitForTimeout(450);
}

/** Swaps to note `n` and reads every frame until the window has been still for a moment. */
async function swap(page, n, from = 'end', waitMs = MS + 250) {
  return page.evaluate(async ([to, side, wait]) => {
    const stop = window.watch();
    await new Promise((r) => requestAnimationFrame(r));
    window.go(to, side);
    await new Promise((r) => setTimeout(r, wait));
    return stop();
  }, [n, from, waitMs]);
}

const summary = (frames) => {
  const moving = frames.filter((f) => f.swapping);
  return {
    frames: frames.length,
    dimMin: Math.min(...frames.map((f) => f.dim)),
    dimMax: Math.max(...frames.map((f) => f.dim)),
    scrims: Math.max(...frames.map((f) => f.scrims)),
    empty: frames.filter((f) => f.panes === 0 || f.solid < 0.5).length,
    ms: moving.length ? moving[moving.length - 1].t - moving[0].t : 0,
    // The most the box's height changes from one frame to the next, as a share of the whole change.
    jump: (() => {
      const first = frames[0].height; const last = frames[frames.length - 1].height; const whole = Math.abs(last - first) || 1;
      return Math.max(...frames.slice(1).map((f, i) => Math.abs(f.height - frames[i].height))) / whole;
    })(),
    from: { width: frames[0].width, height: frames[0].height },
    to: { width: frames[frames.length - 1].width, height: frames[frames.length - 1].height },
  };
};

test.setTimeout(60_000);

for (const [kind, url] of Object.entries(PAGES)) {
  for (const part of ['modal', 'sheet']) {
    test(`${kind} ${part}: the dimmed page stays, the window is never empty, the box goes from the old size to the new`, async ({ page }, info) => {
      await open(page, `${url}part=${part}`);
      const frames = await swap(page, 1);
      const s = summary(frames);
      note(info, 'swap', `${s.frames} frames, dim ${s.dimMin}..${s.dimMax}, empty ${s.empty}, moving ${s.ms} ms, ${s.from.width}x${s.from.height} -> ${s.to.width}x${s.to.height}, biggest step ${(s.jump * 100).toFixed(0)}%`);
      expect(s.scrims, 'one dimmed page').toBe(1);
      expect(s.dimMin, 'the dimmed page at its strength in every frame').toBeCloseTo(DIM, 3);
      expect(s.dimMax).toBeCloseTo(DIM, 3);
      expect(s.empty, 'frames with no content').toBe(0);
      expect(s.to.height, 'a longer note is a taller window').toBeGreaterThan(s.from.height + 40);
      // No jump: at 60 frames a second a quarter second is 15 frames, and the curve's fastest frame is about a fifth of the way.
      expect(s.jump, 'no step over 45% of the change').toBeLessThan(0.45);
      expect(s.ms, 'about its time').toBeGreaterThan(MS - 80);
      expect(s.ms).toBeLessThan(MS + 120);
      // Afterwards: one pane, the new one, at rest; nothing of the old one left, and no style of the swap's.
      const after = await page.evaluate(() => {
        const box = document.querySelector('.modal-box, .sheet');
        const pane = box.querySelector(':scope > [data-pane="in"]');
        return { panes: box.querySelectorAll(':scope > [data-pane]').length, style: pane.getAttribute('style') || '', boxStyle: box.getAttribute('style') || '', swapping: box.hasAttribute('data-swapping'), name: box.getAttribute('aria-labelledby') && document.getElementById(box.getAttribute('aria-labelledby')).textContent, focus: document.activeElement === box };
      });
      expect(after).toEqual({ panes: 1, style: '', boxStyle: '', swapping: false, name: 'By the lake', focus: true });
    });

    test(`${kind} ${part}: Esc closes it mid-swap, and going back comes from the other side`, async ({ page }) => {
      await open(page, `${url}part=${part}`);
      // Going back: the new content starts on the start side (left, reading left to right).
      const side = await page.evaluate(async () => {
        window.go(1, 'start');
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        const pane = document.querySelector('[data-pane="in"]');
        return new DOMMatrixReadOnly(getComputedStyle(pane).transform).m41;
      });
      expect(side, 'from the start: it comes from the left').toBeLessThan(0);
      await page.keyboard.press('Escape');
      expect(await page.evaluate(() => window.nvCloses)).toBe(1);
      await page.waitForTimeout(700);
      expect(await page.evaluate(() => window.nvClosed), 'onClosed, once').toBe(1);
      await expect(page.getByRole('dialog')).toHaveCount(0);
      expect(await page.evaluate(() => document.querySelectorAll('[data-pane="out"]').length)).toBe(0);
    });
  }

  test(`${kind} modal: a wider window gets there smoothly, and right to left it comes from the other side`, async ({ page, viewport }) => {
    await open(page, `${url}part=modal&rtl`);
    const side = await page.evaluate(async () => {
      window.go(2, 'end');
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      return new DOMMatrixReadOnly(getComputedStyle(document.querySelector('[data-pane="in"]')).transform).m41;
    });
    expect(side, 'the end is the left, right to left').toBeLessThan(0);
    await page.waitForTimeout(MS + 250);
    await page.evaluate(() => window.go(0, 'start'));
    await page.waitForTimeout(MS + 250);
    const frames = await swap(page, 2);
    const widths = frames.map((f) => f.width);
    if (viewport.width > 700) {
      expect(widths[widths.length - 1], 'large is wider than medium').toBeGreaterThan(widths[0] + 100);
      const steps = widths.slice(1).map((w, i) => Math.abs(w - widths[i]));
      expect(Math.max(...steps) / (widths[widths.length - 1] - widths[0]), 'no step over 45% of the change').toBeLessThan(0.45);
    }
    expect(frames.filter((f) => f.panes === 0 || f.solid < 0.5).length).toBe(0);
  });

  test(`${kind} modal: three swaps in a row, each before the last is over, end on the last one with nothing left behind`, async ({ page }) => {
    await open(page, `${url}part=modal`);
    const frames = await page.evaluate(async () => {
      const stop = window.watch();
      for (const n of [1, 2, 0, 1]) { window.go(n, 'end'); await new Promise((r) => setTimeout(r, 90)); }
      await new Promise((r) => setTimeout(r, 600));
      return stop();
    });
    expect(frames.filter((f) => f.panes === 0 || f.solid < 0.5).length, 'frames with no content').toBe(0);
    expect(Math.min(...frames.map((f) => f.dim))).toBeCloseTo(DIM, 3);
    expect(await page.evaluate(() => ({ panes: document.querySelectorAll('[data-pane]').length, title: document.querySelector('.modal-title').textContent }))).toEqual({ panes: 1, title: 'By the lake' });
  });

  test(`${kind} modal: the comparison, swap="none": the new content at once, so the check sees no motion`, async ({ page }) => {
    await open(page, `${url}part=modal&swap=none`);
    const frames = await swap(page, 1);
    expect(frames.filter((f) => f.swapping).length, 'no frame of a swap').toBe(0);
    const heights = [...new Set(frames.map((f) => f.height))];
    expect(heights.length, 'the old height, then the new: nothing between').toBe(2);
    expect(await page.evaluate(() => document.activeElement === document.querySelector('.modal-box')), 'the keyboard is in the window all the same').toBe(true);
  });

  test(`${kind} modal: less motion asked for: the new content at once`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, `${url}part=modal`);
    const frames = await swap(page, 1);
    expect(frames.filter((f) => f.swapping || f.panes > 1).length).toBe(0);
    expect([...new Set(frames.map((f) => f.height))].length).toBe(2);
  });
}

test('react modal: a field the app focused in the new content keeps the keyboard, and the name is said in the live line', async ({ page }) => {
  await open(page, `${PAGES.react}part=modal&focus`);
  await page.evaluate(() => window.go(1, 'end'));
  await page.waitForTimeout(MS + 250);
  expect(await page.evaluate(() => ({ at: document.activeElement.id, said: document.querySelector('.window-live').textContent }))).toEqual({ at: 'in-lake', said: 'By the lake' });
});

test('react modal: the pane that leaves cannot be reached, and keeps what it showed', async ({ page }) => {
  await open(page, `${PAGES.react}part=modal`);
  const mid = await page.evaluate(async () => {
    window.go(1, 'end');
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const out = document.querySelector('[data-pane="out"]');
    return { inert: out.hasAttribute('inert'), hidden: out.getAttribute('aria-hidden'), words: out.querySelector('.modal-title').textContent, ids: out.querySelectorAll('[id]:not(button)').length, titles: document.querySelectorAll('#' + document.querySelector('.modal-box').getAttribute('aria-labelledby')).length };
  });
  expect(mid).toEqual({ inert: true, hidden: 'true', words: 'Trip ideas', ids: 0, titles: 1 });
});
