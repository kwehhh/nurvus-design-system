import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  NODE_MAP, NODE_MAP_MOTION, NODE_MAP_LIMITS, nodeMapLayout, nodeMapSettle, nodeMapDrift, nodeMapPush, nodeMapFollow, nodeMapFit, nodeMapPad, nodeMapRoom,
  nodeMapZoomAt, nodeMapStepZoom, nodeMapPinch, nodeMapLimits, nodeMapNearest, nodeMapKey, nodeMapMove, nodeMapTitleCap, nodeMapTitleOrder, nodeMapTitles,
  nodeMapDegrees, nodeMapRandom, nodeMapHash,
} from '../../src/nodeMap';

/** A map like an app's: `n` nodes, most linked to an earlier one (a tree of homes), and one extra link for every three. */
function sample(n: number, seed = 7) {
  const rnd = nodeMapRandom(seed);
  const nodes = Array.from({ length: n }, (_, i) => ({ id: `n${i}` }));
  const links: { from: string; to: string }[] = [];
  for (let i = 1; i < n; i += 1) links.push({ from: `n${i}`, to: `n${Math.floor(rnd() * Math.min(i, 40)) + Math.max(0, i - 40)}` });
  for (let i = 0; i < n / 3; i += 1) links.push({ from: `n${Math.floor(rnd() * n)}`, to: `n${Math.floor(rnd() * n)}` });
  return { nodes, links };
}
const SPACING = [4, 8, 12, 16, 24, 32, 48];
/** The sums' time, the least of `runs`: what the code costs, not what else the machine was doing. */
function timed(n: number, runs = 3): { ms: number; passes: number } {
  const { nodes, links } = sample(n);
  let ms = Infinity;
  let passes = 0;
  for (let r = 0; r < runs; r += 1) {
    const from = process.hrtime.bigint();
    const layout = nodeMapSettle(nodeMapLayout(nodes, links));
    ms = Math.min(ms, Number(process.hrtime.bigint() - from) / 1e6);
    passes = layout.pass;
  }
  return { ms, passes };
}

test('NODE_MAP: the gaps are spacing steps; a dot is a 44 target under a finger; a card is 24 tall', () => {
  [NODE_MAP.titleGap, NODE_MAP.cardPaddingX, NODE_MAP.cardPaddingY, NODE_MAP.fit, NODE_MAP.fitPhone, NODE_MAP.controlsInset, NODE_MAP.controlsGap, NODE_MAP.panelGap, NODE_MAP.dash, NODE_MAP.dashGap, NODE_MAP.dot, NODE_MAP.dotCurrent, NODE_MAP.radius]
    .forEach((px) => assert.ok(SPACING.includes(px), `${px} is a spacing step`));
  assert.equal(2 * NODE_MAP.reachTouch, 44);
  assert.equal(NODE_MAP.titleLine + 2 * NODE_MAP.cardPaddingY, 24);
  assert.equal(NODE_MAP.ring, 2);
  assert.equal(NODE_MAP.ringOut, 2);
  assert.equal(NODE_MAP.passes, 300);
  assert.equal(NODE_MAP.slice, 8);
  assert.equal(NODE_MAP.loaderAfter, 200);
  assert.equal(NODE_MAP.spacing, 72);
});

test('NODE_MAP_MOTION: calm, medium and lively, each stronger than the last and none over 1', () => {
  assert.deepEqual(NODE_MAP_MOTION.calm, { drift: 0.25, pointer: 0.25 });
  assert.deepEqual(NODE_MAP_MOTION.medium, { drift: 0.5, pointer: 0.5 });
  assert.deepEqual(NODE_MAP_MOTION.lively, { drift: 1, pointer: 1 });
});

test('the budget, 50 nodes: the whole layout in under 50 ms', () => {
  const { ms, passes } = timed(50, 5);
  console.log(`    50 nodes: ${ms.toFixed(1)} ms, ${passes} passes`);
  assert.ok(ms < 50, `50 nodes took ${ms.toFixed(1)} ms`);
});

test('the budget, 500 nodes: settled within 1 s, the sums under 400 ms', () => {
  const { ms, passes } = timed(500);
  console.log(`    500 nodes: ${ms.toFixed(1)} ms, ${passes} passes`);
  assert.ok(ms < 400, `500 nodes took ${ms.toFixed(1)} ms`);
});

