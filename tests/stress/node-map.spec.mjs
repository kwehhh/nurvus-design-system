// NodeMap with many nodes, in a narrow window and a wide one: the page stays as wide as the window and its own code
// is never held up while 2,000 nodes settle (the sums run a slice a frame); nothing is drawn while the map is still;
// the drift stops off the screen and with less motion asked for; one Tab stop whose arrows reach a node, read it out
// and open it; a press, a drag, the wheel and Fit; a Panel that only the window bounds. In every engine: how a canvas
// is sized, what a pointer and a wheel report and when a frame comes differ between them.
// Round two (after the comparison's tests): the part's own defaults move nothing by themselves; a fresh map opens from
// a ball once; the wheel zooms without steps and a map that needs a key says so; what is drawn follows the zoom; nodes
// too near to tell apart are one body with their count; the app's full cards are real elements of which one is live.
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
  // Said on coming to the map, with what Enter does there; an arrow says the node alone.
  expect(on.live).toMatch(/^Note 1(\. Enter opens it)?$/);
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
  // Away from the map while the node rests pushed: it goes back. (Round one left it there: the pointer had to pass over
  // the node first, as below.)
  await page.mouse.move(2, 2);
  await rest(page);
  expect((await read(page)).at, 'back in its place').toEqual(on.at);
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
    expect(shown.live.startsWith(shown.panel.title), 'the live line began with the node the Panel is named by').toBe(true);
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

// ---------------------------------------------------------------------------------------------------------------------
// Round two.

/** The page, quiet: settled, the ball open, nothing easing. */
async function quiet(page, query, width, height = 760) {
  if (width) await page.setViewportSize({ width, height });
  await page.goto(`/pages/node-map.html?${query}`);
  await page.waitForFunction(() => typeof window.read === 'function' && window.read().settled && window.read().drawn > 0 && !window.read().unravel && !window.read().running, null, { timeout: 30_000 });
  return read(page);
}
const rest = (page) => page.waitForFunction(() => !window.read().running);
const middle = (page) => page.evaluate(() => { const box = document.querySelector('.node-map-stage').getBoundingClientRect(); return [Math.round(box.left + box.width / 2), Math.round(box.top + box.height / 2)]; });

test('as it comes: nothing moves by itself, there is no Pause, and it is not drawn again until the pointer is near', async ({ page, isMobile }) => {
  const at = await quiet(page, 'defaults=1&count=60', isMobile ? undefined : 1440);
  expect(at.buttons, 'no drift, so nothing to pause').toBe('Zoom Out | Zoom In | Fit');
  expect(at.page).toBeLessThanOrEqual(at.window);
  await page.waitForTimeout(600);
  const later = await read(page);
  expect(later.drawn, 'no frame drawn in 0.6 s').toBe(at.drawn);
  expect(later.running).toBe(false);
  if (isMobile) return;
  // The pointer near a node: it eases away, 12 at the most, and back when the pointer has gone.
  const on = await byKeys(page);
  await page.mouse.move(on.at[0] - 60, on.at[1]);
  await rest(page);
  const pushed = await read(page);
  expect(pushed.at[0] - on.at[0], 'eased away from the pointer').toBeGreaterThanOrEqual(10);
  expect(pushed.at[0] - on.at[0]).toBeLessThanOrEqual(12);
  await page.mouse.move(2, 2);
  await rest(page);
  expect((await read(page)).at).toEqual(on.at);
});

test('the swell: with a drift the map is drawn every frame and has its Pause; a node moves smoothly, never more than a px a frame', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the same code on a phone; the keys find the node');
  await quiet(page, 'count=60&drift=0.5&swell=1&pointer=0', 1440).catch(() => {});
  await page.waitForFunction(() => window.read().settled);
  expect((await read(page)).buttons).toBe('Pause | Zoom Out | Zoom In | Fit');
  await page.locator('.node-map-stage').focus();
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(() => window.read().node !== null);
  // Where the node is, frame by frame, for a second and a half.
  const path = await page.evaluate(() => new Promise((done) => {
    const out = [];
    const go = () => { const at = document.querySelector('.node-map-anchor').dataset.at.split(',').map(Number); out.push(at); if (out.length < 90) requestAnimationFrame(go); else done(out); };
    requestAnimationFrame(go);
  }));
  let most = 0;
  for (let i = 1; i < path.length; i += 1) most = Math.max(most, Math.abs(path[i][0] - path[i - 1][0]), Math.abs(path[i][1] - path[i - 1][1]));
  expect(most, 'the most a node moves from one frame to the next, in whole px').toBeLessThanOrEqual(1);
  const span = Math.max(...path.map((p) => p[0])) - Math.min(...path.map((p) => p[0])) + Math.max(...path.map((p) => p[1])) - Math.min(...path.map((p) => p[1]));
  expect(span, 'slow: in 1.5 s it has gone a few px at the most').toBeLessThanOrEqual(8);
});

test('a fresh map opens from a ball, once: its dots come in over half a second, it sits for a second and a half and is open in three and a half; a timing of the app\'s own is kept; saved places and less motion have none', async ({ page, isMobile }, info) => {
  if (!isMobile) await page.setViewportSize({ width: 1440, height: 760 });
  await page.goto('/pages/node-map.html?defaults=1&count=60');
  await page.waitForFunction(() => typeof window.read === 'function' && window.read().drawn > 0);
  const from = Date.now();
  const up = await read(page);
  expect(up.unravel, 'the ball is up').toBe(true);
  // While it sits every node is on the ball, in the map's middle (160 across at the most, and a dot's own size).
  await page.waitForTimeout(700);
  const sitting = await read(page);
  expect(sitting.unravel).toBe(true);
  await page.waitForFunction(() => !window.read().unravel);
  const took = Date.now() - from;
  note(info, 'measured', `the ball: open ${took} ms after the first drawing`);
  expect(took, 'not before the ball has come in and sat, and its last node has travelled').toBeGreaterThanOrEqual(3200);
  expect(took, 'open three and a half seconds after the first drawing, and a little for the frames').toBeLessThanOrEqual(4100);
  await rest(page);
  const open = await read(page);
  await page.waitForTimeout(300);
  expect((await read(page)).drawn, 'and then it is still').toBe(open.drawn);
  // A timing of the app's own: no reveal, half a second on the ball, then 500 ms more.
  await page.goto('/pages/node-map.html?defaults=1&count=60&reveal=0&hold=500&stagger=200&travel=300');
  await page.waitForFunction(() => typeof window.read === 'function' && window.read().drawn > 0);
  const quick = Date.now();
  await page.waitForFunction(() => !window.read().unravel);
  expect(Date.now() - quick).toBeGreaterThanOrEqual(800);
  expect(Date.now() - quick).toBeLessThanOrEqual(1600);
  // The same with the reveal as it comes: half a second more.
  await page.goto('/pages/node-map.html?defaults=1&count=60&hold=500&stagger=200&travel=300');
  await page.waitForFunction(() => typeof window.read === 'function' && window.read().drawn > 0);
  const revealed = Date.now();
  await page.waitForFunction(() => !window.read().unravel);
  expect(Date.now() - revealed).toBeGreaterThanOrEqual(1300);
  expect(Date.now() - revealed).toBeLessThanOrEqual(2100);
  // Saved places: the map is simply there.
  await page.goto('/pages/node-map.html?defaults=1&count=60&places=saved');
  await page.waitForFunction(() => typeof window.read === 'function' && window.read().drawn > 0);
  expect((await read(page)).unravel).toBe(false);
  // Less motion: one still picture.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/pages/node-map.html?defaults=1&count=60');
  await page.waitForFunction(() => typeof window.read === 'function' && window.read().settled && window.read().drawn > 0);
  expect((await read(page)).unravel).toBe(false);
});

test('the wheel zooms with no steps, about the pointer; a map that needs a key says so the first time and leaves the page its wheel', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a phone has no wheel: two fingers');
  const at = await quiet(page, 'defaults=1&count=60', 1440);
  const [cx, cy] = await middle(page);
  await page.mouse.move(cx, cy);
  await rest(page);
  // One notch of a mouse wheel: the zoom on each frame until it rests.
  const seen = page.evaluate(() => new Promise((done) => {
    const out = [];
    const go = () => { out.push(Number(document.querySelector('.node-map-stage').dataset.zoom)); if (out.length < 40) requestAnimationFrame(go); else done(out); };
    requestAnimationFrame(go);
  }));
  await page.mouse.wheel(0, -300);
  const zooms = await seen;
  const steps = new Set(zooms.filter((z) => z > at.zoom && z < Math.max(...zooms)));
  expect(Math.max(...zooms), 'it zoomed in').toBeGreaterThan(at.zoom * 1.3);
  expect(steps.size, 'through sizes in between, not in one jump').toBeGreaterThanOrEqual(3);
  expect(await page.evaluate(() => window.scrollY), 'the page did not scroll').toBe(0);
  // With wheelNeedsKey: the page scrolls, the map says what to hold, and Alt with the wheel zooms.
  const keyed = await quiet(page, 'defaults=1&count=60&wheelkey=1', 1440);
  expect(keyed.hint).toBe('');
  await page.mouse.move(cx, cy);
  await page.mouse.wheel(0, 120);
  await page.waitForFunction(() => window.read().hint !== '');
  const told = await read(page);
  expect(told.hint).toBe('Hold Alt and scroll to zoom');
  expect(told.zoom).toBe(keyed.zoom);
  await page.waitForFunction(() => window.scrollY > 0, null, { timeout: 3000 }).catch(() => {});
  expect(await page.evaluate(() => window.scrollY), 'the wheel was the page\'s').toBeGreaterThan(0);
  await page.keyboard.down('Alt');
  await page.mouse.wheel(0, -300);
  await page.keyboard.up('Alt');
  await page.waitForFunction((z) => window.read().zoom > z && !window.read().running, keyed.zoom);
  await page.waitForFunction(() => window.read().hint === '', null, { timeout: 5000 });
});

test('two presses on an empty spot zoom in twice as close about it; one press does not', async ({ page, isMobile }) => {
  // fit=1: the map is at 100%, as it was before a small map went in to fill its room, so twice as close is in reach.
  const at = await quiet(page, 'defaults=1&count=12&height=480&fit=1', isMobile ? undefined : 1440);
  const box = await page.evaluate(() => { const b = document.querySelector('.node-map-stage').getBoundingClientRect(); return [b.left, b.top]; });
  const spot = [box[0] + 12, box[1] + 12];
  const press = () => (isMobile ? page.touchscreen.tap(spot[0], spot[1]) : page.mouse.click(spot[0], spot[1]));
  await press();
  await page.waitForTimeout(500);
  expect((await read(page)).zoom, 'one press: as it was').toBe(at.zoom);
  await press();
  await page.waitForTimeout(80);
  await press();
  await page.waitForFunction((z) => window.read().zoom === z * 2 && !window.read().running, at.zoom);
  expect(await page.evaluate(() => window.opened), 'nothing was opened').toEqual([]);
});

test('what is drawn follows the zoom: dots, titles, small cards, then the app\'s full cards, of which one is live', async ({ page, isMobile, browserName }) => {
  test.skip(isMobile, 'the keys and a wheel');
  const at = await quiet(page, 'defaults=1&count=60&full=1&height=560', 1440);
  expect(at.level, 'at Fit: dots with their titles').toBe(1);
  expect(at.titles).toBeGreaterThan(30);
  expect(at.cards).toEqual([]);
  await byKeys(page);
  await page.keyboard.press('-');
  await page.keyboard.press('-');
  await rest(page);
  const far = await read(page);
  expect(far.level, `at ${far.zoom}%: dots alone`).toBe(0);
  expect(far.titles).toBe(0);
  await page.keyboard.press('0');
  await page.keyboard.press('+');
  await page.keyboard.press('+');
  await rest(page);
  const near = await read(page);
  expect(near.level, `at ${near.zoom}%: small cards`).toBe(2);
  expect(near.cards).toEqual([]);
  await page.keyboard.press('+');
  await page.keyboard.press('+');
  await rest(page);
  const full = await read(page);
  expect(full.level, `at ${full.zoom}%: full cards`).toBe(3);
  expect(full.cardsShown).toBe(1);
  expect(full.cards.length).toBeGreaterThan(0);
  expect(full.cards.length, '12 in the page at the most').toBeLessThanOrEqual(12);
  expect(full.cards.filter((card) => card.active).map((card) => card.id), 'the one the keys are on is the active one').toEqual([full.node]);
  expect(full.cards.filter((card) => !card.inert).length, 'and it alone can be used').toBe(1);
  expect(full.cards[0].box[2], 'a full card is 240 wide').toBe(240);
  // An arrow goes to the nearest note that way, and the view glides until it is in the middle.
  const [cx, cy] = await middle(page);
  const box = await page.evaluate(() => { const b = document.querySelector('.node-map-stage').getBoundingClientRect(); return [b.left, b.top]; });
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction((was) => window.read().node !== was, full.node);
  await rest(page);
  const next = await read(page);
  expect(next.live, 'read out').not.toBe(full.live);
  const active = next.cards.find((card) => card.active);
  expect(active.id).toBe(next.node);
  expect(Math.abs(active.box[0] + box[0] - cx), 'in the middle').toBeLessThanOrEqual(2);
  expect(Math.abs(active.box[1] + box[1] - cy)).toBeLessThanOrEqual(2);
  expect(next.focus, 'the keys are still the map\'s: one Tab stop').toBe('stage');
  // Tab goes into the active card's own button, and to no other card's; it works; Escape hands the keys back.
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  const inside = await read(page);
  expect(inside.focus).toBe(`Use ${next.live}`);
  await page.keyboard.press('Enter');
  expect((await read(page)).used).toEqual([next.node]);
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  expect((await read(page)).focus, 'the next stop is the map\'s own buttons, not another card').toBe('Zoom Out');
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab');
  await page.keyboard.press('Escape');
  const back = await read(page);
  expect(back.focus).toBe('stage');
  expect(back.node).toBe(next.node);
  // The pointer on another card makes that one the active one, and its button answers the first press.
  const other = back.cards.find((card) => !card.active && card.box[0] > 130 && card.box[0] < 1200 && card.box[1] > 80 && card.box[1] < 380);
  if (other) {
    await page.mouse.move(box[0] + other.box[0], box[1] + other.box[1] - other.box[3] / 2 + 6);
    await page.waitForFunction((id) => window.read().cards.some((card) => card.id === id && card.active && !card.inert), other.id);
    await page.locator(`.node-map-card[data-node="${other.id}"] button`).click();
    expect((await read(page)).used).toEqual([next.node, other.id]);
  }
  // Escape steps back out a level at a time: small cards, 100%, Fit; then it is the page's.
  await page.locator('.node-map-stage').focus();
  await page.keyboard.press('Escape');
  await rest(page);
  const one = await read(page);
  expect([one.zoom, one.level]).toEqual([150, 2]);
  expect(one.cards, 'the full cards have left the page').toEqual([]);
  await page.keyboard.press('Escape');
  await rest(page);
  // To 100%, or straight to Fit when Fit is closer than that.
  expect((await read(page)).zoom).toBe(Math.max(100, at.zoom));
  await page.keyboard.press('Escape');
  await rest(page);
  expect((await read(page)).zoom).toBe(at.zoom);
});

test('500 nodes: far out, nodes too near to tell apart are bodies with their count; the keys read "N notes"; Enter opens one where it is, only as far as it takes, the keys on its lead note, and Escape goes back; a press does too', async ({ page, isMobile }) => {
  const toBody = async (query) => {
    const at = await quiet(page, `defaults=1&count=500&height=560${query}`, isMobile ? undefined : 1440);
    expect(at.bodies, 'bodies at Fit').toBeGreaterThan(20);
    // Dots, or dots with titles where an engine's letters let 500 fit at 50%.
    expect(at.level).toBeLessThanOrEqual(1);
    let now = await byKeys(page);
    // To a body of two or three: the arrows go from body to body.
    for (let i = 0; i < 60 && (now.together < 2 || now.together > 3); i += 1) { await page.keyboard.press(i % 2 ? 'ArrowDown' : 'ArrowRight'); await rest(page); now = await read(page); }
    expect(now.together, 'the keys are on a body').toBeGreaterThan(1);
    // Said on coming to the map with what Enter does there; an arrow says the count alone.
    expect(now.live).toMatch(new RegExp(`^${now.together} notes(\\. Enter shows them apart)?$`));
    return { at, now };
  };
  const { at, now } = await toBody('');
  await page.keyboard.press('Enter');
  await page.waitForFunction((z) => window.read().zoom > z && !window.read().running, now.zoom);
  const opened = await read(page);
  expect(opened.together, 'it has opened: the keys are on one note, its lead').toBe(1);
  expect(opened.live, 'and that note is read out, not a count').not.toMatch(/^\d+ notes$/);
  expect(opened.live.length).toBeGreaterThan(0);
  expect(await page.evaluate(() => window.opened), 'opening a body opens no note').toEqual([]);
  // Where it was: the lead is within the body's own spread of where the body stood (round three took it to the middle).
  expect(Math.hypot(opened.at[0] - now.at[0], opened.at[1] - now.at[1]), 'it opened where it was').toBeLessThanOrEqual(40);
  // Only as far as it takes: under twice as close (round three doubled, or more).
  expect(opened.zoom / now.zoom, `from ${now.zoom}% to ${opened.zoom}%`).toBeLessThan(2.05);
  expect(opened.bodies).toBeLessThan(at.bodies + 60);
  // Escape goes back to the view it was opened from, and the keys are on the body again.
  await page.keyboard.press('Escape');
  await page.waitForFunction((z) => window.read().zoom === z && !window.read().running, now.zoom);
  const back = await read(page);
  expect(back.together).toBe(now.together);
  expect(Math.hypot(back.at[0] - now.at[0], back.at[1] - now.at[1])).toBeLessThanOrEqual(1);
  // A press on a body does the same.
  if (isMobile) await page.touchscreen.tap(back.at[0], back.at[1]); else await page.mouse.click(back.at[0], back.at[1]);
  await page.waitForFunction((z) => window.read().zoom > z && !window.read().running, now.zoom);
  const pressed = await read(page);
  expect(pressed.zoom).toBe(opened.zoom);
  expect(await page.evaluate(() => window.opened)).toEqual([]);
  // "middle": its nodes are brought to the middle of the map instead.
  const twin = await toBody('&where=middle');
  await page.keyboard.press('Enter');
  await page.waitForFunction((z) => window.read().zoom > z && !window.read().running, twin.now.zoom);
  const mid = await read(page);
  const centre = await middle(page);
  expect(Math.hypot(mid.at[0] - centre[0], mid.at[1] - centre[1]), 'its nodes are brought to the middle').toBeLessThanOrEqual(40);
  // Less motion asked for: it lands at once.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const calm = await toBody('');
  await page.keyboard.press('Enter');
  await frames(page, 2);
  expect((await read(page)).zoom, 'no easing').toBe(opened.zoom);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
});

test('the bodies do not flicker: resting at any zoom nothing is drawn, and a slow zoom changes the bodies a few times, not every frame', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a wheel');
  const at = await quiet(page, 'defaults=1&count=500&height=560&pointer=0', 1440);
  const [cx, cy] = await middle(page);
  await page.mouse.move(cx, cy);
  // Bodies on each frame while the wheel goes slowly in from Fit to past 200%.
  const seen = page.evaluate(() => new Promise((done) => {
    const out = [];
    const stage = document.querySelector('.node-map-stage');
    const go = () => { out.push(Number(stage.dataset.bodies)); if (out.length < 150) requestAnimationFrame(go); else done(out); };
    requestAnimationFrame(go);
  }));
  for (let i = 0; i < 24; i += 1) { await page.mouse.wheel(0, -50); await frames(page, 4); }
  const bodies = await seen;
  let changes = 0;
  let back = 0;
  for (let i = 1; i < bodies.length; i += 1) { if (bodies[i] !== bodies[i - 1]) changes += 1; if (bodies[i] > bodies[i - 1]) back += 1; }
  expect(changes, 'the grid changed a few times on the way in').toBeGreaterThanOrEqual(1);
  expect(changes).toBeLessThanOrEqual(5);
  await rest(page);
  const end = await read(page);
  expect(end.zoom).toBeGreaterThan(at.zoom * 2);
  expect(end.bodies, 'and far fewer bodies closer in').toBeLessThan(at.bodies / 2);
  await page.waitForTimeout(400);
  expect((await read(page)).drawn, 'at rest nothing is drawn').toBe(end.drawn);
});

