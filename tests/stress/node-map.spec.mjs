// NodeMap with many nodes, in a narrow window and a wide one: the page stays as wide as the window and its own code
// is never held up while 2,000 nodes settle (the sums run a slice a frame); nothing is drawn while the map is still;
// the drift stops off the screen and with less motion asked for; one Tab stop whose arrows reach a node, read it out
// and open it; a press, a drag, the wheel and Fit; a Panel that only the window bounds. In every engine: how a canvas
// is sized, what a pointer and a wheel report and when a frame comes differ between them.
// The comparison lays the whole map out in one go before it is shown (the plain way, with no slices) and expects the
// page to be held, so a pass means the check can see it.
import { test, expect, watchFrames, note, BUDGET } from '../support/test.mjs';

async function open(page, query, width, height = 760) {
  if (width) await page.setViewportSize({ width, height });
  await page.goto(`/pages/node-map.html?${query}`);
  await page.waitForFunction(() => typeof window.read === 'function' && window.read().settled && window.read().drawn > 0);
  return page.evaluate(() => window.read());
}
const read = (page) => page.evaluate(() => window.read());
const frames = (page, n = 3) => page.evaluate((count) => new Promise((done) => { let left = count; const go = () => { left -= 1; if (left <= 0) done(); else requestAnimationFrame(go); }; requestAnimationFrame(go); }), n);
/** The stage has the focus as the keyboard gives it, on a node. */
async function byKeys(page) {
  await page.locator('.node-map-stage').focus();
  // A focus from script shows the keyboard's ring in some engines and not in others: the first arrow shows it in all,
  // on the node the keyboard starts from (the current one).
  await frames(page, 3);
  if ((await read(page)).node === null) await page.keyboard.press('ArrowRight');
  await page.waitForFunction(() => window.read().node !== null);
  await page.waitForFunction(() => !window.read().running);
  return read(page);
}

test.setTimeout(120_000);

for (const width of [320, 390, 1440]) {
  test(`${width} wide: 60 nodes leave the page as wide as the window, the canvas fills the stage, every title is drawn`, async ({ page }) => {
    const at = await open(page, 'count=60&drift=0', width);
    expect(at.page, 'the page is no wider than the window').toBeLessThanOrEqual(at.window);
    expect(at.stage, 'the stage is the map less its home\'s 16 at each side, 360 tall').toEqual([width - 32, 360]);
    expect(at.canvas[2], 'the canvas is as wide as the stage').toBe(width - 32);
    expect(at.canvas[0], 'and holds a px for each of the screen\'s').toBe(Math.round((width - 32) * at.ratio));
    expect(at.nodes).toBe(60);
    expect(at.role).toBe('img');
    expect(at.label).toContain('Map of 60 notes');
    // Every title of a small map, less any that would lie over another.
    expect(at.titles, 'titles drawn').toBeGreaterThan(width < 640 ? 8 : 40);
    expect(at.titles).toBeLessThanOrEqual(60);
    expect(at.buttons, 'still: no Pause').toBe('Zoom Out | Zoom In | Fit');
  });
}

test('nothing is drawn while the map is still; with a drift it is drawn every frame', async ({ page }) => {
  const still = await open(page, 'count=60&drift=0', 1440);
  await page.waitForFunction(() => !window.read().running);
  const from = (await read(page)).drawn;
  await page.waitForTimeout(600);
  const after = await read(page);
  expect(after.drawn, 'no frame drawn in 0.6 s').toBe(from);
  expect(after.running).toBe(false);
  expect(still.buttons).not.toContain('Pause');
  // The comparison: the same map drifting is drawn again and again, so the count above can see a drawing.
  const moving = await open(page, 'count=60', 1440);
  await page.waitForTimeout(600);
  const later = await read(page);
  expect(later.drawn - moving.drawn, 'frames drawn in 0.6 s of drift').toBeGreaterThan(10);
  expect(later.running).toBe(true);
  expect(later.buttons).toBe('Pause | Zoom Out | Zoom In | Fit');
});