test('the budget, 2,000 nodes: settled within 2 s, in 300 passes at most', () => {
  const { ms, passes } = timed(2000);
  console.log(`    2,000 nodes: ${ms.toFixed(1)} ms, ${passes} passes`);
  assert.ok(passes <= 300);
  assert.ok(ms < 2000, `2,000 nodes took ${ms.toFixed(1)} ms`);
});

test('the budget, a later visit: 2,000 saved places open at once, with no pass run', () => {
  const { nodes, links } = sample(2000);
  const places = nodeMapSettle(nodeMapLayout(nodes, links)).places();
  const from = process.hrtime.bigint();
  const again = nodeMapLayout(nodes, links, { places });
  const ms = Number(process.hrtime.bigint() - from) / 1e6;
  console.log(`    2,000 saved places: ${ms.toFixed(1)} ms`);
  assert.equal(again.done, true);
  assert.equal(again.placing, 0);
  assert.equal(again.passes, 0);
  assert.ok(ms < 50, `opening 2,000 saved places took ${ms.toFixed(1)} ms`);
  assert.ok(Math.abs(again.x[1234] - places.n1234.x) < 1e-9);
});

test('a slice gives the page back: a step of 8 ms runs a few passes, not all, and the steps add up to the same map', () => {
  const { nodes, links } = sample(2000);
  const whole = nodeMapSettle(nodeMapLayout(nodes, links));
  const sliced = nodeMapLayout(nodes, links);
  // A clock that says each pass took 3 ms: three passes fit in a slice of 8.
  let now = 0;
  let steps = 0;
  const before = sliced.pass;
  sliced.step(8, () => { now += 3; return now; });
  assert.ok(sliced.pass - before >= 1 && sliced.pass - before <= 3, `${sliced.pass - before} passes in the first slice`);
  while (!sliced.done && steps < 1000) { sliced.step(8, () => { now += 3; return now; }); steps += 1; }
  assert.equal(sliced.done, true);
  assert.equal(sliced.pass, whole.pass);
  assert.equal(sliced.x[77], whole.x[77]);
  assert.equal(sliced.y[1999], whole.y[1999]);
});

test('the same nodes and seed give the same map; another seed, another; the order of the rows does not matter to a start place', () => {
  const { nodes, links } = sample(60);
  const a = nodeMapSettle(nodeMapLayout(nodes, links, { seed: 3 }));
  const b = nodeMapSettle(nodeMapLayout(nodes, links, { seed: 3 }));
  const c = nodeMapSettle(nodeMapLayout(nodes, links, { seed: 4 }));
  assert.deepEqual(a.places(), b.places());
  assert.notDeepEqual(a.places(), c.places());
  // Not run: the start place follows from the id.
  const first = nodeMapLayout(nodes, [], { passes: 0 }).places();
  const turned = nodeMapLayout([...nodes].reverse(), [], { passes: 0 }).places();
  assert.deepEqual(first.n17, turned.n17);
});

test('what it settles to can be read: no two nodes on one spot, links about a spacing long, wider than tall', () => {
  for (const n of [12, 60, 500]) {
    const { nodes, links } = sample(n);
    const layout = nodeMapSettle(nodeMapLayout(nodes, links));
    let nearest = Infinity;
    for (let i = 0; i < n; i += 1) for (let j = i + 1; j < n; j += 1) nearest = Math.min(nearest, Math.hypot((layout.x[i] - layout.x[j]) / NODE_MAP.aspect, layout.y[i] - layout.y[j]));
    // Further apart than the biggest dot is wide (measured over six maps of 500: 17 to 22), so no dot lies on another.
    assert.ok(nearest > NODE_MAP.dotCurrent, `${n} nodes: the nearest two are ${nearest.toFixed(1)} apart`);
    const lengths = Array.from(layout.from, (a, l) => Math.hypot((layout.x[a] - layout.x[layout.to[l]]) / NODE_MAP.aspect, layout.y[a] - layout.y[layout.to[l]])).sort((p, q) => p - q);
    const middle = lengths[Math.floor(lengths.length / 2)];
    assert.ok(middle > NODE_MAP.spacing * 0.5 && middle < NODE_MAP.spacing * 2.5, `${n} nodes: the middle link is ${middle.toFixed(1)} long`);
    const wide = Math.max(...layout.x) - Math.min(...layout.x);
    const tall = Math.max(...layout.y) - Math.min(...layout.y);
    assert.ok(wide > tall, `${n} nodes: ${wide.toFixed(0)} wide, ${tall.toFixed(0)} tall`);
  }
});

