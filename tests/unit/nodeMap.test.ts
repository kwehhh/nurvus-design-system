import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  NODE_MAP, NODE_MAP_MOTION, NODE_MAP_LIMITS, nodeMapLayout, nodeMapSettle, nodeMapPush, nodeMapFollow, nodeMapFit, nodeMapFitFor, nodeMapPad, nodeMapRoom,
  nodeMapZoomAt, nodeMapStepZoom, nodeMapPinch, nodeMapLimits, nodeMapMaxZoom, nodeMapLinkWidth, nodeMapNearest, nodeMapKey, nodeMapMove, nodeMapTitleCap, nodeMapTitleOrder, nodeMapTitles,
  nodeMapDegrees, nodeMapRandom, nodeMapHash, nodeMapSwell, nodeMapDotSize, nodeMapLevel, nodeMapStepOut, nodeMapClusterStep, nodeMapClusterCell,
  nodeMapClusters, nodeMapClusterSize, nodeMapClusterCount, nodeMapOpenCluster, nodeMapBall, nodeMapBallSize, nodeMapUnravel, nodeMapUnravelMs, nodeMapUnravelTiming, nodeMapApart,
  nodeMapBallDot, nodeMapBallDotBy, nodeMapControlsInset, nodeMapUnravelLook, nodeMapBounds, nodeMapFitTight, nodeMapSliderRange, nodeMapSliderAt, nodeMapSliderScale, nodeMapPercent, nodeMapHints, nodeMapCardIn, nodeMapGrow, nodeMapIsland, nodeMapNeighbours, nodeMapIslands, nodeMapEase, nodeMapBezier, nodeMapGlideMs, nodeMapGlideView, nodeMapMorph, nodeMapDepth, nodeMapWhere, nodeMapFitPad, nodeMapReveal, nodeMapRevealSize, nodeMapBallTurned, nodeMapSaid,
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