// Round three (31 Dec 2026, r87).
test('full cards never lie over each other: one with no room stays a small card until it is chosen', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a phone\'s map is narrower than two cards: one shows at a time, by the same rule');
  await page.setViewportSize({ width: 1440, height: 900 });
  const overlaps = (cards) => { let n = 0; cards.forEach((a, i) => cards.slice(i + 1).forEach((b) => { if (Math.abs(a.box[0] - b.box[0]) < (a.box[2] + b.box[2]) / 2 && Math.abs(a.box[1] - b.box[1]) < (a.box[3] + b.box[3]) / 2) n += 1; })); return n; };
  const close = async (query) => {
    await page.goto(`/pages/node-map.html?defaults=1&count=500&height=700&full=1${query}`);
    await page.waitForFunction(() => typeof window.read === 'function' && window.read().settled && !window.read().unravel, null, { timeout: 30_000 });
    for (let i = 0; i < 14 && (await read(page)).zoom < 400; i += 1) { await page.getByRole('button', { name: 'Zoom In' }).click(); await frames(page, 6); await rest(page); }
    await rest(page);
    return read(page);
  };
  // (Round two showed the 12 nearest the middle, which lay over each other on this map; that choice went in round four.)
  const apart = await close('');
  expect(apart.level).toBe(3);
  expect(apart.cards.length).toBeGreaterThan(1);
  expect(apart.cards.length).toBeLessThanOrEqual(12);
  expect(overlaps(apart.cards), 'no card over another').toBe(0);
  // Moving the map keeps it so, at every stop.
  const box = await page.locator('.node-map-stage').boundingBox();
  for (const [dx, dy] of [[-180, 40], [120, -160], [-60, 220], [260, 90]]) {
    await page.mouse.move(box.x + 20, box.y + 20);
    await page.mouse.down(); await page.mouse.move(box.x + 20 + dx, box.y + 20 + dy, { steps: 6 }); await page.mouse.up();
    await rest(page);
    const now = await read(page);
    expect(overlaps(now.cards), `after a drag of ${dx}, ${dy}`).toBe(0);
    expect(now.cards.filter((c) => !c.inert).length).toBeLessThanOrEqual(1);
  }
  // The arrow keys reach a note that had no room: it becomes the active card, whole, and still none overlap.
  await page.locator('.node-map-stage').focus();
  const seen = new Set();
  for (const key of ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowLeft', 'ArrowUp', 'ArrowRight']) {
    await page.keyboard.press(key);
    await rest(page);
    const now = await read(page);
    seen.add(now.node);
    const active = now.cards.filter((c) => c.active);
    expect(active.map((c) => c.id), 'the note the keys are on is the active card').toEqual([now.node]);
    expect(overlaps(now.cards)).toBe(0);
  }
  expect(seen.size).toBeGreaterThan(2);
  // The map's own buttons stay over the cards, the active one too: drag it under Fit, and Fit is still what is pressed.
  const fit = await page.getByRole('button', { name: 'Fit' }).boundingBox();
  const active = (await read(page)).cards.find((c) => c.active);
  await page.mouse.move(box.x + 20, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(box.x + 20 + (fit.x + fit.width / 2 - box.x - active.box[0]), box.y + 20 + (fit.y + fit.height / 2 - box.y - active.box[1]), { steps: 8 });
  await page.mouse.up();
  await rest(page);
  const under = await read(page);
  const lifted = under.cards.find((c) => c.active);
  expect(lifted && Math.abs(lifted.box[0] - (fit.x + fit.width / 2 - box.x)) < lifted.box[2] / 2 && Math.abs(lifted.box[1] - (fit.y + fit.height / 2 - box.y)) < lifted.box[3] / 2, 'the active card is under Fit (so this check can see it)').toBe(true);
  expect(await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y).closest('.node-map-controls'), [fit.x + fit.width / 2, fit.y + fit.height / 2]), 'Fit is over the active card').toBe(true);
});

test('a dot sized by its links: the press reaches the whole of a big dot, its title sits under it, and a plain dot is as it was', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a finger\'s reach (22) is wider than the biggest dot\'s half');
  await page.setViewportSize({ width: 1440, height: 900 });
  const report = [];
  const press = async (query, away) => {
    // fit=1: dots at 100%, not the small cards a map of 12 now opens as.
    await page.goto(`/pages/node-map.html?defaults=1&count=12&height=600&fit=1${query}`);
    await page.waitForFunction(() => typeof window.read === 'function' && window.read().settled && !window.read().unravel, null, { timeout: 30_000 });
    await rest(page);
    await page.locator('.node-map-stage').focus();
    await page.keyboard.press('ArrowRight');
    await page.waitForFunction(() => window.read().node !== null);
    await rest(page);
    await page.evaluate(() => { window.opened.length = 0; });
    // The pointer comes to the spot first and the map comes to rest (the push has moved what it will), then the press.
    const first = await read(page);
    await page.mouse.move(first.at[0] + away, first.at[1]);
    await frames(page, 30);
    await rest(page);
    const on = await read(page);
    report.push(`${query || 'plain'} ${away}: the dot ${on.at[0] - first.at[0]}, ${on.at[1] - first.at[1]} from where it was`);
    await page.mouse.down(); await page.mouse.up();
    await rest(page);
    return { opened: await page.evaluate(() => window.opened.slice()), node: on.node };
  };
  // With "big" every dot is 32 across. 13 from a dot's middle is inside it (the pointer's push moves the dot a px or
  // so further off, still under its 16), and past a plain dot's reach (12).
  const big = await press('&sizes=big', 13);
  expect(big.opened, `a press inside the big dot opens it (${report.join('; ')})`).toEqual([big.node]);
  const plain = await press('&sizes=0', 13);
  expect(plain.opened, 'the same press on a plain dot is past its reach').toEqual([]);
  const near = await press('&sizes=0', 10);
  expect(near.opened, report.join('; ')).toEqual([near.node]);
});

// Round four (31 Dec 2026, r90).
test('2,000 nodes: opening a body, and Escape back, never hold the page', async ({ page, isMobile }, info) => {
  await quiet(page, 'defaults=1&count=2000&height=700', isMobile ? undefined : 1440, 900);
  let now = await byKeys(page);
  for (let i = 0; i < 60 && now.together < 2; i += 1) { await page.keyboard.press(i % 2 ? 'ArrowDown' : 'ArrowRight'); await rest(page); now = await read(page); }
  expect(now.together).toBeGreaterThan(1);
  const watch = await watchFrames(page);
  await page.keyboard.press('Enter');
  await page.waitForFunction((z) => window.read().zoom > z && !window.read().running, now.zoom);
  const opened = await read(page);
  await page.keyboard.press('Escape');
  await page.waitForFunction((z) => window.read().zoom === z && !window.read().running, now.zoom);
  const seen = await watch();
  note(info, 'measured', `2,000: a body of ${now.together} at ${now.zoom}% opened to ${opened.zoom}% (${opened.together} together) and back: longest frame ${seen.frame} ms, timer ${seen.timer} ms over ${seen.frames} frames`);
  expect(opened.together).toBeLessThan(now.together);
  expect(seen.timer, 'the page\'s own code is never held up').toBeLessThanOrEqual(BUDGET);
});

for (const count of [50, 500, 2000]) {
  test(`${count} nodes as it comes: settled and open in time, then a zoom from Fit to 400% and back without holding the page`, async ({ page, isMobile }, info) => {
    if (!isMobile) await page.setViewportSize({ width: 1440, height: 900 });
    // NODE_MAP_WITH adds to the address, to time a twin of the part beside it: "&sizes=0" (every dot 8) or
    // "&where=middle" (a pressed body brought to the middle).
    await page.goto(`/pages/node-map.html?defaults=1&count=${count}&height=${isMobile ? 480 : 700}&full=1${process.env.NODE_MAP_WITH || ''}`);
    await page.waitForFunction(() => typeof window.read === 'function');
    const from = Date.now();
    const opening = await watchFrames(page);
    await page.waitForFunction(() => window.read().settled && !window.read().unravel, null, { timeout: 30_000 });
    const whole = Date.now() - from;
    const first = await opening();
    await rest(page);
    const at = await read(page);
    expect(at.settledIn, 'the sums').toBeLessThanOrEqual(count > 500 ? 2000 : 1000);
    // The ball sits 1.5 s from when it is first shown, the sums running meanwhile, and its last node is there 1.5 s later.
    expect(whole, 'the ball: three seconds, or the sums and a second and a half when they take longer').toBeLessThanOrEqual(Math.max(3000, at.settledIn + 1500) + 600);
    expect(first.timer, 'the page\'s own code is never held up while it opens').toBeLessThanOrEqual(BUDGET);
    // In to 400% and back out with the buttons (a phone has them too): every level and every grid on the way.
    const zooming = await watchFrames(page);
    // (A phone's Fit is further out, so it takes more presses to reach 400%.)
    let presses = 0;
    for (; presses < 14 && (await read(page)).zoom < 400; presses += 1) { await page.getByRole('button', { name: 'Zoom In' }).click(); await frames(page, 6); await rest(page); }
    await rest(page);
    const close = await read(page);
    for (let i = 0; i < presses; i += 1) { await page.getByRole('button', { name: 'Zoom Out' }).click(); await frames(page, 6); }
    await rest(page);
    const seen = await zooming();
    note(info, 'measured', `${count}: sums ${at.settledIn} ms, open ${whole} ms after the page (longest frame ${first.frame} ms, timer ${first.timer} ms); Fit ${at.zoom}% with ${at.bodies} bodies; zooming to ${close.zoom}% (${close.cards.length} full cards) and back: longest frame ${seen.frame} ms, timer ${seen.timer} ms over ${seen.frames} frames`);
    expect(close.zoom).toBe(400);
    expect(close.level).toBe(3);
    expect(close.cards.length).toBeLessThanOrEqual(12);
    // A zoom keeps to the budget at every size. At 2,000 (with 2,667 links, 1,167 of them dashed) drawing the lines
    // is what takes the time: measured 31 Dec 2026 over five runs an engine, the longest wait was 27 ms in Chrome,
    // 29 in Firefox (which draws a canvas without the graphics card here; 37 with every engine running at once), 17
    // in WebKit. The line was twice the budget while Firefox was once seen waiting 60, before bodies were drawn in
    // one path and whole lines lost their round ends.
    expect(seen.timer, 'the page\'s own code is never held up while it zooms').toBeLessThanOrEqual(BUDGET);
  });
}

// Round five (31 Dec 2026, r91): a small map fills its room, a drag is the map's, a box that selects, a pressed node
// that comes to the middle before it opens, no edge on the card under the pointer, a body that opens a step at a time.
const spotOf = (page, id) => page.evaluate((id) => { const s = document.querySelector('.node-map-stage'); const b = s.getBoundingClientRect(); const at = s.nodeMapSpot(id); return { x: b.left + at[0], y: b.top + at[1], sx: at[0], sy: at[1] }; }, id);
const stageBox = (page) => page.evaluate(() => { const b = document.querySelector('.node-map-stage').getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; });

test('a map of 3 nodes fills its room: the first view and Fit go in to 200%, small cards; fitMax 1 keeps it at 100%', async ({ page, isMobile }) => {
  const at = await quiet(page, 'defaults=1&count=3&height=560', isMobile ? undefined : 1440);
  expect(at.zoom).toBe(200);
  expect(at.level, 'small cards').toBe(2);
  const box = await stageBox(page);
  for (const id of ['n0', 'n1', 'n2']) { const p = await spotOf(page, id); expect(p.sx).toBeGreaterThan(16); expect(p.sx).toBeLessThan(box.w - 16); expect(p.sy).toBeGreaterThan(16); expect(p.sy).toBeLessThan(box.h - 16); }
  // Zoomed out and fitted again: the same.
  await byKeys(page);
  await page.keyboard.press('-');
  await rest(page);
  expect((await read(page)).zoom).toBeLessThan(200);
  await page.keyboard.press('0');
  await page.waitForFunction(() => window.read().zoom === 200 && !window.read().running);
  // Escape at Fit is the page's: there is nothing to step out of.
  const was = await quiet(page, 'defaults=1&count=3&height=560&fit=1', isMobile ? undefined : 1440);
  expect(was.zoom).toBe(100);
  // A map that fills its room anyway is as it was.
  const big = await quiet(page, 'defaults=1&count=500&height=560', isMobile ? undefined : 1440);
  expect(big.zoom).toBeLessThan(100);
});

test('a drag is the map\'s: it moves the map and says so to the page; with dragSelect a box selects, and the map can still be moved', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a box is drawn with a mouse; a finger always moves the map');
  await quiet(page, 'defaults=1&count=60&height=560', 1440);
  expect(await page.evaluate(() => document.querySelector('.node-map-stage').dataset.ownsDrag), 'the mark an app\'s own drag reads').toBe('true');
  // The press still reaches the page (a menu that closes on a press outside it still closes): it is not swallowed.
  await page.evaluate(() => { window.heard = 0; document.addEventListener('pointerdown', () => { window.heard += 1; }); });
  const box = await stageBox(page);
  const drag = async (from, to, keys = {}) => {
    if (keys.hold) await page.keyboard.down(keys.hold);
    await page.mouse.move(from.x, from.y);
    await page.mouse.down({ button: keys.button || 'left' });
    await page.mouse.move((from.x + to.x) / 2, (from.y + to.y) / 2, { steps: 4 });
    await page.mouse.move(to.x, to.y, { steps: 4 });
    const during = await page.evaluate(() => ({ selecting: document.querySelector('.node-map-stage').dataset.selecting, dragging: document.querySelector('.node-map-stage').dataset.dragging }));
    await page.mouse.up({ button: keys.button || 'left' });
    if (keys.hold) await page.keyboard.up(keys.hold);
    await rest(page);
    return during;
  };
  const corner = { x: box.x + 12, y: box.y + 12 };
  const far = { x: box.x + box.w * 0.6, y: box.y + box.h * 0.7 };
  let before = await spotOf(page, 'n0');
  let during = await drag(corner, far);
  let after = await spotOf(page, 'n0');
  expect(during.dragging).toBe('true');
  // (To within a px or two: the engines round the pointer differently.)
  expect(Math.abs(after.x - before.x - (far.x - corner.x)), 'as it comes a drag moves the map').toBeLessThanOrEqual(2);
  expect(await page.evaluate(() => window.heard)).toBeGreaterThan(0);
  expect(await page.evaluate(() => window.selections)).toBe(0);

  // "shift": a plain drag moves the map; with Shift it draws a box and the map stays.
  await quiet(page, 'defaults=1&count=60&height=560&drag=shift', 1440);
  before = await spotOf(page, 'n0');
  during = await drag(corner, far, { hold: 'Shift' });
  after = await spotOf(page, 'n0');
  expect(during.selecting).toBe('true');
  expect(after.x).toBe(before.x);
  const picked = await page.evaluate(() => window.selected);
  expect(picked.length, 'the nodes in the box').toBeGreaterThan(0);
  // Exactly those the box touches: any part of a node's drawn shape in it (a round by its round), not its middle alone.
  const inside = await page.evaluate(([a, b]) => { const s = document.querySelector('.node-map-stage'); const r = s.getBoundingClientRect(); return Array.from({ length: 60 }, (_, i) => `n${i}`).filter((id) => { const p = s.nodeMapSpot(id); const [halfW, halfH, round] = s.nodeMapShape(id); const x = p[0] + r.left; const y = p[1] + r.top; const dx = Math.max(a.x - x, 0, x - b.x); const dy = Math.max(a.y - y, 0, y - b.y); return round ? Math.hypot(dx, dy) <= halfW : dx <= halfW && dy <= halfH; }); }, [corner, far]);
  // And every node whose middle is in the box is one of them.
  const middles = await page.evaluate(([a, b]) => { const s = document.querySelector('.node-map-stage'); const r = s.getBoundingClientRect(); return Array.from({ length: 60 }, (_, i) => `n${i}`).filter((id) => { const p = s.nodeMapSpot(id); const x = p[0] + r.left; const y = p[1] + r.top; return x >= a.x && x <= b.x && y >= a.y && y <= b.y; }); }, [corner, far]);
  middles.forEach((id) => expect(picked, `${id}, whose middle is in the box`).toContain(id));
  expect([...picked].sort()).toEqual([...inside].sort());
  expect((await read(page)).live, 'said to a screen reader').toBe(`${picked.length} selected`);
  // Escape lets go of them, before it does anything else.
  await page.locator('.node-map-stage').focus();
  await page.keyboard.press('Escape');
  expect(await page.evaluate(() => window.selected)).toEqual([]);
  during = await drag(corner, far);
  expect(during.dragging).toBe('true');
  expect((await spotOf(page, 'n0')).x).not.toBe(before.x);

  // "drag": from an empty spot it draws the box; Space held, or the middle button, moves the map.
  await quiet(page, 'defaults=1&count=60&height=560&drag=drag', 1440);
  before = await spotOf(page, 'n0');
  during = await drag(corner, far);
  expect(during.selecting).toBe('true');
  expect((await spotOf(page, 'n0')).x).toBe(before.x);
  expect((await page.evaluate(() => window.selected)).length).toBeGreaterThan(0);
  // A press on an empty spot lets go.
  await page.mouse.click(corner.x, corner.y);
  expect(await page.evaluate(() => window.selected)).toEqual([]);
  await drag(corner, far, { button: 'middle' });
  after = await spotOf(page, 'n0');
  expect(Math.abs(after.x - before.x - (far.x - corner.x)), 'the middle button moves the map').toBeLessThanOrEqual(2);
  await page.locator('.node-map-stage').focus();
  await drag(far, corner, { hold: 'Space' });
  expect(Math.abs((await spotOf(page, 'n0')).x - before.x), 'Space held moves it back').toBeLessThanOrEqual(3);
  expect(await page.evaluate(() => window.opened), 'Space opens nothing here').toEqual([]);
});

test('openOn: a pressed node opens at once with where it is drawn; "arrive" brings it to the middle, a level closer, then opens it; "second" waits for a second press', async ({ page, isMobile }) => {
  const press = async (at) => { if (isMobile) await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y); };
  // As it comes.
  let at = await quiet(page, 'defaults=1&count=60&height=560', isMobile ? undefined : 1440);
  test.skip(at.bodies > 0 && isMobile, 'on a phone this map opens with bodies; the node may be inside one');
  let spot = await spotOf(page, 'n7');
  await press(spot);
  await frames(page, 2);
  let told = await page.evaluate(() => window.openedAt);
  expect(told.length).toBe(1);
  expect(told[0].id).toBe('n7');
  expect(told[0].by).toBe('pointer');
  // The rect is round the node, in the window.
  expect(Math.abs(told[0].rect.x + told[0].rect.width / 2 - spot.x)).toBeLessThanOrEqual(13);
  expect(Math.abs(told[0].rect.y + told[0].rect.height / 2 - spot.y)).toBeLessThanOrEqual(13);
  expect(told[0].rect.width).toBeGreaterThan(3);

  // "arrive".
  at = await quiet(page, 'defaults=1&count=60&height=560&open=arrive', isMobile ? undefined : 1440);
  spot = await spotOf(page, 'n7');
  await press(spot);
  expect(await page.evaluate(() => window.opened), 'not yet: it is on its way').toEqual([]);
  await page.waitForFunction(() => window.opened.length === 1);
  told = await page.evaluate(() => window.openedAt);
  const box = await stageBox(page);
  expect(told[0].zoom, 'a level closer').toBeGreaterThan(at.zoom);
  expect(told[0].zoom).toBeGreaterThanOrEqual(at.zoom < 50 ? 50 : 150);
  expect(Math.abs(told[0].rect.x + told[0].rect.width / 2 - (box.x + box.w / 2)), 'opened from the middle of the map').toBeLessThanOrEqual(2);
  expect(Math.abs(told[0].rect.y + told[0].rect.height / 2 - (box.y + box.h / 2))).toBeLessThanOrEqual(2);
  // Enter does the same.
  await rest(page);
  await byKeys(page);
  await page.keyboard.press('ArrowRight');
  await rest(page);
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.opened.length === 2);
  expect((await page.evaluate(() => window.openedAt))[1].by).toBe('key');
  // Less motion asked for: at once.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await quiet(page, 'defaults=1&count=60&height=560&open=arrive', isMobile ? undefined : 1440);
  await press(await spotOf(page, 'n7'));
  await frames(page, 3);
  expect(await page.evaluate(() => window.opened)).toEqual(['n7']);
  await page.emulateMedia({ reducedMotion: 'no-preference' });

  // "second".
  await quiet(page, 'defaults=1&count=60&height=560&open=second', isMobile ? undefined : 1440);
  await press(await spotOf(page, 'n7'));
  await rest(page);
  await frames(page, 2);
  expect(await page.evaluate(() => window.opened), 'the first press only brings it closer').toEqual([]);
  await press(await spotOf(page, 'n7'));
  await frames(page, 2);
  expect(await page.evaluate(() => window.opened)).toEqual(['n7']);
});

test('a full card under the pointer has no edge of its own; the keyboard\'s ring marks the active card', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a finger does not hover');
  await quiet(page, 'defaults=1&count=12&height=560&full=1', 1440);
  await byKeys(page);
  for (let i = 0; i < 8 && (await read(page)).level < 3; i += 1) { await page.keyboard.press('+'); await rest(page); }
  expect((await read(page)).level).toBe(3);
  await page.evaluate(() => document.activeElement.blur());
  await page.waitForFunction(() => document.querySelectorAll('.node-map-card').length > 1);
  const looks = () => page.evaluate(() => [...document.querySelectorAll('.node-map-card')].map((c) => { const s = getComputedStyle(c); const r = c.getBoundingClientRect(); return { active: c.dataset.active === 'true', border: s.borderTopColor, shadow: s.boxShadow, outline: s.outlineStyle, x: r.left + r.width / 2, y: r.top + 12 }; }));
  let cards = await looks();
  const idle = cards.find((c) => !c.active);
  await page.mouse.move(idle.x, idle.y, { steps: 4 });
  await frames(page, 3);
  cards = await looks();
  const over = cards.find((c) => c.active);
  expect(over, 'the card under the pointer is the active one').toBeTruthy();
  expect(over.border, 'its edge is every card\'s').toBe(cards.find((c) => !c.active).border);
  expect(over.shadow).toBe('none');
  expect(over.outline).toBe('none');
  // By keys: the ring.
  await page.mouse.move(2, 2);
  await byKeys(page);
  await page.keyboard.press('ArrowRight');
  await rest(page);
  cards = await looks();
  expect(cards.find((c) => c.active).outline).toBe('solid');
});

test('2,000 nodes: a body opens a step at a time with clusterSteps "double"; a box across the map and a node that arrives never hold the page', async ({ page, isMobile }, info) => {
  await quiet(page, 'defaults=1&count=2000&height=700&steps=double&mark=pulse&drag=drag&open=arrive', isMobile ? undefined : 1440, 900);
  let now = await byKeys(page);
  for (let i = 0; i < 60 && now.together < 2; i += 1) { await page.keyboard.press(i % 2 ? 'ArrowDown' : 'ArrowRight'); await rest(page); now = await read(page); }
  expect(now.together).toBeGreaterThan(1);
  const watch = await watchFrames(page);
  await page.keyboard.press('Enter');
  await page.waitForFunction((z) => window.read().zoom > z && !window.read().running, now.zoom);
  const opened = await read(page);
  expect(opened.zoom / now.zoom, `from ${now.zoom}% to ${opened.zoom}%`).toBeLessThan(2.05);
  await page.keyboard.press('Escape');
  await page.waitForFunction((z) => window.read().zoom === z && !window.read().running, now.zoom);
  let boxed = 'no box (a finger moves the map)';
  if (!isMobile) {
    const box = await stageBox(page);
    await page.mouse.move(box.x + 4, box.y + 4);
    await page.mouse.down();
    for (let i = 1; i <= 24; i += 1) await page.mouse.move(box.x + 4 + (box.w - 8) * i / 24, box.y + 4 + (box.h - 60) * i / 24);
    await page.mouse.up();
    boxed = `a box over the map selected ${(await page.evaluate(() => window.selected)).length}`;
    await page.mouse.click(box.x + 4, box.y + 4);
  }
  // A node that is by itself arrives and opens.
  await page.evaluate(() => document.activeElement.blur());
  await byKeys(page);
  for (let i = 0; i < 80 && (await read(page)).together !== 1; i += 1) { await page.keyboard.press(i % 2 ? 'ArrowUp' : 'ArrowLeft'); await rest(page); }
  const alone = (await read(page)).together === 1;
  if (alone) { await page.keyboard.press('Enter'); await page.waitForFunction(() => window.opened.length === 1); await rest(page); }
  const seen = await watch();
  note(info, 'measured', `2,000: a body of ${now.together} at ${now.zoom}% opened one step to ${opened.zoom}% and back; ${boxed}; ${alone ? `a node arrived and opened at ${(await page.evaluate(() => window.openedAt))[0].zoom}%` : 'no node by itself was reached'}: longest frame ${seen.frame} ms, timer ${seen.timer} ms over ${seen.frames} frames`);
  expect(seen.timer, 'the page\'s own code is never held up').toBeLessThanOrEqual(BUDGET);
});