test('a map taller than wide: with aspect 1 the nodes stand as far apart across as down', () => {
  const { nodes, links } = sample(60);
  const shape = (layout: { x: ArrayLike<number>; y: ArrayLike<number> }) => (Math.max(...Array.from(layout.x)) - Math.min(...Array.from(layout.x))) / (Math.max(...Array.from(layout.y)) - Math.min(...Array.from(layout.y)));
  const wide = shape(nodeMapSettle(nodeMapLayout(nodes, links)));
  const even = shape(nodeMapSettle(nodeMapLayout(nodes, links, { aspect: NODE_MAP.aspectTall })));
  assert.equal(NODE_MAP.aspectTall, 1);
  assert.ok(wide > 1.25, `the usual map is wider than tall: ${wide.toFixed(2)}`);
  assert.ok(even > 0.75 && even < 1.25, `with aspect 1 it is about as wide as tall: ${even.toFixed(2)}`);
  assert.ok(Math.abs(wide / even - NODE_MAP.aspect) < 0.2, `and the usual one is 1.5 times that: ${(wide / even).toFixed(2)}`);
});

test('places given in are kept to the px, and only new nodes are placed, beside what they are linked to', () => {
  const { nodes, links } = sample(40);
  const places = nodeMapSettle(nodeMapLayout(nodes, links)).places();
  const more = [...nodes, { id: 'new' }];
  const layout = nodeMapLayout(more, [...links, { from: 'new', to: 'n5' }], { places });
  assert.equal(layout.placing, 1);
  assert.equal(layout.done, false);
  nodeMapSettle(layout);
  const after = layout.places();
  nodes.forEach((node) => assert.deepEqual(after[node.id], places[node.id]));
  const far = Math.hypot((after.new.x - places.n5.x) / NODE_MAP.aspect, after.new.y - places.n5.y);
  assert.ok(far > NODE_MAP.spacing * 0.3 && far < NODE_MAP.spacing * 2.5, `the new node is ${far.toFixed(1)} from the node it is linked to`);
});

test('links: one that names a missing node or joins a node to itself is left out; two the same count once', () => {
  const layout = nodeMapLayout([{ id: 'a' }, { id: 'b' }, { id: 'c' }], [{ from: 'a', to: 'b' }, { from: 'b', to: 'a' }, { from: 'a', to: 'a' }, { from: 'a', to: 'gone' }, { from: 'c', to: 'b' }]);
  assert.equal(layout.from.length, 2);
  assert.deepEqual(Array.from(layout.linkOf), [0, 4]);
  assert.deepEqual(Array.from(layout.degree), [1, 2, 1]);
  assert.deepEqual(nodeMapDegrees([{ id: 'a' }, { id: 'b' }, { id: 'c' }], [{ from: 'a', to: 'b' }, { from: 'b', to: 'a' }, { from: 'a', to: 'a' }, { from: 'c', to: 'b' }]), { a: 1, b: 2, c: 1 });
  // No nodes, one node: nothing to settle, nothing thrown.
  assert.equal(nodeMapLayout([], []).done, true);
  const one = nodeMapSettle(nodeMapLayout([{ id: 'only' }], []));
  assert.ok(Number.isFinite(one.x[0]) && Number.isFinite(one.y[0]));
});

test('nodeMapDrift: still at 0, never further than the reach, small when calm, and no two nodes in step', () => {
  assert.deepEqual(nodeMapDrift(3, 10, 0), { x: 0, y: 0 });
  let calm = 0;
  let lively = 0;
  for (let t = 0; t < 120; t += 0.25) {
    for (let i = 0; i < 20; i += 1) {
      const c = nodeMapDrift(i, t, NODE_MAP_MOTION.calm.drift);
      const l = nodeMapDrift(i, t, 1);
      calm = Math.max(calm, Math.abs(c.x), Math.abs(c.y));
      lively = Math.max(lively, Math.abs(l.x), Math.abs(l.y));
    }
  }
  assert.ok(calm <= NODE_MAP.driftReach * 0.25 + 1e-9 && calm > 3, `calm goes ${calm.toFixed(1)} at the most`);
  assert.ok(lively <= NODE_MAP.driftReach + 1e-9 && lively > 12, `lively goes ${lively.toFixed(1)} at the most`);
  assert.notDeepEqual(nodeMapDrift(1, 5, 1), nodeMapDrift(2, 5, 1));
  // Slow: in a 60th of a second, at its liveliest, a node moves well under a px.
  const a = nodeMapDrift(4, 20, 1);
  const b = nodeMapDrift(4, 20 + 1 / 60, 1);
  assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 0.5);
});

