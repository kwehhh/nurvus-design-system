// NodeMap: the button that removes a chosen link (its tooltip, its states, the keyboard's ring), a box that selects
// every node it touches, a node a new link brings in, a pressed node brought to the middle, a dot's title that
// answers the pointer as the dot does, the link under the pointer as dashes that travel, a name for the nodes with no
// link, a group asked for again, and the tooltip of the button that closes the key hints. In every engine, Respawn
// and React.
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
const frames = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
const ink = (page, x, y) => page.evaluate(([px, py]) => window.inkAt(px, py), [x, y]);
const themed = (page, name) => page.evaluate((prop) => {
  const probe = document.createElement('span');
  probe.style.color = getComputedStyle(document.querySelector('.node-map-canvas')).getPropertyValue(prop).trim();
  document.body.append(probe);
  const said = getComputedStyle(probe).color.match(/[\d.]+/g).slice(0, 3).map(Number);
  probe.remove();
  return said;
}, name);
const apart = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) + Math.abs(a[3] - b[3]);
const near = (a, b, by = 24) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) <= by;
async function ringOn(page, id) {
  await page.locator('.node-map-stage').focus();
  for (let tries = 0; tries < 14; tries += 1) {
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
/** The layout's own measure of how far two nodes are apart (across counts for less, by the layout's aspect). */
const long = (at, i, j, aspect = 1.5) => Math.hypot((at.spots[i][2] - at.spots[j][2]) / aspect, at.spots[i][3] - at.spots[j][3]);
test.setTimeout(60_000);

for (const [name, kind] of KINDS) {
  for (const theme of ['', 'nether', 'desktop-95', 'paper']) {
    test(`${name}${theme ? `, ${theme}` : ''}: the button on a chosen link says "Remove Link" in a tooltip, takes the hover wash and a bigger cross under the pointer, darkens pressed, and removes the link`, async ({ page, isMobile }, info) => {
      test.skip(isMobile, 'a mouse');
      let at = await open(page, `${kind}pointer=0${theme ? `&theme=${theme}` : ''}`);
      const mid = [(at.spots.a[0] + at.spots.b[0]) / 2 - 30, at.spots.a[1]];
      await page.mouse.click(...on(at, mid[0], mid[1] + 2));
      await page.waitForFunction(() => !!window.read().links.button);
      await page.mouse.move(...on(at, mid[0] - 60, mid[1] + 80));
      at = await rest(page);
      const [bx, by] = at.links.button;
      // Inside the round, clear of its cross and of its hairline.
      const spot = [bx, by - 8];
      const atRest = await ink(page, ...spot);
      expect(at.links.buttonLook).toEqual({ over: false, down: false, ring: false, icon: 8 });
      expect(near(atRest, await themed(page, '--nv-surface')), `at rest ${atRest} is the surface`).toBe(true);
      expect(at.tip.open && at.tip.of === 'unlink', 'no tooltip away from it').toBe(false);
      await page.mouse.move(...on(at, bx + 3, by + 3), { steps: 3 });
      await page.waitForFunction(() => window.read().links.buttonLook.over);
      await frames(page);
      const over = await ink(page, ...spot);
      expect(apart(over, atRest), `under the pointer ${over}, at rest ${atRest}`).toBeGreaterThan(0);
      expect((await read(page)).links.buttonLook.icon, 'its cross is bigger under the pointer').toBeCloseTo(9.2, 5);
      await page.waitForFunction(() => window.read().tip.open && window.read().tip.of === 'unlink');
      at = await rest(page);
      expect(at.tip.text).toBe('Remove Link');
      expect(at.tip.bottom, 'the tooltip is over the button, clear of it').toBeLessThanOrEqual(by - 12 + 0.5);
      await page.mouse.down();
      await page.waitForFunction(() => window.read().links.buttonLook.down);
      await frames(page);
      const down = await ink(page, ...spot);
      expect(apart(down, over), `pressed ${down}, under the pointer ${over}`).toBeGreaterThan(0);
      expect(apart(down, atRest), 'and is not the look at rest').toBeGreaterThan(0);
      await page.mouse.up();
      await page.waitForFunction(() => window.read().calls.length === 1);
      at = await rest(page);
      expect(at.calls).toEqual([['unlink', 'a', 'b']]);
      expect(at.tip.open && at.tip.of === 'unlink', 'the tooltip goes with the button').toBe(false);
      note(info, 'measured', `${name} ${theme || 'default theme'}: the button's fill at rest ${atRest.slice(0, 3)}, under the pointer ${over.slice(0, 3)}, pressed ${down.slice(0, 3)}; cross 8 then 9.2; tooltip "Remove Link"`);
    });
  }

  test(`${name}: a link chosen with the keys shows the button's tooltip at once and the keyboard's ring round it; unlinkLabel is its name`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'a keyboard');
    let at = await open(page, `${kind}pointer=0&unlinklabel=Cut%20the%20Link`);
    await ringOn(page, 'c');
    await page.keyboard.press('Shift+L');
    await page.waitForFunction(() => !!window.read().links.button && window.read().tip.open && window.read().tip.of === 'unlink');
    at = await rest(page);
    expect(at.tip.text).toBe('Cut the Link');
    expect(at.links.buttonLook.ring).toBe(true);
    const [bx, by] = at.links.button;
    // The ring: 2 wide, 2 out from the button's 24, so its middle is 15 from the button's. Above it, clear of the link.
    const ring = await ink(page, bx, by - 15);
    expect(near(ring, await themed(page, '--nv-accent')), `the ring ${ring} is the accent`).toBe(true);
    expect((await ink(page, bx, by - 19))[3], 'nothing outside the ring').toBeLessThan(40);
    await page.keyboard.press('Delete');
    await page.waitForFunction(() => window.read().calls.length === 1);
    expect((await rest(page)).calls).toEqual([['unlink', 'b', 'c']]);
  });

  test(`${name}: a box drawn to select takes every node it touches: a dot by its round, a small card and a full card by their box`, async ({ page, isMobile }, info) => {
    test.skip(isMobile, 'a mouse');
    const drag = async (from, to) => {
      await page.keyboard.down('Shift');
      await page.mouse.move(...from);
      await page.mouse.down();
      await page.mouse.move((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, { steps: 3 });
      await page.mouse.move(...to, { steps: 3 });
      const held = (await read(page)).picked;
      await page.mouse.up();
      await page.keyboard.up('Shift');
      return held;
    };
    // Dots: the box ends 2 short of a's middle, so a's middle is outside it and its round is not.
    let at = await open(page, `${kind}pointer=0&drag=shift`);
    let [x, y] = spotOf(at, 'a');
    expect(await drag([x - 60, y - 50], [x - 2, y + 40]), 'a dot the box only touches').toEqual(['a']);
    await page.keyboard.press('Escape');
    expect(await drag([x - 60, y - 50], [x - 30, y + 40]), 'a box clear of it takes nothing').toEqual([]);
    // Small cards: a sliver through the end of c's card, clear of its middle.
    at = await open(page, `${kind}pointer=0&drag=shift&style=card`);
    [x, y] = spotOf(at, 'c');
    expect(await drag([x + 12, y - 40], [x + 18, y + 4]), 'a small card the box only touches').toEqual(['c']);
    await page.keyboard.press('Escape');
    // A box over two cards' near ends takes both.
    const [ax, ay] = spotOf(at, 'a'); const [bx] = spotOf(at, 'b');
    expect(await drag([ax + 14, ay - 30], [bx - 14, ay + 4]), 'both cards it touches').toEqual(['a', 'b']);
    // Full cards: a corner of the app's own card.
    at = await open(page, `${kind}full=1&style=auto&pointer=0&height=700&drag=shift`);
    for (let i = 0; i < 6; i += 1) { await page.locator('.node-map-controls button[aria-label="Zoom In"]').click(); await rest(page); }
    await page.waitForFunction(() => window.read().cards.length >= 2 && window.read().level === 3);
    await page.waitForTimeout(500);
    at = await rest(page);
    const card = await page.evaluate(() => { const el = document.querySelector('.node-map-card'); const r = el.getBoundingClientRect(); return { id: el.dataset.node, left: r.left, top: r.top, right: r.right, bottom: r.bottom }; });
    const held = await drag([card.right + 30, card.bottom + 30], [card.right - 4, card.bottom - 4]);
    expect(held, 'a full card whose corner the box touches').toEqual([card.id]);
    note(info, 'measured', `${name}: a box 2 short of a dot's middle, a sliver through a small card's end and a corner of a full card each selected that node; a box clear of a dot selected none`);
  });

  test(`${name}: a far node linked to an island eases in to about a link's length and the app is told its place; no other node moves; two islands: the smaller comes as one`, async ({ page }, info) => {
    let at = await open(page, `${kind}pointer=0&loose=2&far=1`);
    const before = at;
    const others = ['a', 'b', 'c', 'd', 'e', 'f', 'loose1'];
    const own = [long(at, 'a', 'b'), long(at, 'b', 'c'), long(at, 'a', 'd')];
    const was = long(at, 'c', 'loose0');
    expect(was).toBeGreaterThan(3 * Math.max(...own));
    await page.evaluate(() => {
      window.seen = [];
      const look = () => { const r = window.read(); window.seen.push([r.spots.loose0[2], r.spots.loose0[3], r.links.travel.join()]); if (window.seen.length < 60) requestAnimationFrame(look); };
      window.setLinks([{ from: 'a', to: 'b' }, { from: 'b', to: 'c', style: 'dashed' }, { from: 'a', to: 'd' }, { from: 'c', to: 'loose0' }]);
      requestAnimationFrame(look);
    });
    await page.waitForFunction(() => window.seen.length >= 60);
    const seen = await page.evaluate(() => window.seen);
    at = await rest(page);
    const now = long(at, 'c', 'loose0');
    expect(now, `the new link is ${now.toFixed(1)} long; the island's own are ${own.map((d) => d.toFixed(0)).join(', ')}; it was ${was.toFixed(0)}`).toBeLessThanOrEqual(1.5 * Math.max(...own));
    expect(now).toBeGreaterThanOrEqual(36);
    others.forEach((id) => expect(at.spots[id].slice(2), `${id} keeps its place`).toEqual(before.spots[id].slice(2)));
    // Eased: it is seen on its way, each frame nearer where it ends, and no frame takes more than a fifth of the way.
    const end = at.spots.loose0.slice(2);
    const left = seen.map(([lx, ly]) => Math.hypot(lx - end[0], ly - end[1]));
    const whole = Math.hypot(before.spots.loose0[2] - end[0], before.spots.loose0[3] - end[1]);
    const onTheWay = left.filter((d) => d > 1 && d < whole - 1).length;
    expect(onTheWay, `frames on the way: ${left.map((d) => d.toFixed(0)).join(' ')}`).toBeGreaterThanOrEqual(5);
    for (let i = 1; i < left.length; i += 1) { expect(left[i], `frame ${i}`).toBeLessThanOrEqual(left[i - 1] + 0.01); expect(left[i - 1] - left[i], `frame ${i} is no jump`).toBeLessThanOrEqual(whole * 0.35); }
    expect(seen.some((each) => each[2] === 'loose0'), 'only that node travels').toBe(true);
    expect(seen.every((each) => each[2] === '' || each[2] === 'loose0')).toBe(true);
    // The app is told where it is now: once, with the place it came to rest at.
    expect(at.placesTold).toBe(1);
    const told = await page.evaluate(() => window.placesTold[0]);
    expect(Math.abs(told.loose0.x - end[0]) + Math.abs(told.loose0.y - end[1])).toBeLessThanOrEqual(0.2);
    others.forEach((id) => expect(Math.abs(told[id].x - before.spots[id][2]) + Math.abs(told[id].y - before.spots[id][3]), `${id} is told where it was`).toBeLessThanOrEqual(0.2));
    // A node already as near as the map's links are long stays where it is: e, one row under b.
    const near = at;
    await page.evaluate(() => window.setLinks([{ from: 'a', to: 'b' }, { from: 'b', to: 'c', style: 'dashed' }, { from: 'a', to: 'd' }, { from: 'c', to: 'loose0' }, { from: 'b', to: 'e' }]));
    await page.waitForTimeout(500);
    at = await rest(page);
    Object.keys(near.spots).forEach((id) => expect(at.spots[id].slice(2), `${id} keeps its place`).toEqual(near.spots[id].slice(2)));
    expect(at.placesTold).toBe(1);
    note(info, 'measured', `${name}: a node ${was.toFixed(0)} from the node it was linked to came to ${now.toFixed(0)} (the island's own links ${own.map((d) => d.toFixed(0)).join(', ')}) over ${onTheWay} frames seen on the way; 7 other nodes kept their places; onPlacesChange once`);
  });

  test(`${name}: two islands linked: the smaller comes in as one, its own shape kept; with reduced motion it is there at once`, async ({ page }, info) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    let at = await open(page, `${kind}pointer=0&loose=2&far=1`);
    const base = [{ from: 'a', to: 'b' }, { from: 'b', to: 'c', style: 'dashed' }, { from: 'a', to: 'd' }];
    // The two far nodes are linked to one another: they are near one another, so neither moves.
    await page.evaluate((links) => window.setLinks([...links, { from: 'loose0', to: 'loose1' }]), base);
    await page.waitForTimeout(100);
    at = await rest(page);
    const before = at;
    expect(at.placesTold).toBe(0);
    const was = long(at, 'c', 'loose0');
    await page.evaluate((links) => window.setLinks([...links, { from: 'loose0', to: 'loose1' }, { from: 'c', to: 'loose0' }]), base);
    // At once: the very next picture has it there.
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    const first = await read(page);
    at = await rest(page);
    expect(first.spots.loose0.slice(2), 'there at once').toEqual(at.spots.loose0.slice(2));
    const by = [at.spots.loose0[2] - before.spots.loose0[2], at.spots.loose0[3] - before.spots.loose0[3]];
    expect(Math.hypot(...by)).toBeGreaterThan(200);
    expect(at.spots.loose1[2] - before.spots.loose1[2], 'the other node of that island moved by the same across').toBeCloseTo(by[0], 1);
    expect(at.spots.loose1[3] - before.spots.loose1[3], 'and down').toBeCloseTo(by[1], 1);
    ['a', 'b', 'c', 'd', 'e', 'f'].forEach((id) => expect(at.spots[id].slice(2), `${id} keeps its place`).toEqual(before.spots[id].slice(2)));
    expect(long(at, 'c', 'loose0')).toBeLessThanOrEqual(1.5 * Math.max(long(at, 'a', 'b'), long(at, 'a', 'd')));
    expect(at.placesTold).toBe(1);
    note(info, 'measured', `${name}: an island of 2, ${was.toFixed(0)} from the island of 4 it was linked to, came to ${long(at, 'c', 'loose0').toFixed(0)} as one (both nodes moved by ${by.map((v) => v.toFixed(1)).join(', ')})`);
  });

  for (const pad of ['', '&padtop=96', '&padleft=200&padbottom=80']) {
    test(`${name}: centerOnOpen${pad ? ` with fitPadding ${pad.slice(1)}` : ''}: a pressed node opens at once and eases to the middle of the room Fit uses, at the same zoom; by the pointer and by Enter`, async ({ page, isMobile }, info) => {
      test.skip(isMobile, 'a mouse and a keyboard');
      let at = await open(page, `${kind}pointer=0&center=1${pad}`);
      const q = new URLSearchParams(pad);
      const side = (which) => (q.get(`pad${which}`) === null ? 16 : Number(q.get(`pad${which}`)));
      const middle = [(side('left') + at.stage[2] - side('right')) / 2, (side('top') + at.stage[3] - side('bottom')) / 2];
      const zoom = at.zoom;
      const from = at.spots.c.slice(0, 2);
      await page.mouse.click(...spotOf(at, 'c'));
      await page.waitForFunction(() => window.read().opened.length === 1);
      // It opened on the press; the view is on its way.
      await page.waitForTimeout(450);
      at = await rest(page);
      expect(at.opened).toEqual(['c']);
      expect(Math.abs(at.spots.c[0] - middle[0]), `across: ${at.spots.c[0]} for ${middle[0]}`).toBeLessThanOrEqual(1);
      expect(Math.abs(at.spots.c[1] - middle[1]), `down: ${at.spots.c[1]} for ${middle[1]}`).toBeLessThanOrEqual(1);
      expect(at.zoom).toBe(zoom);
      await page.mouse.move(5, 5);
      await ringOn(page, 'd');
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => window.read().opened.length === 2);
      await page.waitForTimeout(450);
      at = await rest(page);
      expect(at.opened).toEqual(['c', 'd']);
      expect(Math.abs(at.spots.d[0] - middle[0])).toBeLessThanOrEqual(1);
      expect(Math.abs(at.spots.d[1] - middle[1])).toBeLessThanOrEqual(1);
      expect(at.zoom).toBe(zoom);
      note(info, 'measured', `${name}: pressed at ${from.map((v) => Math.round(v)).join(', ')}, at rest at ${at.spots.d.slice(0, 2).map((v) => Math.round(v)).join(', ')} for a middle of ${middle.join(', ')}; zoom ${zoom}% throughout`);
    });
  }

  test(`${name}: without centerOnOpen a press moves nothing; with enter "open" and centerOnOpen the one journey into the island ends with the pressed node at the middle, open`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'a mouse');
    let at = await open(page, `${kind}pointer=0`);
    const before = at;
    await page.mouse.click(...spotOf(at, 'c'));
    await page.waitForFunction(() => window.read().opened.length === 1);
    await page.waitForTimeout(400);
    at = await rest(page);
    expect(at.spots).toEqual(before.spots);
    at = await open(page, `${kind}pointer=0&center=1&enter=1&enterprop=open&loose=3&maxzoom=8`);
    const zoom = at.zoom;
    await page.mouse.click(...spotOf(at, 'd'));
    await page.waitForFunction(() => window.read().opened.length === 1);
    await page.waitForTimeout(700);
    at = await rest(page);
    expect(at.calls.map((call) => [call[1].split(',').sort().join(), call[2]])).toEqual([['a,b,c,d', 'island']]);
    expect(at.opened).toEqual(['d']);
    expect(at.zoom, 'closer: the island\'s Fit').toBeGreaterThan(zoom);
    expect(Math.abs(at.spots.d[0] - at.stage[2] / 2), `across ${at.spots.d[0]}`).toBeLessThanOrEqual(1);
    expect(Math.abs(at.spots.d[1] - at.stage[3] / 2), `down ${at.spots.d[1]}`).toBeLessThanOrEqual(1);
  });

  test(`${name}: a dot's title answers the pointer as its dot does: the wash lies under both, and a press on the name opens the node`, async ({ page, isMobile }, info) => {
    test.skip(isMobile, 'a mouse');
    let at = await open(page, `${kind}pointer=0&handles=0`);
    // On the name, under the dot: well clear of the dot's own reach.
    const [x, y] = [at.spots.d[0] + 18, at.spots.d[1] + 14];
    const dotWash = [at.spots.d[0] + 9, at.spots.d[1] - 6];
    const none = await ink(page, ...dotWash);
    await page.mouse.move(...on(at, x, y), { steps: 3 });
    await page.waitForFunction(() => !!window.read().links.nameBox);
    at = await rest(page);
    const [left, top, width, height] = at.links.nameBox;
    expect(x > left && x < left + width && y > top && y < top + height, `the pointer ${x}, ${y} is in the name's box ${at.links.nameBox}`).toBe(true);
    expect(Math.hypot(x - at.spots.d[0], y - at.spots.d[1]), 'and outside the dot\'s own reach').toBeGreaterThan(12);
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('.node-map-stage')).cursor)).toBe('pointer');
    // The wash: in the name's box at its start, clear of the letters; and round the dot.
    const inBox = await ink(page, left + 1.5, top + height / 2);
    const round = await ink(page, ...dotWash);
    expect(inBox[3], `the wash under the name ${inBox}`).toBeGreaterThan(0);
    expect(round[3], `the wash round the dot ${round} (none before: ${none})`).toBeGreaterThan(none[3]);
    expect(near(inBox, round, 12), `one wash: ${inBox} under the name, ${round} round the dot`).toBe(true);
    await page.mouse.down();
    await page.waitForTimeout(50);
    const pressed = await ink(page, left + 1.5, top + height / 2);
    expect(apart(pressed, inBox), `pressed ${pressed}, under the pointer ${inBox}`).toBeGreaterThan(0);
    await page.mouse.up();
    await page.waitForFunction(() => window.read().opened.length === 1);
    expect((await rest(page)).opened).toEqual(['d']);
    // A spot beside the name, as far from the dot, is nothing.
    await page.mouse.move(...on(at, left - 12, y), { steps: 3 });
    await page.waitForFunction(() => !window.read().links.nameBox);
    await page.mouse.click(...on(at, left - 12, y));
    await page.waitForTimeout(100);
    expect((await rest(page)).opened).toEqual(['d']);
    note(info, 'measured', `${name}: a press ${Math.hypot(x - at.spots.d[0], y - at.spots.d[1]).toFixed(0)} from the dot's middle, on its name (box ${width.toFixed(0)} by ${height}), opened the node; wash ${inBox} under the name and ${round} round the dot`);
  });

  test(`${name}: linkHoverLook "dashes": the link under the pointer is dashes in the hover colour that travel; still with reduced motion; "solid" as it comes`, async ({ page, isMobile }, info) => {
    test.skip(isMobile, 'a mouse');
    // How much of the link between a and b is drawn, and in what colour.
    const along = async (at) => page.evaluate(([x0, x1, y]) => { let inked = 0; let all = 0; let sample = null; for (let x = x0; x <= x1; x += 0.5) { let most = [0, 0, 0, 0]; for (let dy = -1.5; dy <= 1.5; dy += 0.5) { const p = window.inkAt(x, y + dy); if (p[3] > most[3]) most = p; } all += 1; if (most[3] > 120) { inked += 1; if (!sample || most[3] > sample[3]) sample = most; } } return { part: inked / all, sample }; }, [at.spots.a[0] + 40, at.spots.b[0] - 40, at.spots.a[1]]);
    let at = await open(page, `${kind}pointer=0`);
    const mid = [(at.spots.a[0] + at.spots.b[0]) / 2 - 30, at.spots.a[1]];
    await page.mouse.move(...on(at, mid[0], mid[1] + 4));
    await page.waitForFunction(() => window.read().over === 'true');
    at = await rest(page);
    const solid = await along(at);
    expect(solid.part, 'as it comes the link under the pointer is whole').toBeGreaterThan(0.98);
    expect(at.links.march).toBe(null);
    at = await open(page, `${kind}pointer=0&hover=dashes`);
    await page.mouse.move(...on(at, mid[0], mid[1] + 4));
    await page.waitForFunction(() => window.read().over === 'true' && !!window.read().links.march);
    const one = (await read(page)).links.march[1];
    const dashed = await along(at);
    await page.waitForTimeout(130);
    const two = (await read(page)).links.march[1];
    expect(dashed.part, `about half of it is drawn (${dashed.part.toFixed(2)})`).toBeGreaterThan(0.3);
    expect(dashed.part).toBeLessThan(0.7);
    expect(one, 'the dashes travel').not.toBe(two);
    expect((await read(page)).running, 'the map draws while they travel').toBe(true);
    expect(near(dashed.sample, await themed(page, '--nv-text-muted'), 40), `a dash ${dashed.sample} is the colour a whole link has under the pointer ${solid.sample}`).toBe(true);
    // Away from the link they stop, and the map rests.
    await page.mouse.move(...on(at, mid[0], mid[1] + 70));
    at = await rest(page);
    expect(at.links.march).toBe(null);
    expect((await along(at)).part).toBeGreaterThan(0.98);
    // Chosen, it is whole and the accent.
    await page.mouse.click(...on(at, mid[0], mid[1] + 2));
    await page.waitForFunction(() => !!window.read().links.button);
    at = await rest(page);
    expect(at.links.march, 'the chosen link does not travel').toBe(null);
    // Less motion asked for: dashes, not travelling.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    at = await open(page, `${kind}pointer=0&hover=dashes`);
    await page.mouse.move(...on(at, mid[0], mid[1] + 4));
    await page.waitForFunction(() => window.read().over === 'true' && !!window.read().links.march);
    at = await rest(page);
    expect(at.links.march[1]).toBe(0);
    const still = await along(at);
    expect(still.part).toBeGreaterThan(0.3);
    expect(still.part).toBeLessThan(0.7);
    await page.waitForTimeout(200);
    expect((await read(page)).links.march[1]).toBe(0);
    expect((await read(page)).running, 'at rest with the pointer on it').toBe(false);
    note(info, 'measured', `${name}: under the pointer a link is ${Math.round(solid.part * 100)}% drawn as it comes and ${Math.round(dashed.part * 100)}% as dashes, in ${dashed.sample.slice(0, 3)}; the dashes' offset went ${one.toFixed(2)} to ${two.toFixed(2)} in 130 ms, and stays 0 with reduced motion`);
  });

  test(`${name}: looseLabel names the nodes with no link as an island is named; a press on it shows only them, and the bar says its name`, async ({ page, isMobile }) => {
    let at = await open(page, `${kind}pointer=0&loose=4&looselabel=Unlinked&enter=1&free=1`);
    expect(at.names.map((each) => [each.text, each.count, each.loose]), 'the one name: no islandLabels is needed').toEqual([['Unlinked', 6, true]]);
    const chip = at.names[0];
    const ids = ['e', 'f', 'loose0', 'loose1', 'loose2', 'loose3'];
    // Over its group: above the topmost of them.
    const top = Math.min(...ids.map((id) => at.spots[id][1]));
    expect(chip.y).toBeLessThan(top);
    if (isMobile) await page.touchscreen.tap(...on(at, chip.x, chip.y)); else await page.mouse.click(...on(at, chip.x, chip.y));
    await page.waitForFunction(() => window.read().calls.length === 1);
    await page.waitForTimeout(600);
    at = await rest(page);
    expect(at.calls).toEqual([['focus', ids.join(','), 'island']]);
    if (at.bar) expect(at.bar, 'the bar names what is shown').toContain('Unlinked');
    expect(at.names, 'no name while only some are shown').toEqual([]);
    // With islandLabels too: the islands' names and this one.
    at = await open(page, `${kind}pointer=0&loose=4&looselabel=Unlinked&names=1&free=1`);
    expect(at.names.map((each) => [each.count, each.loose]).sort()).toEqual([[4, false], [6, true]]);
    // None without the prop.
    at = await open(page, `${kind}pointer=0&loose=4&names=1&free=1`);
    expect(at.names.map((each) => each.count)).toEqual([4]);
  });

  test(`${name}: a group asked for again eases back to its Fit: by the keys on the map, and by focusKey from the app; the same focus handed in again moves nothing`, async ({ page, isMobile }, info) => {
    test.skip(isMobile, 'a keyboard');
    let at = await open(page, `${kind}pointer=0&enter=1&maxzoom=8&height=600`);
    await ringOn(page, 'a');
    await page.keyboard.press('Shift+F');
    await page.waitForFunction(() => window.read().calls.length === 1);
    await page.waitForTimeout(600);
    at = await rest(page);
    const fit = at;
    const away = async () => {
      for (let i = 0; i < 2; i += 1) { await page.locator('.node-map-controls button[aria-label="Zoom In"]').click(); await rest(page); }
      const now = await rest(page);
      expect(now.zoom).toBeGreaterThan(fit.zoom * 1.2);
      return now;
    };
    const back = async (why) => {
      await page.waitForTimeout(600);
      const now = await rest(page);
      expect(now.zoom, `${why}: back on the group's Fit`).toBe(fit.zoom);
      Object.keys(fit.spots).filter((id) => fit.spots[id] && now.spots[id]).forEach((id) => { expect(Math.abs(now.spots[id][0] - fit.spots[id][0]), `${why}: ${id} across`).toBeLessThanOrEqual(1); expect(Math.abs(now.spots[id][1] - fit.spots[id][1]), `${why}: ${id} down`).toBeLessThanOrEqual(1); });
    };
    // The same focus handed in again says nothing: the view stays where the person has it.
    const zoomed = await away();
    await page.evaluate(() => window.setFocus(['a', 'b', 'd', 'c']));
    await page.waitForTimeout(500);
    expect((await rest(page)).zoom).toBe(zoomed.zoom);
    // focusKey changes: to Fit.
    await page.evaluate(() => window.bumpFocusKey());
    await back('focusKey');
    // Asked for on the map itself, for the group that is shown already: to Fit.
    await away();
    await ringOn(page, 'b');
    await page.keyboard.press('Shift+F');
    await back('Shift F');
    expect((await read(page)).calls.length, 'and the app was asked, as for any group').toBe(2);
    note(info, 'measured', `${name}: from ${zoomed.zoom}% back to the group's Fit ${fit.zoom}% by focusKey and by Shift F; the same focus handed in again left it at ${zoomed.zoom}%`);
  });

  test(`${name}: the button that closes the key hints is an icon alone, so it shows its name in a tooltip under the pointer and on keyboard focus`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'no hints on a touch screen');
    let at = await open(page, `${kind}pointer=0&hints=1&dismiss=1`);
    expect(at.hideTip.shown).toBe(false);
    const button = page.locator('ul.node-map-hints button');
    const label = await button.getAttribute('aria-label');
    expect(at.hideTip.text).toBe(label);
    await button.hover();
    await page.waitForFunction(() => window.read().hideTip.shown);
    await page.mouse.move(5, 5);
    await page.waitForFunction(() => !window.read().hideTip.shown);
    // The keyboard in use (a key on the map), then the focus on the button: Safari's engine leaves buttons out of Tab's own order.
    await page.locator('.node-map-stage').focus();
    await page.keyboard.press('ArrowRight');
    await button.focus();
    expect(await button.evaluate((el) => el === document.activeElement && el.matches(':focus-visible'))).toBe(true);
    await page.waitForFunction(() => window.read().hideTip.shown);
    await page.keyboard.press('Enter');
    expect((await read(page)).calls).toEqual([['dismiss']]);
  });
}