// Round six: Fit leaves exactly 16; only some nodes shown (focus); the ball every time; the zoom slider; no frame
// round a full card; no ground of its own.
/** The room between what is drawn and the stage's edges: left, top, right, bottom. */
const gaps = (at) => [at.drawnBox[0], at.drawnBox[1], at.drawnBox[4] - at.drawnBox[2], at.drawnBox[5] - at.drawnBox[3]];
/** True when any drawn thing is nearer than `near` to the controls' box. */
const underControls = (at, near) => {
  for (let i = 6; i < at.drawnBox.length; i += 4) {
    const [l, t, r, b] = at.drawnBox.slice(i, i + 4);
    if (r > at.controls[0] - near && l < at.controls[2] + near && b > at.controls[1] - near && t < at.controls[3] + near) return true;
  }
  return false;
};

for (const [query, name] of [['count=3', '3'], ['islands=1&names=1', '19 in four islands, named'], ['count=60', '60'], ['count=60&places=saved', '60 with saved places (fitted once, as it is made)'], ['count=500', '500']]) {
  test(`Fit and the first view: ${name} nodes leave 16 between what is drawn and the stage on the axis that binds, and stay 16 clear of the controls`, async ({ page, isMobile }, info) => {
    const check = async (at, when) => {
      const g = gaps(at);
      const least = Math.min(...g);
      expect(least, `${when}: nothing nearer the edge than 16 (${g.map((v) => v.toFixed(1)).join(', ')})`).toBeGreaterThanOrEqual(15.4);
      // Under the cap the axis that binds has 16 at one side at least (the other may hold the controls' room); at the cap there is more.
      if (at.zoom < 200) expect(least, `${when}: 16 on the binding axis at ${at.zoom}%`).toBeLessThanOrEqual(16.6);
      expect(underControls(at, 15.4), `${when}: nothing within 16 of the controls`).toBe(false);
      return g;
    };
    const first = await quiet(page, `defaults=1&${query}&height=560`, isMobile ? undefined : 1440);
    const g = await check(first, 'the first view');
    // The keys go round the nodes and the map stays where Fit put it (a node 16 from the edge is on the stage).
    const spot = () => page.evaluate(() => document.querySelector('.node-map-stage').nodeMapSpot('n0').slice(0, 2).map((v) => Math.round(v)));
    const was = await spot();
    await byKeys(page);
    for (const key of ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown']) { await page.keyboard.press(key); await rest(page); }
    expect([(await read(page)).zoom, ...(await spot())], 'the view after the keys').toEqual([first.zoom, ...was]);
    // Move and zoom away, then Fit.
    await page.locator('.node-map-controls button', { hasText: 'Fit' }).focus();
    await page.locator('.node-map-controls button[aria-label="Zoom In"]').click();
    await rest(page);
    await page.locator('.node-map-controls button', { hasText: 'Fit' }).click();
    await page.waitForFunction((z) => window.read().zoom === z && !window.read().running, first.zoom);
    await check(await read(page), 'after Fit');
    note(info, 'measured', `${name}: Fit ${first.zoom}% in ${first.stage.join(' x ')}; left ${g[0].toFixed(1)}, top ${g[1].toFixed(1)}, right ${g[2].toFixed(1)}, bottom ${g[3].toFixed(1)}; controls ${first.controls[2] - first.controls[0]} x ${first.controls[3] - first.controls[1]}`);
  });
}

test('only some nodes: a press on an island\'s name shows that island, fitted; Show All and Escape bring the rest back where they were; it is said', async ({ page, isMobile }, info) => {
  const all = await quiet(page, 'defaults=1&islands=1&names=1&height=560', isMobile ? undefined : 1440);
  expect(all.nodes).toBe(19);
  expect(all.names.map((n) => n.count), 'four islands, the biggest first').toEqual([9, 5, 3, 2]);
  expect(all.buttons).not.toContain('Show All');
  const box = await stageBox(page);
  const name = all.names[1];
  if (isMobile) await page.touchscreen.tap(box.x + name.x, box.y + name.y); else await page.mouse.click(box.x + name.x, box.y + name.y);
  await page.waitForFunction(() => window.read().nodes === 5 && !window.read().running);
  const some = await read(page);
  expect(await page.evaluate(() => window.focused.at(-1)), 'the app is told').toEqual({ ids: ['n9', 'n10', 'n11', 'n12', 'n13'], why: 'island' });
  expect(some.buttons).toContain('Show All');
  expect(some.live).toBe('Showing 5 of 19');
  expect(some.names.length, 'no names while only some are shown').toBe(0);
  const g = gaps(some);
  expect(Math.min(...g), 'fitted to them, 16 at the least').toBeGreaterThanOrEqual(15.4);
  expect(some.zoom).toBeGreaterThan(all.zoom);
  // Escape from the map: every node again, where it was, at the view it was.
  await page.locator('.node-map-stage').focus();
  await page.keyboard.press('Escape');
  await page.waitForFunction((z) => window.read().nodes === 19 && window.read().zoom === z && !window.read().running, all.zoom);
  const back = await read(page);
  expect(back.live).toBe('Showing all 19');
  expect(await page.evaluate(() => window.focused.at(-1))).toEqual({ ids: null, why: 'all' });
  expect(back.drawnBox.slice(0, 4).map(Math.round), 'everything where it was').toEqual(all.drawnBox.slice(0, 4).map(Math.round));
  // The keys: F shows the node the keys are on and what it links to, Shift F its island; Show All brings the rest back.
  await byKeys(page);
  const on = (await read(page)).node;
  await page.keyboard.press('f');
  await page.waitForFunction(() => window.focused.length === 3 && !window.read().running);
  const near = await page.evaluate(() => window.focused.at(-1));
  expect(near.why).toBe('node');
  expect(near.ids[0]).toBe(on);
  await page.waitForFunction((n) => window.read().nodes === n, near.ids.length);
  await page.locator('.node-map-controls button', { hasText: 'Show All' }).click();
  await page.waitForFunction(() => window.read().nodes === 19 && !window.read().running);
  await byKeys(page);
  // An arrow, so the ring is shown whatever the engine does with a focus from script.
  await page.keyboard.press('ArrowLeft');
  await rest(page);
  const on2 = (await read(page)).node;
  await page.keyboard.press('Shift+F');
  await page.waitForFunction(() => window.focused.at(-1) && window.focused.at(-1).why === 'island' && window.focused.length === 5 && !window.read().running);
  expect((await page.evaluate(() => window.focused.at(-1))).ids).toContain(on2);
  note(info, 'measured', `island of 5 of 19: ${all.zoom}% to ${some.zoom}%, gaps ${g.map((v) => v.toFixed(0)).join(', ')}; F on ${on} showed ${near.ids.length}`);
});

test('only some nodes, the others dimmed: they stay drawn, say nothing and take no press; the Focus control shows a node and what it links to', async ({ page, isMobile }) => {
  test.skip(!!isMobile, 'the control comes under a pointer or the keys: the keys are checked above');
  const all = await quiet(page, 'defaults=1&islands=1&control=1&others=dim&height=560', 1440);
  const box = await stageBox(page);
  const hub = await page.evaluate(() => document.querySelector('.node-map-stage').nodeMapSpot('n0'));
  await page.mouse.move(box.x + hub[0], box.y + hub[1]);
  await page.waitForFunction(() => window.read().control !== null);
  const control = (await read(page)).control;
  await page.mouse.move(box.x + control[0], box.y + control[1], { steps: 6 });
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForFunction(() => window.read().nodes === 6 && !window.read().running);
  expect(await page.evaluate(() => window.focused.at(-1))).toEqual({ ids: ['n0', 'n1', 'n2', 'n3', 'n4', 'n5'], why: 'node' });
  // A press where a dimmed node is opens nothing.
  const dim = await page.evaluate(() => { const st = document.querySelector('.node-map-stage'); const d = st.nodeMapDrawnBox(); return { box: d, zoom: Number(st.dataset.zoom) }; });
  const before = (await page.evaluate(() => window.opened)).length;
  await page.mouse.click(box.x + 8, box.y + 8);
  expect((await page.evaluate(() => window.opened)).length).toBe(before);
  expect((await read(page)).nodes, 'a press on an empty spot keeps what is shown').toBe(6);
  expect(dim.zoom).toBeGreaterThanOrEqual(all.zoom);
});

test('the ball: asked for "always" it plays over saved places and again when the map is shown again; replay plays it in place; never with less motion', async ({ page, isMobile }, info) => {
  const ball = async () => { await page.waitForFunction(() => window.read().unravel); await frames(page, 4); const at = await read(page); await page.waitForFunction(() => !window.read().unravel && !window.read().running, null, { timeout: 30_000 }); return at; };
  if (!isMobile) await page.setViewportSize({ width: 1440, height: 760 });
  // Saved places and "fresh" (as it comes): no ball.
  await page.goto('/pages/node-map.html?count=60&style=auto&drift=0&pointer=0&unravel=1&places=saved&height=560');
  await page.waitForFunction(() => typeof window.read === 'function' && window.read().settled && window.read().drawn > 0);
  expect((await read(page)).unravel, 'saved places: no ball').toBe(false);
  // replay(): it plays in place, the same element, and the nodes end where they were.
  const was = await read(page);
  await page.evaluate(() => window.replay());
  const again = await ball();
  expect(await page.evaluate(() => document.querySelector('.node-map') === window.map), 'the same map').toBe(true);
  expect((await read(page)).drawnBox.slice(0, 4).map(Math.round)).toEqual(was.drawnBox.slice(0, 4).map(Math.round));
  // Its size: a third of the stage's shorter side (the dots' middles; the front ones reach 2% past it), and a half when asked.
  const across = (at) => Math.max(at.drawnBox[2] - at.drawnBox[0], at.drawnBox[3] - at.drawnBox[1]);
  const short = Math.min(again.stage[0], again.stage[1]);
  expect(across(again), `the ball in a stage ${again.stage.join(' x ')}`).toBeGreaterThan(short / 3 * 0.85);
  expect(across(again)).toBeLessThan(short / 3 * 1.05 + 34);
  // "always": saved places, and it still opens from the ball; and again when its home is shown again.
  await page.goto('/pages/node-map.html?count=60&style=auto&drift=0&pointer=0&unravel=1&when=always&size=0.5&places=saved&height=560');
  const first = await ball();
  expect(across(first)).toBeGreaterThan(short / 2 * 0.85);
  expect(across(first)).toBeLessThan(short / 2 * 1.05 + 34);
  await page.evaluate(() => window.hide(true));
  await frames(page, 4);
  await page.evaluate(() => window.hide(false));
  await ball();
  // Less motion asked for: none, by "always" or by replay().
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/pages/node-map.html?count=60&style=auto&drift=0&pointer=0&unravel=1&when=always&places=saved&height=560');
  await page.waitForFunction(() => typeof window.read === 'function' && window.read().settled && window.read().drawn > 0);
  expect((await read(page)).unravel).toBe(false);
  await page.evaluate(() => window.replay());
  await frames(page, 4);
  expect((await read(page)).unravel, 'less motion: replay plays nothing').toBe(false);
  note(info, 'measured', `the ball: ${Math.round(across(again))} across at a third and ${Math.round(across(first))} at a half, in a stage ${again.stage.join(' x ')}`);
});

test('the zoom slider: between - and +, in step with the zoom, moved by the keys; a map under 480 wide draws neither it nor the percent; zoomSlider false takes it away', async ({ page, isMobile }, info) => {
  const at = await quiet(page, 'defaults=1&count=60&height=560', isMobile ? undefined : 1440);
  if (at.stage[0] < 480) {
    expect(at.narrow).toBe(true);
    expect(at.slider, 'no slider on a narrow map').toBe(null);
    expect(at.buttons).toBe('Zoom Out | Zoom In | Fit');
    // The bar stays in its corner: it begins past the map's middle and is 8 from its end and its bottom.
    expect(at.controls[0], 'the bar leaves the map\'s middle clear').toBeGreaterThan(at.stage[0] / 2);
    expect([at.stage[0] - at.controls[2], at.stage[1] - at.controls[3]]).toEqual([8, 8]);
    note(info, 'measured', `narrow: stage ${at.stage.join(' x ')}, the bar ${at.controls[2] - at.controls[0]} x ${at.controls[3] - at.controls[1]} from ${at.controls[0]}`);
    return;
  }
  expect(at.narrow).toBe(false);
  expect(at.slider.said, 'the percent is the zoom').toBe(`${at.zoom}%`);
  expect(at.slider.text).toBe(`${at.zoom}%`);
  expect(Math.abs(at.slider.value - Math.log2(at.zoom / 100) * 10), 'the slider is where the zoom is').toBeLessThanOrEqual(0.6);
  // The keys move it a step: a fortieth of a doubling (the slider's step, 0.25 of a tenth).
  await page.locator('.node-map-zoom .slider-input').focus();
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction((v) => window.read().slider.value === v && !window.read().running, at.slider.value + 0.25);
  const up = await read(page);
  expect(Math.abs(up.zoom - 100 * 2 ** ((at.slider.value + 0.25) / 10)), `${at.zoom}% to ${up.zoom}%`).toBeLessThanOrEqual(1);
  expect(up.slider.said).toBe(`${up.zoom}%`);
  // + and Fit move the slider.
  await page.locator('.node-map-controls button[aria-label="Zoom In"]').click();
  await rest(page);
  expect((await read(page)).slider.value).toBeGreaterThan(up.slider.value);
  await page.locator('.node-map-controls button', { hasText: 'Fit' }).click();
  await page.waitForFunction((z) => window.read().zoom === z && !window.read().running, at.zoom);
  expect((await read(page)).slider.value).toBe(at.slider.value);
  // The bar: 8 from the corner, its buttons 4 in.
  expect([at.stage[0] - at.controls[2], at.stage[1] - at.controls[3]]).toEqual([8, 8]);
  const off = await quiet(page, 'defaults=1&count=60&height=560&slider=0');
  expect(off.slider).toBe(null);
  note(info, 'measured', `the bar ${at.controls[2] - at.controls[0]} x ${at.controls[3] - at.controls[1]} with the slider, ${off.controls[2] - off.controls[0]} without, in a stage ${at.stage.join(' x ')}`);
});

test('no ground and no frame of its own: the map paints nothing behind itself unless asked, and a full card has no edge, ground or cut from the map', async ({ page, isMobile }) => {
  const none = await quiet(page, 'defaults=1&count=12&full=1&height=560', isMobile ? undefined : 1440);
  expect(none.surface).toBe('none');
  expect(none.ground, 'nothing painted').toBe('rgba(0, 0, 0, 0)');
  expect(none.corner).toBe('0px');
  await byKeys(page);
  for (let i = 0; i < 6 && (await read(page)).level < 3; i += 1) { await page.keyboard.press('+'); await rest(page); }
  await page.waitForFunction(() => window.read().cards.length > 0 && window.read().cardsShown === 1);
  const look = (await read(page)).cardLook;
  expect(look.border, 'no edge').toBe('0px');
  expect(look.ground, 'no ground').toBe('rgba(0, 0, 0, 0)');
  expect(look.overflow, 'no cut').toBe('visible');
  const ground = await quiet(page, 'defaults=1&count=12&surface=ground&height=560');
  expect(ground.ground).not.toBe('rgba(0, 0, 0, 0)');
  expect(ground.corner).toBe('12px');
});

test('2,000 nodes: Fit, showing only a node with what it links to, and every node again never hold the page', async ({ page, isMobile }, info) => {
  const at = await quiet(page, 'defaults=1&count=2000&height=700', isMobile ? undefined : 1440, 900);
  await byKeys(page);
  const watch = await watchFrames(page);
  await page.keyboard.press('f');
  await page.waitForFunction(() => window.focused.length === 1 && window.read().nodes < 2000 && !window.read().running);
  const some = await read(page);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => window.read().nodes === 2000 && !window.read().running);
  await page.keyboard.press('+');
  await rest(page);
  await page.keyboard.press('0');
  await page.waitForFunction((z) => window.read().zoom === z && !window.read().running, at.zoom);
  const seen = await watch();
  note(info, 'measured', `2,000: ${some.nodes} shown of 2,000 at ${some.zoom}% and back to ${at.zoom}%, then Fit: longest frame ${seen.frame} ms, timer ${seen.timer} ms over ${seen.frames} frames`);
  expect(seen.timer, 'the page\'s own code is never held up').toBeLessThanOrEqual(BUDGET);
});


test('two depths: with enter, a press on a note while every island is shown goes into its island in one move and opens it there; Escape, Show All and zooming out a notch go back out', async ({ page, isMobile }, info) => {
  const press = async (id) => { const box = await stageBox(page); const at = await page.evaluate((i) => document.querySelector('.node-map-stage').nodeMapSpot(i), id); if (isMobile) await page.touchscreen.tap(box.x + at[0], box.y + at[1]); else await page.mouse.click(box.x + at[0], box.y + at[1]); };
  // With full cards, so the note that comes closer goes in past the island's own Fit.
  const all = await quiet(page, 'defaults=1&islands=1&enter=open&open=arrive&full=1&height=560', isMobile ? undefined : 1440);
  await press('n0');
  await page.waitForFunction(() => window.opened.length === 1, null, { timeout: 15_000 });
  expect(await page.evaluate(() => window.opened)).toEqual(['n0']);
  const first = await page.evaluate(() => window.focused[0]);
  expect(first.why).toBe('island');
  expect(first.ids.length).toBe(9);
  await rest(page);
  const inside = await read(page);
  expect(inside.nodes, 'only its island is on the map').toBe(9);
  expect(inside.zoom, 'the island is closer than every island was').toBeGreaterThan(all.zoom);
  if (!inside.narrow) expect(inside.where, 'the bar says where').toBe('Note 1 + 8');
  // One move: it opened at the island's own Fit, where the map then rests, with where the note is drawn there. No second move closer.
  const openedAt = await page.evaluate(() => window.openedAt[0]);
  expect(openedAt.zoom, 'opened at the zoom the map rests at: the island\'s Fit').toBe(inside.zoom);
  expect(Math.min(...gaps(inside)), 'which is its Fit: 16 at the least round the island').toBeGreaterThanOrEqual(15.4);
  if (inside.zoom < 200) expect(Math.min(...gaps(inside))).toBeLessThanOrEqual(16.6);
  expect(inside.level, 'short of the full cards: the note was not brought a level closer').toBeLessThan(3);
  const spot = await page.evaluate(() => document.querySelector('.node-map-stage').nodeMapSpot('n0'));
  const box0 = await stageBox(page);
  expect(openedAt.rect.width).toBeGreaterThan(0);
  expect(Math.abs(openedAt.rect.x + openedAt.rect.width / 2 - (box0.x + spot[0])), 'the rect is where the note is drawn').toBeLessThan(2);
  await page.waitForTimeout(400);
  expect((await read(page)).zoom, 'and the map stays there').toBe(inside.zoom);
  expect(await page.evaluate(() => window.opened.length), 'opened once').toBe(1);
  // Escape: at the island's own Fit already, so one step out to every island, where they were.
  await page.locator('.node-map-stage').focus();
  await page.keyboard.press('Escape');
  await page.waitForFunction((z) => window.read().nodes === 19 && window.read().zoom === z && !window.read().running, all.zoom);
  expect((await read(page)).drawnBox.slice(0, 4).map(Math.round), 'nothing was laid out again').toEqual(all.drawnBox.slice(0, 4).map(Math.round));
  // "island": the first press only goes in; the second opens. Zooming out a notch past the island's Fit goes back out.
  await quiet(page, 'defaults=1&islands=1&enter=island&height=560');
  await press('n9');
  await page.waitForFunction(() => window.read().nodes === 5 && !window.read().running);
  expect(await page.evaluate(() => window.opened.length), 'not opened yet').toBe(0);
  await press('n9');
  await page.waitForFunction(() => window.opened.length === 1);
  await page.locator('.node-map-controls button[aria-label="Zoom Out"]').click();
  await page.waitForFunction(() => window.read().nodes === 19 && !window.read().running);
  expect(await page.evaluate(() => window.focused.at(-1))).toEqual({ ids: null, why: 'all' });
  // enterOnZoom: zooming in past 150% goes into the island in the middle, and the view stays where the zoom has it.
  const out = await quiet(page, 'defaults=1&islands=1&zin=1&height=560');
  let zoomed = out;
  for (let i = 0; i < 4 && zoomed.nodes === 19; i += 1) { await page.locator('.node-map-controls button[aria-label="Zoom In"]').click(); await rest(page); zoomed = await read(page); }
  expect(zoomed.nodes).toBeLessThan(19);
  expect(zoomed.zoom).toBeGreaterThanOrEqual(150);
  expect((await page.evaluate(() => window.focused.at(-1))).why).toBe('zoom');
  note(info, 'measured', `entered an island of 9 from ${all.zoom}% and opened the note at ${inside.zoom}%; by zoom: in at ${zoomed.zoom}% with ${zoomed.nodes} shown`);
});