test('nodeMapPush: away from the pointer, most half way out, nothing under it and nothing past the reach', () => {
  assert.deepEqual(nodeMapPush(100, 100, 100, 100, 1), { x: 0, y: 0 });
  assert.deepEqual(nodeMapPush(100 + NODE_MAP.pointerReach, 100, 100, 100, 1), { x: 0, y: 0 });
  assert.deepEqual(nodeMapPush(160, 100, 100, 100, 0), { x: 0, y: 0 });
  const half = nodeMapPush(100 + NODE_MAP.pointerReach / 2, 100, 100, 100, 1);
  assert.ok(Math.abs(half.x - NODE_MAP.pointerPush) < 1e-9 && half.y === 0);
  const calm = nodeMapPush(100 + NODE_MAP.pointerReach / 2, 100, 100, 100, NODE_MAP_MOTION.calm.pointer);
  assert.ok(Math.abs(calm.x - 6) < 1e-9);
  // Near the pointer it hardly moves, so what is pointed at can be pressed.
  assert.ok(Math.abs(nodeMapPush(104, 100, 100, 100, 1).x) < 0.3);
  // Under 0 it leans towards the pointer.
  assert.ok(nodeMapPush(160, 100, 100, 100, -1).x < 0);
  // Up and to the left of the pointer: pushed up and to the left.
  const up = nodeMapPush(70, 60, 100, 100, 1);
  assert.ok(up.x < 0 && up.y < 0);
  assert.ok(Math.hypot(up.x, up.y) <= NODE_MAP.pointerPush + 1e-9);
});

test('nodeMapFollow: part of the way each frame, there within about half a second, never past', () => {
  const frame = nodeMapFollow(0, 10, 1000 / 60);
  assert.ok(frame > 0.5 && frame < 1.5);
  assert.ok(Math.abs(nodeMapFollow(0, 10, 600) - 10) < 0.5);
  assert.equal(nodeMapFollow(3, 10, 0), 3);
  assert.ok(nodeMapFollow(0, 10, 100000) <= 10);
});

test('nodeMapFit: every node on the stage with the padding and its own room round it, never closer than 100%', () => {
  const x = [-500, 500, 0];
  const y = [-200, 200, 0];
  const room = nodeMapRoom();
  const view = nodeMapFit(x, y, 3, 800, 500);
  assert.equal(nodeMapPad(800), 24);
  assert.equal(nodeMapPad(390), 16);
  const left = x[0] * view.scale + view.x;
  const right = x[1] * view.scale + view.x;
  const top = y[0] * view.scale + view.y;
  const bottom = y[1] * view.scale + view.y;
  assert.ok(left - room.left >= 24 - 1e-6 && right + room.right <= 800 - 24 + 1e-6);
  assert.ok(top - room.top >= 24 - 1e-6 && bottom + room.bottom <= 500 - 24 + 1e-6);
  assert.ok(view.scale < 1);
  // A few nodes close together: 100%, in the middle.
  const small = nodeMapFit([0, 40], [0, 20], 2, 800, 500);
  assert.equal(small.scale, 1);
  // One node, no nodes: nothing divided by nothing.
  assert.equal(nodeMapFit([5], [5], 1, 800, 500).scale, 1);
  assert.deepEqual(nodeMapFit([], [], 0, 800, 500), { scale: 1, x: 400, y: 250 });
  // A map too big for 10% is still shown whole, and its limits take that in.
  const huge = nodeMapFit([-50000, 50000], [0, 0], 2, 800, 500);
  assert.ok(huge.scale < NODE_MAP_LIMITS.min);
  assert.equal(nodeMapLimits(huge.scale).min, huge.scale);
  assert.equal(nodeMapLimits(0.6).min, 0.1);
});