test('Pause stops the drift and Play starts it; off the screen it stops by itself', async ({ page }) => {
  await open(page, 'count=60', 1440);
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.waitForFunction(() => !window.read().running);
  const paused = await read(page);
  expect(paused.buttons).toBe('Play | Zoom Out | Zoom In | Fit');
  await page.waitForTimeout(400);
  expect((await read(page)).drawn).toBe(paused.drawn);
  await page.getByRole('button', { name: 'Play' }).click();
  await page.waitForFunction(() => window.read().running);
  // Scrolled out of sight: no frame is drawn for it.
  await page.mouse.move(2, 2);
  await page.evaluate(() => window.scrollTo(0, 1200));
  await page.waitForFunction(() => !window.read().running);
  const off = (await read(page)).drawn;
  await page.waitForTimeout(400);
  expect((await read(page)).drawn, 'no frame drawn off the screen').toBe(off);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForFunction(() => window.read().running);
});

test('less motion asked for: one still picture, drawn settled, and no Pause', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const at = await open(page, 'count=500&drift=1&pointer=1', 1440);
  await page.waitForFunction(() => !window.read().running);
  const from = (await read(page)).drawn;
  await page.mouse.move(400, 200);
  await page.mouse.move(500, 240, { steps: 5 });
  await page.waitForTimeout(400);
  const after = await read(page);
  expect(after.running).toBe(false);
  // The pointer over a node draws its title once; nothing goes on moving.
  expect(after.drawn - from, 'frames drawn by a pointer passing over').toBeLessThanOrEqual(8);
  expect(at.buttons).toBe('Zoom Out | Zoom In | Fit');
});

test('one Tab stop: an arrow goes to a node and reads it out, Enter opens it, + and - zoom, 0 fits', async ({ page, isMobile, browserName }) => {
  test.skip(isMobile, 'a phone has no keyboard');
  await open(page, 'count=60&drift=0', 1440);
  const on = await byKeys(page);
  expect(on.focus).toBe('stage');
  // The first arrow lands on the current node; the live line says it.
  expect(on.node).toBe('n0');
  expect(on.live).toBe('Note 1');
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(() => window.read().node !== 'n0');
  const next = await read(page);
  expect(next.live).toBe(`Note ${Number(next.node.slice(1)) + 1}`);
  expect(next.at[0], 'the node to the right is to the right').toBeGreaterThan(on.at[0]);
  await page.keyboard.press('ArrowLeft');
  await page.waitForFunction(() => window.read().node === 'n0');
  await page.keyboard.press('Enter');
  expect(await page.evaluate(() => window.opened)).toEqual(['n0']);
  const fit = (await read(page)).zoom;
  await page.keyboard.press('+');
  await page.waitForFunction((z) => window.read().zoom > z && !window.read().running, fit);
  const close = await read(page);
  expect(close.zoom, 'a step is 1.5 times').toBe(Math.min(400, Math.round(fit * 1.5)));
  // It zooms about the node the keyboard is on: the node stays where it was.
  expect(Math.abs(close.at[0] - on.at[0])).toBeLessThanOrEqual(1);
  expect(Math.abs(close.at[1] - on.at[1])).toBeLessThanOrEqual(1);
  await page.keyboard.press('-');
  await page.keyboard.press('-');
  await page.waitForFunction((z) => window.read().zoom < z && !window.read().running, fit);
  await page.keyboard.press('0');
  await page.waitForFunction((z) => window.read().zoom === z && !window.read().running, fit);
  // The buttons follow in the Tab order (Safari reaches a button with Option and Tab, unless its owner set it otherwise).
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  expect((await read(page)).focus).toBe('Zoom Out');
});