for (const [glide, least, most] of [['', 180, 420], ['soft', 330, 560], ['spring', 420, 680], ['distance', 200, 740]]) {
  test(`the glide to a pressed node, ${glide || 'as it comes'}: the node only ever comes nearer the middle, and it takes the time it says`, async ({ page, isMobile }, info) => {
    test.skip(!!isMobile, 'a finger\'s press takes the same path; timed with a mouse');
    await quiet(page, `defaults=1&count=60&open=arrive&height=560${glide ? `&glide=${glide}` : ''}`, 1440);
    const box = await stageBox(page);
    // The node furthest from the middle that is by itself on the stage.
    const id = await page.evaluate(() => { const st = document.querySelector('.node-map-stage'); const b = st.getBoundingClientRect(); let best = null; let far = 0; for (let i = 0; i < 60; i += 1) { const at = st.nodeMapSpot(`n${i}`); const d = Math.hypot(at[0] - b.width / 2, at[1] - b.height / 2); if (d > far && at[0] > 40 && at[0] < b.width - 40 && at[1] > 40 && at[1] < b.height - 80) { far = d; best = `n${i}`; } } return best; });
    const at = await page.evaluate((i) => document.querySelector('.node-map-stage').nodeMapSpot(i), id);
    await page.evaluate((i) => { const st = document.querySelector('.node-map-stage'); const b = st.getBoundingClientRect(); window.path = []; const go = () => { const s = st.nodeMapSpot(i); window.path.push([performance.now(), Math.hypot(s[0] - b.width / 2, s[1] - b.height / 2), Number(st.dataset.zoom)]); if (window.path.length < 240 && !window.opened.length) requestAnimationFrame(go); }; requestAnimationFrame(go); }, id);
    await page.mouse.click(box.x + at[0], box.y + at[1]);
    await page.waitForFunction(() => window.opened.length === 1, null, { timeout: 15_000 });
    const path = await page.evaluate(() => window.path);
    const moving = path.filter((p, i) => i > 0 && Math.abs(p[1] - path[i - 1][1]) > 0.05);
    const took = moving.length ? moving.at(-1)[0] - moving[0][0] : 0;
    let worst = 0;
    for (let i = 1; i < path.length; i += 1) worst = Math.max(worst, path[i][1] - path[i - 1][1]);
    expect(worst, 'never further from the middle than the frame before').toBeLessThanOrEqual(0.6);
    expect(path.at(-1)[1], 'it ends in the middle').toBeLessThanOrEqual(1.5);
    expect(took, `${Math.round(took)} ms`).toBeGreaterThanOrEqual(least);
    expect(took).toBeLessThanOrEqual(most);
    note(info, 'measured', `glide ${glide || 'out'}: ${Math.round(path[0][1])} px to the middle, ${path[0][2]}% to ${path.at(-1)[2]}%, in ${Math.round(took)} ms over ${moving.length} frames`);
  });
}

test('the ball lands as what the notes are: 12 notes that open as small cards grow from their dots, and the last frame of the opening is no jump', async ({ page, isMobile }, info) => {
  if (!isMobile) await page.setViewportSize({ width: 1440, height: 760 });
  // Each frame, how much of the canvas differs from the frame before (every 4th px of every 4th row).
  await page.addInitScript(() => {
    window.steps = [];
    let last = null;
    const go = () => {
      const canvas = document.querySelector('.node-map-canvas');
      const stage = document.querySelector('.node-map-stage');
      if (canvas && canvas.width && stage) {
        const px = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
        const now = [];
        for (let y = 0; y < canvas.height; y += 4) for (let x = 0; x < canvas.width; x += 4) { const i = (y * canvas.width + x) * 4; now.push(px[i], px[i + 1], px[i + 2], px[i + 3]); }
        let diff = 0;
        if (last && last.length === now.length) for (let i = 0; i < now.length; i += 1) diff += Math.abs(now[i] - last[i]);
        window.steps.push({ diff, unravel: stage.dataset.unravel === 'true', titles: Number(stage.dataset.titles || 0) });
        last = now;
      }
      if (window.steps.length < 600) requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
  });
  await page.goto('/pages/node-map.html?defaults=1&count=12&height=560');
  await page.waitForFunction(() => window.steps.some((s) => s.unravel) && !window.steps.at(-1).unravel && window.steps.length - window.steps.findLastIndex((s) => s.unravel) > 12, null, { timeout: 30_000 });
  const steps = await page.evaluate(() => window.steps);
  const end = steps.findLastIndex((s) => s.unravel);
  const flight = steps.slice(0, end + 1).map((s) => s.diff);
  const most = Math.max(...flight);
  // The frames round the end: the last of the opening, and the first at rest.
  const landing = Math.max(steps[end].diff, steps[end + 1].diff, steps[end + 2].diff);
  const at = await read(page);
  test.skip(at.level !== 2, `at this width 12 notes open at ${at.zoom}%, as dots with titles: nothing to grow into`);
  expect(landing, `the landing frames change ${landing} where the flight's biggest step changed ${most}`).toBeLessThanOrEqual(most * 0.25);
  note(info, 'measured', `12 notes landing as small cards at ${at.zoom}%: the biggest step in flight changed ${most}, the landing ${landing} (${(100 * landing / most).toFixed(1)}% of it), over ${end + 1} frames`);
});

// ---------------------------------------------------------------------------------------------------------------------
// Round seven: a node's level changes by growing (dot, small card, the app's full card), never by a jump; the holder of
// a full card draws nothing of its own in any state; the first frame of a map that opens from the ball is the ball; a
// row of key hints that Fit leaves clear; a tooltip for the node under the pointer or the keys; a selection the app keeps.

/** Each frame from now: how these nodes are drawn ([dot, small card, its growth, the way to the full card]) and their full card's own strength and width on the page. */
const watchLooks = (page, ids) => page.evaluate((ids) => {
  window.looks = [];
  window.lookStop = false;
  const stage = document.querySelector('.node-map-stage');
  const layer = document.querySelector('.node-map-cards');
  const go = () => {
    const row = {};
    ids.forEach((id) => {
      const look = stage.nodeMapLook ? stage.nodeMapLook(id) : null;
      const el = layer.querySelector(`.node-map-card[data-node="${id}"]`);
      row[id] = look ? [look[0], look[1], look[2], look[3], el ? Number(getComputedStyle(el).opacity) * Number(getComputedStyle(layer).opacity) : 0, el ? Math.round(el.getBoundingClientRect().width) : 0] : null;
    });
    window.looks.push(row);
    if (!window.lookStop && window.looks.length < 900) requestAnimationFrame(go);
  };
  requestAnimationFrame(go);
}, ids);
const looks = (page) => page.evaluate(() => { window.lookStop = true; return window.looks; });

test('a level change grows: a dot becomes its small card and back over the morph\'s time, never missing and never drawn twice; at once with less motion', async ({ page, isMobile }, info) => {
  test.skip(isMobile, 'a phone has no keyboard to zoom with');
  for (const less of [false, true]) {
    await page.emulateMedia({ reducedMotion: less ? 'reduce' : 'no-preference' });
    await quiet(page, 'count=12&style=auto&drift=0&pointer=0&height=560', 1440);
    await byKeys(page);
    for (let i = 0; i < 8 && (await read(page)).level > 1; i += 1) { await page.keyboard.press('-'); await rest(page); }
    expect((await read(page)).level, 'zoomed out to the dots with titles').toBeLessThanOrEqual(1);
    const ids = Array.from({ length: 12 }, (_, i) => `n${i}`);
    await watchLooks(page, ids);
    for (let i = 0; i < 8 && (await read(page)).level < 2; i += 1) { await page.keyboard.press('+'); await rest(page); }
    expect((await read(page)).level).toBe(2);
    await frames(page, 4);
    const up = await looks(page);
    await watchLooks(page, ids);
    for (let i = 0; i < 8 && (await read(page)).level > 1; i += 1) { await page.keyboard.press('-'); await rest(page); }
    await frames(page, 4);
    const down = await looks(page);
    const grown = ids.filter((id) => up.at(-1)[id][2] === 1);
    expect(grown.length, 'nodes that became small cards').toBeGreaterThan(0);
    let between = 0;
    let least = 2;
    let most = 0;
    for (const [run, name] of [[up, 'in'], [down, 'out']]) {
      for (const id of grown) {
        const mid = run.filter((row) => row[id][2] > 0 && row[id][2] < 1);
        if (name === 'in') between = Math.max(between, mid.length);
        if (less) expect(mid.length, `less motion, ${name}: ${id} changes at once`).toBe(0);
        else expect(mid.length, `${name}: ${id} is part of the way on several frames`).toBeGreaterThanOrEqual(5);
        for (const row of run) { const sum = row[id][0] + row[id][1]; least = Math.min(least, sum); most = Math.max(most, sum); }
      }
    }
    expect(least, 'a node is never missing: its dot and its card together are whole').toBeGreaterThanOrEqual(0.99);
    expect(most, 'and never drawn twice').toBeLessThanOrEqual(1.01);
    expect(down.at(-1)[grown[0]][2], 'back to a dot').toBe(0);
    if (!less) note(info, 'measured', `dot to small card: ${grown.length} of 12 nodes, part of the way on ${between} frames; dot + card strength ${least.toFixed(2)} to ${most.toFixed(2)} on every frame`);
  }
});

test('a node that becomes the app\'s full card grows into it from its small card, and back: never missing, the card\'s box growing each frame', async ({ page, isMobile }, info) => {
  test.skip(isMobile, 'a phone has no keyboard to zoom with');
  await quiet(page, 'count=60&style=auto&drift=0&pointer=0&height=560&full=1', 1440);
  await byKeys(page);
  for (let i = 0; i < 8 && (await read(page)).level < 3; i += 1) { await page.keyboard.press('+'); await rest(page); }
  await page.waitForFunction(() => window.read().cards.length > 0 && !window.read().running);
  const at = await read(page);
  expect(at.level).toBe(3);
  // A node on the stage that has no room to be a full card: it is a small card, and a press makes it the active one.
  const full = new Set(at.cards.map((card) => card.id));
  const other = await page.evaluate((has) => { const s = document.querySelector('.node-map-stage'); const b = s.getBoundingClientRect(); for (let i = 0; i < 60; i += 1) { const id = `n${i}`; const p = s.nodeMapSpot(id); const look = s.nodeMapLook(id); if (!has.includes(id) && look && look[1] === 1 && p[0] > 140 && p[0] < b.width - 140 && p[1] > 60 && p[1] < b.height - 120) return id; } return null; }, [...full]);
  test.skip(!other, 'every node on the stage has room for its full card here');
  await watchLooks(page, [other]);
  const spot = await spotOf(page, other);
  await page.mouse.click(spot.x, spot.y);
  await page.waitForFunction((id) => window.read().cards.some((card) => card.id === id && card.active) && !window.read().running, other);
  await frames(page, 4);
  const run = (await looks(page)).map((row) => row[other]);
  const mid = run.filter((row) => row[3] > 0 && row[3] < 1);
  expect(mid.length, 'part of the way on several frames').toBeGreaterThanOrEqual(5);
  const least = Math.min(...run.map((row) => Math.max(row[1], row[4])));
  expect(least, 'never missing: the small card is whole until the full card is').toBeGreaterThanOrEqual(0.98);
  const widths = mid.map((row) => row[5]).filter((w) => w > 0);
  for (let i = 1; i < widths.length; i += 1) expect(widths[i], 'its box only grows').toBeGreaterThanOrEqual(widths[i - 1] - 1);
  expect(run.at(-1)[3]).toBe(1);
  expect(run.at(-1)[1], 'the small card has gone').toBe(0);
  expect(run.at(-1)[4]).toBe(1);
  // Zooming out a level: every full card goes back into its small card the same way.
  await page.locator('.node-map-stage').focus();
  await watchLooks(page, [other]);
  for (let i = 0; i < 8 && (await read(page)).level > 2; i += 1) { await page.keyboard.press('-'); await rest(page); }
  await page.waitForFunction(() => window.read().cards.length === 0 && !window.read().running);
  const back = (await looks(page)).map((row) => row[other]);
  expect(back.filter((row) => row[3] > 0 && row[3] < 1).length).toBeGreaterThanOrEqual(5);
  expect(Math.min(...back.map((row) => Math.max(row[0], row[1], row[4]))), 'never missing on the way back').toBeGreaterThanOrEqual(0.98);
  note(info, 'measured', `small card to full card: part of the way on ${mid.length} frames, its box ${widths[0]} to ${run.at(-1)[5]} wide; least strength of the two on any frame ${least.toFixed(2)}; back on ${back.filter((row) => row[3] > 0 && row[3] < 1).length} frames`);
});

test('a full card\'s holder draws nothing of its own at rest, under the pointer, active or selected; with the keyboard on the map it has the ring alone, outside it', async ({ page, isMobile }, info) => {
  test.skip(isMobile, 'a phone has no pointer to rest and no keyboard');
  await quiet(page, 'count=12&style=auto&drift=0&pointer=0&height=560&full=1&drag=shift&picked=all', 1440);
  await byKeys(page);
  for (let i = 0; i < 8 && (await read(page)).level < 3; i += 1) { await page.keyboard.press('+'); await rest(page); }
  await page.waitForFunction(() => window.read().cards.length > 1 && !window.read().running);
  const holder = (which) => page.evaluate((which) => {
    const el = document.querySelector(which);
    if (!el) return null;
    const k = getComputedStyle(el);
    return { border: `${k.borderTopWidth} ${k.borderRightWidth} ${k.borderBottomWidth} ${k.borderLeftWidth}`, ground: k.backgroundColor, image: k.backgroundImage, shadow: k.boxShadow, corner: k.borderTopLeftRadius, outline: k.outlineStyle === 'none' ? 'none' : `${k.outlineWidth} ${k.outlineStyle} ${k.outlineOffset}`, overflow: k.overflow, padding: k.paddingTop, filter: k.filter, selected: el.dataset.selected || 'false', active: el.dataset.active };
  }, which);
  const none = { border: '0px 0px 0px 0px', ground: 'rgba(0, 0, 0, 0)', image: 'none', shadow: 'none', corner: '0px', outline: 'none', overflow: 'visible', padding: '0px', filter: 'none' };
  const seen = {};
  // The keyboard is on the map: the active card has the ring, 2 thick, and nothing else. It is selected too, so the
  // ring is on its own edge (0 out), where the app's selected mark is: one ring, not one inside another.
  seen.keys = await holder('.node-map-card[data-active="true"]');
  expect(seen.keys, 'keys').toMatchObject({ ...none, corner: '8px', outline: '2px solid 0px', selected: 'true' });
  seen.restKeys = await holder('.node-map-card:not([data-active="true"])');
  expect(seen.restKeys, 'another card, selected, while the keys are on the map').toMatchObject({ ...none, selected: 'true' });
  // The pointer: on a card, which makes it the active one; no ring (the keys are not in use).
  const cards = (await read(page)).cards;
  const to = cards.find((card) => !card.active) || cards[0];
  await page.mouse.move(to.box[0], to.box[1] - 20);
  await page.mouse.down(); await page.mouse.up();
  await rest(page);
  await page.mouse.move(to.box[0] + 3, to.box[1] - 22);
  await frames(page, 6);
  seen.hover = await holder(`.node-map-card[data-node="${to.id}"]`);
  expect(seen.hover.active).toBe('true');
  expect(seen.hover, 'under the pointer, active, selected').toMatchObject(none);
  seen.rest = await holder('.node-map-card:not([data-active="true"])');
  expect(seen.rest, 'at rest, selected').toMatchObject(none);
  // Not selected.
  await page.evaluate(() => window.pick([]));
  await frames(page, 4);
  seen.plain = await holder('.node-map-card:not([data-active="true"])');
  expect(seen.plain, 'at rest').toMatchObject({ ...none, selected: 'false' });
  expect((await read(page)).cardStates.every((state) => !state.includes('Selected')), 'the app\'s card is told it is no longer selected').toBe(true);
  note(info, 'measured', `holder: rest, hover, active, selected: border ${seen.rest.border}, ground ${seen.rest.ground}, shadow ${seen.rest.shadow}, corner ${seen.rest.corner}, outline ${seen.rest.outline}; with the keys: outline ${seen.keys.outline}, corner ${seen.keys.corner}, shadow ${seen.keys.shadow}`);
});

test('a map asked to open from the ball every time: its first drawn frames are the ball coming in, saved places or not, never the map laid out', async ({ page, isMobile }, info) => {
  if (!isMobile) await page.setViewportSize({ width: 1440, height: 760 });
  await page.addInitScript(() => {
    window.firsts = [];
    const go = () => {
      const stage = document.querySelector('.node-map-stage');
      if (stage && stage.nodeMapDrawn) {
        // What is painted: the box of every px of the canvas that has ink (each third px of each third row), in the page's px.
        const canvas = document.querySelector('.node-map-canvas');
        let ink = [0, 0];
        if (canvas && canvas.width) {
          const px = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
          let l = 1e9; let r = -1; let t = 1e9; let b = -1;
          for (let y = 0; y < canvas.height; y += 3) for (let x = 0; x < canvas.width; x += 3) if (px[(y * canvas.width + x) * 4 + 3] > 8) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; }
          const per = canvas.width / canvas.getBoundingClientRect().width;
          if (r >= 0) ink = [Math.round((r - l) / per), Math.round((b - t) / per)];
        }
        const box = stage.getBoundingClientRect();
        window.firsts.push({ drawn: stage.nodeMapDrawn, unravel: stage.dataset.unravel === 'true', ink, stage: [Math.round(box.width), Math.round(box.height)], cards: document.querySelectorAll('.node-map-card').length, layer: Number(getComputedStyle(document.querySelector('.node-map-cards')).opacity) });
      }
      if (window.firsts.length < 80) requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
  });
  const said = [];
  for (const [query, name] of [['defaults=1&count=60&places=saved&when=always&height=560', 'saved places, always'], ['defaults=1&count=60&height=560', 'a fresh map'], ['defaults=1&count=60&places=saved&when=always&height=560&full=1', 'saved places, always, with full cards']]) {
    await page.goto(`/pages/node-map.html?${query}`);
    await page.waitForFunction(() => window.firsts.length >= 80);
    const firsts = await page.evaluate(() => window.firsts);
    expect(firsts[0].unravel, `${name}: the first drawn frame is the ball`).toBe(true);
    // The ball is a third of the stage's short side across (and a dot's width more); the map laid out would fill that side.
    const short = Math.min(...firsts[0].stage);
    // Its dots come in over the first half second: no frame paints more than the ball, and it is whole before it opens.
    const most = Math.max(...firsts.map((f) => Math.max(...f.ink)));
    expect(most, `${name}: what is painted is the ball at the most, ${most} in a stage ${firsts[0].stage.join(' x ')}`).toBeLessThanOrEqual(short / 3 * 1.05 + 34);
    expect(most, `${name}: and the ball comes in whole`).toBeGreaterThan(short / 3 * 0.7);
    expect(firsts.every((f) => f.unravel), `${name}: and every frame of them is the ball`).toBe(true);
    expect(firsts[0].cards === 0 || firsts[0].layer === 0, `${name}: no full card over the ball`).toBe(true);
    said.push(`${name}: frame 1 paints ${firsts[0].ink.join(' x ')}, the ball whole ${most} across, in a stage ${firsts[0].stage.join(' x ')}`);
  }
  // Without "always", saved places open as they are: no ball.
  await page.goto('/pages/node-map.html?defaults=1&count=60&places=saved&height=560');
  await page.waitForFunction(() => window.firsts.length >= 6);
  const plain = (await page.evaluate(() => window.firsts))[0];
  expect(plain.unravel, 'saved places with the default: no ball').toBe(false);
  said.push(`saved places by default: frame 1 paints the map, ${plain.ink.join(' x ')}`);
  note(info, 'measured', said.join('; '));
});

test('hints: a row of what the pointer and the keys do, for the props the map has; Fit leaves it 16 clear; not on a touch screen or a narrow map; it can be closed', async ({ page, isMobile }, info) => {
  const at = await quiet(page, 'defaults=1&count=60&height=560&hints=1&drag=shift&hintsx=1', isMobile ? undefined : 1440);
  if (isMobile) { expect(at.hints.shown, 'a touch screen: no hints').toBe(false); return; }
  expect(at.hints.shown).toBe(true);
  expect(at.hints.label).toBe('Keys');
  expect(at.hints.items).toEqual(['Drag Move', 'Shift+Drag Select', 'Shift+Click Add or Remove', 'Scroll Zoom', 'Arrows Next', 'Enter Open', 'Esc Back', 'Hide Key Hints']);
  expect([at.stage[0] - at.hints.box[2], at.hints.box[1]], '8 from the top corner at the end of the line, as the bar is from the bottom one').toEqual([8, 8]);
  expect(at.settlingAt.slice(0, 2), 'the Loader keeps the start of the top, clear of the row').toEqual([8, 8]);
  expect(at.hints.box[0], 'the row ends before the Loader\'s corner').toBeGreaterThan(8 + 24 + 8);
  const clear = (now) => { for (let i = 6; i < now.drawnBox.length; i += 4) { const [l, t, r, b] = now.drawnBox.slice(i, i + 4); if (r > now.hints.box[0] - 15.4 && l < now.hints.box[2] + 15.4 && b > now.hints.box[1] - 15.4 && t < now.hints.box[3] + 15.4) return false; } return true; };
  expect(clear(at), 'the first view: nothing within 16 of the hints').toBe(true);
  expect(underControls(at, 15.4)).toBe(false);
  await page.locator('.node-map-controls button', { hasText: 'Fit' }).click();
  await rest(page);
  expect(clear(await read(page)), 'Fit: nothing within 16 of the hints').toBe(true);
  const top = Math.min(...(() => { const out = []; for (let i = 6; i < at.drawnBox.length; i += 4) out.push(at.drawnBox[i + 1]); return out; })());
  // The button closes it: the app is told, and the map is fitted again without it.
  await page.locator('.node-map-hints button').click();
  await page.waitForFunction(() => window.read().hints === null && !window.read().running);
  expect(await page.evaluate(() => window.dismissed)).toBe(1);
  // What the list says follows the props.
  expect((await quiet(page, 'defaults=1&count=60&height=560&hints=1&wheelkey=1')).hints.items).toEqual(['Drag Move', 'Alt+Scroll Zoom', 'Arrows Next', 'Enter Open', 'Esc Back']);
  expect((await quiet(page, 'defaults=1&count=60&height=560&hints=1&drag=drag')).hints.items.slice(0, 3)).toEqual(['Drag Select', 'Space+Drag Move', 'Shift+Click Add or Remove']);
  expect((await quiet(page, 'defaults=1&count=60&height=560&hints=own')).hints.items).toEqual(['G Go']);
  expect((await quiet(page, 'defaults=1&count=60&height=560')).hints, 'none unless asked').toBe(null);
  // hintsAlign "start": the row at the start of the top, the Loader at the end; Fit still leaves the row 16 clear.
  const start = await quiet(page, 'defaults=1&count=60&height=560&hints=1&drag=shift&halign=start');
  expect(start.hints.box.slice(0, 2), '"start": 8 from the top corner at the start').toEqual([8, 8]);
  expect(start.settlingAt.slice(1), 'and the Loader 8 from the corner at the end').toEqual([8, 8]);
  expect(clear(start), '"start": nothing within 16 of the hints').toBe(true);
  // A narrow map: none, as the bar's slider.
  const narrow = await quiet(page, 'defaults=1&count=60&height=560&hints=1', 390);
  expect(narrow.hints.shown, '390 wide: no hints').toBe(false);
  note(info, 'measured', `hints ${at.hints.box[2] - at.hints.box[0]} x ${at.hints.box[3] - at.hints.box[1]} at ${at.hints.box.slice(0, 2).join(', ')}; the nearest drawn thing under it starts at ${top.toFixed(1)} (the row ends at ${at.hints.box[3]})`);
});

test('a tooltip for the node the pointer rests on or the keys are on: the whole title when it is cut and the app\'s line; after the wait, not while dragging, gone with Escape, bound by the window', async ({ page, isMobile }, info) => {
  await quiet(page, 'count=60&style=auto&drift=0&pointer=0&height=560&tip=1&long=1', isMobile ? undefined : 1440);
  const long = 'A note whose title is far longer than a map has room to draw in one line';
  expect((await read(page)).tip.hidden, 'the live line says the node: the tooltip is for the eye').toBe('true');
  if (isMobile) {
    const spot = await spotOf(page, 'n0');
    await page.touchscreen.tap(spot.x, spot.y);
    await page.waitForTimeout(500);
    expect((await read(page)).tip.open, 'a touch: no tooltip').toBe(false);
    return;
  }
  let spot = await spotOf(page, 'n0');
  await page.mouse.move(spot.x - 60, spot.y - 60);
  await page.mouse.move(spot.x, spot.y, { steps: 3 });
  const from = Date.now();
  await frames(page, 3);
  expect((await read(page)).tip.open, 'not at once').toBe(false);
  await page.waitForFunction(() => window.read().tip.open);
  const took = Date.now() - from;
  let tip = (await read(page)).tip;
  expect(took, 'after the Tooltip\'s wait').toBeGreaterThanOrEqual(280);
  expect(tip.lines).toEqual([long, 'Line for n0']);
  // Over the node, inside the window.
  expect(tip.box[3], 'above the node').toBeLessThanOrEqual(tip.on[1]);
  expect(tip.box[0]).toBeGreaterThanOrEqual(0);
  expect(tip.box[2]).toBeLessThanOrEqual((await read(page)).window);
  expect(Math.abs((tip.box[0] + tip.box[2]) / 2 - (tip.on[0] + tip.on[2]) / 2), 'in the middle of it').toBeLessThanOrEqual(1);
  // The pointer can move onto it (as onto every Tooltip): it stays while the pointer is on it, and goes when it leaves.
  await page.mouse.move((tip.box[0] + tip.box[2]) / 2, tip.on[1] - 3, { steps: 3 });
  await page.mouse.move((tip.box[0] + tip.box[2]) / 2, (tip.box[1] + tip.box[3]) / 2, { steps: 4 });
  await page.waitForTimeout(350);
  expect((await read(page)).tip.open, 'the pointer is on the tooltip').toBe(true);
  await page.mouse.move(tip.box[0] - 80, tip.box[1] - 40, { steps: 4 });
  await frames(page, 4);
  expect((await read(page)).tip.open, 'the pointer has left the tooltip').toBe(false);
  spot = await spotOf(page, 'n0');
  await page.mouse.move(spot.x, spot.y, { steps: 3 });
  await page.waitForFunction(() => window.read().tip.open);
  // A drag: it goes, and does not come back while the map is held.
  await page.mouse.down();
  await page.mouse.move(spot.x + 40, spot.y + 30, { steps: 4 });
  await frames(page, 3);
  expect((await read(page)).tip.open, 'not while dragging').toBe(false);
  await page.waitForTimeout(400);
  expect((await read(page)).tip.open).toBe(false);
  await page.mouse.up();
  await page.mouse.move(8, 8);
  await frames(page, 3);
  expect((await read(page)).tip.open, 'the pointer has left').toBe(false);
  // A title drawn whole, with no line from the app: nothing to say, so no tooltip.
  await quiet(page, 'count=60&style=auto&drift=0&pointer=0&height=560&tip=some', 1440);
  spot = await spotOf(page, 'n5');
  await page.mouse.move(spot.x, spot.y, { steps: 3 });
  await page.waitForTimeout(500);
  expect((await read(page)).tip.open, 'nothing to add').toBe(false);
  await page.mouse.move(8, 8);
  // The keys: at once, and Escape sends it away without leaving the node.
  await quiet(page, 'count=60&style=auto&drift=0&pointer=0&height=560&tip=1&long=1', 1440);
  const on = await byKeys(page);
  await frames(page, 3);
  tip = (await read(page)).tip;
  expect(tip.open, 'with the keys, at once').toBe(true);
  expect(tip.lines.at(-1)).toBe(`Line for ${on.node}`);
  await page.keyboard.press('Escape');
  await frames(page, 3);
  expect((await read(page)).tip.open, 'Escape').toBe(false);
  expect((await read(page)).node, 'the keys stay on the node').toBe(on.node);
  await page.keyboard.press('ArrowRight');
  await rest(page);
  await frames(page, 3);
  expect((await read(page)).tip.open, 'the next node has its own').toBe(true);
  // A body says how many it holds.
  await quiet(page, 'defaults=1&count=2000&height=700&tip=1', 1440, 900);
  let now = await byKeys(page);
  for (let i = 0; i < 60 && now.together < 2; i += 1) { await page.keyboard.press(i % 2 ? 'ArrowDown' : 'ArrowRight'); await rest(page); now = await read(page); }
  await frames(page, 3);
  expect((await read(page)).tip.lines).toEqual([`${now.together} notes`]);
  note(info, 'measured', `tooltip: shown ${took} ms after the pointer came to rest, ${tip.box[2] - tip.box[0]} x ${tip.box[3] - tip.box[1]}, ${tip.on[1] - tip.box[3]} above its node; at once with the keys`);
});

test('selectedIds: the app keeps the selection and the map marks exactly it; a Shift or ⌘ press on a node adds or removes it and never opens; a plain press still opens', async ({ page, isMobile }, info) => {
  test.skip(isMobile, 'a phone has no Shift to hold');
  const mod = process.platform === 'darwin' ? 'Meta' : 'Control';
  const at = await quiet(page, 'count=60&style=auto&drift=0&pointer=0&height=560&drag=shift&picked=n1,n2', 1440);
  expect(at.marked).toEqual(['n1', 'n2']);
  expect(await page.evaluate(() => window.selections), 'the app is not told of what it gave').toBe(0);
  // The app's own Select All.
  await page.evaluate(() => window.pick(Array.from({ length: 60 }, (_, i) => `n${i}`)));
  await frames(page, 3);
  let now = await read(page);
  expect(now.marked.length).toBe(60);
  expect(now.live, 'said to a screen reader').toBe('60 selected');
  // Shift and a press: out of the selection; again with ⌘ or Ctrl: back in. It does not open.
  const spot = await spotOf(page, 'n5');
  await page.keyboard.down('Shift'); await page.mouse.click(spot.x, spot.y); await page.keyboard.up('Shift');
  await frames(page, 3);
  now = await read(page);
  expect(now.marked.length).toBe(59);
  expect(now.marked).not.toContain('n5');
  expect(now.live).toBe('59 selected');
  await page.keyboard.down(mod); await page.mouse.click(spot.x, spot.y); await page.keyboard.up(mod);
  await frames(page, 3);
  expect((await read(page)).marked.length).toBe(60);
  expect(await page.evaluate(() => window.opened), 'never opened').toEqual([]);
  // A plain press opens, and the selection is as it was.
  await page.mouse.click(spot.x, spot.y);
  await frames(page, 3);
  expect(await page.evaluate(() => window.opened)).toEqual(['n5']);
  expect((await read(page)).marked.length).toBe(60);
  // Escape asks for none; the app hands that back.
  await page.locator('.node-map-stage').focus();
  await page.keyboard.press('Escape');
  await frames(page, 3);
  expect(await page.evaluate(() => window.selected)).toEqual([]);
  expect((await read(page)).marked).toEqual([]);
  // An app that does not hand it back: the map's marks do not move.
  await quiet(page, 'count=60&style=auto&drift=0&pointer=0&height=560&drag=shift&picked=n1,n2&hand=0', 1440);
  const again = await spotOf(page, 'n5');
  await page.keyboard.down('Shift'); await page.mouse.click(again.x, again.y); await page.keyboard.up('Shift');
  await frames(page, 3);
  expect(await page.evaluate(() => window.selected), 'asked for').toEqual(['n1', 'n2', 'n5']);
  expect((await read(page)).marked, 'but marked as given').toEqual(['n1', 'n2']);
  // No selectedIds: the map keeps its own, and the same presses work.
  await quiet(page, 'count=60&style=auto&drift=0&pointer=0&height=560&drag=shift', 1440);
  const own = await spotOf(page, 'n5');
  await page.keyboard.down('Shift'); await page.mouse.click(own.x, own.y); await page.keyboard.up('Shift');
  await frames(page, 3);
  now = await read(page);
  expect(now.marked).toEqual(['n5']);
  expect(now.live).toBe('1 selected');
  // Without dragSelect a Shift press is a plain press.
  await quiet(page, 'count=60&style=auto&drift=0&pointer=0&height=560', 1440);
  const plain = await spotOf(page, 'n5');
  await page.keyboard.down('Shift'); await page.mouse.click(plain.x, plain.y); await page.keyboard.up('Shift');
  await frames(page, 3);
  expect(await page.evaluate(() => window.opened)).toEqual(['n5']);
  // The app's full cards are told: the map marks none of them itself.
  await quiet(page, 'count=12&style=auto&drift=0&pointer=0&height=560&full=1&drag=shift&picked=n0,n3', 1440);
  await byKeys(page);
  for (let i = 0; i < 8 && (await read(page)).level < 3; i += 1) { await page.keyboard.press('+'); await rest(page); }
  await page.waitForFunction(() => window.read().cards.length > 0 && !window.read().running);
  const states = (await read(page)).cardStates;
  for (const state of states) expect(state.includes('Selected'), state).toBe(['n0', 'n3'].includes(state.split(':')[0]));
  note(info, 'measured', `selectedIds: 60 marked from the app, 59 after a Shift press, 60 after a ${mod} press, opened ${0} times; full cards told: ${states.filter((s) => s.includes('Selected')).length} of ${states.length}`);
});

test('2,000 nodes, all selected, with a tooltip: moving the pointer across the map and a press that takes one out never hold the page', async ({ page, isMobile }, info) => {
  test.skip(isMobile, 'a phone has no pointer to rest');
  await quiet(page, 'defaults=1&count=2000&height=700&drag=shift&picked=all&tip=1', 1440, 900);
  expect((await read(page)).marked.length).toBe(2000);
  const box = await stageBox(page);
  const watch = await watchFrames(page);
  let shown = 0;
  for (let step = 0; step < 24; step += 1) {
    await page.mouse.move(box.x + 80 + (box.w - 160) * (step / 23), box.y + 120 + (box.h - 260) * ((step * 7) % 24) / 23, { steps: 2 });
    await page.waitForTimeout(step % 4 === 3 ? 340 : 40);
    if (await page.evaluate(() => document.querySelector('.node-map-tip').dataset.open === 'true')) shown += 1;
  }
  const over = await page.evaluate(() => document.querySelector('.node-map-stage').dataset.over === 'true');
  // As a hand does it: the key, then the press, a few frames apart (four inputs in one frame starve a timer with nothing held).
  await page.keyboard.down('Shift'); await frames(page, 3); await page.mouse.down(); await frames(page, 3); await page.mouse.up(); await frames(page, 3); await page.keyboard.up('Shift');
  await frames(page, 6);
  const seen = await watch();
  const left = (await read(page)).marked.length;
  if (over) expect(left, 'the body or node under the pointer was taken out').toBeLessThan(2000);
  else expect(left, 'a Shift press that missed leaves the selection').toBe(2000);
  expect(seen.timer, 'the page\'s own code is never held up').toBeLessThanOrEqual(BUDGET);
  note(info, 'measured', `2,000 all selected: pointer across the map with the tooltip shown at ${shown} of 24 stops, then a Shift press (${2000 - left} taken out): longest frame ${seen.frame} ms, timer ${seen.timer} ms over ${seen.frames} frames`);
});

// ---------------------------------------------------------------------------------------------------------------------
// Round nine: the stage's ring is the keyboard's alone; chevrons between the steps of where the map is; the map uses
// the whole of its box; Fit keeps what the app asks; the bar in the middle of the foot; the ball's dots come in, at a
// size the app may give.

test('no ring round the map itself, ever: Tab puts the keyboard on a node at once, with the ring there; a press shows none; what is said names the node, its island and what Enter does', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a phone has no keyboard');
  // The accent's ring on the canvas, round node `id`: how many of 16 points on a circle round its middle are the accent.
  const ringAt = (id) => page.evaluate((id) => {
    const stage = document.querySelector('.node-map-stage'); const c = stage.querySelector('canvas'); const k = c.width / c.clientWidth; const g = c.getContext('2d');
    const at = stage.nodeMapSpot(id); const parse = (v) => v.match(/[\d.]+/g).slice(0, 3).map(Number); const accent = parse(getComputedStyle(c).borderLeftColor);
    const near = (p) => Math.abs(p[0] - accent[0]) + Math.abs(p[1] - accent[1]) + Math.abs(p[2] - accent[2]) < 60 && p[3] > 100;
    let best = 0;
    for (let r = 4; r <= 20; r += 0.5) { let n = 0; for (let t = 0; t < 16; t += 1) { const x = Math.round((at[0] + Math.cos(t * Math.PI / 8) * r) * k); const y = Math.round((at[1] + Math.sin(t * Math.PI / 8) * r) * k); if (near([...g.getImageData(x, y, 1, 1).data])) n += 1; } best = Math.max(best, n); }
    return best;
  }, id);
  const stageLook = () => page.evaluate(() => { const k = getComputedStyle(document.querySelector('.node-map-stage')); return `${k.boxShadow} ${k.outlineStyle} ${k.borderTopWidth}`; });
  await quiet(page, 'defaults=1&islands=1&height=560&style=dot', 1440);
  await page.evaluate(() => { const b = document.createElement('button'); b.id = 'before'; b.textContent = 'Before'; document.body.prepend(b); });
  // Tab, the real key: the focus is the map's and the keyboard is on a node at once, with the ring round it.
  await page.locator('#before').focus();
  await page.keyboard.press('Tab');
  await page.waitForFunction(() => window.read().ringOn !== '' && !window.read().running);
  let at = await read(page);
  expect(at.focus).toBe('stage');
  expect(at.keys).toBe(true);
  expect(at.ringOn, 'Tab: the keyboard is on a node at once').toBe(at.node);
  expect(await ringAt(at.ringOn), 'the accent\'s ring is drawn round that node').toBeGreaterThanOrEqual(14);
  expect(await stageLook(), 'and the map itself has no ring, line or edge').toBe('none none 0px');
  // What is said: the node, the island it is in, and what Enter does there (once, on coming to the map).
  const first = at.ringOn;
  expect(at.live, 'Tab in').toMatch(/^Note \d+, in Note \d+ \+ \d+\. Enter opens it$/);
  const tabIn = at.live;
  // An arrow: the next node, its island, no more about Enter.
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction((was) => window.read().ringOn !== was && !window.read().running, first);
  at = await read(page);
  expect(at.live, 'an arrow').toMatch(/^Note \d+, in Note \d+ \+ \d+$/);
  const arrow = at.live;
  expect(await ringAt(at.ringOn)).toBeGreaterThanOrEqual(14);
  expect(await ringAt(first), 'the ring has left the first node').toBeLessThan(14);
  expect(await stageLook()).toBe('none none 0px');
  // A press on an empty spot of the map: it keeps the focus, and no ring is drawn anywhere.
  const box = await stageBox(page);
  await page.mouse.click(box.x + 4, box.y + 4);
  await frames(page, 3);
  at = await read(page);
  expect(at.focus).toBe('stage');
  expect([at.keys, at.ringOn], 'a press: no ring on a node').toEqual([false, '']);
  expect(await stageLook(), 'and none round the map').toBe('none none 0px');
  // The next key the map answers brings the ring back, on the node it was on.
  await page.keyboard.press('ArrowLeft');
  await page.waitForFunction(() => window.read().ringOn !== '' && !window.read().running);
  expect((await read(page)).keys).toBe(true);
  // A map first focused by a press: no ring until a key.
  await quiet(page, 'defaults=1&islands=1&height=560&style=dot&enter=open');
  const box2 = await stageBox(page);
  await page.mouse.click(box2.x + 4, box2.y + 4);
  await frames(page, 3);
  at = await read(page);
  expect([at.focus, at.keys, at.ringOn, await stageLook()]).toEqual(['stage', false, '', 'none none 0px']);
  // With enter="open", what is said on coming to the map names what Enter does: into the island, and open.
  await page.evaluate(() => { const b = document.createElement('button'); b.id = 'before'; b.textContent = 'Before'; document.body.prepend(b); b.focus(); });
  await page.keyboard.press('Tab');
  await page.waitForFunction(() => window.read().ringOn !== '' && !window.read().running);
  const both = (await read(page)).live;
  expect(both).toMatch(/^Note \d+, in Note \d+ \+ \d+\. Enter shows only its group and opens it$/);
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.opened.length === 1 && !window.read().running, null, { timeout: 15_000 });
  const entered = (await read(page)).live;
  expect(entered, 'Enter: said that only the island is shown').toMatch(/^Showing \d+ of 19$/);
  // Inside the island an arrow says the node alone: every node here is in the one island.
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowLeft');
  await rest(page);
  const inside = (await read(page)).live;
  expect(inside).toMatch(/^Note \d+$/);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => window.read().nodes === 19 && !window.read().running);
  expect((await read(page)).live).toBe('Showing all 19');
  // enter="island": Enter only goes in.
  await quiet(page, 'defaults=1&islands=1&height=560&style=dot&enter=island');
  await page.evaluate(() => { const b = document.createElement('button'); b.id = 'before'; b.textContent = 'Before'; document.body.prepend(b); b.focus(); });
  await page.keyboard.press('Tab');
  await page.waitForFunction(() => window.read().ringOn !== '' && !window.read().running);
  const goesIn = (await read(page)).live;
  expect(goesIn).toMatch(/^Note \d+, in Note \d+ \+ \d+\. Enter shows only its group$/);
  console.log(`said: Tab in "${tabIn}"; arrow "${arrow}"; Tab in with enter="open" "${both}"; Enter "${entered}"; arrow inside "${inside}"; Tab in with enter="island" "${goesIn}"`);
});