test('zoom: the point under the pointer stays under it; a step is 1.5 times; both stop at the limits; two fingers keep their middle', () => {
  const view = { scale: 1, x: 100, y: 50 };
  const at = nodeMapZoomAt(view, 2, 300, 200);
  // The map point under (300, 200) before and after.
  assert.ok(Math.abs((300 - view.x) / view.scale - (300 - at.x) / at.scale) < 1e-9);
  assert.ok(Math.abs((200 - view.y) / view.scale - (200 - at.y) / at.scale) < 1e-9);
  assert.equal(nodeMapZoomAt(view, 99, 0, 0).scale, 4);
  assert.equal(nodeMapZoomAt(view, 0.001, 0, 0).scale, 0.1);
  assert.equal(nodeMapStepZoom(1, 1), 1.5);
  assert.equal(nodeMapStepZoom(1.5, -1), 1);
  assert.equal(nodeMapStepZoom(3.9, 1), 4);
  assert.equal(nodeMapStepZoom(0.11, -1), 0.1);
  const pinched = nodeMapPinch(view, { x: 200, y: 200, distance: 100 }, { x: 240, y: 180, distance: 200 });
  assert.equal(pinched.scale, 2);
  assert.ok(Math.abs((200 - view.x) / view.scale - (240 - pinched.x) / pinched.scale) < 1e-9);
});

test('nodeMapNearest: the nearest node within reach of a press, 12 with a mouse and 22 under a finger; none past it', () => {
  const sx = [100, 130, 400];
  const sy = [100, 100, 300];
  assert.equal(nodeMapNearest(sx, sy, 3, 104, 103), 0);
  assert.equal(nodeMapNearest(sx, sy, 3, 118, 100), 1);
  assert.equal(nodeMapNearest(sx, sy, 3, 420, 300), -1);
  assert.equal(nodeMapNearest(sx, sy, 3, 420, 300, NODE_MAP.reachTouch), 2);
  assert.equal(nodeMapNearest(sx, sy, 3, 250, 200, NODE_MAP.reachTouch), -1);
});

test('nodeMapMove: an arrow goes to the nearest node that way, stays where there is none, and starts from the middle', () => {
  //   0 . 1 . . 2
  //   .   3
  //   4
  const x = [0, 100, 300, 110, 0];
  const y = [0, 0, 0, 90, 200];
  assert.equal(nodeMapMove('ArrowRight', 0, x, y, 5), 1);
  assert.equal(nodeMapMove('ArrowRight', 1, x, y, 5), 2);
  assert.equal(nodeMapMove('ArrowRight', 2, x, y, 5), 2);
  assert.equal(nodeMapMove('ArrowLeft', 2, x, y, 5), 1);
  assert.equal(nodeMapMove('ArrowDown', 1, x, y, 5), 3);
  assert.equal(nodeMapMove('ArrowDown', 0, x, y, 5), 4);
  assert.equal(nodeMapMove('ArrowUp', 3, x, y, 5), 1);
  assert.equal(nodeMapMove('ArrowUp', 0, x, y, 5), 0);
  // From no node: the one nearest the middle of what shows.
  assert.equal(nodeMapMove('ArrowDown', -1, x, y, 5, 120, 80), 3);
  assert.equal(nodeMapMove('Tab', 0, x, y, 5), null);
  assert.equal(nodeMapMove('ArrowRight', -1, [], [], 0), -1);
  // Every node of a settled map can be reached with the arrows from any other.
  const { nodes, links } = sample(60);
  const layout = nodeMapSettle(nodeMapLayout(nodes, links));
  const reached = new Set([0]);
  const queue = [0];
  while (queue.length) {
    const at = queue.pop() as number;
    for (const key of ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown']) {
      const to = nodeMapMove(key, at, layout.x, layout.y, 60) as number;
      if (!reached.has(to)) { reached.add(to); queue.push(to); }
    }
  }
  assert.equal(reached.size, 60);
});

test('nodeMapKey: Enter and Space open, + and - zoom, 0 fits, Escape lets go; other keys are the page\'s', () => {
  assert.equal(nodeMapKey('Enter'), 'open');
  assert.equal(nodeMapKey(' '), 'open');
  assert.equal(nodeMapKey('+'), 'in');
  assert.equal(nodeMapKey('='), 'in');
  assert.equal(nodeMapKey('-'), 'out');
  assert.equal(nodeMapKey('0'), 'fit');
  assert.equal(nodeMapKey('Escape'), 'leave');
  assert.equal(nodeMapKey('a'), null);
  assert.equal(nodeMapKey('Tab'), null);
});

