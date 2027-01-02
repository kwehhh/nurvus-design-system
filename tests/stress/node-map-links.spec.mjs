// NodeMap, links by hand: linkHandles (a drag from a node's handle to another node asks for a link, and L, the arrow
// keys and Enter do the same), onUnlink (a link is chosen by a press or Shift L and removed by its button, Delete or
// Backspace), and fitPadding with a number a side. The map changes no link itself: the page is the app and answers.
// In every engine, Respawn and React: what a pointer reports, and when a frame comes, differ between them.
import { test, expect, note } from '../support/test.mjs';

const KINDS = [['Respawn', ''], ['React', 'react&']];
async function open(page, query, width = 1440, height = 820) {
  if (width) await page.setViewportSize({ width, height });
  await page.goto(`/pages/node-map-links.html?${query}`);
  await page.waitForFunction(() => typeof window.read === 'function' && window.read().settled && window.read().drawn > 0 && !window.read().running);
  return page.evaluate(() => window.read());
}
const read = (page) => page.evaluate(() => window.read());
const rest = async (page) => { await page.waitForFunction(() => !window.read().running); return read(page); };
/** A spot of the stage, as the window's. */
const on = (at, x, y) => [at.stage[0] + x, at.stage[1] + y];
const spotOf = (at, id) => on(at, at.spots[id][0], at.spots[id][1]);
const handleOf = (at, side) => { const h = at.links.handles.find((each) => each[0] === side); return on(at, h[1], h[2]); };
/** The pointer goes onto a node, then onto one of its handles. */
async function toHandle(page, id, side) {
  let at = await read(page);
  await page.mouse.move(...spotOf(at, id));
  await page.waitForFunction((node) => window.read().handlesOn === node, id);
  at = await rest(page);
  await page.mouse.move(...handleOf(at, side), { steps: 4 });
  await page.waitForFunction(() => window.read().handle === 'true');
  return rest(page);
}
/** The keyboard on the map, its ring on node `id`. */
async function keysOn(page, id) {
  await page.locator('.node-map-stage').focus();
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(() => window.read().ring !== '');
  const grid = ['a', 'b', 'c', 'd', 'e', 'f'];
  for (let tries = 0; tries < 8; tries += 1) {
    const now = (await read(page)).ring;
    if (now === id) break;
    const from = grid.indexOf(now); const to = grid.indexOf(id);
    const key = Math.floor(from / 3) !== Math.floor(to / 3) ? (to > from ? 'ArrowDown' : 'ArrowUp') : to > from ? 'ArrowRight' : 'ArrowLeft';
    await page.keyboard.press(key);
    await rest(page);
  }
  expect((await read(page)).ring, `the ring is on ${id}`).toBe(id);
  return rest(page);
}
/** A pointer event of a finger, sent to the stage: Playwright's own finger only taps. */
const finger = (page, type, x, y) => page.evaluate(([kind, px, py]) => {
  const stage = document.querySelector('.node-map-stage');
  stage.dispatchEvent(new PointerEvent(kind, { pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: px, clientY: py, button: 0, buttons: kind === 'pointerup' ? 0 : 1, bubbles: true, cancelable: true }));
}, [type, x, y]);

test.setTimeout(45_000);

test('left out, nothing changes: no handle on a node, no link answers the pointer, L and Shift L are not the map\'s, and the keys are said as before', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a mouse');
  let at = await open(page, 'handles=0&unlink=0&hints=1');
  await page.mouse.move(...spotOf(at, 'b'));
  await page.waitForFunction(() => window.read().over === 'true');
  at = await rest(page);
  expect(at.handlesOn).toBe('');
  expect(at.links.handles).toEqual([]);
  await page.mouse.move(...on(at, (at.spots.a[0] + at.spots.b[0]) / 2, at.spots.a[1]));
  await page.waitForTimeout(150);
  at = await rest(page);
  expect(at.over, 'a link is not to be pressed').toBe('false');
  expect(at.links.over).toBe(null);
  await page.mouse.click(...on(at, (at.spots.a[0] + at.spots.b[0]) / 2, at.spots.a[1]));
  expect((await rest(page)).links.picked).toBe(null);
  await keysOn(page, 'b');
  await page.keyboard.press('l');
  await page.keyboard.press('Shift+L');
  await page.keyboard.press('Delete');
  at = await rest(page);
  expect(at.linking).not.toBe('key');
  expect(at.links.picked).toBe(null);
  expect(at.calls).toEqual([]);
  expect(at.keys).not.toContain('link from');
  expect(at.hints.join(' | ')).not.toContain('Link');
});