test('a full card that is the active one and selected has one ring from the map, on its own edge; after a press no card has a ring; the percent keeps the bar one width', async ({ page, isMobile }, info) => {
  test.skip(isMobile, 'a phone has no keyboard');
  await quiet(page, 'defaults=1&count=12&height=560&full=1&picked=n0,n1,n2,n3,n4,n5,n6,n7,n8,n9,n10,n11', 1440);
  const wide = [];
  const bar = async () => { const c = (await read(page)).controls; wide.push(`${(await read(page)).zoom}%: ${c[0]} to ${c[2]}`); return c[2] - c[0]; };
  const first = await bar();
  await byKeys(page);
  for (let i = 0; i < 8 && (await read(page)).level < 3; i += 1) { await page.keyboard.press('+'); await rest(page); expect(await bar(), 'the bar is one width whatever the percent says').toBe(first); }
  expect((await read(page)).level).toBe(3);
  for (let i = 0; i < 12; i += 1) { await page.keyboard.press('-'); await rest(page); expect(await bar()).toBe(first); }
  expect((await read(page)).zoom, 'down to two digits').toBeLessThan(100);
  for (let i = 0; i < 12 && (await read(page)).level < 3; i += 1) { await page.keyboard.press('+'); await rest(page); }
  await page.keyboard.press('ArrowRight');
  await rest(page);
  const ring = () => page.evaluate(() => [...document.querySelectorAll('.node-map-card')].map((c) => { const k = getComputedStyle(c); return { active: c.dataset.active === 'true', selected: c.dataset.selected === 'true', outline: k.outlineStyle, wide: k.outlineWidth, out: k.outlineOffset }; }));
  let cards = await ring();
  const on = cards.find((c) => c.active);
  expect(on.selected).toBe(true);
  expect([on.outline, on.wide, on.out], 'active and selected: the ring on the card\'s edge').toEqual(['solid', '2px', '0px']);
  expect(cards.filter((c) => c.outline !== 'none').length, 'one card has a ring').toBe(1);
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('.node-map-stage')).boxShadow), 'and the map has none').toBe('none');
  // Not selected: 2 out, as ever.
  await page.evaluate(() => window.pick([]));
  await frames(page, 3);
  cards = await ring();
  expect([cards.find((c) => c.active).outline, cards.find((c) => c.active).out]).toEqual(['solid', '2px']);
  // The pointer on the cards: no ring on any.
  const mid = await middle(page);
  await page.mouse.move(mid[0], mid[1] - 100);
  await page.mouse.down();
  await page.mouse.up();
  await frames(page, 3);
  expect((await ring()).filter((c) => c.outline !== 'none').length, 'after a press: no card has a ring').toBe(0);
  note(info, 'measured', `the bar ${first} wide at every zoom read: ${wide.filter((w, i) => wide.indexOf(w) === i).join('; ')}`);
});

