// A Tooltip beside its control (placement left and right), for a column of icon buttons such as a narrow sidebar,
// where a tooltip under or over one button covers the next row. The rules are the ones it keeps under and over a
// control, turned a quarter: 8 from the control's side, centred on its height (or its top or bottom edges level); the
// window is its only bound, so it moves along the window's top or foot and takes the opposite side only where the one
// asked for has no room; a box that clips or moves does not cut it or move it. tests/unit/floatFit.test.ts holds the
// sums; here a browser lays it out.
import { test, expect } from '../support/test.mjs';

const GAP = 8;
const PADDING = 8;
// Within a px: the placer writes whole px, and a control or a bubble's words may sit on part of one.
const near = (got, want, what) => { expect(got, what).toBeGreaterThanOrEqual(want - 1); expect(got, what).toBeLessThanOrEqual(want + 1); };

async function open(page, query, size = { width: 900, height: 700 }) {
  await page.setViewportSize(size);
  await page.goto(`/pages/tooltip-beside.html?${query}`);
  await page.waitForFunction(() => typeof window.read === 'function' && window.read().tips.length === 3);
}

/** Shows the tooltip of button `i` with the pointer and reads it once it is whole. */
async function show(page, i) {
  await page.hover(`#b${i}`);
  await page.waitForFunction((n) => window.read().tips[n].opacity === '1', i);
  // One more frame: the follower has nothing left to move.
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  const all = await page.evaluate(() => window.read());
  return { ...all.tips[i], window: all.window, page: all.page };
}

const inside = (tip) => {
  expect(tip.bubble.left, '8 inside the left side').toBeGreaterThanOrEqual(PADDING - 0.5);
  expect(tip.bubble.right, '8 inside the right side').toBeLessThanOrEqual(tip.window.width - PADDING + 0.5);
  expect(tip.bubble.top, '8 inside the top').toBeGreaterThanOrEqual(PADDING - 0.5);
  expect(tip.bubble.bottom, '8 inside the foot').toBeLessThanOrEqual(tip.window.height - PADDING + 0.5);
};
const middle = (b) => (b.top + b.bottom) / 2;

test.setTimeout(60_000);

test('right: each tooltip in the column starts 8 from its button\'s right edge, centred on its height, over no other button', async ({ page }) => {
  await open(page, 'at=left&placement=right');
  const seen = [];
  for (const i of [0, 1, 2]) {
    const tip = await show(page, i);
    expect(tip.side).toBe('right');
    near(tip.bubble.left - tip.control.right, GAP, 'the gap');
    near(middle(tip.bubble), middle(tip.control), 'centred on the button\'s height');
    expect(tip.bubble.left, 'past the whole column').toBeGreaterThanOrEqual(tip.control.right);
    expect(tip.onTop, 'nothing over it').toBe(true);
    inside(tip);
    seen.push(`${i}: ${Math.round(tip.bubble.width)} by ${Math.round(tip.bubble.height)}, ${(tip.bubble.left - tip.control.right).toFixed(2)} from its button`);
  }
  test.info().annotations.push({ type: 'measured', description: seen.join('; ') });
});

test('left: each tooltip ends 8 from its button\'s left edge, centred on its height', async ({ page }) => {
  await open(page, 'at=right&placement=left');
  for (const i of [0, 1, 2]) {
    const tip = await show(page, i);
    expect(tip.side).toBe('left');
    near(tip.control.left - tip.bubble.right, GAP, 'the gap');
    near(middle(tip.bubble), middle(tip.control), 'centred on the button\'s height');
    inside(tip);
  }
});

test('align: start puts the top edges level, end the bottom edges, on either side', async ({ page }) => {
  for (const placement of ['right', 'left']) {
    await open(page, `at=centre&placement=${placement}&align=start`);
    // The middle button's tooltip is on two lines: taller than its button, so the edges tell start from end.
    let tip = await show(page, 1);
    expect(tip.bubble.height, 'two lines').toBeGreaterThan(tip.control.height);
    near(tip.bubble.top, tip.control.top, `${placement}, start: tops level`);
    await open(page, `at=centre&placement=${placement}&align=end`);
    tip = await show(page, 1);
    near(tip.bubble.bottom, tip.control.bottom, `${placement}, end: bottom edges level`);
    expect(tip.side).toBe(placement);
  }
});

test('shift: at the top and the foot of the window it moves along until it is 8 inside, and stays beside its button', async ({ page }) => {
  await open(page, 'at=left&placement=right&down=top');
  let tip = await show(page, 0);
  inside(tip);
  near(tip.bubble.left - tip.control.right, GAP, 'still 8 from its button');
  await open(page, 'at=left&placement=right&down=top&align=end');
  tip = await show(page, 1);
  inside(tip);
  await open(page, 'at=left&placement=right&down=foot&align=start');
  tip = await show(page, 2);
  inside(tip);
  // A window 70 tall: the second button is 45 to 77 down, and its tooltip on two lines, centred on it, would end past
  // the foot. It moves up until it ends 8 inside, and is still beside its button.
  await open(page, 'at=left&placement=right&down=top', { width: 900, height: 70 });
  for (const i of [0, 1]) {
    tip = await show(page, i);
    expect(tip.side).toBe('right');
    near(tip.bubble.left - tip.control.right, GAP, 'still 8 from its button');
    inside(tip);
    expect(tip.page.height, 'the page is no taller for it').toBeLessThanOrEqual(tip.window.height);
  }
  near(tip.bubble.bottom, 70 - PADDING, 'the second ends 8 from the foot');
});