for (const [name, kind] of KINDS) {
  test(`${name}: a dot under the pointer has two handles, a small card four; each is 8 across, its middle on the node's edge, in the accent, and 12 under the pointer`, async ({ page, isMobile }, info) => {
    test.skip(isMobile, 'a mouse');
    let at = await open(page, `${kind}pointer=0`);
    await page.mouse.move(...spotOf(at, 'e'));
    await page.waitForFunction(() => window.read().handlesOn === 'e');
    at = await rest(page);
    expect(at.links.handles.map((h) => h[0]), 'a dot: left and right').toEqual(['left', 'right']);
    const [, lx, ly] = at.links.handles[0]; const [, rx] = at.links.handles[1];
    expect(ly).toBeCloseTo(at.spots.e[1], 1);
    expect((lx + rx) / 2, 'either side of the dot\'s middle').toBeCloseTo(at.spots.e[0], 1);
    // The handle's ink: how wide it is drawn, along its middle.
    // (In the handle's own colour: it lies on the edge of the wash under the dot, which is ink too.)
    const wide = (x, y) => page.evaluate(([hx, hy]) => { const own = window.inkAt(hx, hy); let n = 0; for (let dx = -10; dx <= 10; dx += 0.5) { const c = window.inkAt(hx + dx, hy); if (c[3] > 200 && Math.abs(c[0] - own[0]) + Math.abs(c[1] - own[1]) + Math.abs(c[2] - own[2]) < 60) n += 0.5; } return n; }, [x, y]);
    const atRest = await wide(rx, ly);
    expect(atRest, 'a handle is 8 across, less the hairline of the page round it').toBeGreaterThanOrEqual(5.5);
    expect(atRest).toBeLessThanOrEqual(9);
    // A dot's edge is its wash's, 12 from its middle: the handle's middle is on it, half on the wash and half off.
    expect(rx - at.spots.e[0], 'its middle is on the edge of the dot\'s wash').toBeCloseTo(12, 1);
    // Every px of the way from the dot to its handle: the handles stay, so they can be reached.
    for (let dx = 1; dx <= rx - at.spots.e[0]; dx += 1) {
      await page.mouse.move(...on(at, at.spots.e[0] + dx, ly));
      expect((await read(page)).handlesOn, `${dx} from the dot's middle`).toBe('e');
    }
    await page.mouse.move(...on(at, rx, ly), { steps: 3 });
    await page.waitForFunction(() => window.read().handle === 'true');
    at = await rest(page);
    expect(at.handlesOn, 'on its handle the node keeps its handles').toBe('e');
    const under = await wide(rx, ly);
    expect(under, 'under the pointer it is 12').toBeGreaterThanOrEqual(9.5);
    expect(under).toBeLessThanOrEqual(13);
    // A small card.
    at = await open(page, `${kind}pointer=0&style=card`);
    await page.mouse.move(...spotOf(at, 'e'));
    await page.waitForFunction(() => window.read().handlesOn === 'e');
    at = await rest(page);
    expect(at.links.handles.map((h) => h[0]), 'a card: every side').toEqual(['left', 'right', 'top', 'bottom']);
    const top = at.links.handles[2]; const bottom = at.links.handles[3];
    expect(at.spots.e[1] - top[2], 'a card is 24 tall: 12 to its edge, and the handle\'s middle is on it').toBeCloseTo(12, 1);
    expect(bottom[2] - at.spots.e[1]).toBeCloseTo(12, 1);
    note(info, 'measured', `${name}: a dot's handles ${(rx - at.spots.e[0]).toFixed(1)} from its middle, drawn ${atRest} wide at rest and ${under} under the pointer; a card's top and bottom handles 12 from its middle, on its edge`);
  });

  test(`${name}: a drag from a handle to another node draws a line to the pointer, marks the node it is over, and calls onLink once; the map does not move, and no node moves`, async ({ page, isMobile }, info) => {
    test.skip(isMobile, 'a mouse');
    await open(page, `${kind}`);
    let at = await toHandle(page, 'b', 'right');
    const before = at;
    const from = handleOf(at, 'right');
    await page.mouse.down();
    await page.waitForFunction(() => window.read().linking === 'pointer');
    // Half way to e: a line from b towards the pointer, in the accent, and nothing marked.
    const to = spotOf(at, 'e');
    const mid = [(from[0] + to[0]) / 2 + 40, (from[1] + to[1]) / 2];
    await page.mouse.move(...mid, { steps: 6 });
    at = await rest(page);
    expect(at.linking).toBe('pointer');
    expect(at.target, 'over no node').toBe('');
    expect(at.dragging, 'the map is not being dragged').not.toBe('true');
    expect(at.zoom).toBe(before.zoom);
    expect(at.spots, 'the map has not moved').toEqual(before.spots);
    expect(at.links.handles, 'the node it starts from has not moved').toEqual(before.links.handles);
    // Round the middle of the way from the node to the pointer: the line's ink (a dashed line, so not every px of it).
    const line = await page.evaluate(([ax, ay, bx, by]) => { const x = (ax + bx) / 2; const y = (ay + by) / 2; let ink = 0; for (let dx = -10; dx <= 10; dx += 1) for (let dy = -10; dy <= 10; dy += 1) if (window.inkAt(x + dx, y + dy)[3] > 40) ink += 1; return ink; }, [before.spots.b[0], before.spots.b[1], mid[0] - at.stage[0], mid[1] - at.stage[1]]);
    expect(line, 'ink along the line from the node to the pointer').toBeGreaterThan(3);
    // Over a, which b is linked to already, and over b itself: neither is marked.
    await page.mouse.move(...spotOf(at, 'a'), { steps: 6 });
    expect((await rest(page)).target, 'a is already linked to b').toBe('');
    await page.mouse.move(...spotOf(at, 'b'), { steps: 6 });
    expect((await rest(page)).target, 'the node it starts from').toBe('');
    await page.mouse.move(...to, { steps: 8 });
    await page.waitForFunction(() => window.read().target === 'e');
    at = await rest(page);
    expect(at.calls, 'nothing is called before it is let go').toEqual([]);
    await page.mouse.up();
    await page.waitForFunction(() => window.read().calls.length > 0);
    at = await rest(page);
    expect(at.calls).toEqual([['link', 'b', 'e']]);
    expect(at.given, 'the app handed in the new link').toContain('b-e');
    expect(at.linking).toBe('false');
    expect(at.target).toBe('');
    // A map resting on Fit is fitted again to what is drawn, and a dot with one more link is drawn a little bigger:
    // under a pixel here. No node's own place changes.
    for (const id of Object.keys(before.spots)) {
      expect(at.spots[id].slice(2), `${id}: its place in the map`).toEqual(before.spots[id].slice(2));
      expect(Math.abs(at.spots[id][0] - before.spots[id][0]), `${id}: across`).toBeLessThanOrEqual(1);
      expect(Math.abs(at.spots[id][1] - before.spots[id][1]), `${id}: down`).toBeLessThanOrEqual(1);
    }
    expect(at.live).toBe('Linked Birch to Elm');
    note(info, 'measured', `${name}: b to e, onLink once; zoom ${at.zoom}% and every node's place as before, during and after`);
  });

  test(`${name}: let go on an empty spot, on the node it started from, on a node already linked, or with Escape: nothing is called`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'a mouse');
    await open(page, `${kind}pointer=0`);
    const drag = async (to, escape = false) => {
      const at = await toHandle(page, 'b', 'right');
      await page.mouse.down();
      await page.waitForFunction(() => window.read().linking === 'pointer');
      await page.mouse.move(...to(at), { steps: 6 });
      await rest(page);
      if (escape) { await page.keyboard.press('Escape'); await page.waitForFunction(() => window.read().linking === 'false'); }
      await page.mouse.up();
      const after = await rest(page);
      expect(after.linking).toBe('false');
      expect(after.calls).toEqual([]);
      expect(after.zoom, 'Escape did not step the map out, and the drag did not move it').toBe(at.zoom);
      expect(after.spots).toEqual(at.spots);
      await page.mouse.move(5, 5);
      await rest(page);
    };
    await drag((at) => on(at, at.spots.e[0] + 70, at.spots.e[1] + 60));
    await drag((at) => spotOf(at, 'b'));
    await drag((at) => spotOf(at, 'a'));
    await drag((at) => spotOf(at, 'c'));
    await drag((at) => spotOf(at, 'e'), true);
    expect((await read(page)).given).toEqual(['a-b', 'b-c', 'a-d']);
  });

  test(`${name}: no drag is needed: a press on a handle begins the link, its line follows the pointer, and a press on another node links them; a press on an empty spot lets go`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'a mouse');
    await open(page, `${kind}pointer=0`);
    let at = await toHandle(page, 'e', 'right');
    const before = at;
    await page.mouse.down(); await page.mouse.up();
    await page.waitForFunction(() => window.read().linking === 'pointer');
    await page.mouse.move(...spotOf(at, 'c'), { steps: 6 });
    await page.waitForFunction(() => window.read().target === 'c');
    at = await rest(page);
    expect(at.calls).toEqual([]);
    expect(at.spots).toEqual(before.spots);
    await page.mouse.down(); await page.mouse.up();
    await page.waitForFunction(() => window.read().calls.length === 1);
    at = await rest(page);
    expect(at.calls).toEqual([['link', 'e', 'c']]);
    expect(at.linking).toBe('false');
    // Again, ended on an empty spot: nothing more is called, and that press is not a press on the map.
    at = await toHandle(page, 'f', 'left');
    await page.mouse.down(); await page.mouse.up();
    await page.waitForFunction(() => window.read().linking === 'pointer');
    await page.mouse.move(...on(at, at.spots.e[0] + 70, at.spots.e[1] + 70), { steps: 4 });
    await page.mouse.down(); await page.mouse.up();
    await page.waitForFunction(() => window.read().linking === 'false');
    at = await rest(page);
    expect(at.calls.length).toBe(1);
    expect(at.zoom).toBe(before.zoom);
  });

  test(`${name}: with the keys, L starts a link from the node the ring is on, the arrows choose the other, Enter links them; Enter where it started says so and goes on; Escape cancels`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'a keyboard');
    await open(page, `${kind}`);
    let at = await keysOn(page, 'b');
    await page.keyboard.press('l');
    await page.waitForFunction(() => window.read().linking === 'key');
    at = await rest(page);
    expect(at.live).toBe('Linking from Birch. Arrow keys choose a node, Enter links, Escape cancels');
    await page.keyboard.press('Enter');
    at = await rest(page);
    expect(at.live, 'Enter on the node it starts from').toBe('Birch is where the link starts. Choose another node');
    expect(at.linking).toBe('key');
    await page.keyboard.press('ArrowLeft');
    await page.waitForFunction(() => window.read().ring === 'a');
    at = await rest(page);
    expect(at.live).toBe('Birch is already linked to Alder');
    expect(at.target).toBe('');
    await page.keyboard.press('Enter');
    expect((await rest(page)).calls, 'Enter on a node already linked calls nothing').toEqual([]);
    await page.keyboard.press('ArrowDown');
    await page.waitForFunction(() => window.read().ring === 'd');
    at = await rest(page);
    expect(at.live).toBe('Link Birch to Dogwood');
    expect(at.target).toBe('d');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.read().calls.length === 1);
    at = await rest(page);
    expect(at.calls).toEqual([['link', 'b', 'd']]);
    expect(at.live).toBe('Linked Birch to Dogwood');
    expect(at.linking).toBe('false');
    expect(at.ring, 'the keys stay on the map, on the node it ended on').toBe('d');
    // Escape cancels, and only cancels: the map is not stepped out and the ring stays.
    await page.keyboard.press('l');
    await page.waitForFunction(() => window.read().linking === 'key');
    await page.keyboard.press('ArrowRight');
    await rest(page);
    await page.keyboard.press('Escape');
    at = await rest(page);
    expect(at.linking).toBe('false');
    expect(at.live).toBe('Link cancelled');
    expect(at.calls.length).toBe(1);
    expect(at.ring).not.toBe('');
    expect(at.keys).toContain('L starts a link from that one');
    expect(at.keys).toContain('Shift L chooses one of its links');
  });

  test(`${name}: a link answers the pointer within 8 of its line and is drawn 1 wider; a press chooses it and shows a button at its middle, which calls onUnlink`, async ({ page, isMobile }, info) => {
    test.skip(isMobile, 'a mouse');
    let at = await open(page, `${kind}pointer=0`);
    const mid = [(at.spots.a[0] + at.spots.b[0]) / 2, at.spots.a[1]];
    const thick = () => page.evaluate(([x, y]) => { let n = 0; for (let dy = -6; dy <= 6; dy += 0.5) if (window.inkAt(x - 30, y + dy)[3] > 40) n += 0.5; return n; }, mid);
    const thin = await thick();
    await page.mouse.move(...on(at, mid[0] - 30, mid[1] + 10));
    await page.waitForTimeout(120);
    expect((await rest(page)).links.over, '10 from the line: not on it').toBe(null);
    await page.mouse.move(...on(at, mid[0] - 30, mid[1] + 7));
    await page.waitForFunction(() => window.read().over === 'true');
    at = await rest(page);
    expect(at.links.over).toEqual(['a', 'b']);
    const wide = await thick();
    expect(wide - thin, 'under the pointer it is 1 wider').toBeGreaterThanOrEqual(0.5);
    expect(wide - thin).toBeLessThanOrEqual(2);
    await page.mouse.click(...on(at, mid[0] - 30, mid[1] + 7));
    await page.waitForFunction(() => !!window.read().links.picked);
    at = await rest(page);
    expect(at.links.picked).toEqual(['a', 'b']);
    expect(at.links.button[0], 'the button is at the link\'s middle').toBeCloseTo(mid[0], 0);
    expect(at.links.button[1]).toBeCloseTo(mid[1], 0);
    expect(at.calls, 'choosing it calls nothing').toEqual([]);
    expect(at.live).toBe('Link from Alder to Birch. Delete removes it');
    // The button's round: 24 across.
    const round = await page.evaluate(([x, y]) => { const ground = window.inkAt(x, y - 20).join(); let n = 0; for (let dy = -16; dy <= 16; dy += 0.5) if (window.inkAt(x + 7, y + dy).join() !== ground) n += 0.5; return n; }, at.links.button);
    // A press on an empty spot lets go of it.
    await page.mouse.click(...on(at, at.spots.e[0] + 70, at.spots.e[1] + 60));
    await page.waitForFunction(() => !window.read().links.picked);
    expect((await read(page)).links.button).toBe(null);
    await page.mouse.click(...on(at, mid[0] - 30, mid[1]));
    await page.waitForFunction(() => !!window.read().links.button);
    at = await rest(page);
    await page.mouse.move(...on(at, ...at.links.button));
    await rest(page);
    await page.mouse.down(); await page.mouse.up();
    await page.waitForFunction(() => window.read().calls.length > 0);
    at = await rest(page);
    expect(at.calls).toEqual([['unlink', 'a', 'b']]);
    expect(at.given).toEqual(['b-c', 'a-d']);
    expect(at.links.picked, 'the link has gone, and so has what was chosen').toBe(null);
    expect(at.links.button).toBe(null);
    note(info, 'measured', `${name}: the link's ink ${thin} wide, ${wide} under the pointer; the button's round about ${round} down its chord 7 off its middle (24 across gives 19.5)`);
  });

  test(`${name}: with the keys, Shift L chooses the links of the node the ring is on, one after the other; Delete calls onUnlink; Escape lets go`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'a keyboard');
    await open(page, `${kind}`);
    await keysOn(page, 'a');
    await page.keyboard.press('Shift+L');
    await page.waitForFunction(() => !!window.read().links.picked);
    let at = await rest(page);
    expect(at.links.picked).toEqual(['a', 'b']);
    expect(at.live).toBe('Link from Alder to Birch, 1 of 2. Delete removes it');
    await page.keyboard.press('Shift+L');
    at = await rest(page);
    expect(at.links.picked).toEqual(['a', 'd']);
    expect(at.live).toBe('Link from Alder to Dogwood, 2 of 2. Delete removes it');
    await page.keyboard.press('Escape');
    at = await rest(page);
    expect(at.links.picked, 'Escape lets go of it').toBe(null);
    expect(at.ring, 'and no more than that').toBe('a');
    await page.keyboard.press('Shift+L');
    await page.keyboard.press('Shift+L');
    await page.keyboard.press('Backspace');
    await page.waitForFunction(() => window.read().calls.length > 0);
    at = await rest(page);
    expect(at.calls).toEqual([['unlink', 'a', 'd']]);
    expect(at.given).toEqual(['a-b', 'b-c']);
    expect(at.live).toBe('Removed the link from Alder to Dogwood');
    // A node with no link.
    await keysOn(page, 'f');
    await page.keyboard.press('Shift+L');
    at = await rest(page);
    expect(at.live).toBe('Fir has no links');
    expect(at.links.picked).toBe(null);
  });

  test(`${name}: the map changes no link itself: an app that answers neither call keeps its links`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'a mouse');
    let at = await open(page, `${kind}hold=1&pointer=0`);
    at = await toHandle(page, 'b', 'right');
    await page.mouse.down();
    await page.mouse.move(...spotOf(at, 'e'), { steps: 8 });
    await page.waitForFunction(() => window.read().target === 'e');
    await page.mouse.up();
    await page.waitForFunction(() => window.read().calls.length === 1);
    at = await rest(page);
    expect(at.calls).toEqual([['link', 'b', 'e']]);
    await page.mouse.move(...on(at, (at.spots.b[0] + at.spots.e[0]) / 2, (at.spots.b[1] + at.spots.e[1]) / 2));
    await page.waitForTimeout(150);
    expect((await rest(page)).links.over, 'no link was drawn from b to e').toBe(null);
    await page.mouse.click(...on(at, (at.spots.a[0] + at.spots.b[0]) / 2, at.spots.a[1]));
    await page.waitForFunction(() => !!window.read().links.button);
    at = await rest(page);
    await page.mouse.click(...on(at, ...at.links.button));
    await page.waitForFunction(() => window.read().calls.length === 2);
    at = await rest(page);
    expect(at.calls[1]).toEqual(['unlink', 'a', 'b']);
    expect(at.links.picked, 'the link is still there, and still chosen').toEqual(['a', 'b']);
  });

  test(`${name}: under a finger the node last pressed carries the handles, and a drag from one links; the map does not move`, async ({ page }) => {
    let at = await open(page, `${kind}pointer=0`, 0);
    const [ex, ey] = spotOf(at, 'e');
    await finger(page, 'pointerdown', ex, ey);
    await finger(page, 'pointerup', ex, ey);
    await page.waitForFunction(() => window.read().handlesOn === 'e');
    at = await rest(page);
    const before = at;
    const from = handleOf(at, 'left');
    // 10 off the handle's middle: inside its 24 target.
    await finger(page, 'pointerdown', from[0] - 6, from[1] + 8);
    await page.waitForFunction(() => window.read().linking === 'pointer');
    const to = spotOf(at, 'f');
    for (let i = 1; i <= 6; i += 1) await finger(page, 'pointermove', from[0] + ((to[0] - from[0]) * i) / 6, from[1] + ((to[1] - from[1]) * i) / 6);
    await page.waitForFunction(() => window.read().target === 'f');
    at = await rest(page);
    expect(at.spots, 'the map has not moved under the finger').toEqual(before.spots);
    await finger(page, 'pointerup', ...to);
    await page.waitForFunction(() => window.read().calls.length === 1);
    at = await rest(page);
    expect(at.calls).toEqual([['link', 'e', 'f']]);
    expect(at.page, 'the page is no wider than the window').toBeLessThanOrEqual(at.window);
  });
}