test('the bar says where the map is as steps with a chevron between each: Show All, the island, what is shown; none on a narrow map', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the keys: F and Shift F');
  await quiet(page, 'defaults=1&islands=1&height=560', 1440);
  expect((await read(page)).steps, 'every island: no steps').toEqual([]);
  await byKeys(page);
  await page.keyboard.press('Shift+F');
  await page.waitForFunction(() => window.read().nodes < 19 && !window.read().running);
  let at = await read(page);
  expect(at.steps, 'an island: one chevron, 16, spared a screen reader').toEqual(['where:16x16:true:chevron-right']);
  expect(at.row.slice(0, 3)).toEqual(['Show All', '>', at.where]);
  // A node of it and what it links to: the island a step back, and a chevron before each.
  await byKeys(page);
  await page.keyboard.press('f');
  await page.waitForFunction(() => window.focused.at(-1).why === 'node' && !window.read().running);
  at = await read(page);
  expect(at.steps).toEqual(['back:16x16:true:chevron-right', 'where:16x16:true:chevron-right']);
  expect(at.row).toEqual(['Show All', '>', at.where.split(' > ')[0], '>', at.where.split(' > ')[1]]);
  const look = await page.evaluate(() => { const e = document.querySelector('.node-map-step'); const w = document.querySelector('.node-map-where'); return [getComputedStyle(e).color, getComputedStyle(w).color]; });
  expect(look[0], 'muted, as the name after it').toBe(look[1]);
  // The island's button goes a step back: one chevron again.
  await page.locator('.node-map-controls .node-map-back').click();
  await page.waitForFunction(() => window.focused.at(-1).why === 'island' && !window.read().running);
  expect((await read(page)).steps).toEqual(['where:16x16:true:chevron-right']);
  await page.locator('.node-map-controls button', { hasText: 'Show All' }).click();
  await page.waitForFunction(() => window.read().nodes === 19 && !window.read().running);
  expect((await read(page)).steps).toEqual([]);
  // A map under 480 wide draws no name, so no chevron before one.
  await quiet(page, 'defaults=1&islands=1&height=560', 390);
  await byKeys(page);
  await page.keyboard.press('Shift+F');
  await page.waitForFunction(() => window.read().nodes < 19 && !window.read().running);
  at = await read(page);
  expect(at.narrow).toBe(true);
  expect(at.steps).toEqual([]);
});

for (const surface of ['', 'ground']) {
  test(`the map uses the whole of its box${surface ? ', with a ground of its own too' : ''}: the stage, the canvas and the full cards' layer are its size, 0 in at every side, and a card is cut by the map's edge alone`, async ({ page, isMobile }, info) => {
    const at = await quiet(page, `defaults=1&count=12&height=560&full=1${surface ? `&surface=${surface}` : ''}`, isMobile ? undefined : 1440);
    expect(at.inside, 'the stage, the canvas, the cards\' layer: 0 from the map\'s box at the left, top, right and bottom').toEqual([[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]);
    expect(at.pads, 'no padding and no border of the map\'s own; the layer cuts at the map\'s edge').toBe('0px 0px 0px 0px 0px hidden');
    if (isMobile) return;
    // Close up, a card dragged past the edge is cut there and nowhere before it.
    await byKeys(page);
    for (let i = 0; i < 8 && (await read(page)).level < 3; i += 1) { await page.keyboard.press('+'); await rest(page); }
    await page.waitForFunction(() => document.querySelectorAll('.node-map-card').length > 0);
    const box = await stageBox(page);
    await page.mouse.move(box.x + 6, box.y + box.h - 100);
    await page.mouse.down();
    await page.mouse.move(box.x + 6 + 400, box.y + box.h - 100, { steps: 8 });
    await page.mouse.up();
    await rest(page);
    const cut = await page.evaluate(() => {
      const root = document.querySelector('.node-map').getBoundingClientRect();
      const layer = document.querySelector('.node-map-cards').getBoundingClientRect();
      const cards = [...document.querySelectorAll('.node-map-card')].map((c) => c.getBoundingClientRect());
      return { layer: [layer.left - root.left, root.right - layer.right], past: cards.filter((c) => c.right > root.right || c.left < root.left).length, most: Math.max(...cards.map((c) => c.right)) - root.right, count: cards.length };
    });
    expect(cut.layer).toEqual([0, 0]);
    note(info, 'measured', `stage ${at.stage.join(' x ')}: stage, canvas and cards' layer 0 px in from the map at every side; ${cut.count} cards, ${cut.past} reaching the map's edge (the furthest ${Math.round(cut.most)} past it, cut there)`);
  });
}

for (const pad of [32, 48, 64]) {
  test(`fitPadding ${pad}: the first view, Fit, the 0 key and an island's Fit leave ${pad} between what is drawn and the map's edge on the axis that binds`, async ({ page, isMobile }, info) => {
    const check = (at, when) => {
      const g = gaps(at);
      const least = Math.min(...g);
      expect(least, `${when}: nothing nearer the edge than ${pad} (${g.map((v) => v.toFixed(1)).join(', ')})`).toBeGreaterThanOrEqual(pad - 0.6);
      if (at.zoom < 200) expect(least, `${when}: ${pad} on the binding axis at ${at.zoom}%`).toBeLessThanOrEqual(pad + 0.6);
      expect(underControls(at, 15.4), `${when}: nothing within 16 of the controls`).toBe(false);
      return g;
    };
    const first = await quiet(page, `defaults=1&islands=1&names=1&height=560&pad=${pad}`, isMobile ? undefined : 1440);
    const g = check(first, 'the first view');
    const plain = await quiet(page, 'defaults=1&islands=1&names=1&height=560', isMobile ? undefined : 1440);
    expect(first.zoom, 'further out than with 16').toBeLessThan(plain.zoom + (first.zoom >= 200 ? 1 : 0));
    await quiet(page, `defaults=1&islands=1&names=1&height=560&pad=${pad}`);
    await page.locator('.node-map-controls button[aria-label="Zoom In"]').click();
    await rest(page);
    await page.locator('.node-map-controls button', { hasText: 'Fit' }).click();
    await page.waitForFunction((z) => window.read().zoom === z && !window.read().running, first.zoom);
    check(await read(page), 'after Fit');
    // An island's Fit.
    const box = await stageBox(page);
    const name = first.names[0];
    if (isMobile) await page.touchscreen.tap(box.x + name.x, box.y + name.y); else await page.mouse.click(box.x + name.x, box.y + name.y);
    await page.waitForFunction(() => window.read().nodes === 9 && !window.read().running);
    const island = await read(page);
    const gi = check(island, 'an island\'s Fit');
    if (!isMobile) {
      // The 0 key.
      await page.locator('.node-map-controls button[aria-label="Zoom In"]').click();
      await rest(page);
      await page.locator('.node-map-stage').focus();
      await page.keyboard.press('0');
      await page.waitForFunction((z) => window.read().zoom === z && !window.read().running, island.zoom);
      check(await read(page), 'the 0 key');
    }
    note(info, 'measured', `fitPadding ${pad} in ${first.stage.join(' x ')}: Fit ${first.zoom}% (16: ${plain.zoom}%), gaps ${g.map((v) => v.toFixed(1)).join(', ')}; an island ${island.zoom}%, gaps ${gi.map((v) => v.toFixed(1)).join(', ')}`);
  });
}

test('controlsAlign "center": the bar is in the middle of the map\'s foot, 8 from it, and Fit still keeps 16 clear of it; as it comes it is at the end', async ({ page, isMobile }, info) => {
  const end = await quiet(page, 'defaults=1&count=60&height=560', isMobile ? undefined : 1440);
  expect([end.stage[0] - end.controls[2], end.stage[1] - end.controls[3]], 'as it comes: 8 from the bottom corner at the end').toEqual([8, 8]);
  const at = await quiet(page, 'defaults=1&count=60&height=560&calign=center');
  const mid = (at.controls[0] + at.controls[2]) / 2;
  expect(Math.abs(mid - at.stage[0] / 2), 'its middle is the map\'s').toBeLessThanOrEqual(1);
  expect(at.stage[1] - at.controls[3], '8 from the foot').toBe(8);
  expect(Math.abs(at.controls[2] - at.controls[0] - (end.controls[2] - end.controls[0])), 'as wide as it was (to the px its place is rounded to)').toBeLessThanOrEqual(1);
  expect(underControls(at, 15.4), 'the first view: nothing within 16 of the bar').toBe(false);
  await page.locator('.node-map-controls button[aria-label="Zoom In"]').click();
  await rest(page);
  await page.locator('.node-map-controls button', { hasText: 'Fit' }).click();
  await page.waitForFunction((z) => window.read().zoom === z && !window.read().running, at.zoom);
  expect(underControls(await read(page), 15.4), 'Fit: nothing within 16 of the bar').toBe(false);
  note(info, 'measured', `the bar ${at.controls[2] - at.controls[0]} wide: at the end ${end.controls[0]} to ${end.controls[2]} of ${end.stage[0]}; centred ${at.controls[0]} to ${at.controls[2]}`);
});

for (const dot of [16, 24, 32]) {
  test(`the ball's dots come in as it turns, then they leave; with unravel.dot ${dot} every dot on it is ${dot} at the front`, async ({ page, isMobile }, info) => {
    if (!isMobile) await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/pages/node-map.html?defaults=1&count=60&height=708&dot=${dot}&hold=1500`);
    await page.waitForFunction(() => typeof window.read === 'function' && window.read().drawn > 0 && window.read().ball);
    // Coming in: the first dot is ahead of the last, and the ball is already turning (one motion, not two).
    const early = (await read(page)).ball;
    expect(early[5], 'read while its dots come in').toBeLessThan(500);
    expect(early[2], 'the first dot is ahead of the last').toBeGreaterThanOrEqual(early[3]);
    expect(early[3]).toBeLessThan(1);
    expect(early[4], 'the ball turns while its dots come in').toBeGreaterThan(0);
    expect(Math.abs(early[4] * 1000 - early[5]), 'it has turned for as long as it has been shown').toBeLessThan(1);
    // In: every dot whole, the biggest (the front one) the size asked for and the back ones 0.7 of it; now it turns.
    await page.waitForFunction(() => { const b = window.read().ball; return b && b[5] > 700; });
    const whole = (await read(page)).ball;
    expect(whole.slice(2, 4)).toEqual([1, 1]);
    expect(whole[0], `the front dot is ${dot}`).toBeGreaterThan(dot * 0.97);
    expect(whole[0]).toBeLessThanOrEqual(dot + 0.01);
    expect(whole[1], 'the back one 0.7 of it').toBeGreaterThanOrEqual(dot * 0.7 - 0.01);
    expect(whole[4], 'and the ball has gone on turning').toBeGreaterThan(early[4]);
    expect(Math.abs(whole[4] * 1000 - whole[5]), 'with the clock, from its first frame').toBeLessThan(1);
    expect((await read(page)).unravel).toBe(true);
    await page.waitForFunction(() => !window.read().unravel, null, { timeout: 30_000 });
    expect((await read(page)).ball, 'open: no ball').toBe(null);
    note(info, 'measured', `unravel.dot ${dot}: while coming in (${Math.round(early[5])} ms) the first dot ${early[2].toFixed(2)}, the last ${early[3].toFixed(2)}, turned ${early[4].toFixed(3)} s; whole (${Math.round(whole[5])} ms, turned ${whole[4].toFixed(3)} s): front ${whole[0].toFixed(1)}, back ${whole[1].toFixed(1)}`);
  });
}

test('a theme changed without setTheme (an attribute or a class on the root, a token on the body, a themed box round the map): the map reads its colours again and draws in them, with no ball, nothing laid out and the view where it was', async ({ page, isMobile }, info) => {
  const at = await quiet(page, 'defaults=1&count=12&height=560&style=card&surface=ground', isMobile ? undefined : 1440);
  // The three most common opaque colours on the canvas, as one word: the small cards' ground and the titles' ink are
  // the theme's (a colour that is the same in both, a node's own, may be among them).
  const inks = async () => [(await inks3()).join(' | ')];
  const inks3 = () => page.evaluate(() => {
    const c = document.querySelector('.node-map-canvas'); const px = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const seen = new Map();
    for (let i = 0; i < px.length; i += 16) if (px[i + 3] === 255) { const key = `${px[i]},${px[i + 1]},${px[i + 2]}`; seen.set(key, (seen.get(key) || 0) + 1); }
    return [...seen.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map((e) => e[0]);
  });
  const light = await inks();
  const drawn = at.drawn;
  const spot = await page.evaluate(() => document.querySelector('.node-map-stage').nodeMapSpot('n0').slice(0, 2).map(Math.round));
  const said = [`as it comes ${light[0]}`];
  const check = async (how, change, undo, arg) => {
    await page.evaluate(change, arg);
    await page.waitForFunction((was) => window.read().drawn > was, (await read(page)).drawn - 0, { timeout: 5000 }).catch(() => {});
    await frames(page, 3);
    const now = await read(page);
    const dark = await inks();
    expect(dark[0], `${how}: the canvas is drawn in the new colours (was ${light[0]})`).not.toBe(light[0]);
    expect(now.unravel, `${how}: no ball`).toBe(false);
    expect([now.zoom, ...(await page.evaluate(() => document.querySelector('.node-map-stage').nodeMapSpot('n0').slice(0, 2).map(Math.round)))], `${how}: the view and the nodes are where they were`).toEqual([at.zoom, ...spot]);
    said.push(`${how} ${dark[0]}`);
    await page.evaluate(undo, arg);
    await frames(page, 4);
    expect((await inks())[0], `${how}: and back`).toBe(light[0]);
  };
  const css = '--nv-surface: #24172a; --nv-bg: #1a1020; --nv-text: #f4eefc; --nv-text-muted: #b9a8c8; --nv-border: #4a3a55; --nv-border-strong: #8a7a95;';
  await page.evaluate((rules) => { const s = document.createElement('style'); s.textContent = `[data-theme="mine"], .mine { ${rules} }`; document.head.append(s); }, css);
  await check('data-theme on the root', () => document.documentElement.setAttribute('data-theme', 'mine'), () => document.documentElement.removeAttribute('data-theme'));
  await check('a class on the root', () => document.documentElement.classList.add('mine'), () => document.documentElement.classList.remove('mine'));
  await check('a class on the body', () => document.body.classList.add('mine'), () => document.body.classList.remove('mine'));
  await check('data-theme on the box round the map', () => document.getElementById('home').setAttribute('data-theme', 'mine'), () => document.getElementById('home').removeAttribute('data-theme'));
  // Taken away one by one: WebKit tells no watcher of removeAttribute('style') after a token was set through the style object.
  const TOKENS = { '--nv-surface': '#24172a', '--nv-text': '#f4eefc', '--nv-bg': '#1a1020' };
  await check('tokens set inline on the root', (tokens) => { Object.keys(tokens).forEach((name) => document.documentElement.style.setProperty(name, tokens[name])); }, (tokens) => { Object.keys(tokens).forEach((name) => document.documentElement.style.removeProperty(name)); }, TOKENS);
  // Still: nothing is drawn again while nothing changes.
  const rested = (await read(page)).drawn;
  await page.waitForTimeout(300);
  expect((await read(page)).drawn, 'and then it is still').toBe(rested);
  note(info, 'measured', `the three most common opaque colours on the canvas: ${said.join('; ')} (${rested - drawn} drawings for five changes and back)`);
});

// The React part with an app's full cards (pages/node-map-react.html): the zoom is not the map's state, so dragging
// the slider renders no card that is already there. ?old=1 is the comparison: the page renders the map, with a new
// renderNode, at every zoom it tells of, as the map's own state did, and the check must see every card rendered again.
async function slide(page, { slow = 0 } = {}) {
  await page.setViewportSize({ width: 1440, height: 820 });
  await page.waitForFunction(() => typeof window.read === 'function' && window.read().settled && window.read().drawn > 0 && !window.read().running);
  let cdp = null;
  if (slow) { cdp = await page.context().newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow }); }
  const was = await page.evaluate(() => window.read());
  const [left, y, right] = was.slider.box;
  const stop = await watchFrames(page);
  await page.mouse.move(left + 2, y);
  await page.mouse.down();
  const steps = 90;
  const seen = { cards: 0, level: 0, least: was.zoom, most: was.zoom };
  for (const way of [1, -1]) {
    for (let i = 1; i <= steps; i += 1) {
      const k = way > 0 ? i / steps : 1 - i / steps;
      await page.mouse.move(left + 2 + (right - left - 4) * k, y);
      await page.waitForTimeout(16);
      if (i % 6 === 0) { const now = await page.evaluate(() => window.read()); seen.cards = Math.max(seen.cards, now.cards); seen.level = Math.max(seen.level, now.level); seen.least = Math.min(seen.least, now.zoom); seen.most = Math.max(seen.most, now.zoom); }
    }
  }
  await page.mouse.up();
  const frames = await stop();
  if (cdp) await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await page.waitForFunction(() => !window.read().running);
  const now = await page.evaluate(() => window.read());
  return { was, now, frames, seen, renders: now.renders - was.renders };
}

test('React, an app\'s full cards: dragging the zoom slider across its range and back renders each card when it comes, not at every frame; the slider and the percent keep step', async ({ page, isMobile }, info) => {
  test.skip(isMobile, 'a map under 480 wide draws no slider');
  await page.goto('/pages/node-map-react.html');
  const ran = await slide(page);
  expect(ran.seen.level, 'the drag went through the full cards').toBe(3);
  expect(ran.seen.cards, 'and full cards were in the page').toBeGreaterThan(0);
  expect(ran.seen.most - ran.seen.least, 'across the range').toBeGreaterThan(200);
  // Each card is rendered when it becomes a full card and when it becomes or stops being the active one: a few times
  // each over two passes, never once a frame (the drag is 180 steps and more frames).
  expect(ran.renders, `cards rendered ${ran.renders} times over ${ran.frames.frames} frames`).toBeLessThanOrEqual(19 * 6);
  expect(ran.now.maps, 'the page above the map was not rendered again').toBe(ran.was.maps);
  expect(ran.now.said, 'the percent says the zoom').toBe(`${ran.now.zoom}%`);
  expect(ran.now.slider.text, 'and the slider with it').toBe(`${ran.now.zoom}%`);
  expect(ran.frames.timer, 'the page was never held up').toBeLessThanOrEqual(BUDGET);
  note(info, 'measured', `slider across and back, 19 notes of 48 tags: ${ran.renders} card renders over ${ran.frames.frames} frames (${ran.seen.least}% to ${ran.seen.most}%, ${ran.seen.cards} cards at the most); longest frame ${ran.frames.frame} ms, timer ${ran.frames.timer} ms, frames over ${BUDGET} ms: ${ran.frames.over.length}`);
  // The comparison: rendered at every zoom, every card is rendered again each time.
  await page.goto('/pages/node-map-react.html?old=1');
  const old = await slide(page);
  expect(old.renders, `the comparison renders the cards at every zoom: ${old.renders} times`).toBeGreaterThan(ran.renders * 4);
  note(info, 'measured', `the comparison (the map rendered at every zoom): ${old.renders} card renders over ${old.frames.frames} frames; longest frame ${old.frames.frame} ms, frames over ${BUDGET} ms: ${old.frames.over.length}`);
});

test('React, an app\'s full cards, on a machine four times slower: the slider\'s drag, measured', async ({ page, isMobile, browserName }, info) => {
  test.skip(isMobile || browserName !== 'chromium', 'only Chrome can be slowed down from a test');
  // Cards that cost more to render (300 tags each), as an app's note with its text does.
  await page.goto('/pages/node-map-react.html?tags=300');
  const ran = await slide(page, { slow: 4 });
  await page.goto('/pages/node-map-react.html?tags=300&old=1');
  const old = await slide(page, { slow: 4 });
  note(info, 'measured', `CPU 4 times slower, 19 notes of 300 tags, slider across and back: ${ran.renders} card renders, ${ran.frames.frames} frames, longest frame ${ran.frames.frame} ms, ${ran.frames.over.length} frames over ${BUDGET} ms (${ran.frames.over.slice(0, 12).join(', ')}); the comparison: ${old.renders} card renders, ${old.frames.frames} frames, longest ${old.frames.frame} ms, ${old.frames.over.length} over ${BUDGET} ms`);
  console.log(`slow x4: now renders ${ran.renders}, frames ${ran.frames.frames}, longest ${ran.frames.frame}, over50 ${ran.frames.over.length} [${ran.frames.over.join(',')}]; comparison renders ${old.renders}, frames ${old.frames.frames}, longest ${old.frames.frame}, over50 ${old.frames.over.length}`);
  expect(ran.renders).toBeLessThan(old.renders);
  expect(ran.frames.over.length, 'fewer frames over the budget than the comparison').toBeLessThanOrEqual(old.frames.over.length);
});

// Round ten.
for (const inset of [16, 24]) {
  test(`controlsInset ${inset}: the key hints, the bar, the Loader and the wheel's hint are ${inset} from the map's own box, together; Fit still keeps 16 clear of the hints and the bar`, async ({ page, isMobile }, info) => {
    const plain = await quiet(page, 'defaults=1&count=60&height=560&hints=1&drag=shift&wheelkey=1', isMobile ? undefined : 1440);
    const at = await quiet(page, `defaults=1&count=60&height=560&hints=1&drag=shift&wheelkey=1&inset=${inset}`);
    expect(at.inside, 'the map still uses the whole of its box').toEqual(plain.inside);
    expect(at.inset.said, 'the stylesheet is told in rem').toBe(`${inset / 16}rem`);
    expect(plain.inset.said, 'and nothing when the app asks for nothing').toBe('');
    expect(plain.inset.controls.slice(0, 2), 'as it comes: the bar 8 from the bottom corner').toEqual([8, 8]);
    expect(at.inset.controls.slice(0, 2), `the bar ${inset} from the bottom corner`).toEqual([inset, inset]);
    expect(plain.inset.settling.slice(0, 2)).toEqual([8, 8]);
    expect(at.inset.settling.slice(0, 2), `the Loader ${inset} from the top corner at the start`).toEqual([inset, inset]);
    expect(plain.inset.hint).toEqual([8]);
    expect(at.inset.hint, `the wheel's hint ${inset} from the top`).toEqual([inset]);
    if (isMobile) {
      expect(at.inset.hints, 'a touch screen: no hints').toBe(null);
      // A narrow map: the bar is never wider than the map less the inset at each side.
      expect(at.inset.controls[2]).toBeGreaterThanOrEqual(inset);
      note(info, 'measured', `controlsInset ${inset} on a map ${at.inset.map.join(' x ')}: the bar ${at.inset.controls.join(', ')} (bottom, end, start), the Loader ${at.inset.settling.slice(0, 2).join(', ')}, the wheel's hint ${at.inset.hint[0]}`);
      return;
    }
    expect(plain.inset.hints.slice(0, 2), 'as it comes: the hints 8 from the top corner').toEqual([8, 8]);
    expect(at.inset.hints.slice(0, 2), `the hints ${inset} from the top corner at the end`).toEqual([inset, inset]);
    expect(at.inset.hints[2], 'the row is never wider than the map less the inset at each side').toBeGreaterThanOrEqual(inset);
    // Fit: worked out from where the row and the bar now are.
    const clear = (now) => { for (let i = 6; i < now.drawnBox.length; i += 4) { const [l, t, r, b] = now.drawnBox.slice(i, i + 4); if (r > now.hints.box[0] - 15.4 && l < now.hints.box[2] + 15.4 && b > now.hints.box[1] - 15.4 && t < now.hints.box[3] + 15.4) return false; } return true; };
    expect(clear(at), 'the first view: nothing within 16 of the hints').toBe(true);
    expect(underControls(at, 15.4), 'nor of the bar').toBe(false);
    await page.locator('.node-map-controls button[aria-label="Zoom In"]').click();
    await rest(page);
    await page.locator('.node-map-controls button', { hasText: 'Fit' }).click();
    await page.waitForFunction((z) => window.read().zoom === z && !window.read().running, at.zoom);
    const fit = await read(page);
    expect(clear(fit), 'Fit: nothing within 16 of the hints').toBe(true);
    expect(underControls(fit, 15.4), 'nor of the bar').toBe(false);
    // hintsAlign "start": the row at the start and the Loader at the end, both at the inset.
    const start = await quiet(page, `defaults=1&count=60&height=560&hints=1&drag=shift&halign=start&inset=${inset}`);
    expect([start.inset.hints[0], start.inset.hints[2]], `"start": the hints ${inset} from the top corner at the start`).toEqual([inset, inset]);
    expect([start.inset.settling[0], start.inset.settling[2]], `and the Loader ${inset} from the corner at the end`).toEqual([inset, inset]);
    expect(clear(start), '"start": nothing within 16 of the hints').toBe(true);
    // controlsAlign "center": still in the middle, the inset from the foot.
    const mid = await quiet(page, `defaults=1&count=60&height=560&calign=center&inset=${inset}`);
    expect(mid.inset.controls[0], `"center": ${inset} from the foot`).toBe(inset);
    expect(Math.abs(mid.inset.controls[1] - mid.inset.controls[2]), 'and its middle is the map\'s').toBeLessThanOrEqual(1);
    expect(underControls(mid, 15.4), '"center": nothing within 16 of the bar').toBe(false);
    // Changed while the map is up: everything moves, and a view at rest on Fit is fitted again.
    const live = await quiet(page, 'defaults=1&count=60&height=560&hints=1&drag=shift');
    await page.evaluate((to) => window.setInset(to), inset);
    await page.waitForFunction((to) => { const now = window.read(); return now.inset.controls[0] === to && now.settled && now.drawn > 0 && !!now.drawnBox && !now.unravel && !now.running; }, inset);
    const moved = await read(page);
    expect([moved.inset.hints.slice(0, 2), moved.inset.controls.slice(0, 2)], 'changed on a map that is up').toEqual([[inset, inset], [inset, inset]]);
    expect(clear(moved), 'and nothing within 16 of the hints where they now are').toBe(true);
    expect(underControls(moved, 15.4)).toBe(false);
    // A narrow map: the bar keeps to the inset, and the map is no wider than the window.
    const narrow = await quiet(page, `defaults=1&count=60&height=560&hints=1&inset=${inset}`, 390);
    expect(narrow.inset.hints, '390 wide: no hints').toBe(null);
    expect(narrow.inset.controls.slice(0, 2)).toEqual([inset, inset]);
    expect(narrow.inset.controls[2]).toBeGreaterThanOrEqual(inset);
    expect(narrow.page).toBeLessThanOrEqual(narrow.window);
    note(info, 'measured', `controlsInset ${inset} on a map ${at.inset.map.join(' x ')}: the hints ${at.inset.hints.slice(0, 2).join(', ')} (top, end), the bar ${at.inset.controls.slice(0, 2).join(', ')} (bottom, end), the Loader ${at.inset.settling.slice(0, 2).join(', ')}, the wheel's hint ${at.inset.hint[0]}; Fit ${at.zoom}% (at 8: ${plain.zoom}%); centred bar ${mid.inset.controls.join(', ')} (bottom, end, start); changed live from 8: Fit ${live.zoom}% to ${moved.zoom}%`);
  });
}

test('React: controlsInset 16 puts the hints and the bar 16 from the map\'s own box, and 8 when it is left out', async ({ page, isMobile }, info) => {
  const go = async (query) => {
    if (!isMobile) await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/pages/node-map-react.html?tags=2&${query}`);
    await page.waitForFunction(() => typeof window.read === 'function' && window.read().settled && window.read().drawn > 0 && !window.read().running, null, { timeout: 30_000 });
    return page.evaluate(() => window.read().inset);
  };
  const plain = await go('hints=1');
  const at = await go('hints=1&inset=16');
  const mid = await go('hints=1&inset=16&calign=center');
  expect(plain.controls.slice(1, 3), 'as it comes: the bar 8 from the bottom corner').toEqual([8, 8]);
  expect(at.controls.slice(1, 3), 'the bar 16 from the bottom corner').toEqual([16, 16]);
  expect(mid.controls[2], '"center": 16 from the foot').toBe(16);
  expect(Math.abs(mid.controls[1] - mid.controls[3]), 'in the middle').toBeLessThanOrEqual(1);
  if (!isMobile) {
    expect(plain.hints.slice(0, 2)).toEqual([8, 8]);
    expect(at.hints.slice(0, 2), 'the hints 16 from the top corner').toEqual([16, 16]);
  }
  note(info, 'measured', `React, a map ${at.width} wide: at 8 the bar ${plain.controls.slice(1, 3).join(', ')}; at 16 the bar ${at.controls.slice(1, 3).join(', ')} (end, bottom)${at.hints ? `, the hints ${at.hints.slice(0, 2).join(', ')} (top, end)` : ''}`);
});

test('the ball\'s dots by their links: with unravel.dot from 4 to 64 a note with no link is 4 across and the most linked 64, by the root between; the smaller dots are drawn over the bigger', async ({ page, isMobile }, info) => {
  if (!isMobile) await page.setViewportSize({ width: 1440, height: 900 });
  // 19 notes in four islands and one with no link; the ball held, still and without depth, so each dot is its whole size.
  const go = async (query) => {
    await page.goto(`/pages/node-map.html?defaults=1&islands=1&lone=1&height=708&hold=60000&${query}`);
    await page.waitForFunction(() => { const b = typeof window.read === 'function' && window.read().ball; return b && b[5] > 700; });
  };
  await go('dotfrom=4&dotto=64&depth=0&turn=0');
  const degrees = await page.evaluate(() => window.degrees);
  const ids = Object.keys(degrees);
  const most = Math.max(...Object.values(degrees));
  const hub = ids.find((id) => degrees[id] === most);
  const lone = ids.find((id) => degrees[id] === 0);
  expect([most, degrees.n19], 'the map: its most linked note has 5 links, and one has none').toEqual([5, 0]);
  const wide = await page.evaluate((all) => Object.fromEntries(all.map((id) => [id, window.ballDot(id)])), ids);
  const whole = (await read(page)).ball;
  const stageSize = (await read(page)).stage;
  // The ball is a third of the stage's shorter side, and no dot is wider than half of it: 64 on a desk, less on a phone's narrow map.
  const ball = Math.max(96, Math.min(...stageSize) / 3);
  const top = Math.min(64, ball / 2);
  if (!isMobile) expect(top, 'a desk\'s ball has room for 64').toBe(64);
  expect(wide[lone][0], 'a note with no link: 4').toBeCloseTo(4, 3);
  expect(wide[hub][0], `the most linked: ${top}`).toBeCloseTo(top, 1);
  ids.forEach((id) => expect(wide[id][0], `${id}, ${degrees[id]} links`).toBeCloseTo(Math.min(top, 4 + 60 * Math.sqrt(degrees[id] / most)), 1));
  expect(whole[0], 'the biggest dot drawn').toBeCloseTo(top, 1);
  expect(whole[1], 'the smallest').toBeCloseTo(4, 3);
  // Drawn: the canvas has ink 64 wide where the hub is. Its middle is its own colour unless a smaller dot lies on it.
  const inks = await page.evaluate(([x, y]) => [window.inkAt(x, y)[3], window.inkAt(x + 29, y)[3], window.inkAt(x - 29, y)[3], window.inkAt(x, y + 29)[3], window.inkAt(x, y - 29)[3]], wide[hub].slice(1));
  if (!isMobile) inks.forEach((alpha) => expect(alpha, 'the hub\'s dot is drawn to 29 from its middle each way').toBeGreaterThan(200));
  // A smaller dot whose middle lies inside a bigger one is drawn over it: the canvas shows the smaller one's colour there.
  const COLOURS = ['#FFD02D', '#008CFF', '#00BF6E', '#FF3C78', '#8A4DFF'];
  const rgb = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
  const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) <= 12);
  const over = async () => {
    const now = await page.evaluate((all) => Object.fromEntries(all.map((id) => [id, window.ballDot(id)])), ids);
    const found = [];
    for (const small of ids) for (const big of ids) {
      const s = now[small]; const b = now[big];
      const si = Number(small.slice(1)) % 6; const bi = Number(big.slice(1)) % 6;
      // Its middle well inside the bigger one, both with a colour of their own, and no third dot over the spot.
      if (small === big || s[0] >= b[0] || s[0] < 12 || si === 5 || bi === 5 || si === bi) continue;
      if (Math.hypot(s[1] - b[1], s[2] - b[2]) > b[0] / 2 - 3) continue;
      if (ids.some((id) => id !== small && id !== big && now[id][0] <= s[0] && Math.hypot(now[id][1] - s[1], now[id][2] - s[2]) < now[id][0] / 2 + 2)) continue;
      found.push({ small, big, ink: await page.evaluate(([x, y]) => window.inkAt(x, y).slice(0, 3), s.slice(1)), want: rgb(COLOURS[si]), not: rgb(COLOURS[bi]) });
    }
    return found;
  };
  // A small ball, so its dots lie over each other.
  await go('dotfrom=4&dotto=64&depth=0&turn=0&size=0.1');
  const pairs = await over();
  expect(pairs.length, 'on a crowded ball some dot\'s middle lies inside a bigger one').toBeGreaterThan(0);
  pairs.forEach((pair) => expect(near(pair.ink, pair.want), `${pair.small} over ${pair.big}: ${pair.ink} is ${pair.small}'s ${pair.want}, not ${pair.not}`).toBe(true));
  // With depth (as it comes) a dot at the back is 0.7 of its size, so the two ends are between 0.7 of theirs and whole.
  await go('dotfrom=4&dotto=64');
  const deep = await page.evaluate(([a, b]) => [window.ballDot(a)[0], window.ballDot(b)[0]], [hub, lone]);
  expect(deep[0]).toBeGreaterThanOrEqual(top * 0.7 - 0.1); expect(deep[0]).toBeLessThanOrEqual(top + 0.1);
  expect(deep[1]).toBeGreaterThanOrEqual(4 * 0.7 - 0.01); expect(deep[1]).toBeLessThanOrEqual(4.01);
  // `links`: the count `to` is reached at. At 10, the hub's 5 links are half of it: 4 + 60 * root(0.5).
  await go('dotfrom=4&dotto=64&dotlinks=10&depth=0&turn=0');
  const part = await page.evaluate((id) => window.ballDot(id)[0], hub);
  expect(part).toBeCloseTo(4 + 60 * Math.sqrt(0.5), 3);
  expect(part).toBeLessThan(top);
  // It still opens into the map: each dot comes to its own size there.
  await page.goto('/pages/node-map.html?defaults=1&islands=1&lone=1&height=708&dotfrom=4&dotto=64');
  await page.waitForFunction(() => typeof window.read === 'function' && window.read().settled && window.read().drawn > 0 && !window.read().unravel && !window.read().running, null, { timeout: 30_000 });
  expect((await read(page)).ball, 'open: no ball').toBe(null);
  note(info, 'measured', `a ball a third of a stage ${stageSize.join(' x ')} (${Math.round(ball)} across), unravel.dot 4 to 64: ${lone} (0 links) ${wide[lone][0].toFixed(2)}, ${hub} (${most} links) ${wide[hub][0].toFixed(2)}, n5 (${degrees.n5} links) ${wide.n5[0].toFixed(2)}; with depth ${deep[1].toFixed(2)} and ${deep[0].toFixed(2)}; links 10: hub ${part.toFixed(2)}; drawn over a bigger dot: ${pairs.map((pair) => `${pair.small} over ${pair.big}`).join(', ')}`);
});

// Round eleven.
test('trail false: inside an island the bar says nothing of where the map is and is the width it was; Escape still steps back out and it is still said; as it comes the bar grows', async ({ page, isMobile }, info) => {
  test.skip(isMobile, 'the keys: Shift F and Escape');
  const all = await quiet(page, 'defaults=1&islands=1&height=560&trail=0', 1440);
  const wide = all.controls[2] - all.controls[0];
  expect(all.buttons).toBe('Zoom Out | Zoom In | Fit');
  await byKeys(page);
  await page.keyboard.press('Shift+F');
  await page.waitForFunction(() => window.read().nodes < 19 && !window.read().running);
  const inside = await read(page);
  expect(inside.buttons, 'no Show All').toBe('Zoom Out | Zoom In | Fit');
  expect(inside.steps, 'no chevron').toEqual([]);
  expect(inside.where, 'no name').toBe('');
  expect(inside.controls[2] - inside.controls[0], 'the bar is as wide as it was').toBe(wide);
  expect(inside.live, 'what is shown is still said').toBe(`Showing ${inside.nodes} of 19`);
  // A node of it and what it links to: still nothing in the bar.
  await byKeys(page);
  await page.keyboard.press('f');
  await page.waitForFunction(() => window.focused.at(-1).why === 'node' && !window.read().running);
  const node = await read(page);
  expect(node.steps).toEqual([]);
  expect(node.controls[2] - node.controls[0]).toBe(wide);
  // Escape steps back: to the island, then to every node.
  await page.locator('.node-map-stage').focus();
  await page.keyboard.press('Escape');
  await page.waitForFunction((n) => window.read().nodes === n && !window.read().running, inside.nodes);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => window.read().nodes === 19 && !window.read().running);
  const back = await read(page);
  expect(back.live).toBe('Showing all 19');
  expect(back.controls[2] - back.controls[0]).toBe(wide);
  // Turned off on a map that is up, inside an island: the trail goes from the bar, and comes back when asked for again.
  await quiet(page, 'defaults=1&islands=1&height=560', 1440);
  await byKeys(page);
  await page.keyboard.press('Shift+F');
  await page.waitForFunction(() => window.read().nodes < 19 && !window.read().running);
  const grown = await read(page);
  expect(grown.buttons, 'as it comes: Show All').toContain('Show All');
  expect(grown.controls[2] - grown.controls[0], 'as it comes the bar grows with the trail').toBeGreaterThan(wide + 40);
  await page.evaluate(() => window.setProps({ trail: false }));
  await page.waitForFunction(() => !window.read().buttons.includes('Show All'));
  const off = await read(page);
  expect(off.controls[2] - off.controls[0]).toBe(wide);
  expect(off.nodes, 'still inside').toBe(grown.nodes);
  // The React part.
  await page.goto('/pages/node-map-react.html?trail=0');
  await page.waitForFunction(() => window.read && window.read().settled && !window.read().running);
  const r0 = await page.evaluate(() => window.read());
  await page.locator('.node-map-stage').focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Shift+F');
  await page.waitForFunction(() => window.read().nodes < 19 && !window.read().running);
  const r1 = await page.evaluate(() => window.read());
  const plain = (row) => row.map((each) => (/%$/.test(each) ? '%' : each));
  expect(plain(r1.row), 'React: the bar holds the zoom and Fit alone').toEqual(plain(r0.row));
  expect(r1.row.join(' ')).not.toContain('Show All');
  expect(r1.bar, 'React: one width').toBe(r0.bar);
  expect(r1.live).toBe(`Showing ${r1.nodes} of 19`);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => window.read().nodes === 19 && !window.read().running);
  note(info, 'measured', `trail false: the bar ${wide} wide with every island, inside one and on a node; as it comes ${grown.controls[2] - grown.controls[0]} inside an island; React ${r0.bar} and ${r1.bar}`);
});