test('NODE_MAP_MOTION: the default moves nothing by itself; ocean adds the swell; still moves nothing; calm, medium and lively as they were', () => {
  assert.deepEqual(NODE_MAP_MOTION.pointer, { drift: 0, pointer: 0.5 });
  assert.deepEqual(NODE_MAP_MOTION.ocean, { drift: 0.5, pointer: 0.5 });
  assert.deepEqual(NODE_MAP_MOTION.still, { drift: 0, pointer: 0 });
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

test('nodeMapFollow: part of the way each frame, there within about three quarters of a second, never past', () => {
  const frame = nodeMapFollow(0, 10, 1000 / 60);
  assert.ok(frame > 0.4 && frame < 1.5);
  assert.ok(Math.abs(nodeMapFollow(0, 10, 800) - 10) < 0.5);
  // The same, however the time is cut into frames: no jitter from a late frame.
  let at = 0;
  for (let i = 0; i < 10; i += 1) at = nodeMapFollow(at, 10, 16);
  assert.ok(Math.abs(at - nodeMapFollow(0, 10, 160)) < 1e-9);
  assert.equal(nodeMapFollow(3, 10, 0), 3);
  assert.ok(nodeMapFollow(0, 10, 100000) <= 10);
});

test('nodeMapFit: every node on the stage with the padding and its own room round it, never closer than 200%', () => {
  const x = [-500, 500, 0];
  const y = [-200, 200, 0];
  const room = nodeMapRoom();
  const view = nodeMapFit(x, y, 3, 800, 500);
  assert.equal(nodeMapPad(800), 16);
  assert.equal(nodeMapPad(390), 16);
  const left = x[0] * view.scale + view.x;
  const right = x[1] * view.scale + view.x;
  const top = y[0] * view.scale + view.y;
  const bottom = y[1] * view.scale + view.y;
  assert.ok(left - room.left >= 16 - 1e-6 && right + room.right <= 800 - 16 + 1e-6);
  assert.ok(top - room.top >= 16 - 1e-6 && bottom + room.bottom <= 500 - 16 + 1e-6);
  assert.ok(view.scale < 1);
  // A few nodes close together: as close as 200% (NODE_MAP.fitMax), in the middle, so they fill the map; 100% when asked.
  const small = nodeMapFit([0, 40], [0, 20], 2, 800, 500);
  assert.equal(NODE_MAP.fitMax, 2);
  assert.equal(small.scale, 2);
  assert.ok(Math.abs((0 * small.scale + small.x + 40 * small.scale + small.x) / 2 - (16 + room.left + (800 - 32 - room.left - room.right) / 2)) < 1e-9);
  assert.equal(nodeMapFit([0, 40], [0, 20], 2, 800, 500, 16, room, 1).scale, 1);
  // A map that only just fits closer than 100% is as close as fits, between the two.
  const mid = nodeMapFit([0, 400], [0, 100], 2, 800, 500);
  assert.ok(mid.scale > 1 && mid.scale < 2, String(mid.scale));
  // One node, no nodes: nothing divided by nothing.
  assert.equal(nodeMapFit([5], [5], 1, 800, 500).scale, 2);
  // "auto" takes a small card's room once the map is close enough to be drawn as small cards, so none is cut at the edge.
  const auto = nodeMapFitFor([0, 300], [0, 60], 2, 800, 500, 'auto');
  const cardRoom = nodeMapRoom(true);
  assert.ok(auto.scale >= NODE_MAP.levelCards);
  assert.ok(0 * auto.scale + auto.x - cardRoom.left >= 16 - 1e-6 && 300 * auto.scale + auto.x + cardRoom.right <= 800 - 16 + 1e-6);
  assert.deepEqual(nodeMapFitFor(x, y, 3, 800, 500, 'auto'), view);
  assert.deepEqual(nodeMapFitFor(x, y, 3, 800, 500, 'card'), nodeMapFit(x, y, 3, 800, 500, 16, cardRoom));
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

test('the new sizes: gaps are spacing steps; a full card is 240 by 320 at the most; the wash is a dot\'s reach across', () => {
  [NODE_MAP.hintInset, NODE_MAP.hover, NODE_MAP.fullRadius, NODE_MAP.clusterBody, NODE_MAP.dotMax, NODE_MAP.clusterFit, NODE_MAP.clusterCell]
    .forEach((px) => assert.ok(SPACING.includes(px), `${px} is a spacing step`));
  assert.equal(NODE_MAP.hover, 2 * NODE_MAP.reach);
  assert.equal(NODE_MAP.fullWidth, NODE_MAP.panelWidth);
  assert.equal(NODE_MAP.fullMaxHeight, 320);
  assert.equal(NODE_MAP.fullMost, 12);
  assert.ok(NODE_MAP.clusterBodyMax <= 2 * NODE_MAP.reachTouch, 'a body is never bigger than a finger\'s reach');
});

test('nodeMapSwell: still at 0, never past its reach, slow, and nodes side by side move together', () => {
  assert.deepEqual(nodeMapSwell(10, 20, 5, 0), { x: 0, y: 0 });
  let most = 0;
  let step = 0;
  let apart = 0;
  let across = 0;
  for (let t = 0; t < 240; t += 0.5) {
    for (let i = 0; i < 12; i += 1) {
      const x = i * 97 - 500;
      const y = i * 53 - 300;
      const a = nodeMapSwell(x, y, t, 1);
      most = Math.max(most, Math.hypot(a.x, a.y));
      const later = nodeMapSwell(x, y, t + 1 / 60, 1);
      step = Math.max(step, Math.hypot(a.x - later.x, a.y - later.y));
      // A neighbour a link away (72) is close behind on the wave; one across the map is somewhere else on it.
      const near = nodeMapSwell(x + 72, y, t, 1);
      apart = Math.max(apart, Math.hypot(a.x - near.x, a.y - near.y));
      const far = nodeMapSwell(x + 320, y, t, 1);
      across = Math.max(across, Math.hypot(a.x - far.x, a.y - far.y));
    }
  }
  assert.ok(most <= NODE_MAP.swellReach + 1e-9 && most > NODE_MAP.swellReach * 0.9, `goes ${most.toFixed(1)} at the most`);
  assert.ok(step < 0.08, `a frame moves a node ${step.toFixed(3)} px at the most`);
  assert.ok(apart < most * 0.75, `two a link apart differ by ${apart.toFixed(1)} at the most, of ${most.toFixed(1)}`);
  assert.ok(across > apart * 1.8, 'and two far apart by much more: it is a wave, not one sway');
  const ocean = nodeMapSwell(0, 0, 3, NODE_MAP_MOTION.ocean.drift);
  assert.ok(Math.hypot(ocean.x, ocean.y) <= 8 + 1e-9);
});

test('nodeMapDotSize: as it comes by links from 4 to 24 at 16 links, never more; false, every dot is 8', () => {
  assert.equal(nodeMapDotSize(5, false), 8);
  assert.equal(nodeMapDotSize(40, false), 8);
  assert.equal(nodeMapDotSize(0), 4);
  assert.equal(nodeMapDotSize(0, true), 4);
  assert.equal(nodeMapDotSize(16), 24);
  assert.equal(nodeMapDotSize(16, true), 24);
  assert.equal(nodeMapDotSize(40, true), 24);
  // By the root: 4 links are half way.
  assert.equal(nodeMapDotSize(4, true), 14);
  assert.ok(nodeMapDotSize(2, true) > 4 && nodeMapDotSize(2, true) < nodeMapDotSize(4, true));
  assert.deepEqual([NODE_MAP.dotMin, NODE_MAP.dotMax, NODE_MAP.dotLinks, NODE_MAP.dot], [4, 24, 16, 8]);
  // The smallest dot is still a 24 target with a mouse and 44 under a finger: the reach is from its middle.
  assert.ok(2 * NODE_MAP.reach >= 24 && 2 * NODE_MAP.reachTouch >= 44);
});

test('nodeMapDotSize with sizes given: from and to, how many links reach the largest, by the root or evenly; what is left out is as it comes', () => {
  const wide = { from: 4, to: 24, links: 16 };
  assert.equal(nodeMapDotSize(0, wide), 4);
  assert.equal(nodeMapDotSize(16, wide), 24);
  assert.equal(nodeMapDotSize(99, wide), 24);
  // By the root, a quarter of the links is half the way; evenly, a quarter of it.
  assert.equal(nodeMapDotSize(4, wide), 14);
  assert.equal(nodeMapDotSize(4, { ...wide, curve: 'line' }), 9);
  // The first link counts for more by the root than evenly.
  assert.ok(nodeMapDotSize(1, wide) > nodeMapDotSize(1, { ...wide, curve: 'line' }));
  assert.equal(nodeMapDotSize(16, {}), 24);
  assert.equal(nodeMapDotSize(16, { to: 32 }), 32);
  assert.equal(nodeMapDotSize(0, { to: 32 }), 4);
  // Never smaller at more links, and a "to" under "from" is "from".
  let was = 0;
  for (let links = 0; links <= 20; links += 1) { const size = nodeMapDotSize(links, wide); assert.ok(size >= was); was = size; }
  assert.equal(nodeMapDotSize(5, { from: 12, to: 6 }), 12);
  assert.equal(nodeMapDotSize(5, { from: Number.NaN, to: -3, links: 0 }), nodeMapDotSize(5, true));
});

test('nodeMapLevel: dots under 50%, titles from there, cards from 150%, full cards from 300% only when the app draws them; a level is left 8% late', () => {
  assert.equal(nodeMapLevel(0.3), 0);
  assert.equal(nodeMapLevel(0.5), 1);
  assert.equal(nodeMapLevel(1), 1);
  assert.equal(nodeMapLevel(1.5), 2);
  assert.equal(nodeMapLevel(3), 2);
  assert.equal(nodeMapLevel(3, -1, true), 3);
  assert.equal(nodeMapLevel(4, 2, true), 3);
  // Resting just under a line it came down to: it stays, and lets go 8% under.
  assert.equal(nodeMapLevel(1.45, 2), 2);
  assert.equal(nodeMapLevel(1.45, 1), 1);
  assert.equal(nodeMapLevel(1.37, 2), 1);
  assert.equal(nodeMapLevel(0.47, 1), 1);
  assert.equal(nodeMapLevel(0.45, 1), 0);
  assert.equal(nodeMapLevel(2.8, 3, true), 3);
  assert.equal(nodeMapLevel(2.7, 3, true), 2);
  // No flicker: a zoom that wobbles 2% round a line changes level once.
  let level = nodeMapLevel(1.4);
  let changes = 0;
  for (let i = 0; i < 40; i += 1) { const next = nodeMapLevel(1.5 * (1 + (i % 2 ? 0.02 : -0.02)), level); if (next !== level) changes += 1; level = next; }
  assert.equal(changes, 1);
});

test('nodeMapStepOut: Escape goes from the full cards to the small ones, then to 100%, then to Fit, then it is the page\'s', () => {
  assert.equal(nodeMapStepOut(4, 0.6), 1.5);
  assert.equal(nodeMapStepOut(1.5, 0.6), 1);
  assert.equal(nodeMapStepOut(2.2, 0.6), 1);
  assert.equal(nodeMapStepOut(1, 0.6), 0.6);
  assert.equal(nodeMapStepOut(0.6, 0.6), null);
  assert.equal(nodeMapStepOut(0.3, 0.6), null);
  // A small map fits at 100%: one step fewer.
  assert.equal(nodeMapStepOut(3.2, 1), 1.5);
  assert.equal(nodeMapStepOut(1.5, 1), 1);
  assert.equal(nodeMapStepOut(1, 1), null);
});

test('the cluster grid: one step each time the zoom doubles, kept 0.1 of a doubling past the middle, its squares halving', () => {
  assert.equal(nodeMapClusterStep(1), 0);
  assert.equal(nodeMapClusterStep(2), 1);
  assert.equal(nodeMapClusterStep(0.25), -2);
  assert.equal(nodeMapClusterStep(1.5), 1);
  assert.equal(nodeMapClusterStep(1.5, 0), 0);
  assert.equal(nodeMapClusterStep(1.6, 0), 1);
  assert.equal(nodeMapClusterStep(1.4, 1), 1);
  assert.equal(nodeMapClusterStep(1.3, 1), 0);
  assert.equal(nodeMapClusterCell(0), NODE_MAP.clusterCell);
  assert.equal(nodeMapClusterCell(1), NODE_MAP.clusterCell / 2);
  assert.equal(nodeMapClusterCell(-2), NODE_MAP.clusterCell * 4);
  let step = nodeMapClusterStep(1.3);
  let changes = 0;
  for (let i = 0; i < 40; i += 1) { const next = nodeMapClusterStep(Math.SQRT2 * (1 + (i % 2 ? 0.03 : -0.03)), step); if (next !== step) changes += 1; step = next; }
  assert.ok(changes <= 1, 'a zoom wobbling round the middle between two grids does not flicker');
  // What a square is on the screen at any zoom: 24 at the grid's own zoom, 17 to 34 between grids.
  for (let scale = 0.1; scale <= 4; scale *= 1.07) {
    const px = nodeMapClusterCell(nodeMapClusterStep(scale)) * scale;
    assert.ok(px > 16.9 && px < 34, `${px.toFixed(1)} at ${scale.toFixed(2)}`);
  }
});

test('nodeMapClusters: nodes in one square are one body at their middle; every node is in one; no grid, no bodies', () => {
  const x = [1, 5, 9, 60, 61, 200];
  const y = [1, 3, 8, 60, 62, -40];
  const c = nodeMapClusters(x, y, 6, 24);
  assert.equal(c.count, 3);
  assert.deepEqual([...c.of], [0, 0, 0, 1, 1, 2]);
  assert.deepEqual([...c.size], [3, 2, 1]);
  assert.deepEqual([...c.lead], [0, 3, 5]);
  assert.equal(c.x[0], 5);
  assert.equal(c.y[0], 4);
  assert.equal(c.x[2], 200);
  // The lead is the first in the order given.
  assert.deepEqual([...nodeMapClusters(x, y, 6, 24, [2, 1, 0, 4, 3, 5]).lead], [2, 4, 5]);
  const none = nodeMapClusters(x, y, 6, 0);
  assert.equal(none.count, 6);
  assert.ok([...none.size].every((size) => size === 1));
  assert.equal(nodeMapClusters([], [], 0, 24).count, 0);
});

test('zooming in only opens bodies and zooming out only joins them: each body of a step lies whole inside one body of the step before', () => {
  const { nodes, links } = sample(500);
  const map = nodeMapSettle(nodeMapLayout(nodes, links));
  let before = nodeMapClusters(map.x, map.y, 500, nodeMapClusterCell(-3));
  for (let step = -2; step <= 4; step += 1) {
    const now = nodeMapClusters(map.x, map.y, 500, nodeMapClusterCell(step));
    assert.ok(now.count >= before.count, `step ${step}: ${now.count} bodies, ${before.count} before`);
    const parent = new Map<number, number>();
    for (let i = 0; i < 500; i += 1) {
      const had = parent.get(now.of[i]);
      if (had === undefined) parent.set(now.of[i], before.of[i]);
      else assert.equal(had, before.of[i], 'a body never spans two bodies of the step before');
    }
    let total = 0;
    for (let b = 0; b < now.count; b += 1) total += now.size[b];
    assert.equal(total, 500);
    before = now;
  }
  // Far out most nodes are in bodies; at 400% a settled map has none left (its nodes stand 12 apart or more).
  assert.ok(nodeMapClusters(map.x, map.y, 500, nodeMapClusterCell(-2)).count < 250);
  assert.equal(nodeMapClusters(map.x, map.y, 500, nodeMapClusterCell(nodeMapClusterStep(4))).count, 500);
});

test('the budget, bodies: 2,000 nodes are gathered in a few ms, so a zoom can do it as it passes a grid', () => {
  const { nodes, links } = sample(2000);
  const map = nodeMapSettle(nodeMapLayout(nodes, links));
  nodeMapClusters(map.x, map.y, 2000, nodeMapClusterCell(-2));
  const from = performance.now();
  for (let i = 0; i < 10; i += 1) nodeMapClusters(map.x, map.y, 2000, nodeMapClusterCell(-2 + (i % 4)));
  const each = (performance.now() - from) / 10;
  assert.ok(each < 8, `${each.toFixed(2)} ms a time`);
});

test('a body\'s size and number: 16 across for 2, bigger with more, 28 at the most; 999+ past 999', () => {
  assert.equal(nodeMapClusterSize(1), NODE_MAP.dot);
  assert.equal(nodeMapClusterSize(2), 16);
  assert.ok(nodeMapClusterSize(5) > 16 && nodeMapClusterSize(5) < nodeMapClusterSize(12));
  assert.equal(nodeMapClusterSize(500), NODE_MAP.clusterBodyMax);
  assert.equal(nodeMapClusterCount(12), '12');
  assert.equal(nodeMapClusterCount(2000), '999+');
});

test('nodeMapOpenCluster: a pressed body\'s nodes are the middle, zoomed only as far as it takes to tell them apart', () => {
  // Two nodes 30 apart, in one square of the grid in use at 40% (48 wide), and each in its own at the next (24).
  const x = [100, 130, 400];
  const y = [50, 50, 400];
  const view = { scale: 0.4, x: 300, y: 200 };
  const step = nodeMapClusterStep(view.scale);
  assert.equal(step, -1);
  const from = nodeMapClusters(x, y, 3, nodeMapClusterCell(step));
  assert.equal(from.size[from.of[0]], 2);
  const to = nodeMapOpenCluster(x, y, [0, 1], view, 800, 480, NODE_MAP_LIMITS, step, 'middle');
  // The next grid, just in use: 2^(0 - 0.5 + 0.1 + 0.02), 77%. (Round three went to 100%.)
  assert.ok(Math.abs(to.scale - 2 ** -0.38) < 1e-9, String(to.scale));
  assert.equal(nodeMapClusterStep(to.scale, step), 0);
  const after = nodeMapClusters(x, y, 3, nodeMapClusterCell(nodeMapClusterStep(to.scale, step)));
  assert.equal(after.size[after.of[0]], 1);
  assert.equal(after.size[after.of[1]], 1);
  // "middle": their middle is the stage's middle.
  assert.ok(Math.abs(115 * to.scale + to.x - 400) < 1e-9 && Math.abs(50 * to.scale + to.y - 240) < 1e-9);
  // As it comes ("place") their middle stays where it was on the stage: 115 * 0.4 + 300 = 346, 50 * 0.4 + 200 = 220.
  const here = nodeMapOpenCluster(x, y, [0, 1], view, 800, 480, NODE_MAP_LIMITS, step);
  assert.equal(here.scale, to.scale);
  assert.ok(Math.abs(115 * here.scale + here.x - 346) < 1e-9 && Math.abs(50 * here.scale + here.y - 220) < 1e-9);
  // A body at the stage's edge is brought 48 inside it, all of it: here its left node, then its top one.
  const edge = nodeMapOpenCluster(x, y, [0, 1], { scale: 0.4, x: -40, y: -10 }, 800, 480, NODE_MAP_LIMITS, step);
  assert.ok(Math.abs(100 * edge.scale + edge.x - NODE_MAP.clusterFit) < 1e-9, String(100 * edge.scale + edge.x));
  assert.ok(Math.abs(50 * edge.scale + edge.y - NODE_MAP.clusterFit) < 1e-9);
  // On a stage too small for that room they go to its middle.
  const small = nodeMapOpenCluster(x, y, [0, 1], view, 100, 90, NODE_MAP_LIMITS, step);
  assert.ok(Math.abs(115 * small.scale + small.x - 50) < 1e-9 && Math.abs(50 * small.scale + small.y - 45) < 1e-9);
  // 30 * 0.77 is 23 on the screen: more than 16 apart, so no closer.
  assert.ok(30 * to.scale >= NODE_MAP.clusterApart);

  // Nearer each other, the grid alone would leave them 8 apart: the zoom goes on until they are 16 apart.
  const near = nodeMapOpenCluster([20, 30], [50, 50], [0, 1], { scale: 0.4, x: 0, y: 0 }, 800, 480, NODE_MAP_LIMITS, -1);
  assert.ok(Math.abs(10 * near.scale - NODE_MAP.clusterApart) < 1e-9, String(near.scale));
  // "double": one grid at a time, whatever is still together: just into the next grid (2^-0.38), and from there the one after.
  const once = nodeMapOpenCluster([20, 30], [50, 50], [0, 1], { scale: 0.4, x: 0, y: 0 }, 800, 480, NODE_MAP_LIMITS, -1, 'place', 'double');
  assert.ok(Math.abs(once.scale - 2 ** -0.38) < 1e-9, String(once.scale));
  assert.ok(once.scale / 0.4 < 2);
  const twice = nodeMapOpenCluster([20, 30], [50, 50], [0, 1], once, 800, 480, NODE_MAP_LIMITS, nodeMapClusterStep(once.scale, -1), 'place', 'double');
  assert.ok(Math.abs(twice.scale - 2 ** 0.62) < 1e-9, String(twice.scale));
  // That stops short of the full cards (300%, left at 276%): two nodes 2 apart are opened to under it, unless the grid needs more.
  const tight = nodeMapOpenCluster([1, 3], [1, 1], [0, 1], { scale: 0.4, x: 0, y: 0 }, 800, 480, NODE_MAP_LIMITS, -1);
  assert.ok(tight.scale < 3 * (1 - 0.08) || nodeMapClusters([1, 3], [1, 1], 2, nodeMapClusterCell(nodeMapClusterStep(2.7, -1))).count === 1, String(tight.scale));

  // Never further out than now.
  assert.ok(nodeMapOpenCluster(x, y, [0, 1], { scale: 2, x: 0, y: 0 }, 800, 480, NODE_MAP_LIMITS, 1).scale >= 2);
  assert.equal(nodeMapOpenCluster([0, 300, 600], [0, 0, 0], [0, 1, 2], { scale: 3.9, x: 0, y: 0 }, 800, 480, NODE_MAP_LIMITS, -3).scale, 3.9);

  // A body of many, wide: no further than shows them all with 48 round them, so it opens to smaller bodies.
  const mx: number[] = []; const my: number[] = [];
  for (let i = 0; i < 40; i += 1) { mx.push((i % 8) * 60 + (i % 3)); my.push(Math.floor(i / 8) * 60 + (i % 2)); }
  const far = { scale: 0.05, x: 0, y: 0 };
  const many = nodeMapOpenCluster(mx, my, mx.map((_, i) => i), far, 800, 480, NODE_MAP_LIMITS, nodeMapClusterStep(far.scale));
  const wide = Math.max(...mx) - Math.min(...mx); const tall = Math.max(...my) - Math.min(...my);
  assert.ok(wide * many.scale <= 800 - 2 * NODE_MAP.clusterFit + 1e-6 && tall * many.scale <= 480 - 2 * NODE_MAP.clusterFit + 1e-6);
  assert.ok(many.scale > far.scale);

  // On one spot they can not come apart: the zoom stops at its limit.
  assert.equal(nodeMapOpenCluster([5, 5], [5, 5], [0, 1], view, 800, 480).scale, NODE_MAP_LIMITS.max);
  assert.deepEqual(nodeMapOpenCluster(x, y, [], view, 800, 480), view);
});

test('the ball: every node on a sphere, no two on one spot, turning once in 6 s; a third of the shorter side across, its dots sized to fill it', () => {
  const seen = new Set<string>();
  for (let i = 0; i < 200; i += 1) {
    const p = nodeMapBall(i, 200, 0);
    assert.ok(Math.abs(p.x * p.x + p.y * p.y + p.z * p.z - 1) < 1e-9);
    seen.add(`${p.x.toFixed(3)},${p.y.toFixed(3)},${p.z.toFixed(3)}`);
  }
  assert.equal(seen.size, 200);
  const a = nodeMapBall(3, 20, 0);
  const b = nodeMapBall(3, 20, NODE_MAP.unravelTurn);
  assert.ok(Math.abs(a.x - b.x) < 1e-9 && Math.abs(a.z - b.z) < 1e-9 && a.y === b.y);
  assert.notDeepEqual(a, nodeMapBall(3, 20, 1));
  // The ball's width: a third of the stage's shorter side, or the share asked for; never under 96 nor nearer the edge than 16; 96 with no size.
  assert.equal(nodeMapBallSize(12), 96);
  assert.equal(nodeMapBallSize(2000), 96);
  assert.equal(Math.round(nodeMapBallSize(60, 854, 560)), 187);
  assert.equal(nodeMapBallSize(60, 854, 560, 0.25), 140);
  assert.equal(nodeMapBallSize(60, 854, 560, 0.5), 280);
  assert.equal(nodeMapBallSize(60, 854, 560, 1), 528);
  assert.equal(nodeMapBallSize(60, 240, 240, 0.25), 96);
  // Its dots: 0.4 of the way to the next, 32 at the most, so few are big and many are small.
  assert.equal(nodeMapBallDot(3, 187), 32);
  assert.ok(Math.abs(nodeMapBallDot(60, 187) - 17.1) < 0.1);
  assert.ok(nodeMapBallDot(2000, 187) < 4);
  // Its look: fresh maps only, a third, turning, with depth, unless asked.
  assert.deepEqual(nodeMapUnravelLook(true), { when: 'fresh', size: NODE_MAP.unravelShare, turn: true, depth: true, dot: null, dots: null });
  assert.deepEqual(nodeMapUnravelLook('always'), { when: 'always', size: NODE_MAP.unravelShare, turn: true, depth: true, dot: null, dots: null });
  assert.deepEqual(nodeMapUnravelLook({ when: 'always', size: 0.5, turn: false, depth: false }), { when: 'always', size: 0.5, turn: false, depth: false, dot: null, dots: null });
  // A size of the app's own for every dot on the ball: whatever the count, never wider than half the ball.
  assert.deepEqual(NODE_MAP.unravelDots, [16, 24, 32]);
  NODE_MAP.unravelDots.forEach((dot) => {
    assert.ok(SPACING.includes(dot));
    assert.equal(nodeMapUnravelLook({ dot }).dot, dot);
    [3, 60, 2000].forEach((count) => assert.equal(nodeMapBallDot(count, 187, dot), dot));
  });
  assert.equal(nodeMapBallDot(60, 40, 32), 20);
  assert.equal(nodeMapUnravelLook({ dot: -4 }).dot, null);
  assert.equal(nodeMapUnravelLook({ dot: Number.NaN }).dot, null);
  assert.ok(Math.abs(nodeMapBallDot(60, 187, null) - 17.1) < 0.1);
  assert.equal(nodeMapUnravelMs('always'), nodeMapUnravelMs(true));
});

test('nodeMapUnravel: on the ball through the reveal (0.5 s) and the hold (1.5 s), the first leaves first, each starts and ends at rest, all there in 3.5 s', () => {
  assert.deepEqual(nodeMapUnravelTiming(), { reveal: 500, hold: 1500, stagger: 600, travel: 900 });
  assert.equal(nodeMapUnravelMs(), 3500);
  const START = NODE_MAP.unravelReveal + NODE_MAP.unravelHold;
  assert.equal(nodeMapUnravel(0, 50, 0), 0);
  assert.equal(nodeMapUnravel(0, 50, START), 0);
  assert.ok(nodeMapUnravel(0, 50, 2400) > nodeMapUnravel(49, 50, 2400));
  assert.equal(nodeMapUnravel(49, 50, START + NODE_MAP.unravelStagger), 0);
  for (let i = 0; i < 50; i += 7) {
    assert.equal(nodeMapUnravel(i, 50, 3500), 1);
    let was = 0;
    let fastest = 0;
    let jolt = 0;
    let step = 0;
    for (let ms = 0; ms <= 3500; ms += 4) {
      const p = nodeMapUnravel(i, 50, ms);
      assert.ok(p >= was && p <= 1, 'never back, never past');
      fastest = Math.max(fastest, p - was);
      // How much its speed changes from one moment to the next: no step in it anywhere, so nothing snaps.
      jolt = Math.max(jolt, Math.abs((p - was) - step));
      step = p - was;
      was = p;
    }
    assert.ok(jolt < fastest / 20, `its speed changes by ${(jolt / fastest).toFixed(3)} of its fastest at the most`);
    // At rest at both ends: its first and last steps are a small part of its fastest.
    const start = START + (i / 49) * NODE_MAP.unravelStagger;
    assert.ok(nodeMapUnravel(i, 50, start + 16) < fastest / 20);
    assert.ok(1 - nodeMapUnravel(i, 50, start + NODE_MAP.unravelTravel - 16) < fastest / 20);
  }
  assert.equal(nodeMapUnravel(0, 1, 3500), 1);
  // A timing of the app's own, and what it leaves out.
  const quick = { hold: 1000, travel: 700 };
  assert.deepEqual(nodeMapUnravelTiming(quick), { reveal: 500, hold: 1000, stagger: 600, travel: 700 });
  assert.equal(nodeMapUnravelMs(quick), 2800);
  assert.equal(nodeMapUnravel(0, 50, 1500, quick), 0);
  assert.equal(nodeMapUnravel(49, 50, 2800, quick), 1);
  assert.deepEqual(nodeMapUnravelTiming(true), nodeMapUnravelTiming());
  assert.deepEqual(nodeMapUnravelTiming({ hold: -5, travel: Number.NaN }), nodeMapUnravelTiming());
  // No reveal: the ball is whole at once, and the times are as they were without one.
  assert.equal(nodeMapUnravelMs({ reveal: 0 }), 3000);
  assert.equal(nodeMapUnravel(0, 50, 1500, { reveal: 0 }), 0);
  assert.equal(nodeMapUnravel(49, 50, 3000, { reveal: 0 }), 1);
});

test('nodeMapReveal: the ball\'s dots come in one after another over 500 ms, each slowing into its place, all whole before it turns or a node leaves', () => {
  assert.equal(NODE_MAP.unravelReveal, 500);
  // Nothing at the start; the first is whole after its own share of the time; the last begins last and is whole at the end.
  for (let i = 0; i < 50; i += 1) assert.equal(nodeMapReveal(i, 50, 0), 0);
  assert.equal(nodeMapReveal(0, 50, NODE_MAP.unravelReveal * NODE_MAP.unravelRevealEach), 1);
  assert.equal(nodeMapReveal(49, 50, NODE_MAP.unravelReveal * (1 - NODE_MAP.unravelRevealEach)), 0);
  for (let i = 0; i < 50; i += 1) assert.equal(nodeMapReveal(i, 50, NODE_MAP.unravelReveal), 1);
  // In their order, never back, never past.
  for (let ms = 0; ms <= 500; ms += 10) {
    for (let i = 1; i < 50; i += 1) assert.ok(nodeMapReveal(i, 50, ms) <= nodeMapReveal(i - 1, 50, ms));
    if (ms) for (let i = 0; i < 50; i += 10) assert.ok(nodeMapReveal(i, 50, ms) >= nodeMapReveal(i, 50, ms - 10));
  }
  // It slows into its place: the second half of its time moves it less than the first.
  const half = nodeMapReveal(0, 50, 100);
  assert.ok(half > 0.5 && half < 1);
  // One node, and a reveal of the app's own; none at all is whole at once.
  assert.equal(nodeMapReveal(0, 1, 200), 1);
  assert.equal(nodeMapReveal(49, 50, 1000, { reveal: 1000 }), 1);
  assert.ok(nodeMapReveal(49, 50, 900, { reveal: 1000 }) < 1);
  assert.equal(nodeMapReveal(49, 50, 0, { reveal: 0 }), 1);
  // It grows from 0.4 of its size to whole.
  assert.equal(nodeMapRevealSize(0), NODE_MAP.unravelRevealFrom);
  assert.equal(nodeMapRevealSize(1), 1);
  assert.ok(nodeMapRevealSize(0.5) > nodeMapRevealSize(0.25));
  // The ball turns with the clock from when it is first shown: it is turning while its dots come in (one motion, not
  // a reveal, a stop and a turn), whatever the reveal's length.
  assert.equal(NODE_MAP.unravelTurnFrom, 0);
  assert.equal(nodeMapBallTurned(0), 0);
  assert.equal(nodeMapBallTurned(250), 250);
  assert.equal(nodeMapBallTurned(500), 500);
  assert.equal(nodeMapBallTurned(1500), 1500);
  assert.equal(nodeMapBallTurned(300, { reveal: 0 }), 300);
  assert.equal(nodeMapBallTurned(300, { reveal: 2000 }), 300);
  // And all are in their places as soon as before: 3.5 s.
  assert.equal(nodeMapUnravelMs(), 3500);
  // No node leaves the ball before the last dot is whole.
  for (let i = 0; i < 50; i += 1) assert.equal(nodeMapUnravel(i, 50, NODE_MAP.unravelReveal), 0);
});

test('nodeMapControlsInset: the hints and the bar are 8 from the map\'s edge unless the app asks, on the spacing scale', () => {
  assert.equal(NODE_MAP.controlsInset, 8);
  assert.equal(nodeMapControlsInset(), 8);
  assert.equal(nodeMapControlsInset(null), 8);
  assert.deepEqual(NODE_MAP.controlsInsets, [8, 16, 24]);
  assert.equal(NODE_MAP.controlsInsets[0], NODE_MAP.controlsInset);
  NODE_MAP.controlsInsets.forEach((inset) => { assert.ok(SPACING.includes(inset)); assert.equal(nodeMapControlsInset(inset), inset); });
  assert.equal(nodeMapControlsInset(0), 0);
  assert.equal(nodeMapControlsInset(-8), 8);
  assert.equal(nodeMapControlsInset(Number.NaN), 8);
  assert.equal(nodeMapControlsInset(Infinity), 8);
});

test('nodeMapBallDotBy: a dot on the ball by its links, 4 with none to 64 for the most linked, by the root as a dot on the map', () => {
  assert.deepEqual(NODE_MAP.unravelByLinks, { from: 4, to: 64 });
  assert.equal(NODE_MAP.unravelCrowd, 0.25);
  const by = { from: 4, to: 64 };
  // The ends: none is `from`, the most linked on the map is `to`, whatever that count is.
  [1, 2, 6, 40].forEach((most) => {
    assert.equal(nodeMapBallDotBy(0, by, most), 4);
    assert.equal(nodeMapBallDotBy(most, by, most), 64);
    assert.equal(nodeMapBallDotBy(most + 5, by, most), 64);
  });
  // Between them by the root: a quarter of the most links is half the way, and each link more counts for less.
  assert.equal(nodeMapBallDotBy(1, by, 4), 34);
  assert.equal(nodeMapBallDotBy(4, by, 16), 34);
  assert.ok(Math.abs(nodeMapBallDotBy(3, by, 6) - (4 + 60 * Math.sqrt(0.5))) < 1e-9);
  for (let links = 1; links < 9; links += 1) {
    assert.ok(nodeMapBallDotBy(links, by, 9) > nodeMapBallDotBy(links - 1, by, 9));
    if (links > 1) assert.ok(nodeMapBallDotBy(links, by, 9) - nodeMapBallDotBy(links - 1, by, 9) < nodeMapBallDotBy(links - 1, by, 9) - nodeMapBallDotBy(links - 2, by, 9));
  }
  // The same sum as a dot on the map (sizeByLinks): the two agree for the same ends and count.
  for (let links = 0; links <= 20; links += 1) {
    assert.ok(Math.abs(nodeMapBallDotBy(links, { from: 4, to: 24, links: 16 }) - nodeMapDotSize(links)) < 1e-9);
    assert.ok(Math.abs(nodeMapBallDotBy(links, by, 7) - nodeMapDotSize(links, { from: 4, to: 64, links: 7 })) < 1e-9);
  }
  // `links`: the count `to` is reached at, in place of the map's most.
  assert.equal(nodeMapBallDotBy(8, { from: 4, to: 64, links: 8 }, 3), 64);
  assert.equal(nodeMapBallDotBy(2, { from: 4, to: 64, links: 8 }, 3), 34);
  assert.equal(nodeMapBallDotBy(3, { from: 4, to: 64, links: 0 }, 3), 64);
  // A map with no links: every dot is `from`.
  assert.equal(nodeMapBallDotBy(0, by, 0), 4);
  assert.equal(nodeMapBallDotBy(0, by), 4);
  // Never wider than half the ball, and never `to` under `from`.
  assert.equal(nodeMapBallDotBy(6, by, 6, 96), 48);
  assert.equal(nodeMapBallDotBy(6, by, 6, 236), 64);
  assert.equal(nodeMapBallDotBy(6, { from: 16, to: 8 }, 6), 16);
  // What the ball is told: sizes as an object are `dots`, a number is still every dot's size, and half-given sizes are nothing.
  assert.deepEqual(nodeMapUnravelLook({ dot: by }).dots, by);
  assert.equal(nodeMapUnravelLook({ dot: by }).dot, null);
  assert.equal(nodeMapUnravelLook({ dot: 24 }).dots, null);
  assert.equal(nodeMapUnravelLook({ dot: 24 }).dot, 24);
  assert.equal(nodeMapUnravelLook(true).dots, null);
  assert.equal(nodeMapUnravelLook({ dot: { from: 4 } as never }).dots, null);
  assert.equal(nodeMapUnravelLook({ dot: { from: 0, to: 64 } }).dots, null);
  assert.equal(nodeMapUnravelLook({ dot: { from: 4, to: Number.NaN } }).dots, null);
  assert.deepEqual(nodeMapUnravelLook({ dot: { from: 4, to: 64, links: 10 } }).dots, { from: 4, to: 64, links: 10 });
});

test('nodeMapFitPad: what Fit keeps is 16 unless the app asks, on the spacing scale, and never more than a quarter of the map\'s shorter side', () => {
  assert.equal(nodeMapFitPad(), NODE_MAP.fit);
  assert.equal(nodeMapFitPad(undefined, 800, 600), 16);
  assert.deepEqual(NODE_MAP.fitPads, [16, 32, 48, 64]);
  NODE_MAP.fitPads.forEach((pad) => { assert.ok([...SPACING, 64].includes(pad)); assert.equal(nodeMapFitPad(pad, 1128, 708), pad); });
  assert.equal(nodeMapFitPad(0, 800, 600), 0);
  assert.equal(nodeMapFitPad(-8, 800, 600), 16);
  assert.equal(nodeMapFitPad(Number.NaN, 800, 600), 16);
  assert.equal(nodeMapFitPad(64, 320, 200), 50);
  assert.equal(nodeMapFitPad(64), 64);
  // Fit with it: exactly that between the outermost dot and the stage on the axis that binds.
  const dot = () => [4, 4, 4, 4] as [number, number, number, number];
  const x = [0, 400, 0, 400];
  const y = [0, 0, 300, 300];
  [16, 32, 48, 64].forEach((pad) => {
    const to = nodeMapFitTight(x, y, 4, 800, 600, dot, 4, nodeMapFitPad(pad, 800, 600));
    const left = Math.min(...x.map((each) => each * to.scale + to.x - 4));
    const top = Math.min(...y.map((each) => each * to.scale + to.y - 4));
    assert.ok(Math.abs(Math.min(left, top) - pad) < 0.01, `${pad}: ${Math.min(left, top)}`);
  });
  // The places of things are data, not the stylesheet alone: a phone's map reads the same.
  assert.equal(NODE_MAP.hintsAlign, 'end');
  assert.equal(NODE_MAP.controlsAlign, 'end');
  assert.equal(NODE_MAP.stepIcon, 16);
  assert.equal(NODE_MAP.ringOutPicked, 0);
});

test('nodeMapApart: boxes in the order given, each kept only when it is clear of those kept before, 12 at the most', () => {
  const box = (x: number, y: number, w = 240, h = 140) => ({ x, y, w, h });
  // The second lies over the first and is left out; the third is clear of the first (the gap is 8).
  assert.deepEqual(nodeMapApart([box(0, 0), box(100, 40), box(248, 0)]), [0, 2]);
  assert.deepEqual(nodeMapApart([box(0, 0), box(247, 0)]), [0]);
  assert.deepEqual(nodeMapApart([box(0, 0), box(0, 148)]), [0, 1]);
  // The order is the say: put first, the other one stays.
  assert.deepEqual(nodeMapApart([box(100, 40), box(0, 0), box(248, 0)]), [0]);
  // None over another, however many are given, and never more than the most.
  const many = Array.from({ length: 300 }, (_, i) => box((i * 97) % 1400, (i * 61) % 700));
  const kept = nodeMapApart(many);
  assert.ok(kept.length >= 4 && kept.length <= NODE_MAP.fullMost);
  kept.forEach((a, ai) => kept.slice(ai + 1).forEach((b) => assert.ok(Math.abs(many[a].x - many[b].x) >= 248 || Math.abs(many[a].y - many[b].y) >= 148)));
  assert.equal(nodeMapApart(Array.from({ length: 40 }, (_, i) => box(i * 300, 0)), 5).length, 5);
  assert.deepEqual(nodeMapApart([]), []);
});

test('nodeMapLayout: groups with no link between them stand apart as islands, the same every time', () => {
  // 3 in a row, a group of 12, a group of 5 and two with no link (one loose group for the layout): 22 nodes.
  const nodes = Array.from({ length: 22 }, (_, i) => ({ id: `n${i}` }));
  const groups = [[0, 1, 2], [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], [15, 16, 17, 18, 19], [20, 21]];
  const pairs = [[0, 1], [0, 2], [3, 4], [3, 5], [3, 6], [4, 7], [4, 8], [5, 9], [6, 10], [6, 11], [8, 12], [9, 13], [11, 14], [7, 12], [10, 13], [15, 16], [15, 17], [16, 18], [17, 19]];
  const links = pairs.map(([a, b]) => ({ from: `n${a}`, to: `n${b}` }));
  const done = nodeMapSettle(nodeMapLayout(nodes, links));
  const d = (a: number, b: number) => Math.hypot(done.x[a] - done.x[b], done.y[a] - done.y[b]);
  // Within an island: the furthest any node is from its nearest neighbour there. Between: the nearest two of different islands.
  let within = 0;
  let between = Infinity;
  groups.forEach((g, gi) => {
    g.forEach((a) => { let near = Infinity; g.forEach((b) => { if (b !== a) near = Math.min(near, d(a, b)); }); if (g.length > 1) within = Math.max(within, near); });
    groups.slice(gi + 1).forEach((h) => g.forEach((a) => h.forEach((b) => { between = Math.min(between, d(a, b)); })));
  });
  assert.ok(between >= 1.8 * within, `between ${between.toFixed(1)}, within ${within.toFixed(1)}`);
  // The same nodes and links: the same places.
  const again = nodeMapSettle(nodeMapLayout(nodes, links));
  assert.deepEqual(Array.from(again.x), Array.from(done.x));
  // A map that is all one island is laid out as it was before islands were told apart: every pair pushes as hard as ever.
  const one = nodeMapSettle(nodeMapLayout(nodes.slice(0, 3), links.slice(0, 2)));
  assert.ok(Math.hypot(one.x[0] - one.x[1], one.y[0] - one.y[1]) > 40);
  console.log(`islands: between ${between.toFixed(1)}, within ${within.toFixed(1)}`);
});

test('nodeMapFitTight: exactly 16 between the outermost drawn thing and the stage on the axis that binds, centred on the other, capped at 200%', () => {
  assert.equal(NODE_MAP.fit, 16);
  // Four dots 10 across at the corners of a 400 by 100 box, in an 800 by 600 stage: the width binds.
  const x = [0, 400, 0, 400];
  const y = [0, 0, 100, 100];
  const dot = () => [5, 5, 5, 5] as const;
  const wide = nodeMapFitTight(x, y, 4, 800, 600, dot, 4);
  const box = nodeMapBounds(x, y, 4, wide.scale, dot);
  assert.ok(Math.abs(box.left + wide.x - 16) < 0.01 && Math.abs(800 - (box.right + wide.x) - 16) < 0.01, 'left and right are 16');
  assert.ok(Math.abs((box.top + wide.y) - (600 - (box.bottom + wide.y))) < 0.01 && box.top + wide.y > 16, 'centred on the other axis');
  assert.ok(Math.abs(wide.scale - (800 - 32 - 10) / 400) < 0.001);
  // The cap: 200% if not asked, and then it is in the middle with more than 16 round it.
  const capped = nodeMapFitTight(x, y, 4, 4000, 3000, dot);
  assert.equal(capped.scale, 2);
  // A thing whose size depends on the zoom (a title under a dot from 50%): what is found is for what is drawn there.
  const titled = (_: number, scale: number) => (scale >= 0.5 ? [40, 40, 5, 26] as const : [5, 5, 5, 5] as const);
  const tall = nodeMapFitTight([0, 0], [0, 300], 2, 600, 300, titled, 4);
  const tbox = nodeMapBounds([0, 0], [0, 300], 2, tall.scale, titled);
  assert.ok(Math.abs(tbox.top + tall.y - 16) < 0.01 && Math.abs(300 - (tbox.bottom + tall.y) - 16) < 0.01);
  // Its own room at each side: 66 kept at the bottom (the controls), 16 at the others.
  const kept = nodeMapFitTight([0, 0], [0, 300], 2, 600, 300, dot, 4, { left: 16, right: 16, top: 16, bottom: 66 });
  const kbox = nodeMapBounds([0, 0], [0, 300], 2, kept.scale, dot);
  assert.ok(Math.abs(kbox.top + kept.y - 16) < 0.01 && Math.abs(300 - (kbox.bottom + kept.y) - 66) < 0.01);
  // Nothing to fit, or no room: the plain view.
  assert.equal(nodeMapFitTight([], [], 0, 800, 600, dot).scale, 1);
  assert.equal(nodeMapFitTight(x, y, 4, 0, 0, dot).scale, 1);
});

test('maxZoom: 400% if left out, the app\'s own from 100% to 800%, and the limits and the slider take it', () => {
  assert.equal(nodeMapMaxZoom(), 4);
  assert.equal(nodeMapMaxZoom(undefined), NODE_MAP.zoomMax);
  assert.equal(nodeMapMaxZoom(8), 8);
  assert.equal(nodeMapMaxZoom(6), 6);
  assert.equal(nodeMapMaxZoom(20), NODE_MAP.zoomMaxMost);
  assert.equal(NODE_MAP.zoomMaxMost, 8);
  assert.equal(nodeMapMaxZoom(0.5), 1);
  for (const bad of [0, -2, NaN, Infinity, null]) assert.equal(nodeMapMaxZoom(bad as number), 4);
  assert.deepEqual(nodeMapLimits(1), { min: 0.1, max: 4 });
  assert.deepEqual(nodeMapLimits(1, 8), { min: 0.1, max: 8 });
  assert.deepEqual(nodeMapLimits(0.05, 8), { min: 0.05, max: 8 });
  const wide = nodeMapLimits(1, 8);
  assert.equal(nodeMapSliderRange(wide).max, 30);
  assert.equal(nodeMapSliderScale(30, wide), 8);
  assert.equal(nodeMapSliderAt(8, wide), 30);
  assert.equal(nodeMapSliderAt(4, wide), 20);
  assert.equal(nodeMapStepZoom(6, 1, wide), 8);
  assert.equal(nodeMapZoomAt({ scale: 4, x: 0, y: 0 }, 12, 0, 0, wide).scale, 8);
});

test('linkWidth: 1 if left out, 1.5 and 2 the next, held between 0.5 and 4', () => {
  assert.equal(nodeMapLinkWidth(), NODE_MAP.lineWidth);
  assert.equal(nodeMapLinkWidth(), 1);
  assert.deepEqual([...NODE_MAP.linkWidths], [1, 1.5, 2]);
  NODE_MAP.linkWidths.forEach((width) => assert.equal(nodeMapLinkWidth(width), width));
  assert.equal(nodeMapLinkWidth(0.1), 0.5);
  assert.equal(nodeMapLinkWidth(9), 4);
  for (const bad of [0, -1, NaN, Infinity, null]) assert.equal(nodeMapLinkWidth(bad as number), 1);
});

test('the zoom slider: tenths of a doubling between the limits in steps of a quarter of one, its ends the limits exactly', () => {
  const range = nodeMapSliderRange(NODE_MAP_LIMITS);
  assert.equal(nodeMapSliderScale(range.min, NODE_MAP_LIMITS), NODE_MAP_LIMITS.min);
  assert.equal(nodeMapSliderScale(range.max, NODE_MAP_LIMITS), NODE_MAP_LIMITS.max);
  assert.equal(nodeMapSliderAt(1, NODE_MAP_LIMITS), 0);
  assert.equal(nodeMapSliderAt(2, NODE_MAP_LIMITS), 10);
  assert.equal(nodeMapSliderScale(10, NODE_MAP_LIMITS), 2);
  assert.equal(nodeMapSliderAt(0, NODE_MAP_LIMITS), range.min);
  // Every place of the thumb is a zoom that reads back as that place: the bar can show where the slider was put.
  assert.equal(range.step, NODE_MAP.slideStep);
  assert.equal(range.step, 0.25);
  // (The places under the least zoom, between the track's whole-numbered end and 10%, are all 10%: the end itself.)
  for (let v = range.min; v <= range.max; v += range.step) assert.equal(nodeMapSliderAt(nodeMapSliderScale(v, NODE_MAP_LIMITS), NODE_MAP_LIMITS), 2 ** (v / 10) > NODE_MAP_LIMITS.min ? v : range.min);
  // A zoom between two places reads as the nearer one.
  assert.equal(nodeMapSliderAt(2 ** 0.031, NODE_MAP_LIMITS), 0.25);
  assert.equal(nodeMapSliderAt(2 ** 0.04, NODE_MAP_LIMITS), 0.5);
  // The slider's zoom follows over the wheel's own time, so the two feel alike.
  assert.equal(NODE_MAP.slideEase, NODE_MAP.wheelEase);
  assert.equal(nodeMapPercent(0.835), '84%');
  assert.equal(nodeMapPercent(2), '200%');
});

test('nodeMapIsland, nodeMapNeighbours, nodeMapIslands: an island, a node with what it links to, and the islands of a layout', () => {
  const links = [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'd', to: 'e' }, { from: 'f', to: 'f' }, { from: 'c', to: 'a' }];
  assert.deepEqual(nodeMapIsland(links, 'a').sort(), ['a', 'b', 'c']);
  assert.equal(nodeMapIsland(links, 'c')[0], 'c');
  assert.deepEqual(nodeMapIsland(links, 'e').sort(), ['d', 'e']);
  assert.deepEqual(nodeMapIsland(links, 'f'), ['f']);
  assert.deepEqual(nodeMapIsland(links, 'nobody'), ['nobody']);
  assert.deepEqual(nodeMapNeighbours([{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'd', to: 'a' }, { from: 'a', to: 'b' }, { from: 'a', to: 'a' }], 'a'), ['a', 'b', 'd']);
  assert.deepEqual(nodeMapNeighbours(links, 'f'), ['f']);
  // A layout's islands: those of two or more, the biggest first, each with its hub (the most links).
  const nodes = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((id) => ({ id }));
  const layout = nodeMapLayout(nodes, [{ from: 'd', to: 'e' }, { from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'b', to: 'g' }]);
  const found = nodeMapIslands(layout.island, layout.degree, 7);
  assert.equal(found.length, 2);
  assert.deepEqual(found[0].rows, [0, 1, 2, 6]);
  assert.equal(found[0].hub, 1);
  assert.deepEqual(found[1].rows, [3, 4]);
});

test('the glide: each curve starts at 0, ends at 1 and never goes back; its time is fixed, or by how far it goes; zoom and place go on one path', () => {
  for (const kind of ['out', 'soft', 'spring', 'distance'] as const) {
    assert.equal(nodeMapEase(kind, 0), 0);
    assert.equal(nodeMapEase(kind, 1), 1);
    let last = 0;
    for (let t = 0.02; t < 1; t += 0.02) { const k = nodeMapEase(kind, t); assert.ok(k >= last - 1e-9 && k <= 1 + 1e-9, `${kind} at ${t}`); last = k; }
  }
  // "out" is off quickly; "soft" starts gently and is half way at about the middle of its time.
  assert.ok(nodeMapEase('out', 0.2) > 0.25);
  assert.ok(nodeMapEase('soft', 0.1) < 0.05 && nodeMapEase('soft', 0.2) < nodeMapEase('out', 0.2));
  assert.ok(Math.abs(nodeMapBezier(0.42, 0, 0.58, 1, 0.5) - 0.5) < 1e-6);
  const a = { scale: 1, x: 0, y: 0 };
  const near = { scale: 1, x: -40, y: 0 };
  const far = { scale: 2, x: -2000, y: -900 };
  assert.equal(nodeMapGlideMs('out', a, far, 800, 600, 280), 280);
  assert.equal(nodeMapGlideMs(undefined, a, far, 800, 600, 280), 280);
  assert.equal(nodeMapGlideMs('soft', a, far, 800, 600, 280), 420);
  assert.equal(nodeMapGlideMs('spring', a, near, 800, 600, 280), 520);
  assert.equal(nodeMapGlideMs('distance', a, a, 800, 600, 280), 240);
  assert.equal(nodeMapGlideMs('distance', a, near, 800, 600, 280), 258);
  assert.equal(nodeMapGlideMs('distance', a, far, 800, 600, 280), 600);
  // One path: the ends are the views themselves, the zoom goes by ratio, and the spot that ends in the middle only
  // ever comes nearer the middle (no zoom first and move after).
  assert.deepEqual(nodeMapGlideView(a, far, 0, 800, 600), a);
  assert.deepEqual(nodeMapGlideView(a, far, 1, 800, 600), far);
  assert.ok(Math.abs(nodeMapGlideView(a, far, 0.5, 800, 600).scale - Math.SQRT2) < 1e-9);
  const spot = { x: (400 - far.x) / far.scale, y: (300 - far.y) / far.scale };
  let off = Infinity;
  for (let k = 0; k <= 1.0001; k += 0.05) {
    const v = nodeMapGlideView(a, far, Math.min(1, k), 800, 600);
    const d = Math.hypot(spot.x * v.scale + v.x - 400, spot.y * v.scale + v.y - 300);
    assert.ok(d <= off + 1e-6, `at ${k.toFixed(2)}: ${d.toFixed(1)} after ${off.toFixed(1)}`);
    off = d;
  }
  assert.ok(off < 1e-6);
});

test('nodeMapMorph: a dot for the first half of its way from the ball, its card by the end, at rest at both', () => {
  assert.equal(nodeMapMorph(0), 0);
  assert.equal(nodeMapMorph(0.5), 0);
  assert.equal(nodeMapMorph(0.75), 0.5);
  assert.equal(nodeMapMorph(1), 1);
  assert.ok(nodeMapMorph(0.99) > 0.998, 'no step at the end');
  assert.ok(nodeMapMorph(0.51) < 0.002, 'no step at the start');
});

test('nodeMapDepth and nodeMapWhere: every node, one island, or a node and what it links to; a name for each and the island a step back', () => {
  const nodes = [{ id: 'k', title: 'Kitchen plan' }, { id: 'g', title: 'Groceries' }, { id: 'r', title: 'Recipes' }, { id: 'c', title: 'Cabinets' }, { id: 't', title: 'Trip ideas' }, { id: 'l', title: 'By the lake' }, { id: 'd', title: 'Dentist' }];
  const links = [{ from: 'k', to: 'g' }, { from: 'k', to: 'r' }, { from: 'k', to: 'c' }, { from: 'c', to: 'g' }, { from: 't', to: 'l' }];
  assert.equal(nodeMapDepth(links, null), 'global');
  assert.equal(nodeMapDepth(links, []), 'global');
  assert.equal(nodeMapDepth(links, ['g', 'k', 'r', 'c']), 'island');
  assert.equal(nodeMapDepth(links, ['r', 'k']), 'node');
  assert.equal(nodeMapDepth(links, ['d']), 'island');
  assert.deepEqual(nodeMapWhere(nodes, links, null), { depth: 'global', name: '', island: null, islandName: '' });
  assert.deepEqual(nodeMapWhere(nodes, links, ['k', 'g', 'r', 'c']), { depth: 'island', name: 'Kitchen plan + 3', island: null, islandName: '' });
  assert.equal(nodeMapWhere(nodes, links, ['t', 'l'], (hub, count) => `${hub.title}, ${count} notes`).name, 'Trip ideas, 2 notes');
  const narrow = nodeMapWhere(nodes, links, ['r', 'k']);
  assert.equal(narrow.depth, 'node');
  assert.equal(narrow.name, 'Recipes');
  assert.deepEqual(narrow.island && [...narrow.island].sort(), ['c', 'g', 'k', 'r']);
  assert.equal(narrow.islandName, 'Kitchen plan + 3');
  assert.equal(nodeMapWhere(nodes, links, ['d']).name, 'Dentist');
});

test('nodeMapHints: what the row of key hints says follows what the map answers to', () => {
  const said = (options?: Parameters<typeof nodeMapHints>[0]) => nodeMapHints(options).map((hint) => `${hint.keys.join('+')} ${hint.label}`);
  assert.deepEqual(said(), ['Drag Move', 'Scroll Zoom', 'Arrows Next', 'Enter Open', 'Esc Back']);
  assert.deepEqual(said({ dragSelect: 'shift' }), ['Drag Move', 'Shift+Drag Select', 'Shift+Click Add or Remove', 'Scroll Zoom', 'Arrows Next', 'Enter Open', 'Esc Back']);
  assert.deepEqual(said({ dragSelect: 'drag' }).slice(0, 3), ['Drag Select', 'Space+Drag Move', 'Shift+Click Add or Remove']);
  assert.deepEqual(said({ wheelNeedsKey: true })[1], 'Alt+Scroll Zoom');
  // No label ends in dots, and each is short enough for one line of the row.
  nodeMapHints({ dragSelect: 'shift', wheelNeedsKey: true }).forEach((hint) => { assert.ok(!/\.\.\.|\u2026/.test(hint.label)); assert.ok(hint.label.length <= 16); });
});

test('nodeMapCardIn and nodeMapGrow: on the way between two looks a node is never missing and never drawn twice', () => {
  assert.equal(nodeMapCardIn(0), 0);
  assert.equal(nodeMapCardIn(1), 1);
  assert.equal(nodeMapCardIn(1 / 3), 1);
  assert.ok(Math.abs(nodeMapCardIn(0.1) - 0.3) < 1e-9);
  assert.deepEqual(nodeMapGrow(0), { small: 1, full: 0, title: 1 });
  assert.deepEqual(nodeMapGrow(1), { small: 0, full: 1, title: 0 });
  assert.deepEqual(nodeMapGrow(0.5), { small: 1, full: 1, title: 0 });
  for (let way = 0; way <= 1.0001; way += 0.01) {
    const { small, full, title } = nodeMapGrow(way);
    assert.ok(Math.max(small, full) === 1, `one of the two is whole at ${way.toFixed(2)}`);
    assert.ok(Math.abs(title + full - 1) < 1e-9, 'the small card\'s title goes as the full card comes');
  }
  // Past the ends it holds.
  assert.deepEqual(nodeMapGrow(-1), nodeMapGrow(0));
  assert.deepEqual(nodeMapGrow(2), nodeMapGrow(1));
});

test('nodeMapSaid: what is said when the keyboard lands on a node names it and its island, and what Enter does only on coming to the map', () => {
  const at = { title: 'Cabinets', island: 'Kitchen plan + 8', count: 9, together: 1, first: false, enter: 'open' as const };
  assert.equal(nodeMapSaid(at), 'Cabinets, in Kitchen plan + 8');
  assert.equal(nodeMapSaid({ ...at, island: null, count: 0 }), 'Cabinets');
  assert.equal(nodeMapSaid({ ...at, first: true }), 'Cabinets, in Kitchen plan + 8. Enter opens it');
  assert.equal(nodeMapSaid({ ...at, first: true, enter: 'island' }), 'Cabinets, in Kitchen plan + 8. Enter shows only its group');
  assert.equal(nodeMapSaid({ ...at, first: true, enter: 'both' }), 'Cabinets, in Kitchen plan + 8. Enter shows only its group and opens it');
  assert.equal(nodeMapSaid({ title: '12 notes', island: null, count: 0, together: 12, first: true, enter: 'body' }), '12 notes. Enter shows them apart');
  // No line ends with dots.
  (['open', 'island', 'both', 'body'] as const).forEach((enter) => assert.ok(!/\.\.\.|\u2026|\.$/.test(nodeMapSaid({ ...at, first: true, enter }))));
});