test('flip: it takes the opposite side only where the one asked for has no room', async ({ page }) => {
  await open(page, 'at=right&placement=right');
  let tip = await show(page, 0);
  expect(tip.placement, 'what was asked for is kept on the part').toBe('right');
  expect(tip.side, 'no room at the right: at the left').toBe('left');
  near(tip.control.left - tip.bubble.right, GAP, 'the gap');
  inside(tip);
  await open(page, 'at=left&placement=left');
  tip = await show(page, 0);
  expect(tip.side, 'no room at the left: at the right').toBe('right');
  near(tip.bubble.left - tip.control.right, GAP, 'the gap');
  inside(tip);
  // Room at both sides: the side asked for, whichever it is.
  for (const placement of ['left', 'right']) {
    await open(page, `at=centre&placement=${placement}`);
    expect((await show(page, 0)).side).toBe(placement);
  }
});

test('the window is its only bound: in a card that clips, and in a column with a transform, it lands in the same place, whole', async ({ page }) => {
  for (const [at, placement] of [['left', 'right'], ['right', 'left']]) {
    const places = {};
    for (const box of ['plain', 'clip', 'moved', 'moved-clip']) {
      await open(page, `at=${at}&placement=${placement}&box=${box}`);
      const tip = await show(page, 1);
      // A clipped bubble is not what is at its own middle: the card's edge would be, or nothing.
      if (box === 'plain' || box === 'clip') expect(tip.onTop, `${box}: not cut`).toBe(true);
      expect(tip.bubble.width, `${box}: its size`).toBeGreaterThan(100);
      places[box] = [tip.bubble.left, tip.bubble.top, tip.bubble.right, tip.bubble.bottom].map((n) => Math.round(n * 100) / 100);
    }
    expect(places.clip, `${placement}: the same place in a card that clips`).toEqual(places.plain);
    expect(places.moved, `${placement}: the same place in a column with a transform`).toEqual(places.plain);
  }
});

test('the way in comes across, from the button\'s side, and is off when the device asks for less motion', async ({ page }) => {
  await open(page, 'at=centre&placement=right');
  let all = await page.evaluate(() => window.read());
  // At rest: 4 nearer its button (to the left of where it lands), nothing up or down.
  expect(all.tips[0].fromX).toBe('-0.25rem');
  expect(all.tips[0].fromY).toBe('0px');
  let tip = await show(page, 0);
  expect(tip.transform, 'shown, it is where the placer put it').toBe('none');
  await open(page, 'at=centre&placement=left');
  all = await page.evaluate(() => window.read());
  expect(all.tips[0].fromX).toBe('0.25rem');
  expect(all.tips[0].fromY).toBe('0px');
  // Flipped, the slide follows the side it took, not the one asked for.
  await open(page, 'at=right&placement=right');
  tip = await show(page, 0);
  expect(tip.side).toBe('left');
  expect(tip.fromX).toBe('0.25rem');
  // Under its control, as before: up and down only.
  await page.goto('/pages/float-rest.html?box=plain');
  await page.waitForFunction(() => typeof window.read === 'function');
  const under = await page.evaluate(() => { const s = getComputedStyle(document.querySelector('.tooltip-bubble')); return [s.getPropertyValue('--tooltip-from-x').trim(), s.getPropertyValue('--tooltip-from').trim()]; });
  expect(under).toEqual(['', '-0.25rem']);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 'at=centre&placement=right');
  all = await page.evaluate(() => window.read());
  expect(all.tips[0].transition.split(',').every((t) => parseFloat(t) === 0), 'no transition').toBe(true);
  tip = await show(page, 0);
  near(tip.bubble.left - tip.control.right, GAP, 'it lands in the same place');
});

test('the pointer can cross the gap onto it, from either side', async ({ page }) => {
  for (const [at, placement] of [['centre', 'right'], ['centre', 'left']]) {
    await open(page, `at=${at}&placement=${placement}`);
    const tip = await show(page, 0);
    const y = middle(tip.control);
    const from = placement === 'right' ? tip.control.right - 2 : tip.control.left + 2;
    const to = placement === 'right' ? tip.bubble.left + 6 : tip.bubble.right - 6;
    await page.mouse.move(from, y);
    await page.mouse.move(to, y, { steps: 12 });
    await page.waitForTimeout(250);
    expect((await page.evaluate(() => window.read())).tips[0].opacity, `${placement}: it stays`).toBe('1');
  }
});