/**
 * A steady drag of the zoom slider from 100% to the end of its track, a move every 16 ms, read every frame: the zoom
 * (from where two notes are drawn), the thumb's own value, and each `input` the slider fires.
 */
async function steadySlide(page, ids, secs = 1.5) {
  await page.evaluate(([a, b]) => {
    const stage = document.querySelector('.node-map-stage');
    const input = document.querySelector('.node-map-zoom .slider-input');
    window.rec = { on: false, frames: [], inputs: [] };
    const scale = () => { const p = stage.nodeMapSpot(a); const q = stage.nodeMapSpot(b); return Math.hypot(p[0] - q[0], p[1] - q[1]) / Math.hypot(p[2] - q[2], p[3] - q[3]); };
    const loop = (t) => { if (window.rec.on) window.rec.frames.push({ t, s: scale(), v: Number(input.value) }); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    input.addEventListener('input', () => { if (window.rec.on) window.rec.inputs.push({ t: performance.now(), v: Number(input.value) }); }, true);
  }, ids);
  const s = await page.evaluate(() => { const i = document.querySelector('.node-map-zoom .slider-input'); const b = i.getBoundingClientRect(); return { min: Number(i.min), max: Number(i.max), left: b.left, right: b.right, y: b.top + b.height / 2 }; });
  const xOf = (v) => s.left + 8 + ((v - s.min) / (s.max - s.min)) * (s.right - s.left - 16);
  // A press well away from the thumb first (a press on the thumb itself moves nothing), then the press at 100%.
  await page.mouse.click(xOf(s.min + 6), s.y);
  await page.waitForTimeout(400);
  await page.mouse.move(xOf(0), s.y);
  await page.mouse.down();
  await page.waitForTimeout(500);
  await page.evaluate(() => { window.rec.on = true; });
  const n = Math.round(secs * 60);
  const began = Date.now();
  for (let i = 1; i <= n; i += 1) {
    const wait = began + (i * 1000) / 60 - Date.now();
    if (wait > 0) await page.waitForTimeout(wait);
    await page.mouse.move(xOf(0) + ((xOf(s.max) + 2 - xOf(0)) * i) / n, s.y);
  }
  await page.waitForTimeout(500);
  const rec = await page.evaluate(() => { window.rec.on = false; return window.rec; });
  await page.mouse.up();
  const first = rec.inputs[0].t; const last = rec.inputs.at(-1).t;
  const during = rec.frames.filter((f) => f.t >= first && f.t <= last + 20);
  const steps = [];
  for (let i = 1; i < during.length; i += 1) steps.push(Math.log2(during[i].s) - Math.log2(during[i - 1].s));
  const mean = steps.reduce((a, b) => a + b, 0) / steps.length;
  // A stall: a frame in which the zoom moved under a fifth of its mean step. A jump: over twice it.
  const stalls = steps.filter((d) => Math.abs(d) < Math.abs(mean) / 5).length;
  const jumps = steps.filter((d) => Math.abs(d) > 2 * Math.abs(mean)).length;
  // The thumb behind the pointer: frames in which the slider's value is under what the slider last reported.
  const asked = (t) => { let v = null; for (const e of rec.inputs) { if (e.t <= t) v = e.v; else break; } return v; };
  const behind = during.filter((f) => { const v = asked(f.t); return v !== null && f.v < v - 0.001; }).length;
  const end = rec.frames.at(-1).s;
  const there = rec.frames.find((f) => f.t >= last && Math.abs(f.s / end - 1) < 0.01);
  return { inputs: rec.inputs.length, places: new Set(rec.inputs.map((e) => e.v)).size, frames: during.length, stalls, jumps, behind, from: during[0].s, to: end, settle: there ? Math.round(there.t - last) : null, max: s.max };
}

for (const kind of ['React, an app\'s full cards', 'Respawn']) {
  test(`${kind}: a steady drag of the zoom slider moves the zoom every frame, as the wheel does: no frame stands still, the thumb stays with the pointer, and each place of it is reported once`, async ({ page, isMobile }, info) => {
    test.skip(isMobile, 'a map under 480 wide draws no slider');
    await page.setViewportSize({ width: 1440, height: 820 });
    if (kind === 'Respawn') await quiet(page, 'defaults=1&islands=1&height=600&full=1');
    else { await page.goto('/pages/node-map-react.html?height=600'); await page.waitForFunction(() => window.read && window.read().settled && !window.read().running); }
    const ran = await steadySlide(page, ['n0', 'n8']);
    expect(ran.to, 'the drag went from 100% to the end').toBeGreaterThan(3.5);
    expect(ran.from).toBeLessThan(1.1);
    // An ease begun again at each place stood still in the frame it began in: half the frames of a drag.
    expect(ran.stalls, `frames in which the zoom stood still, of ${ran.frames}`).toBeLessThanOrEqual(Math.ceil(ran.frames * 0.05));
    expect(ran.jumps, 'frames in which it leapt').toBeLessThanOrEqual(Math.ceil(ran.frames * 0.05));
    // The thumb is where the pointer put it, not where the map has got to: it is never written back behind, so the
    // browser never reports the same place a second time.
    expect(ran.behind, 'frames with the thumb behind where it was put').toBe(0);
    expect(ran.inputs, 'each place of the thumb reported once').toBe(ran.places);
    expect(ran.settle, 'the zoom is there soon after the last move').toBeLessThanOrEqual(400);
    const now = await page.evaluate(() => { const i = document.querySelector('.node-map-zoom .slider-input'); return { value: Number(i.value), text: i.getAttribute('aria-valuetext'), said: document.querySelector('.node-map-zoom-said').textContent, zoom: Number(document.querySelector('.node-map-stage').dataset.zoom) }; });
    expect(now.value, 'at rest the thumb is at the end').toBe(ran.max);
    expect(now.said, 'and the percent and the slider say the zoom').toBe(`${now.zoom}%`);
    expect(now.text).toBe(`${now.zoom}%`);
    note(info, 'measured', `${kind}: ${ran.inputs} inputs for ${ran.places} places over ${ran.frames} frames, ${ran.stalls} stalls, ${ran.jumps} jumps, thumb behind in ${ran.behind}; ${Math.round(ran.from * 100)}% to ${Math.round(ran.to * 100)}%, there ${ran.settle} ms after the last move`);
  });
}

/** What a group's Fit is judged by: each full card's box, how far the cards as a whole are from the stage's edges, and where their middle is. */
const cardsIn = (at) => {
  const left = Math.min(...at.cards.map((c) => c.box[0] - c.box[2] / 2)); const right = Math.max(...at.cards.map((c) => c.box[0] + c.box[2] / 2));
  const top = Math.min(...at.cards.map((c) => c.box[1] - c.box[3] / 2)); const bottom = Math.max(...at.cards.map((c) => c.box[1] + c.box[3] / 2));
  return { gaps: [left, top, at.stage[0] - right, at.stage[1] - bottom], middle: [(left + right) / 2, (top + bottom) / 2], apart: at.cards.length < 2 ? 0 : Math.hypot(at.cards[0].box[0] - at.cards[1].box[0], at.cards[0].box[1] - at.cards[1].box[1]) };
};

for (const most of [0, 8]) {
  test(`a group of two, entered from far out and off to a side${most ? `, maxZoom ${most}` : ''}: its Fit goes to ${most ? 'where the room ends, past 400%' : 'the closest zoom, 400%'}, both full cards open, inside the map and in its middle; Show All and Escape end on every node fitted, not on the view before`, async ({ page, isMobile }, info) => {
    test.skip(isMobile, 'the wheel and a drag take it far out');
    const first = await quiet(page, `defaults=1&islands=1&names=1&height=560&full=1${most ? `&maxzoom=${most}` : ''}`, 1440);
    const box = await stageBox(page);
    // Far out and off to a side: the wheel out over a corner, then a drag.
    await page.mouse.move(box.x + 200, box.y + 150);
    for (let i = 0; i < 6; i += 1) { await page.mouse.wheel(0, 120); await page.waitForTimeout(30); }
    await rest(page);
    await page.mouse.move(box.x + 700, box.y + 300);
    await page.mouse.down();
    await page.mouse.move(box.x + 1000, box.y + 420, { steps: 8 });
    await page.mouse.up();
    await rest(page);
    const far = await read(page);
    expect(far.zoom, 'far out').toBeLessThan(first.zoom / 2);
    expect(far.drawnBox.slice(0, 4).map(Math.round), 'and not where Fit had it').not.toEqual(first.drawnBox.slice(0, 4).map(Math.round));
    const enter = async () => {
      const two = (await read(page)).names.find((name) => name.count === 2);
      await page.mouse.click(box.x + two.x, box.y + two.y);
      await page.waitForFunction(() => window.read().nodes === 2 && window.read().cards.length === 2 && !window.read().running);
      // A card measured after the view came to rest is fitted to, eased: wait that out.
      await page.waitForTimeout(400);
      await rest(page);
      return read(page);
    };
    const inside = await enter();
    const cards = cardsIn(inside);
    expect(inside.level, 'the full cards').toBe(3);
    expect(inside.cards.length, 'both open').toBe(2);
    expect(inside.cards.every((card) => card.box[2] === 240), 'each a full card, 240 wide').toBe(true);
    if (most) expect(inside.zoom, 'past 400%, with maxZoom 8').toBeGreaterThan(400);
    else expect(inside.zoom, 'to the closest zoom: it was held at 200% with the map mostly empty').toBe(400);
    expect(inside.zoom).toBeLessThanOrEqual(most ? most * 100 : 400);
    expect(Math.min(...cards.gaps), 'both cards inside the map, 16 at the least').toBeGreaterThanOrEqual(15.4);
    expect(Math.abs(cards.middle[0] - inside.stage[0] / 2), 'in the middle across').toBeLessThanOrEqual(1.5);
    expect(underControls(inside, 0), 'clear of the bar').toBe(false);
    if (most) expect(cards.apart, 'further apart than at 400%').toBeGreaterThan(300);
    // Show All: every node, fitted as the first view was, wherever the map was left before it went in.
    await page.locator('.node-map-controls button', { hasText: 'Show All' }).click();
    await page.waitForFunction(() => window.read().nodes === 19 && !window.read().running);
    const back = await read(page);
    expect(back.zoom, 'Fit for every node, not the far-out view').toBe(first.zoom);
    expect(back.drawnBox.slice(0, 4).map(Math.round), 'in the room and in its middle, as the first view').toEqual(first.drawnBox.slice(0, 4).map(Math.round));
    expect(Math.min(...gaps(back)), '16 at the least round everything').toBeGreaterThanOrEqual(15.4);
    // It rests on Fit: the box changing size fits it again.
    await page.setViewportSize({ width: 1200, height: 760 });
    await page.waitForFunction(() => window.read().stage[0] === 1168 && !window.read().running);
    expect(Math.min(...gaps(await read(page))), 'still fitted after the window changed').toBeGreaterThanOrEqual(15.4);
    await page.setViewportSize({ width: 1440, height: 760 });
    await page.waitForFunction(() => window.read().stage[0] === 1408 && !window.read().running);
    // Again, from a view moved off Fit, and Escape: the same.
    await page.mouse.move(box.x + 300, box.y + 200);
    await page.mouse.down();
    await page.mouse.move(box.x + 420, box.y + 260, { steps: 6 });
    await page.mouse.up();
    await rest(page);
    const again = await enter();
    expect(again.zoom).toBe(inside.zoom);
    // The window is made smaller while inside: the way back out is fitted to the room there is now.
    await page.setViewportSize({ width: 1000, height: 760 });
    await page.waitForFunction(() => window.read().stage[0] === 968 && !window.read().running);
    await page.locator('.node-map-stage').focus();
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => window.read().nodes === 19 && !window.read().running);
    const small = await read(page);
    const g = gaps(small);
    expect(Math.min(...g), 'Escape: every node inside the smaller map').toBeGreaterThanOrEqual(15.4);
    expect(Math.min(Math.abs(g[0] - g[2]), Math.abs(g[1] - g[3])), 'in its middle on the axis that does not bind').toBeLessThanOrEqual(1.5);
    note(info, 'measured', `far out ${far.zoom}%; the group of two at ${inside.zoom}%, its cards ${cards.gaps.map((v) => Math.round(v)).join(', ')} from the stage's edges and ${Math.round(cards.apart)} apart; back at ${back.zoom}% (the first view ${first.zoom}%), gaps ${gaps(back).map((v) => Math.round(v)).join(', ')}; after Escape in a 968 map ${small.zoom}%, gaps ${g.map((v) => Math.round(v)).join(', ')}`);
  });
}