test('a press on a node opens it; a drag moves the map; the wheel zooms about the pointer; Fit puts it back', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a mouse: a finger has its own test');
  await open(page, 'count=60&drift=0&pointer=0', 1440);
  const on = await byKeys(page);
  await page.mouse.click(on.at[0], on.at[1]);
  expect(await page.evaluate(() => window.opened)).toEqual([on.node]);
  // A press on an empty spot opens nothing.
  await page.mouse.click(20, 20);
  expect(await page.evaluate(() => window.opened)).toEqual([on.node]);
  await page.mouse.move(700, 200);
  await page.mouse.down();
  await page.mouse.move(760, 230, { steps: 6 });
  await page.mouse.up();
  await page.waitForFunction(() => !window.read().running);
  const moved = await read(page);
  expect([moved.at[0] - on.at[0], moved.at[1] - on.at[1]], 'the node moved with the drag').toEqual([60, 30]);
  expect(await page.evaluate(() => window.opened), 'a drag is not a press').toEqual([on.node]);
  await page.mouse.move(moved.at[0], moved.at[1]);
  await page.mouse.wheel(0, -200);
  await page.waitForFunction((z) => window.read().zoom > z && !window.read().running, moved.zoom);
  const zoomed = await read(page);
  expect(Math.abs(zoomed.at[0] - moved.at[0]), 'the node under the pointer stays under it').toBeLessThanOrEqual(1);
  expect(Math.abs(zoomed.at[1] - moved.at[1])).toBeLessThanOrEqual(1);
  await page.getByRole('button', { name: 'Fit' }).click();
  await page.waitForFunction((z) => window.read().zoom === z && !window.read().running, on.zoom);
  const back = await read(page);
  expect(Math.abs(back.at[0] - on.at[0])).toBeLessThanOrEqual(1);
  expect(Math.abs(back.at[1] - on.at[1])).toBeLessThanOrEqual(1);
});

test('the pointer moves the nodes near it a little, not the one under it, and they go back when it leaves', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a finger does not hover');
  await open(page, 'count=60&drift=0&pointer=1', 1440);
  const on = await byKeys(page);
  // Half way out of the 120 round the pointer: the node is pushed away, 24 at the most.
  await page.mouse.move(on.at[0] - 60, on.at[1]);
  await page.waitForFunction(() => !window.read().running);
  const pushed = await read(page);
  expect(pushed.at[0] - on.at[0], 'pushed away from the pointer').toBeGreaterThanOrEqual(20);
  expect(pushed.at[0] - on.at[0]).toBeLessThanOrEqual(24);
  // The pointer on the node itself: it holds still, so it can be pressed.
  await page.mouse.move(on.at[0], on.at[1]);
  await page.waitForFunction(() => !window.read().running);
  const under = await read(page);
  expect(Math.abs(under.at[0] - on.at[0])).toBeLessThanOrEqual(1);
  await page.mouse.move(2, 2);
  await page.waitForFunction(() => !window.read().running);
  expect((await read(page)).at).toEqual(on.at);
});

test('under a finger: a tap within 22 of a dot opens it, and the map answers no pointer', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'a mouse has its own test');
  const at = await open(page, 'count=12&drift=0&pointer=1');
  expect(at.page).toBeLessThanOrEqual(at.window);
  // A phone has no keyboard, so the node is found by the keys' own way in.
  const on = await byKeys(page);
  await page.touchscreen.tap(on.at[0] + 14, on.at[1] + 10);
  expect(await page.evaluate(() => window.opened)).toEqual([on.node]);
  await page.waitForFunction(() => !window.read().running);
  expect((await read(page)).at, 'nothing was pushed').toEqual(on.at);
});

for (const width of [320, 1440]) {
  test(`${width} wide: a pressed node's Panel is inside the window, named by its node; Escape hands the focus back`, async ({ page, isMobile }) => {
    test.skip(isMobile && width > 400, 'a phone is narrow');
    await open(page, 'count=60&drift=0&panel=1', isMobile ? undefined : width);
    await byKeys(page);
    // To the node furthest right: its Panel has the least room.
    for (let i = 0; i < 12; i += 1) await page.keyboard.press('ArrowRight');
    await page.waitForFunction(() => !window.read().running);
    const on = await read(page);
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.read().panel !== null);
    const shown = await read(page);
    expect(shown.panel.title).toBe(shown.live);
    expect(shown.panel.left, 'the window bounds it: 8 from its side').toBeGreaterThanOrEqual(8);
    expect(shown.panel.right).toBeLessThanOrEqual(shown.window - 8);
    expect(shown.panel.bottom).toBeLessThanOrEqual(shown.windowHeight - 8);
    expect(shown.focus, 'opened with a key: the focus is in it').toBe('open');
    expect(await page.evaluate(() => window.opened), 'the Panel opened, not the node').toEqual([]);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => window.read().panel === null);
    const closed = await read(page);
    expect(closed.focus).toBe('stage');
    expect(closed.node).toBe(on.node);
    // Its own button opens the node and closes it.
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.read().panel !== null);
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.read().panel === null);
    expect(await page.evaluate(() => window.opened)).toEqual([on.node]);
  });
}

