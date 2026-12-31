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

test('a fresh map opens from a ball, once: it sits for a second and a half and is open in three; a timing of the app\'s own is kept; saved places and less motion have none', async ({ page, isMobile }, info) => {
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
  expect(took, 'not before the ball has sat and its last node has travelled').toBeGreaterThanOrEqual(2700);
  expect(took, 'open three seconds after the first drawing, and a little for the frames').toBeLessThanOrEqual(3600);
  await rest(page);
  const open = await read(page);
  await page.waitForTimeout(300);
  expect((await read(page)).drawn, 'and then it is still').toBe(open.drawn);
  // A timing of the app's own: half a second on the ball, then 500 ms more.
  await page.goto('/pages/node-map.html?defaults=1&count=60&hold=500&stagger=200&travel=300');
  await page.waitForFunction(() => typeof window.read === 'function' && window.read().drawn > 0);
  const quick = Date.now();
  await page.waitForFunction(() => !window.read().unravel);
  expect(Date.now() - quick).toBeGreaterThanOrEqual(800);
  expect(Date.now() - quick).toBeLessThanOrEqual(1600);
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
  expect((await read(page)).zoom).toBe(100);
  await page.keyboard.press('Escape');
  await rest(page);
  expect((await read(page)).zoom).toBe(at.zoom);
});

test('500 nodes: far out, nodes too near to tell apart are bodies with their count; the keys read "N notes"; Enter opens one where it is, only as far as it takes, the keys on its lead note, and Escape goes back; a press does too', async ({ page, isMobile }) => {
  const toBody = async (query) => {
    const at = await quiet(page, `defaults=1&count=500&height=560${query}`, isMobile ? undefined : 1440);
    expect(at.bodies, 'bodies at Fit').toBeGreaterThan(20);
    expect(at.level).toBe(0);
    let now = await byKeys(page);
    // To a body of two or three: the arrows go from body to body.
    for (let i = 0; i < 60 && (now.together < 2 || now.together > 3); i += 1) { await page.keyboard.press(i % 2 ? 'ArrowDown' : 'ArrowRight'); await rest(page); now = await read(page); }
    expect(now.together, 'the keys are on a body').toBeGreaterThan(1);
    expect(now.live).toBe(`${now.together} notes`);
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
  // Exactly those whose places are in the box.
  const inside = await page.evaluate(([a, b]) => { const s = document.querySelector('.node-map-stage'); const r = s.getBoundingClientRect(); return Array.from({ length: 60 }, (_, i) => `n${i}`).filter((id) => { const p = s.nodeMapSpot(id); const x = p[0] + r.left; const y = p[1] + r.top; return x >= a.x && x <= b.x && y >= a.y && y <= b.y; }); }, [corner, far]);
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
