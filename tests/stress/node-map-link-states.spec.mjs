// NodeMap: what a link and a link handle show under the pointer and under a press, links that come and go, a set of
// nodes lit by the app (glowIds), a change of links that leaves every other thing as it was, zooming out of a group
// inside a group with the slider, the wheel and the minus button, the tooltip of a node that carries handles, the row of keys kept to one line,
// and where the nodes with no link rest. In every engine, Respawn and React.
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
const on = (at, x, y) => [at.stage[0] + x, at.stage[1] + y];
const spotOf = (at, id) => on(at, at.spots[id][0], at.spots[id][1]);
const handleOf = (at, side) => { const h = at.links.handles.find((each) => each[0] === side); return on(at, h[1], h[2]); };
/** A colour of the map's theme, as the canvas reads it, as [r, g, b]. */
const themed = (page, name) => page.evaluate((prop) => {
  const probe = document.createElement('span');
  probe.style.color = getComputedStyle(document.querySelector('.node-map-canvas')).getPropertyValue(prop).trim();
  document.body.append(probe);
  const said = getComputedStyle(probe).color.match(/[\d.]+/g).slice(0, 3).map(Number);
  probe.remove();
  return said;
}, name);
const near = (a, b, by = 24) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) <= by;
/** The keyboard's ring on node `id`, by the arrows. */
async function ringOn(page, id) {
  await page.locator('.node-map-stage').focus();
  for (let tries = 0; tries < 12; tries += 1) {
    const at = await rest(page);
    if (at.ring === id) return at;
    if (!at.ring) { await page.keyboard.press('ArrowRight'); continue; }
    const from = at.spots[at.ring]; const to = at.spots[id];
    const dx = to[0] - from[0]; const dy = to[1] - from[1];
    await page.keyboard.press(Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft') : dy > 0 ? 'ArrowDown' : 'ArrowUp');
  }
  expect((await read(page)).ring, `the ring is on ${id}`).toBe(id);
  return rest(page);
}
test.setTimeout(60_000);

for (const [name, kind] of KINDS) {
  test(`${name}: a link under the pointer is the muted text colour and 1 wider; under a press it is the text colour; chosen it is the accent`, async ({ page, isMobile }, info) => {
    test.skip(isMobile, 'a mouse');
    let at = await open(page, `${kind}pointer=0`);
    const mid = [(at.spots.a[0] + at.spots.b[0]) / 2 - 30, at.spots.a[1]];
    const ink = () => page.evaluate(([x, y]) => window.inkAt(x, y), mid);
    const thick = () => page.evaluate(([x, y]) => { let n = 0; for (let dy = -6; dy <= 6; dy += 0.5) if (window.inkAt(x, y + dy)[3] > 40) n += 0.5; return n; }, mid);
    const [line, muted, text, accent] = await Promise.all(['--nv-border-strong', '--nv-text-muted', '--nv-text', '--nv-accent'].map((each) => themed(page, each)));
    const atRest = await ink(); const thin = await thick();
    expect(near(atRest, line), `at rest ${atRest} is the line colour ${line}`).toBe(true);
    await page.mouse.move(...on(at, mid[0], mid[1] + 3));
    await page.waitForFunction(() => window.read().over === 'true');
    at = await rest(page);
    const over = await ink(); const wide = await thick();
    expect(near(over, muted), `under the pointer ${over} is the muted text colour ${muted}`).toBe(true);
    expect(near(over, accent), 'and not the accent, which says chosen').toBe(false);
    expect(wide - thin).toBeGreaterThanOrEqual(0.5);
    expect(wide - thin).toBeLessThanOrEqual(2);
    await page.mouse.down();
    await page.waitForFunction(() => !!window.read().links.down);
    at = await rest(page);
    expect(at.links.down).toEqual(['a', 'b']);
    const down = await ink(); const pressed = await thick();
    expect(near(down, text), `under a press ${down} is the text colour ${text}`).toBe(true);
    expect(pressed, 'a press changes its colour, not its width').toBeCloseTo(wide, 0);
    await page.mouse.up();
    await page.waitForFunction(() => !!window.read().links.picked);
    at = await rest(page);
    expect(at.links.down, 'let go, it is pressed no longer').toBe(null);
    const chosen = await ink();
    expect(near(chosen, accent), `chosen ${chosen} is the accent ${accent}`).toBe(true);
    note(info, 'measured', `${name}: a link ${thin} wide at rest (${atRest.slice(0, 3)}), ${wide} under the pointer (${over.slice(0, 3)}), ${pressed} under a press (${down.slice(0, 3)}), chosen (${chosen.slice(0, 3)})`);
  });

  test(`${name}: a handle under the pointer grows to 12, beats twice and says "Drag to Link" in a tooltip clear of its target; pressed it darkens, and the line pulled from it starts at the handle`, async ({ page, isMobile }, info) => {
    test.skip(isMobile, 'a mouse');
    let at = await open(page, `${kind}pointer=0&style=card`);
    await page.mouse.move(...spotOf(at, 'e'));
    await page.waitForFunction(() => window.read().handlesOn === 'e');
    at = await rest(page);
    expect(at.tip.open && at.tip.of === 'handle', 'on the node itself the handle\'s tooltip is not shown').toBe(false);
    const [, hx, hy] = at.links.handles.find((each) => each[0] === 'top');
    await page.mouse.move(...on(at, hx, hy - 3), { steps: 4 });
    await page.waitForFunction(() => window.read().handle === 'true');
    // On its way: the handle grows over a short time and a ring beats out from it.
    const early = (await read(page)).links.handleLook;
    await page.waitForFunction(() => window.read().tip.open && window.read().tip.of === 'handle');
    at = await rest(page);
    expect(at.links.handleLook[0], 'grown to 12').toBeCloseTo(12, 1);
    expect(early[0]).toBeLessThanOrEqual(12);
    expect(at.tip.text).toBe('Drag to Link');
    expect(at.tip.bottom, 'the tooltip is over the handle, clear of all that answers a press on it').toBeLessThanOrEqual(hy - 12 + 0.5);
    expect(at.running, 'the beat ends: the map is at rest with the pointer on a handle').toBe(false);
    const accent = await themed(page, '--nv-accent');
    const before = await page.evaluate(([x, y]) => window.inkAt(x, y), [hx, hy]);
    expect(near(before, accent), `the handle ${before} is the accent ${accent}`).toBe(true);
    await page.mouse.down();
    await page.waitForFunction(() => window.read().linking === 'pointer');
    at = await rest(page);
    const held = await page.evaluate(([x, y]) => window.inkAt(x, y), [hx, hy]);
    expect(before[0] + before[1] + before[2] - (held[0] + held[1] + held[2]), `pressed ${held} is darker than ${before}`).toBeGreaterThan(20);
    expect(at.tip.open, 'a press closes the tooltip').toBe(false);
    // Pulled up and away: the line leaves from the handle, so nothing of it is drawn between the card's middle and the handle.
    await page.mouse.move(...on(at, hx + 90, hy - 60), { steps: 6 });
    at = await rest(page);
    // (The line is dashed: how many of 40 spots along a way are inked.)
    const inked = (x0, y0, x1, y1, from = 6) => page.evaluate(([ax, ay, bx, by, first]) => { let n = 0; for (let i = first; i < 34; i += 1) { const x = ax + (bx - ax) * (i / 40); const y = ay + (by - ay) * (i / 40); if (Math.max(window.inkAt(x, y - 1)[3], window.inkAt(x, y)[3], window.inkAt(x, y + 1)[3]) > 60) n += 1; } return n; }, [x0, y0, x1, y1, from]);
    const fromHandle = await inked(hx, hy, hx + 90, hy - 60);
    expect(fromHandle, 'the line runs from the handle to the pointer').toBeGreaterThanOrEqual(8);
    // From the card's middle to the pointer is another way: past the card's own box, nothing is drawn along it.
    const onWay = await inked(at.spots.e[0] - 30, at.spots.e[1], hx + 90 - 30, hy - 60, 20);
    expect(onWay, 'and not from the card').toBeLessThanOrEqual(1);
    await page.keyboard.press('Escape');
    await page.mouse.up();
    note(info, 'measured', `${name}: a handle under the pointer ${at.links.handleLook ? at.links.handleLook[0] : 12} across; its tooltip ends ${(hy - at.tip.bottom).toFixed(1)} over the handle's middle`);
  });

  test(`${name}: linkHandleLabel is the handle's tooltip; with reduced motion the handle is 12 at once and nothing beats`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'a mouse');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    let at = await open(page, `${kind}pointer=0&handlelabel=Pull%20to%20Join`);
    await page.mouse.move(...spotOf(at, 'e'));
    await page.waitForFunction(() => window.read().handlesOn === 'e');
    at = await rest(page);
    await page.mouse.move(...handleOf(at, 'right'), { steps: 3 });
    await page.waitForFunction(() => window.read().handle === 'true');
    const first = await read(page);
    expect(first.links.handleLook[0]).toBe(12);
    await page.waitForFunction(() => window.read().tip.open);
    at = await rest(page);
    expect(at.tip.text).toBe('Pull to Join');
    expect(at.running).toBe(false);
  });

  test(`${name}: a link the app adds is drawn in from its first node, one it takes away fades out, and no node moves; with reduced motion both are at once`, async ({ page }, info) => {
    let at = await open(page, `${kind}pointer=0`);
    const before = at;
    const sawFresh = page.waitForFunction(() => window.read().links.fresh.length > 0 && window.read().links.fresh[0][2] > 0 && window.read().links.fresh[0][2] < 1);
    await page.evaluate(() => window.setLinks([{ from: 'a', to: 'b' }, { from: 'b', to: 'c', style: 'dashed' }, { from: 'a', to: 'd' }, { from: 'e', to: 'f' }]));
    await sawFresh;
    // Part way: the link is drawn from e and has not reached f.
    const part = await page.evaluate(() => { const r = window.read(); const k = r.links.fresh[0] ? r.links.fresh[0][2] : 1; const y = r.spots.e[1]; return { k, nearE: window.inkAt(r.spots.e[0] + 20, y)[3], nearF: window.inkAt(r.spots.f[0] - 20, y)[3] }; });
    if (part.k < 0.4) expect(part.nearF, `at ${part.k.toFixed(2)} of the way the far end is not drawn`).toBe(0);
    await page.waitForFunction(() => window.read().links.fresh.length === 0);
    at = await rest(page);
    const y = at.spots.e[1];
    expect((await page.evaluate(([x, yy]) => window.inkAt(x, yy), [at.spots.f[0] - 20, y]))[3], 'whole at the end').toBeGreaterThan(40);
    expect(at.spots, 'no node moved').toEqual(before.spots);
    expect(at.zoom).toBe(before.zoom);
    // Taken away: it fades where it was.
    const sawGhost = page.waitForFunction(() => window.read().links.ghosts.length > 0);
    await page.evaluate(() => window.setLinks([{ from: 'a', to: 'b' }, { from: 'b', to: 'c', style: 'dashed' }, { from: 'a', to: 'd' }]));
    await sawGhost;
    expect((await read(page)).links.ghosts[0].slice(0, 2)).toEqual(['e', 'f']);
    await page.waitForFunction(() => window.read().links.ghosts.length === 0);
    at = await rest(page);
    expect((await page.evaluate(([x, yy]) => window.inkAt(x, yy), [(at.spots.e[0] + at.spots.f[0]) / 2, y]))[3], 'gone').toBe(0);
    expect(at.spots).toEqual(before.spots);
    // Reduced motion: there at once, gone at once.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    at = await open(page, `${kind}pointer=0`, 0);
    await page.evaluate(() => window.setLinks([{ from: 'a', to: 'b' }, { from: 'e', to: 'f' }]));
    const now = await read(page);
    expect(now.links.fresh).toEqual([]);
    expect(now.links.ghosts).toEqual([]);
    at = await rest(page);
    expect((await page.evaluate(([x, yy]) => window.inkAt(x, yy), [at.spots.f[0] - 20, at.spots.e[1]]))[3]).toBeGreaterThan(40);
    expect((await page.evaluate(([x, yy]) => window.inkAt(x, yy), [at.spots.a[0], (at.spots.a[1] + at.spots.d[1]) / 2]))[3], 'a-d is gone at once').toBe(0);
    note(info, 'measured', `${name}: a new link seen at ${part.k.toFixed(2)} of its way (ink near its first node ${part.nearE}, near its far end ${part.nearF})`);
  });

  test(`${name}: a link taken away changes nothing else: the full cards are the same elements at the same size and place, the zoom stays, and the canvas away from the link is the same in every frame`, async ({ page, isMobile }, info) => {
    test.skip(isMobile, 'the + button takes it to the full cards at a desk\'s width');
    let at = await open(page, `${kind}full=1&style=auto&pointer=0&height=700`);
    for (let i = 0; i < 6; i += 1) { await page.locator('.node-map-controls button[aria-label="Zoom In"]').click(); await rest(page); }
    await page.waitForFunction(() => window.read().cards.length >= 2);
    await page.waitForTimeout(500);
    at = await rest(page);
    expect(at.level).toBe(3);
    const cards = () => page.evaluate(() => [...document.querySelectorAll('.node-map-card')].map((card) => { const r = card.getBoundingClientRect(); if (!card.dataset.mark) card.dataset.mark = String(Math.random()); return [card.dataset.node, card.dataset.mark, Math.round(r.left * 10) / 10, Math.round(r.top * 10) / 10, Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10, getComputedStyle(card).opacity]; }));
    const was = await cards();
    const before = at;
    // Every frame from the change on: the cards' boxes.
    await page.evaluate(() => {
      window.seen = [];
      const look = () => { window.seen.push([...document.querySelectorAll('.node-map-card')].map((card) => { const r = card.getBoundingClientRect(); return [card.dataset.node, card.dataset.mark || '', Math.round(r.left * 10) / 10, Math.round(r.top * 10) / 10, Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10, getComputedStyle(card).opacity].join(); }).join('|')); if (window.seen.length < 40) requestAnimationFrame(() => setTimeout(look, 0)); };
      window.setLinks([{ from: 'a', to: 'b' }, { from: 'a', to: 'd' }]);
      // After each frame's own work, so what is read is what that frame showed.
      requestAnimationFrame(() => setTimeout(look, 0));
    });
    await page.waitForFunction(() => window.seen.length >= 40);
    const frames = await page.evaluate(() => [...new Set(window.seen)]);
    expect(frames.length, `the cards were the same in all 40 frames (${frames.join('   ')})`).toBe(1);
    expect(frames[0]).toBe(was.map((each) => each.join()).join('|'));
    at = await rest(page);
    expect(at.zoom).toBe(before.zoom);
    expect(at.spots).toEqual(before.spots);
    expect(await cards()).toEqual(was);
    note(info, 'measured', `${name}: ${was.length} full cards, the same elements and boxes in 40 frames after a link was taken away; zoom ${at.zoom}% before and after`);
  });

  test(`${name}: among dots, a link taken away leaves every pixel away from that link as it was, frame by frame`, async ({ page }, info) => {
    let at = await open(page, `${kind}pointer=0`);
    // a-d, at the left, is the one taken away (a and d are then dots of another size: they have a link fewer). The
    // rest of the map, from 40 right of a on, holds the other four nodes and both other links.
    const box = [Math.floor(at.spots.a[0] + 40), 0, Math.floor(at.stage[2] - at.spots.a[0] - 40), at.stage[3]];
    const before = at;
    // In each frame, how many pixels there differ from before by more than a quarter of the range in what they add to
    // the page (colour by alpha) or in alpha (less is how an engine smooths an edge, which can differ by what else is
    // drawn in the frame).
    await page.evaluate(([x, y, w, h]) => {
      window.changed = [];
      const canvas = document.querySelector('.node-map-canvas');
      const ratio = canvas.width / canvas.getBoundingClientRect().width;
      const take = () => canvas.getContext('2d').getImageData(Math.round(x * ratio), Math.round(y * ratio), Math.round(w * ratio), Math.round(h * ratio)).data;
      const was = take();
      const look = () => { const data = take(); let n = 0; for (let i = 0; i < data.length; i += 4) { const a = data[i + 3] / 255; const b = was[i + 3] / 255; if (Math.abs(data[i] * a - was[i] * b) > 64 || Math.abs(data[i + 1] * a - was[i + 1] * b) > 64 || Math.abs(data[i + 2] * a - was[i + 2] * b) > 64 || Math.abs(data[i + 3] - was[i + 3]) > 64) n += 1; } window.changed.push(n); if (window.changed.length < 30) requestAnimationFrame(() => setTimeout(look, 0)); };
      window.setLinks([{ from: 'a', to: 'b' }, { from: 'b', to: 'c', style: 'dashed' }]);
      requestAnimationFrame(() => setTimeout(look, 0));
    }, box);
    await page.waitForFunction(() => window.changed.length >= 30);
    const changed = await page.evaluate(() => window.changed);
    expect(Math.max(...changed), `pixels changed in each of 30 frames: ${changed.join(' ')}`).toBe(0);
    at = await rest(page);
    expect(at.spots).toEqual(before.spots);
    expect(at.zoom).toBe(before.zoom);
    note(info, 'measured', `${name}: 30 frames after a link was taken away, 0 of them differ away from the link`);
  });

  test(`${name}: glowIds lights the nodes named with a soft aura in the accent that eases in and out; no node moves and nothing else is lit`, async ({ page }, info) => {
    for (const style of ['dot', 'card']) {
      let at = await open(page, `${kind}pointer=0&style=${style}`, 0);
      const before = at;
      // Outside the node's own edge: 12 over a dot's middle, 18 over a small card's (which ends at 12). A dot's title is under it.
      const under = (id) => page.evaluate(([x, y]) => window.inkAt(x, y), [at.spots[id][0] + 4, at.spots[id][1] - (style === 'dot' ? 12 : 18)]);
      expect((await under('e'))[3], 'nothing there at first').toBe(0);
      const easing = page.waitForFunction(() => window.read().links.glow.some(([, k]) => k > 0 && k < 1));
      await page.evaluate(() => window.setGlow(['e', 'c']));
      await easing;
      await page.waitForFunction(() => window.read().links.glow.length === 2 && window.read().links.glow.every(([, k]) => k === 1));
      at = await rest(page);
      const lit = await under('e');
      const accent = await themed(page, '--nv-accent');
      expect(lit[3], `${style}: an aura under e`).toBeGreaterThan(8);
      expect(near(lit, accent, 40), `${style}: in the accent (${lit} / ${accent})`).toBe(true);
      expect((await under('c'))[3]).toBeGreaterThan(8);
      expect((await under('f'))[3], 'a node not named is not lit').toBe(0);
      expect(at.spots, 'no node moved').toEqual(before.spots);
      expect(at.zoom).toBe(before.zoom);
      expect(at.drawnBox.slice(0, 4), 'what is drawn is no larger for Fit: the aura is no part of the layout').toEqual(before.drawnBox.slice(0, 4));
      await page.evaluate(() => window.setGlow(['c']));
      await page.waitForFunction(() => window.read().links.glow.length === 1);
      at = await rest(page);
      expect((await under('e'))[3], 'eased out').toBe(0);
      expect((await under('c'))[3]).toBeGreaterThan(8);
      await page.evaluate(() => window.setGlow(null));
      await page.waitForFunction(() => window.read().links.glow.length === 0);
      at = await rest(page);
      expect((await under('c'))[3]).toBe(0);
      note(info, 'measured', `${name}, ${style}: the aura just outside a lit node has alpha ${lit[3]} of 255`);
    }
  });

  test(`${name}: a full card named in glowIds is lit round its box`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'the + button takes it to the full cards at a desk\'s width');
    let at = await open(page, `${kind}full=1&style=auto&pointer=0&height=700`);
    for (let i = 0; i < 6; i += 1) { await page.locator('.node-map-controls button[aria-label="Zoom In"]').click(); await rest(page); }
    await page.waitForFunction(() => window.read().cards.length >= 2);
    await page.waitForTimeout(500);
    at = await rest(page);
    const id = at.cards[0];
    const box = await page.evaluate((node) => { const r = document.querySelector(`.node-map-card[data-node="${node}"]`).getBoundingClientRect(); const s = document.querySelector('.node-map-stage').getBoundingClientRect(); return [r.left - s.left, r.top - s.top, r.right - s.left, r.bottom - s.top]; }, id);
    const out = () => page.evaluate(([x, y]) => window.inkAt(x, y), [(box[0] + box[2]) / 2 + 30, box[3] + 5]);
    const clear = await out();
    await page.evaluate((node) => window.setGlow([node]), id);
    await page.waitForFunction(() => window.read().links.glow.length === 1 && window.read().links.glow[0][1] === 1);
    await rest(page);
    const lit = await out();
    expect(lit[3] - clear[3], `5 under the card's box the aura shows (${clear} to ${lit})`).toBeGreaterThan(8);
  });

  test(`${name}: the zoom slider out of a group inside a group: the thumb stays under the pointer, the zoom only goes out and by no more than the drag, each step out is asked once where its line is passed, and nothing moves by itself`, async ({ page, isMobile }, info) => {
    test.skip(isMobile, 'a mouse on the slider');
    let at = await open(page, `${kind}pointer=0&enter=1&maxzoom=8&height=600`);
    await ringOn(page, 'a');
    await page.keyboard.press('Shift+F');
    await page.waitForFunction(() => window.read().calls.length === 1);
    at = await rest(page);
    const outerFit = at.zoom;
    await ringOn(page, 'd');
    await page.keyboard.press('f');
    await page.waitForFunction(() => window.read().calls.length === 2);
    await page.waitForTimeout(600);
    at = await rest(page);
    expect(at.calls.map((call) => call.slice(1))).toEqual([['a,b,d,c', 'island'], ['d,a', 'node']]);
    const inner = at.zoom;
    // In, then out by the slider: a slow drag to its low end, a px at a time, through the inner group's Fit, the
    // line a notch under it, the outer group's Fit and its line.
    for (let i = 0; i < 3; i += 1) { await page.locator('.node-map-controls button[aria-label="Zoom In"]').click(); await rest(page); }
    at = await rest(page);
    const x0 = at.slider.x; const y = at.slider.y; const low = at.slider.left + 2;
    await page.mouse.move(x0, y);
    await page.mouse.down();
    const out = [];
    for (let x = x0; x >= low; x -= 1) { await page.mouse.move(x, y); await page.waitForTimeout(16); const now = await read(page); out.push([x, now.slider.x, now.zoom, now.calls.length]); }
    // Held still: nothing moves by itself.
    await page.waitForTimeout(500);
    const held = await read(page);
    // (The last sample was read a frame after its move; the zoom it asked for is the one held.)
    expect(held.zoom, 'held at the end of the drag the zoom has not gone back in').toBeLessThanOrEqual(out[out.length - 1][2]);
    expect(held.zoom, 'nor on by more than the last px of the drag').toBeGreaterThanOrEqual(out[out.length - 1][2] * 0.9 - 1);
    await page.waitForTimeout(300);
    expect((await read(page)).zoom, 'and it stays there').toBe(held.zoom);
    expect(Math.abs(held.slider.x - low), 'and the thumb is under the pointer').toBeLessThanOrEqual(1.5);
    let off = 0; let most = 0;
    for (let i = 0; i < out.length; i += 1) {
      off = Math.max(off, Math.abs(out[i][1] - out[i][0]));
      if (!i) continue;
      expect(out[i][2], `px ${i} of the drag out: the zoom never goes back in (${out.map((each) => each[2]).join(' ')})`).toBeLessThanOrEqual(out[i - 1][2]);
      most = Math.max(most, 1 - out[i][2] / out[i - 1][2]);
    }
    expect(off, 'the thumb is never more than 1.5 from the pointer').toBeLessThanOrEqual(1.5);
    expect(most, 'a px of the drag is never more than a tenth of the zoom').toBeLessThanOrEqual(0.1);
    // Each step out once, in order, each where its line is passed: a notch (80%) under that group's Fit.
    const steps = held.calls.slice(2);
    expect(steps.map((call) => call.slice(1)), 'out of the node\'s group, then out of its island').toEqual([['a,b,c,d', 'island'], [null, 'all']]);
    // (A sample's zoom is the picture's, a frame or two behind what that px of the drag asked for: so it is under
    // that group's Fit, which the drag went through with nothing asked, and not far under the line.)
    const first = out.find((each) => each[3] >= 3); const second = out.find((each) => each[3] >= 4);
    expect(first[2], `out of the inner group at ${first[2]}%: Fit was ${inner}%`).toBeLessThan(inner * 0.93);
    expect(first[2]).toBeGreaterThanOrEqual(inner * 0.8 * 0.85);
    expect(second[2], `out of the island at ${second[2]}%: its Fit was ${outerFit}%`).toBeLessThan(outerFit * 0.93);
    expect(second[2]).toBeGreaterThanOrEqual(outerFit * 0.8 * 0.85);
    // Back the other way through both Fits: the zoom only goes in, the thumb stays under the pointer, nothing is asked.
    const back = [];
    for (let x = low; x <= x0; x += 1) { await page.mouse.move(x, y); await page.waitForTimeout(16); const now = await read(page); back.push([x, now.slider.x, now.zoom, now.calls.length]); }
    let offBack = 0; let mostBack = 0;
    for (let i = 0; i < back.length; i += 1) {
      offBack = Math.max(offBack, Math.abs(back[i][1] - back[i][0]));
      if (!i) continue;
      expect(back[i][2], `px ${i} of the drag back: the zoom never goes out (${back.map((each) => each[2]).join(' ')})`).toBeGreaterThanOrEqual(back[i - 1][2]);
      mostBack = Math.max(mostBack, back[i][2] / back[i - 1][2] - 1);
    }
    expect(offBack).toBeLessThanOrEqual(1.5);
    expect(mostBack).toBeLessThanOrEqual(0.12);
    expect(back[back.length - 1][3], 'zooming back in asks for nothing').toBe(4);
    await page.waitForTimeout(500);
    const left = (await read(page)).zoom;
    expect(left).toBeGreaterThanOrEqual(back[back.length - 1][2]);
    await page.mouse.up();
    await page.waitForTimeout(500);
    at = await rest(page);
    expect(at.zoom, 'let go, it stays where it was left').toBe(left);
    expect(at.calls.length).toBe(4);
    note(info, 'measured', `${name}: inner Fit ${inner}%, outer Fit ${outerFit}%; a drag of ${out.length} px out went ${out[0][2]}% to ${out[out.length - 1][2]}% without once going back in, the thumb at most ${off.toFixed(1)} px from the pointer, the biggest px ${(most * 100).toFixed(1)}% of the zoom; stepped out at ${first[2]}% and ${second[2]}%; back in to ${left}% with the thumb at most ${offBack.toFixed(1)} px off`);
  });

  test(`${name}: the minus button out of a group inside a group is one step at a time: it steps out and rests on the outer group's Fit`, async ({ page, isMobile }, info) => {
    test.skip(isMobile, 'the bar\'s buttons at a desk\'s width');
    let at = await open(page, `${kind}pointer=0&enter=1&maxzoom=8&height=600`);
    await ringOn(page, 'a');
    await page.keyboard.press('Shift+F');
    await page.waitForFunction(() => window.read().calls.length === 1);
    await page.waitForTimeout(600);
    at = await rest(page);
    const outerFit = at.zoom;
    await ringOn(page, 'd');
    await page.keyboard.press('f');
    await page.waitForFunction(() => window.read().calls.length === 2);
    await page.waitForTimeout(600);
    at = await rest(page);
    // Zoom Out until the app is asked: one step out, and the view eases to that group's Fit.
    for (let i = 0; i < 6 && (await read(page)).calls.length < 3; i += 1) { await page.locator('.node-map-controls button[aria-label="Zoom Out"]').click(); await page.waitForTimeout(500); await rest(page); }
    at = await rest(page);
    expect(at.calls.slice(2).map((call) => call.slice(1))).toEqual([['a,b,c,d', 'island']]);
    expect(at.zoom, 'at rest on the outer group\'s Fit').toBe(outerFit);
    note(info, 'measured', `${name}: the minus button stepped out once and the view came to rest at ${at.zoom}% (the outer Fit ${outerFit}%)`);
  });

  test(`${name}: the wheel out of a group inside a group: the zoom only goes out, through each Fit without a stop or a step back, and each step out is asked once`, async ({ page, isMobile }, info) => {
    test.skip(isMobile, 'a wheel');
    let at = await open(page, `${kind}pointer=0&enter=1&maxzoom=8&height=600`);
    await ringOn(page, 'a');
    await page.keyboard.press('Shift+F');
    await page.waitForFunction(() => window.read().calls.length === 1);
    await rest(page);
    await ringOn(page, 'd');
    await page.keyboard.press('f');
    await page.waitForFunction(() => window.read().calls.length === 2);
    await page.waitForTimeout(600);
    at = await rest(page);
    const inner = at.zoom;
    await page.mouse.move(at.stage[0] + at.stage[2] / 2, at.stage[1] + at.stage[3] / 2);
    // A long turn of the wheel: many events close together, then what follows them, frame by frame.
    const seen = [at.zoom];
    for (let i = 0; i < 24; i += 1) { await page.mouse.wheel(0, 100); await page.waitForTimeout(30); seen.push((await read(page)).zoom); }
    for (let i = 0; i < 20; i += 1) { await page.waitForTimeout(40); seen.push((await read(page)).zoom); }
    at = await rest(page);
    for (let i = 1; i < seen.length; i += 1) expect(seen[i], `sample ${i}: the zoom never goes back in (${seen.join(' ')})`).toBeLessThanOrEqual(seen[i - 1]);
    expect(at.zoom).toBe(seen[seen.length - 1]);
    // It did not stop on a Fit: it went on past the inner group's line.
    expect(at.zoom).toBeLessThan(inner * 0.8);
    const steps = at.calls.slice(2).map((call) => call.slice(1));
    expect(steps[0], 'out of the node\'s group first').toEqual(['a,b,c,d', 'island']);
    expect(steps.length, 'each step out once').toBeLessThanOrEqual(2);
    if (steps.length === 2) expect(steps[1]).toEqual([null, 'all']);
    note(info, 'measured', `${name}: 24 wheel events 30 ms apart from ${inner}% (the inner Fit): ${seen.filter((z, i) => !i || z !== seen[i - 1]).join(' ')}; asked ${steps.map((step) => step[1]).join(', ')}`);
  });

  test(`${name}: the tooltip of a card that carries handles begins clear of its top handle, and the pointer reaches that handle through it`, async ({ page, isMobile }, info) => {
    test.skip(isMobile, 'a mouse');
    let at = await open(page, `${kind}pointer=0&style=card&tip=1`);
    await page.mouse.move(...spotOf(at, 'e'));
    await page.waitForFunction(() => window.read().handlesOn === 'e' && window.read().tip.open);
    at = await rest(page);
    expect(at.tip.text).toBe('Elm note');
    const [, hx, hy] = at.links.handles.find((each) => each[0] === 'top');
    expect(at.tip.bottom, `the tooltip ends at ${at.tip.bottom.toFixed(1)}, the handle's target begins at ${(hy - 12).toFixed(1)}`).toBeLessThanOrEqual(hy - 12 + 0.5);
    // Straight up from the card to the handle and past it: the handle is under the pointer all its way.
    for (let dy = 0; dy <= 10; dy += 2) {
      await page.mouse.move(...on(at, hx, hy - dy));
      await page.waitForTimeout(30);
      const now = await read(page);
      expect(now.handle, `${dy} over the handle's middle`).toBe('true');
    }
    await page.mouse.down();
    await page.waitForFunction(() => window.read().linking === 'pointer');
    await page.keyboard.press('Escape');
    await page.mouse.up();
    // Without handles the tooltip is where it was: against the card.
    const plain = await open(page, `${kind}pointer=0&style=card&tip=1&handles=0`, 0);
    await page.mouse.move(...spotOf(plain, 'e'));
    await page.waitForFunction(() => window.read().tip.open);
    const bare = await rest(page);
    expect(bare.tip.bottom - at.tip.bottom, 'with handles it begins 12 further out').toBeGreaterThanOrEqual(11);
    expect(bare.tip.bottom - at.tip.bottom).toBeLessThanOrEqual(13);
    note(info, 'measured', `${name}: the node's tooltip ends ${(hy - at.tip.bottom).toFixed(1)} over the top handle's middle with handles, ${(hy - bare.tip.bottom).toFixed(1)} without`);
  });

  test(`${name}: the row of keys is one line at every width: hints that do not fit are left out from the end, the close button stays, and they come back with the room`, async ({ page, isMobile }, info) => {
    test.skip(isMobile, 'the row is not shown where there is no keyboard');
    const errors = [];
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('pageerror', (error) => errors.push(String(error)));
    let at = await open(page, `${kind}hints=1&dismiss=1`);
    const all = at.hints.length;
    expect(all).toBeGreaterThanOrEqual(5);
    expect(at.hintsBox.lines).toBe(1);
    expect(at.hintsShown.length, 'at 1440 every hint shows, and the close button').toBe(all + 1);
    const said = [];
    let last = all + 1;
    for (const width of [900, 760, 640, 560, 520, 480]) {
      await page.evaluate((px) => window.setWidth(px), width);
      await page.waitForTimeout(120);
      at = await rest(page);
      // A map too narrow for its bar's slider shows no row at all.
      if (!at.hintsBox.height) { said.push(`${width}: no row`); continue; }
      expect(at.hintsBox.lines, `${width}: one line`).toBe(1);
      expect(at.hintsBox.height, `${width}: one line's height`).toBeLessThanOrEqual(44);
      expect(at.hintsShown[at.hintsShown.length - 1], `${width}: the close button stays`).toBe('close');
      expect(at.hintsShown.slice(0, -1), `${width}: those left are the first ones, in order`).toEqual(at.hints.slice(0, at.hintsShown.length - 1));
      expect(at.hintsShown.length, `${width}: at least one hint`).toBeGreaterThanOrEqual(2);
      expect(at.hintsShown.length, `${width}: never more than at a wider width`).toBeLessThanOrEqual(last);
      expect(at.hintsBox.left, `${width}: inside the map`).toBeGreaterThanOrEqual(0);
      expect(at.hintsBox.right).toBeLessThanOrEqual(width + 0.5);
      expect(at.page, `${width}: the page is no wider than the window`).toBeLessThanOrEqual(at.window);
      last = at.hintsShown.length;
      said.push(`${width}: ${at.hintsShown.length - 1}`);
    }
    expect(last, 'at the narrowest some are left out').toBeLessThan(all + 1);
    await page.evaluate(() => window.setWidth(0));
    await page.waitForTimeout(150);
    at = await rest(page);
    expect(at.hintsShown.length, 'the room back, every hint back').toBe(all + 1);
    expect(at.keys.length, 'the keys are still said in full to a screen reader').toBeGreaterThan(20);
    expect(errors, 'no error, and no "ResizeObserver loop"').toEqual([]);
    note(info, 'measured', `${name}: ${all} hints; shown by width ${said.join(', ')}`);
  });

  test(`${name}: nodes with no link rest as one group beside the linked ones, none on another, take no island's name, and carry handles`, async ({ page, isMobile }, info) => {
    let at = await open(page, `${kind}pointer=0&free=1&loose=8&style=card&names=1`);
    const linked = ['a', 'b', 'c', 'd'];
    const loose = Object.keys(at.spots).filter((id) => !linked.includes(id));
    expect(loose.length).toBe(10);
    expect(at.names.map((each) => each.count), 'one name, the linked group\'s').toEqual([4]);
    const far = (i, j) => Math.hypot(at.spots[i][0] - at.spots[j][0], at.spots[i][1] - at.spots[j][1]);
    const mid = (ids) => [ids.reduce((sum, id) => sum + at.spots[id][0], 0) / ids.length, ids.reduce((sum, id) => sum + at.spots[id][1], 0) / ids.length];
    const [lx, ly] = mid(loose); const [gx, gy] = mid(linked);
    loose.forEach((id) => expect(Math.hypot(at.spots[id][0] - lx, at.spots[id][1] - ly), `${id} is on its own group's side`).toBeLessThan(Math.hypot(at.spots[id][0] - gx, at.spots[id][1] - gy)));
    // Every node is on the stage, and no two boxes of the loose group overlap.
    Object.keys(at.spots).forEach((id) => { expect(at.spots[id][0]).toBeGreaterThan(0); expect(at.spots[id][0]).toBeLessThan(at.stage[2]); expect(at.spots[id][1]).toBeGreaterThan(0); expect(at.spots[id][1]).toBeLessThan(at.stage[3]); });
    let least = Infinity;
    loose.forEach((i) => loose.forEach((j) => { if (i < j) least = Math.min(least, far(i, j)); }));
    expect(least, 'the nearest two loose nodes').toBeGreaterThan(24);
    let gap = Infinity;
    loose.forEach((i) => linked.forEach((j) => { gap = Math.min(gap, far(i, j)); }));
    expect(gap, 'the nearest loose node to a linked one').toBeGreaterThan(least * 0.9);
    if (!isMobile) {
      await page.mouse.move(...spotOf(at, loose[3]));
      await page.waitForFunction((id) => window.read().handlesOn === id, loose[3]);
      expect((await rest(page)).links.handles.length, 'a node with no link carries handles').toBe(4);
    }
    note(info, 'measured', `${name}: 10 nodes with no link beside 4 linked ones at ${at.zoom}%: the nearest two loose nodes ${least.toFixed(0)} apart, the nearest to a linked node ${gap.toFixed(0)}`);
  });
}