test('the key hints name the link keys, and the Focus control stands past the handle', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a mouse; a phone has no key hints');
  let at = await open(page, 'hints=1&control=1&pointer=0');
  expect(at.hints.some((hint) => hint.endsWith('Link') && hint.includes('L'))).toBe(true);
  expect(at.hints.some((hint) => hint.includes('Choose Link'))).toBe(true);
  expect(at.hints.some((hint) => hint.includes('Remove Link'))).toBe(true);
  await page.mouse.move(...spotOf(at, 'e'));
  await page.waitForFunction(() => window.read().handlesOn === 'e' && !!window.read().control);
  at = await rest(page);
  const right = at.links.handles.find((h) => h[0] === 'right');
  expect(at.control[0] - right[1], 'the control begins past the handle\'s 24 target').toBeGreaterThan(12 + 4);
  // The row of hints stays inside the map.
  const row = await page.evaluate(() => { const r = document.querySelector('.node-map-hints').getBoundingClientRect(); const m = document.querySelector('.node-map').getBoundingClientRect(); return [r.left - m.left, m.right - r.right]; });
  expect(row[0]).toBeGreaterThanOrEqual(7.5);
  expect(row[1]).toBeGreaterThanOrEqual(7.5);
});

test('the app\'s full cards: four handles with their middles on the card\'s edge, drawn over the card, and a drag from one card\'s handle to another card links them', async ({ page, isMobile }, info) => {
  test.skip(isMobile, 'the + button takes it to the full cards at a desk\'s width');
  let at = await open(page, 'full=1&style=auto&pointer=0&height=700');
  for (let i = 0; i < 6; i += 1) { await page.locator('.node-map-controls button[aria-label="Zoom In"]').click(); await rest(page); }
  await page.waitForFunction(() => window.read().cards.length >= 2);
  await page.waitForTimeout(400);
  at = await rest(page);
  expect(at.level).toBe(3);
  const [from, to] = at.cards.includes('b') && at.cards.includes('e') ? ['b', 'e'] : at.cards.slice(0, 2);
  await page.mouse.move(...spotOf(at, from));
  await page.waitForFunction((id) => window.read().handlesOn === id, from);
  at = await rest(page);
  const card = await page.evaluate((id) => { const r = document.querySelector(`.node-map-card[data-node="${id}"]`).getBoundingClientRect(); const s = document.querySelector('.node-map-stage').getBoundingClientRect(); return [r.left - s.left, r.top - s.top, r.right - s.left, r.bottom - s.top]; }, from);
  const h = Object.fromEntries(at.links.handles.map((each) => [each[0], each]));
  expect(Object.keys(h)).toEqual(['left', 'right', 'top', 'bottom']);
  expect(card[0] - h.left[1], 'left').toBeCloseTo(0, 0);
  expect(h.right[1] - card[2], 'right').toBeCloseTo(0, 0);
  expect(card[1] - h.top[2], 'top').toBeCloseTo(0, 0);
  expect(h.bottom[2] - card[3], 'bottom').toBeCloseTo(0, 0);
  expect(at.links.handlesOver, 'they are drawn on the canvas over the cards, so the card does not cover half of each').toBe(true);
  const side = at.spots[to][1] > at.spots[from][1] ? 'bottom' : at.spots[to][0] > at.spots[from][0] ? 'right' : 'left';
  await page.mouse.move(...handleOf(at, side), { steps: 5 });
  await page.waitForFunction(() => window.read().handle === 'true');
  await page.mouse.down();
  await page.mouse.move(...spotOf(at, to), { steps: 8 });
  await page.waitForFunction((id) => window.read().target === id, to);
  await page.mouse.up();
  await page.waitForFunction(() => window.read().calls.length === 1);
  at = await rest(page);
  expect(at.calls).toEqual([['link', from, to]]);
  expect(at.zoom).toBe(400);
  note(info, 'measured', `full cards at 400%: the handles of ${from} are ${(card[0] - h.left[1]).toFixed(1)}, ${(h.right[1] - card[2]).toFixed(1)}, ${(card[1] - h.top[2]).toFixed(1)} and ${(h.bottom[2] - card[3]).toFixed(1)} out from its edges; ${from} to ${to} linked`);
});