test('500 nodes as cards: 60 titles at the most, settled within a second, and the page is not held up', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/pages/node-map.html?count=500&style=card&height=700');
  await page.waitForFunction(() => typeof window.read === 'function');
  const watch = await watchFrames(page);
  await page.waitForFunction(() => window.read().settled);
  await page.waitForTimeout(500);
  const seen = await watch();
  const at = await read(page);
  note(info, 'measured', `settled in ${at.settledIn} ms; longest: frame ${seen.frame} ms, timer ${seen.timer} ms, over ${seen.frames} frames; ${at.titles} titles at ${at.zoom}%`);
  expect(at.titles).toBeLessThanOrEqual(60);
  expect(at.settledIn, '500 nodes settle within a second').toBeLessThanOrEqual(1000);
  expect(seen.timer, 'the page\'s own code is never held up').toBeLessThanOrEqual(BUDGET);
});

test('2,000 nodes: settled within 2 s with the page never held up, then drifting without a slow frame', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/pages/node-map.html?count=2000&height=700');
  await page.waitForFunction(() => typeof window.read === 'function');
  const settling = await watchFrames(page);
  await page.waitForFunction(() => window.read().settled, null, { timeout: 30_000 });
  const first = await settling();
  const at = await read(page);
  expect(at.nodes).toBe(2000);
  expect(at.titles, 'at Fit a map this big is dots alone, or 40 titles at the most').toBeLessThanOrEqual(40);
  expect(first.timer, 'the page\'s own code is never held up while it settles').toBeLessThanOrEqual(BUDGET);
  expect(at.settledIn, '2,000 nodes settle within 2 s').toBeLessThanOrEqual(2000);
  // Drifting, with the pointer moving over it: 2,000 dots and their links drawn every frame.
  await page.waitForTimeout(300);
  const drifting = await watchFrames(page);
  const from = at.drawn;
  for (let i = 0; i < 20; i += 1) { await page.mouse.move(300 + i * 30, 200 + i * 12); await frames(page, 2); }
  await page.waitForTimeout(1000);
  const seen = await drifting();
  const after = await read(page);
  note(info, 'measured', `settled in ${at.settledIn} ms (longest timer wait ${first.timer} ms); drifting: ${after.drawn - from} frames drawn, longest frame ${seen.frame} ms, timer ${seen.timer} ms`);
  expect(after.drawn - from, 'it goes on being drawn').toBeGreaterThan(20);
  expect(seen.timer, 'the page\'s own code is never held up while it drifts').toBeLessThanOrEqual(BUDGET);
});

test('2,000 saved places: the map opens at once, with nothing to settle', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/pages/node-map.html?count=2000&height=700&places=saved&drift=0');
  await page.waitForFunction(() => typeof window.read === 'function' && window.read().drawn > 0);
  const at = await read(page);
  expect(at.settled).toBe(true);
  expect(at.settledIn, 'no node was placed, so no places were handed out').toBe(null);
  expect(at.loader).toBe(false);
  note(info, 'measured', `${at.nodes} nodes drawn from saved places`);
});

test('the comparison: the whole layout in one go (no slices) holds the page', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/pages/node-map.html?count=2000&height=700&whole=1&drift=0');
  await page.waitForFunction(() => typeof window.read === 'function' && window.read().drawn > 0);
  const at = await read(page);
  expect(at.held, 'the page was held while the sums ran').toBeGreaterThan(BUDGET * 3);
  note(info, 'measured', `the page held for ${at.held} ms`);
});