test('React, maxZoom 8: a group of two whose cards (240 by 300) would cover each other at 400% fits past it with both open and inside the map, and Escape ends on every note fitted', async ({ page, isMobile }, info) => {
  test.skip(isMobile, 'a press on an island\'s name with a mouse');
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.goto('/pages/node-map-react.html?names=1&height=1000&maxzoom=8');
  await page.waitForFunction(() => window.read && window.read().settled && !window.read().running);
  const first = await page.evaluate(() => window.read());
  const box = await stageBox(page);
  // Off Fit first.
  await page.mouse.move(box.x + 300, box.y + 200);
  for (let i = 0; i < 5; i += 1) { await page.mouse.wheel(0, 120); await page.waitForTimeout(30); }
  await page.waitForFunction(() => !window.read().running);
  const two = await page.evaluate(() => document.querySelector('.node-map-stage').nodeMapNames().find((name) => name.count === 2));
  await page.mouse.click(box.x + two.x, box.y + two.y);
  await page.waitForFunction(() => window.read().nodes === 2 && window.read().cards === 2 && !window.read().running);
  await page.waitForTimeout(400);
  await page.waitForFunction(() => !window.read().running);
  const inside = await page.evaluate(() => ({ ...window.read(), boxes: [...document.querySelectorAll('.node-map-card')].map((card) => { const c = card.getBoundingClientRect(); const s = document.querySelector('.node-map-stage').getBoundingClientRect(); return [c.left - s.left, c.top - s.top, s.right - c.right, s.bottom - c.bottom]; }) }));
  expect(inside.zoom, 'past 400%: at 400% one card would cover the other and only one would open').toBeGreaterThan(400);
  expect(inside.zoom).toBeLessThanOrEqual(800);
  expect(inside.level).toBe(3);
  expect(inside.boxes.length, 'both open').toBe(2);
  expect(Math.min(...inside.boxes.flat()), 'both cards inside the map, 16 at the least').toBeGreaterThanOrEqual(15.4);
  await page.locator('.node-map-stage').focus();
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => window.read().nodes === 19 && !window.read().running);
  const back = await page.evaluate(() => window.read());
  expect(back.zoom, 'Fit for every note').toBe(first.zoom);
  note(info, 'measured', `React: the group of two at ${inside.zoom}%, its cards ${inside.boxes.map((b) => b.map(Math.round).join('/')).join(' and ')} from the stage's edges; back at ${back.zoom}% (first ${first.zoom}%)`);
});

test('maxZoom: as it comes the map stops at 400%; with 8 the + button, the slider and the wheel go to 800%; brought back down on a map that is up, the view comes in to it', async ({ page, isMobile }, info) => {
  const plain = await quiet(page, 'defaults=1&count=12&height=560', isMobile ? undefined : 1440);
  const up = async () => { for (let i = 0; i < 12; i += 1) { await page.locator('.node-map-controls button[aria-label="Zoom In"]').click(); await rest(page); } return read(page); };
  expect((await up()).zoom, 'as it comes').toBe(400);
  if (plain.slider) expect(plain.slider.max).toBe(20);
  const wide = await quiet(page, 'defaults=1&count=12&height=560&maxzoom=8');
  if (wide.slider) expect(wide.slider.max, 'the slider\'s track ends at 800%').toBe(30);
  const most = await up();
  expect(most.zoom, 'with maxZoom 8').toBe(800);
  if (most.slider) { expect(most.slider.value).toBe(30); expect(most.slider.said).toBe('800%'); }
  expect(wide.zoom, 'the first view is as it was: Fit is not moved by it').toBe(plain.zoom);
  if (!isMobile) {
    // The wheel stops there too.
    const [x, y] = await middle(page);
    await page.mouse.move(x, y);
    for (let i = 0; i < 8; i += 1) await page.mouse.wheel(0, -400);
    await rest(page);
    expect((await read(page)).zoom).toBe(800);
  }
  // An app's 20 is held at 8; brought down to 2 on a map that is up, the view comes in to 200%.
  await page.evaluate(() => window.setProps({ maxZoom: 20 }));
  expect((await up()).zoom).toBe(800);
  await page.evaluate(() => window.setProps({ maxZoom: 2 }));
  await page.waitForFunction(() => window.read().zoom === 200 && !window.read().running);
  const down = await read(page);
  if (down.slider) expect(down.slider.max).toBe(10);
  note(info, 'measured', `the first view ${plain.zoom}% either way; + stops at 400% as it comes and at ${most.zoom}% with maxZoom 8; brought down to 2 the view is at ${down.zoom}%`);
});

test('linkWidth: a link is 1 wide as it comes, and 1.5 and 2 when asked for, read from the canvas; changed on a map that is up it is drawn again', async ({ page, isMobile }, info) => {
  test.skip(isMobile, 'Shift F, from the keys, goes into the group of two');
  // How wide the link between two notes is drawn: the ink in a square of 20 round its middle, over the length of it that crosses the square.
  const wide = () => page.evaluate(() => {
    const stage = document.querySelector('.node-map-stage');
    const canvas = document.querySelector('.node-map-canvas');
    const a = stage.nodeMapSpot('n17'); const b = stage.nodeMapSpot('n18');
    const k = canvas.width / canvas.getBoundingClientRect().width;
    const side = 20;
    const data = canvas.getContext('2d').getImageData(Math.round(((a[0] + b[0]) / 2 - side / 2) * k), Math.round(((a[1] + b[1]) / 2 - side / 2) * k), Math.round(side * k), Math.round(side * k)).data;
    let ink = 0;
    for (let i = 3; i < data.length; i += 4) ink += data[i] / 255;
    const far = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const crossing = side / Math.max(Math.abs(b[0] - a[0]) / far, Math.abs(b[1] - a[1]) / far);
    return { width: ink / (k * k * crossing), apart: far };
  });
  const into = async (query) => {
    await quiet(page, `defaults=1&islands=1&height=560${query}`, 1440);
    await page.locator('.node-map-stage').focus();
    await page.evaluate(() => window.setProps({ focus: ['n17', 'n18'] }));
    await page.waitForFunction(() => window.read().nodes === 2 && !window.read().running);
    return wide();
  };
  const one = await into('');
  expect(one.apart, 'the two notes are far enough apart for the square to hold only their link').toBeGreaterThan(120);
  expect(Math.abs(one.width - 1), `as it comes: ${one.width.toFixed(2)}`).toBeLessThanOrEqual(0.12);
  const half = await into('&linkw=1.5');
  expect(Math.abs(half.width - 1.5), `linkWidth 1.5: ${half.width.toFixed(2)}`).toBeLessThanOrEqual(0.15);
  const two = await into('&linkw=2');
  expect(Math.abs(two.width - 2), `linkWidth 2: ${two.width.toFixed(2)}`).toBeLessThanOrEqual(0.2);
  // Changed on a map that is up: drawn again at once, nothing else moved.
  const zoom = (await read(page)).zoom;
  await page.evaluate(() => window.setProps({ linkWidth: 1 }));
  await page.waitForFunction(() => !window.read().running);
  const again = await wide();
  expect(Math.abs(again.width - 1), `back to 1: ${again.width.toFixed(2)}`).toBeLessThanOrEqual(0.12);
  expect((await read(page)).zoom).toBe(zoom);
  note(info, 'measured', `the link between two notes ${Math.round(one.apart)} apart: ${one.width.toFixed(2)} as it comes, ${half.width.toFixed(2)} at 1.5, ${two.width.toFixed(2)} at 2, ${again.width.toFixed(2)} set back to 1`);
});

/**
 * Every frame for `ms` after `change` runs in the page: the card layer's opacity, the least opacity of any card, how
 * many cards there are and where each is; and how many card elements were taken away or put in.
 */
async function cardsThrough(page, change, arg, ms = 1500) {
  await page.evaluate(() => {
    window.seen = []; window.swapped = 0;
    const layer = document.querySelector('.node-map-cards');
    if (window.swaps) window.swaps.disconnect();
    window.swaps = new MutationObserver((list) => list.forEach((m) => { window.swapped += m.addedNodes.length + m.removedNodes.length; }));
    window.swaps.observe(layer, { childList: true });
    const stage = document.querySelector('.node-map-stage').getBoundingClientRect();
    window.seeing = true;
    const loop = () => {
      const cards = [...document.querySelectorAll('.node-map-card')];
      window.seen.push({ layer: Number(getComputedStyle(layer).opacity), least: cards.length ? Math.min(...cards.map((card) => Number(getComputedStyle(card).opacity))) : 0, at: cards.map((card) => { const b = card.getBoundingClientRect(); return `${card.dataset.node} ${Math.round(b.left - stage.left)} ${Math.round(b.top - stage.top)}`; }).join(', ') });
      if (window.seeing) requestAnimationFrame(loop);
    };
    loop();
  });
  await page.evaluate(change, arg);
  await page.waitForTimeout(ms);
  return page.evaluate(() => { window.seeing = false; const first = window.seen[0]; return { frames: window.seen.length, swapped: window.swapped, first, hidden: window.seen.filter((f) => f.layer < 1 || f.least < 1).length, moved: window.seen.filter((f) => f.at !== first.at).length, last: window.seen.at(-1) }; });
}

test('a node\'s colour changed with the full cards shown (new nodes, and the same places in a new object): no card is hidden, faded or moved in any frame, only the changed node\'s card is made again, and what is selected stays', async ({ page, isMobile }, info) => {
  test.skip(isMobile, 'the + button takes it to the full cards at a desk\'s width');
  await quiet(page, 'defaults=1&islands=1&height=560&full=1&places=saved&drag=shift&picked=', 1440);
  for (let i = 0; i < 6; i += 1) { await page.locator('.node-map-controls button[aria-label="Zoom In"]').click(); await rest(page); }
  const at = await read(page);
  expect(at.zoom).toBe(400);
  expect(at.cards.length, 'full cards shown').toBeGreaterThanOrEqual(3);
  const ids = at.cards.map((card) => card.id);
  await page.evaluate((chosen) => window.pick(chosen), ids.slice(0, 2));
  await rest(page);
  expect(await page.locator('.node-map-card[data-selected="true"]').count(), 'two selected').toBe(2);
  const cases = {
    'a new nodes array with one colour changed': (chosen) => window.setProps({ nodes: window.given.nodes.map((node) => (node.id === chosen[0] ? { ...node, color: '#d4483b' } : node)) }),
    'the same places in a new object': () => window.setProps({ places: { ...window.given.places } }),
    'both, four colours': (chosen) => window.setProps({ nodes: window.given.nodes.map((node) => (chosen.slice(0, 4).includes(node.id) ? { ...node, color: '#2f7bd6' } : node)), places: { ...window.given.places } }),
    'the places as the map tells of them, to a tenth': () => window.setProps({ places: Object.fromEntries(Object.entries(window.given.places).map(([id, at]) => [id, { x: Math.round(at.x * 10) / 10, y: Math.round(at.y * 10) / 10 }])) }),
  };
  const said = [];
  for (const [name, change] of Object.entries(cases)) {
    const ran = await cardsThrough(page, change, ids);
    expect(ran.frames, name).toBeGreaterThan(30);
    expect(ran.first.layer, `${name}: the layer is there to begin with`).toBe(1);
    expect(ran.hidden, `${name}: frames with the card layer or a card under full strength, of ${ran.frames}`).toBe(0);
    expect(ran.moved, `${name}: frames with a card somewhere else`).toBe(0);
    // Respawn has no way to change a card in place: the card of a node that changed is put in its old one's place
    // (one out, one in), at once and where it was; no other card is touched.
    const remade = { 'a new nodes array with one colour changed': 1, 'both, four colours': Math.min(4, ids.length) }[name] || 0;
    expect(ran.swapped, `${name}: card elements taken away or put in`).toBe(remade * 2);
    const now = await read(page);
    expect(now.zoom, name).toBe(400);
    expect(now.cards.length, name).toBe(at.cards.length);
    expect(await page.locator('.node-map-card[data-selected="true"]').count(), `${name}: what is selected stays`).toBe(2);
    said.push(`${name}: ${ran.hidden} of ${ran.frames} frames hidden, ${ran.moved} moved, ${ran.swapped / 2} cards made again`);
  }
  // Places that do differ still move the map: a node given another place is there.
  const to = { ...(await page.evaluate(() => window.given.places)) };
  to[ids[0]] = { x: to[ids[0]].x + 40, y: to[ids[0]].y };
  const was = at.cards.find((card) => card.id === ids[0]).box[0];
  await page.evaluate((places) => window.setProps({ places }), to);
  await rest(page);
  const after = (await read(page)).cards.find((card) => card.id === ids[0]);
  expect(Math.abs(after.box[0] - was - 160), 'a place 40 further on is 160 further on at 400%').toBeLessThanOrEqual(1.5);
  note(info, 'measured', `${at.cards.length} full cards at 400%, two selected. ${said.join('; ')}`);
});

test('React: a note\'s colour changed with the app\'s cards shown, as an app does it (new nodes, its places in a new object): no card is hidden, faded, moved or made again, and the cards show the new colour', async ({ page, isMobile }, info) => {
  test.skip(isMobile, 'the + button takes it to the full cards at a desk\'s width');
  await page.setViewportSize({ width: 1440, height: 820 });
  await page.goto('/pages/node-map-react.html?height=600');
  await page.waitForFunction(() => window.read && window.read().settled && !window.read().running);
  for (let i = 0; i < 6; i += 1) { await page.locator('.node-map-controls button[aria-label="Zoom In"]').click(); await page.waitForFunction(() => !window.read().running); }
  await page.waitForTimeout(400);
  const at = await page.evaluate(() => ({ ...window.read(), ids: [...document.querySelectorAll('.node-map-card')].map((card) => card.dataset.node) }));
  expect(at.zoom).toBe(400);
  expect(at.cards, 'the app\'s cards shown').toBeGreaterThanOrEqual(3);
  const chosen = at.ids.slice(0, 4);
  const ran = await cardsThrough(page, (ids) => window.recolour(ids, '#d4483b'), chosen, 3000);
  expect(ran.first.layer).toBe(1);
  expect(ran.hidden, `frames with the card layer or a card under full strength, of ${ran.frames}`).toBe(0);
  expect(ran.moved, 'frames with a card somewhere else').toBe(0);
  expect(ran.swapped, 'card elements taken away or put in').toBe(0);
  const now = await page.evaluate((ids) => ({ ...window.read(), colours: ids.map((id) => document.querySelector(`.node-map-card[data-node="${id}"] .note`).dataset.color) }), chosen);
  expect(now.cards).toBe(at.cards);
  expect(now.zoom).toBe(400);
  expect(now.colours, 'each card was rendered with its note\'s new colour').toEqual(chosen.map(() => '#d4483b'));
  // Again, another colour: the same.
  const twice = await cardsThrough(page, (ids) => window.recolour(ids, '#2f7bd6'), chosen);
  expect(twice.hidden + twice.moved + twice.swapped).toBe(0);
  note(info, 'measured', `React: ${at.cards} cards at 400%, ${chosen.length} notes recoloured: ${ran.hidden} of ${ran.frames} frames hidden over 3 s, ${ran.moved} moved, ${ran.swapped} elements swapped; a second time ${twice.hidden} of ${twice.frames}`);
});