for (const [name, kind] of KINDS) {
  test(`${name}: fitPadding with a number a side: Fit keeps that much at each side given and 16 at the others, an island's name included`, async ({ page, isMobile }, info) => {
    const said = [];
    const gaps = (at) => { const [l, t, r, b, w, h] = at.drawnBox; return { left: l, top: t, right: w - r, bottom: h - b }; };
    const check = async (query, want, what) => {
      const at = await open(page, `${kind}handles=0&unlink=0&names=1&height=360&${query}`, isMobile ? 0 : 1440);
      const g = gaps(at);
      for (const side of ['top', 'right', 'bottom', 'left']) expect(g[side], `${what}: ${side}`).toBeGreaterThanOrEqual(want[side] - 0.6);
      // It is Fit, not a view further out: one side at least is as near as it may be, or the map is at its closest Fit.
      const tight = ['top', 'right', 'bottom', 'left'].some((side) => g[side] - want[side] <= 1.5);
      expect(tight || at.zoom === 200, `${what}: one side binds (${JSON.stringify(g)}, ${at.zoom}%)`).toBe(true);
      expect(at.names.length, 'the islands\' names are drawn').toBeGreaterThan(0);
      said.push(`${what}: top ${g.top.toFixed(1)}, right ${g.right.toFixed(1)}, bottom ${g.bottom.toFixed(1)}, left ${g.left.toFixed(1)} at ${at.zoom}%`);
      return { at, g };
    };
    const plain = await check('', { top: 16, right: 16, bottom: 16, left: 16 }, 'left out');
    const both = await check('padtop=72&padbottom=72', { top: 72, right: 16, bottom: 72, left: 16 }, '{ top: 72, bottom: 72 }');
    // At a desk the map's height is what holds the drawing, so less room is a view further out; on a phone its width is.
    if (isMobile) expect(both.at.zoom).toBeLessThanOrEqual(plain.at.zoom); else expect(both.at.zoom, 'less room, so further out').toBeLessThan(plain.at.zoom);
    expect(Math.abs(both.g.top - both.g.bottom), 'and in the middle of what is left').toBeLessThanOrEqual(1.5);
    await check('padtop=72', { top: 72, right: 16, bottom: 16, left: 16 }, '{ top: 72 }');
    await check('padleft=48&padright=32', { top: 16, right: 32, bottom: 16, left: 48 }, '{ left: 48, right: 32 }');
    await check('pad=32', { top: 32, right: 32, bottom: 32, left: 32 }, '32');
    // Changed while the map is up, at rest on Fit: it is fitted again, and the 0 key and the Fit button keep it.
    await open(page, `${kind}handles=0&unlink=0&names=1&height=360&padtop=16`, isMobile ? 0 : 1440);
    await page.evaluate(() => window.setPad({ top: 72, bottom: 72 }));
    let at = await rest(page);
    expect(gaps(at).top).toBeGreaterThanOrEqual(71.4);
    expect(gaps(at).bottom).toBeGreaterThanOrEqual(71.4);
    await page.locator('.node-map-controls button[aria-label="Zoom In"]').click();
    await rest(page);
    await page.locator('.node-map-controls button', { hasText: 'Fit' }).click();
    await page.waitForTimeout(350);
    at = await rest(page);
    expect(gaps(at).top, 'the Fit button').toBeGreaterThanOrEqual(71.4);
    expect(gaps(at).bottom).toBeGreaterThanOrEqual(71.4);
    note(info, 'measured', `${name}: ${said.join('; ')}`);
  });
}