test('titles: every one up to 60 nodes, 60 up to 500, 40 over; the current one and the most linked first; none zoomed out; none over another', () => {
  assert.equal(nodeMapTitleCap(12), 12);
  assert.equal(nodeMapTitleCap(60), 60);
  assert.equal(nodeMapTitleCap(61), 60);
  assert.equal(nodeMapTitleCap(500), 60);
  assert.equal(nodeMapTitleCap(501), 40);
  assert.equal(nodeMapTitleCap(2000), 40);
  const order = nodeMapTitleOrder([1, 5, 2, 5], 4, (i) => i === 2);
  assert.deepEqual(order, [2, 1, 3, 0]);
  const sx = [100, 110, 400, 100];
  const sy = [100, 102, 100, 300];
  const wide = () => 60;
  // 0 and 1 are on one spot: the first in the order keeps its title, the other is a dot.
  assert.deepEqual(nodeMapTitles([0, 1, 2, 3], sx, sy, 1, 800, 600, 10, wide), [0, 2, 3]);
  assert.deepEqual(nodeMapTitles([0, 1, 2, 3], sx, sy, 1, 800, 600, 2, wide), [0, 2]);
  // Zoomed out under 50%: a small map still says its titles, a map of more than 60 nodes is dots alone.
  assert.deepEqual(nodeMapTitles([0, 1, 2, 3], sx, sy, 0.4, 800, 600, 10, wide), [0, 2, 3]);
  const many = Array.from({ length: 61 }, (_, i) => i);
  const mx = many.map((i) => 40 + (i % 8) * 90);
  const my = many.map((i) => 40 + Math.floor(i / 8) * 60);
  assert.equal(nodeMapTitles(many, mx, my, 0.4, 800, 600, 60, wide).length, 0);
  assert.equal(nodeMapTitles(many, mx, my, 0.5, 800, 600, 60, wide).length, 60);
  // Off the stage: not counted.
  assert.deepEqual(nodeMapTitles([0, 1], [100, 5000], [100, 100], 1, 800, 600, 10, wide), [0]);
});

test('colours hold in every theme: a title on the page and on a tinted card 4.5 to 1, a link and a dot\'s ring 3 to 1', async () => {
  // tools/contrast.mjs is the design system's own contrast sum (the themes' build check uses it).
  const root = [process.cwd(), path.resolve(__dirname, '../../..'), path.resolve(__dirname, '../..')].find((dir) => fs.existsSync(path.join(dir, 'tools/contrast.mjs'))) as string;
  const { contrast, mixHex } = await (new Function('p', 'return import(p)'))(`file://${path.join(root, 'tools/contrast.mjs')}`);
  const dir = path.join(root, 'src/themes');
  const themes = fs.readdirSync(dir).filter((f) => f.endsWith('.json') && !['roles.json', 'look.json'].includes(f)).map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
  assert.ok(themes.length >= 9);
  // An app's colours at their worst: black, white, and strong ones of every hue.
  const tints = ['#000000', '#FFFFFF', '#FF3040', '#FFD02D', '#00BF6E', '#008CFF', '#8A4DFF', '#FF3C78'];
  themes.forEach((theme) => {
    const c = theme.colors;
    assert.ok(contrast(c.text, c.bg) >= 4.5, `${theme.id}: a title on the page`);
    assert.ok(contrast(c['text-muted'], c.bg) >= 4.5, `${theme.id}: a faded title on the page`);
    assert.ok(contrast(c['border-strong'], c.bg) >= 3, `${theme.id}: a link, and a dot's ring, on the page`);
    tints.forEach((tint) => {
      const card = mixHex(tint, c.surface, NODE_MAP.tint);
      assert.ok(contrast(c.text, card) >= 4.5, `${theme.id}: a title on a card tinted ${tint} is ${contrast(c.text, card).toFixed(2)}`);
      assert.ok(contrast(c['text-muted'], card) >= 3, `${theme.id}: a faded title on a card tinted ${tint} is ${contrast(c['text-muted'], card).toFixed(2)}`);
    });
  });
});

test('nodeMapHash and nodeMapRandom: the same in, the same out; numbers from 0 up to 1', () => {
  assert.equal(nodeMapHash('n17', 3), nodeMapHash('n17', 3));
  assert.notEqual(nodeMapHash('n17', 3), nodeMapHash('n18', 3));
  const a = nodeMapRandom(42);
  const b = nodeMapRandom(42);
  for (let i = 0; i < 50; i += 1) { const v = a(); assert.equal(v, b()); assert.ok(v >= 0 && v < 1); }
});
