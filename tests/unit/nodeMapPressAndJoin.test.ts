// NodeMap's rules for: a box that selects every node it touches, a dot's title that answers the pointer as the dot
// does, the middle a node is brought to, the dashes that travel along the link the pointer is on, the group a new
// link brings in, and the name of the nodes with no link. Sums only: what the stage draws from them is in tests/stress.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import motion from '../../src/styles/motion.json';
import {
  NODE_MAP, nodeMapBoxTouches, nodeMapTitleBox, nodeMapMiddle, nodeMapLinkMarch, nodeMapPullIn, nodeMapLinkLong, nodeMapLayout, nodeMapSettle, nodeMapLoose, nodeMapWhere,
} from '../../src/nodeMap';

const SPACING = [4, 8, 12, 16, 24, 32, 48];

test('a box touches a node when any of its drawn shape is in the box: a dot by its round, a card by its box', () => {
  const box = { left: 100, top: 100, right: 200, bottom: 200 };
  // A dot 6 across its radius, its middle 5 left of the box: its edge is 1 inside.
  assert.equal(nodeMapBoxTouches(box, 95, 150, 6, 6, true), true);
  // Its middle 7 left of the box: its edge is 1 short.
  assert.equal(nodeMapBoxTouches(box, 93, 150, 6, 6, true), false);
  // Off a corner a round is judged as a round: 5 out each way is 7.07 from the corner, further than its 6.
  assert.equal(nodeMapBoxTouches(box, 95, 95, 6, 6, true), false);
  assert.equal(nodeMapBoxTouches(box, 96, 96, 6, 6, true), true);
  // A card 80 by 24 whose corner alone is in the box.
  assert.equal(nodeMapBoxTouches(box, 61, 89, 40, 12), true);
  assert.equal(nodeMapBoxTouches(box, 59, 89, 40, 12), false);
  assert.equal(nodeMapBoxTouches(box, 61, 87, 40, 12), false);
  // A node whole inside, and a box drawn whole inside a card.
  assert.equal(nodeMapBoxTouches(box, 150, 150, 4, 4, true), true);
  assert.equal(nodeMapBoxTouches({ left: 148, top: 149, right: 152, bottom: 151 }, 150, 150, 120, 80), true);
});

test('a dot\'s title answers the pointer in a box under the dot, one line tall and 4 wider than its words at each side', () => {
  assert.ok(SPACING.includes(NODE_MAP.titlePad));
  const box = nodeMapTitleBox(300, 200, 6, 50);
  assert.deepEqual(box, { left: 300 - 25 - NODE_MAP.titlePad, top: 200 + 6 + NODE_MAP.titleGap, width: 50 + 2 * NODE_MAP.titlePad, height: NODE_MAP.titleLine });
  // It begins where the title is drawn, so the dot and its name are one target with nothing dead between them but the gap.
  assert.equal(box.top - (200 + 6), NODE_MAP.titleGap);
});

test('the middle a node is brought to is the middle of the room Fit uses: the box\'s own middle with one padding, off it with a padding a side', () => {
  assert.deepEqual(nodeMapMiddle(1000, 600), { x: 500, y: 300 });
  assert.deepEqual(nodeMapMiddle(1000, 600, 64), { x: 500, y: 300 });
  assert.deepEqual(nodeMapMiddle(1000, 600, { top: 72 }), { x: 500, y: (72 + 600 - 16) / 2 });
  assert.deepEqual(nodeMapMiddle(1000, 600, { left: 200, bottom: 100 }), { x: (200 + 1000 - 16) / 2, y: (16 + 600 - 100) / 2 });
  // A side is held to a quarter of the map along it, as Fit holds it.
  assert.deepEqual(nodeMapMiddle(400, 400, { left: 300 }), { x: (100 + 400 - 16) / 2, y: 200 });
});

test('the dashes of the link the pointer is on travel one dash and gap every 480 ms, towards the link\'s second node, and come round', () => {
  const period = NODE_MAP.dash + NODE_MAP.dashGap;
  assert.equal(NODE_MAP.linkMarchMs, 480);
  assert.equal(nodeMapLinkMarch(0), 0);
  assert.ok(Math.abs(nodeMapLinkMarch(NODE_MAP.linkMarchMs / 2) + period / 2) < 1e-9);
  assert.ok(Math.abs(nodeMapLinkMarch(NODE_MAP.linkMarchMs)) < 1e-9, 'a whole period later it is where it began');
  for (let ms = 0; ms < 2000; ms += 37) { const at = nodeMapLinkMarch(ms); assert.ok(at <= 0 && at > -period, `${ms}: ${at}`); }
  // A negative offset moves a drawing's dashes forward along its path, from where the path begins.
  assert.ok(nodeMapLinkMarch(100) < nodeMapLinkMarch(50));
  assert.equal(nodeMapLinkMarch(-5), 0);
  assert.equal(nodeMapLinkMarch(NaN), 0);
});

/** A settled map: an island of six in a chain with a branch, and `loose` nodes with no link. */
function settled(loose: number) {
  const nodes = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({ id }));
  for (let i = 0; i < loose; i += 1) nodes.push({ id: `l${i}` });
  const links = [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'c', to: 'd' }, { from: 'b', to: 'e' }, { from: 'e', to: 'f' }];
  const layout = nodeMapSettle(nodeMapLayout(nodes, links, { seed: 3 }));
  return { nodes, links, layout };
}
const lengthOf = (x: ArrayLike<number>, y: ArrayLike<number>, a: number, b: number, aspect: number) => Math.hypot((x[a] - x[b]) / aspect, y[a] - y[b]);

test('a node with no link that is linked to an island is brought to where its link is about as long as the island\'s own, wherever it stood, and no other node is asked to move', () => {
  const { nodes, links, layout } = settled(4);
  const n = nodes.length;
  const own: number[] = [];
  for (let l = 0; l < layout.from.length; l += 1) own.push(lengthOf(layout.x, layout.y, layout.from[l], layout.to[l], layout.aspect));
  const mean = own.reduce((sum, d) => sum + d, 0) / own.length;
  const longest = Math.max(...own);
  const mover = 6; // l0
  const to = 3; // d, the chain's end
  const next = nodeMapLayout(nodes, [...links, { from: 'l0', to: 'd' }], { places: layout.places() });
  assert.equal(next.placing, 0, 'every node has its place: the layout itself moves nothing');
  for (const far of [0, 400, 2400]) {
    const x = Float64Array.from(next.x); const y = Float64Array.from(next.y);
    if (far) { x[mover] = x[to] + far; y[mover] = y[to] - far / 2; }
    const before = lengthOf(x, y, mover, to, next.aspect);
    const by = nodeMapPullIn(x, y, n, [mover], [[mover, to]], { group: next.island, degree: next.degree, aspect: next.aspect });
    x[mover] += by.dx; y[mover] += by.dy;
    const after = lengthOf(x, y, mover, to, next.aspect);
    assert.ok(after > 0.5 * mean && after < Math.max(1.5 * mean, 1.15 * longest), `from ${before.toFixed(0)} away the link is ${after.toFixed(1)} long; the island's own are ${own.map((d) => d.toFixed(0)).join(', ')}`);
    // On no other node: the nearest is a fair part of a link away.
    for (let j = 0; j < n; j += 1) if (j !== mover) assert.ok(lengthOf(x, y, mover, j, next.aspect) > 0.4 * NODE_MAP.spacing, `it is ${lengthOf(x, y, mover, j, next.aspect).toFixed(1)} from node ${j}`);
  }
});

test('the smaller of two islands is brought in as one: every node of it moves by the same, so its shape stays', () => {
  const nodes = ['a', 'b', 'c', 'd', 'e', 'p', 'q', 'r'].map((id) => ({ id }));
  const links = [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'c', to: 'd' }, { from: 'd', to: 'e' }, { from: 'p', to: 'q' }, { from: 'q', to: 'r' }];
  const layout = nodeMapSettle(nodeMapLayout(nodes, links, { seed: 5 }));
  const places = layout.places();
  // The small island far off, as an app's saved places may have it.
  ['p', 'q', 'r'].forEach((id) => { places[id] = { x: places[id].x + 1800, y: places[id].y + 900 }; });
  const next = nodeMapLayout(nodes, [...links, { from: 'e', to: 'p' }], { places });
  const rows = [5, 6, 7];
  const by = nodeMapPullIn(next.x, next.y, nodes.length, rows, [[5, 4]], { group: next.island, degree: next.degree, aspect: next.aspect });
  const after = lengthOf([next.x[5] + by.dx, next.x[4]], [next.y[5] + by.dy, next.y[4]], 0, 1, next.aspect);
  assert.ok(after > 0.5 * NODE_MAP.spacing && after < 2.5 * NODE_MAP.spacing, `the new link is ${after.toFixed(1)} long (a link rests at about ${NODE_MAP.spacing})`);
  assert.ok(Math.hypot(by.dx, by.dy) > 1000, 'it came a long way');
  // Nothing to move, or nothing it is tied to: it stays.
  assert.deepEqual(nodeMapPullIn(next.x, next.y, nodes.length, [], [[5, 4]]), { dx: 0, dy: 0 });
  assert.deepEqual(nodeMapPullIn(next.x, next.y, nodes.length, rows, []), { dx: 0, dy: 0 });
  assert.deepEqual(nodeMapPullIn(next.x, next.y, nodes.length, rows, [[5, 6]]), { dx: 0, dy: 0 }, 'a link inside the group is no tie to the rest');
});

test('a new link is too long only when it is longer than every link there was and than one and a half rest lengths: a node already that near stays', () => {
  // Across counts for less (the layout stands nodes 1.5 times further apart across than down).
  const x = [0, 150, 0, 0, 600]; const y = [0, 0, 120, 240, 0];
  const others: [number, number][] = [[0, 1], [0, 2]]; // 100 and 120 long
  assert.equal(nodeMapLinkLong(x, y, [[3, 2]], others, { aspect: 1.5 }), false, '120, as long as the longest there was');
  assert.equal(nodeMapLinkLong(x, y, [[3, 0]], others, { aspect: 1.5 }), true, '240');
  assert.equal(nodeMapLinkLong(x, y, [[4, 1]], others, { aspect: 1.5 }), true, '450 across counts as 300');
  // A map with no link yet: one and a half rest lengths (108).
  assert.equal(nodeMapLinkLong(x, y, [[0, 1]], [], { aspect: 1.5 }), false, '100');
  assert.equal(nodeMapLinkLong(x, y, [[0, 2]], [], { aspect: 1.5 }), true, '120');
  assert.equal(nodeMapLinkLong(x, y, [], others), false);
});

test('the numbers for a group brought in are on the motion scale, and a new set of links is not a link made by hand', () => {
  assert.equal(NODE_MAP.linkPullMs, 320);
  assert.equal(NODE_MAP.linkPullMost, 8);
  assert.ok(NODE_MAP.linkPullMost < NODE_MAP.linkMost);
  // The cross in the button that removes a link grows as a ghost Button's icon does (motion.json, iconButton.grow).
  assert.equal(NODE_MAP.unlinkOverIcon, NODE_MAP.unlinkIcon * motion.iconButton.grow.scale);
});

test('the nodes with no link are the loose group, and the bar names it by looseLabel when it is what is shown', () => {
  const nodes = [{ id: 'a', title: 'Alder' }, { id: 'b', title: 'Birch' }, { id: 'x', title: 'Gum' }, { id: 'y', title: 'Hazel' }, { id: 'z', title: 'Ivy' }];
  const links = [{ from: 'a', to: 'b' }, { from: 'x', to: 'x' }, { from: 'a', to: 'gone' }];
  assert.deepEqual(nodeMapLoose(nodes, links), ['x', 'y', 'z']);
  assert.deepEqual(nodeMapWhere(nodes, links, ['x', 'y', 'z'], undefined, 'Unlinked'), { depth: 'island', name: 'Unlinked', island: null, islandName: '' });
  // In any order.
  assert.equal(nodeMapWhere(nodes, links, ['z', 'x', 'y'], undefined, 'Unlinked').name, 'Unlinked');
  // Only some of them, or with no name given: as before, the first one's own title.
  assert.equal(nodeMapWhere(nodes, links, ['x', 'y'], undefined, 'Unlinked').name, 'Gum');
  assert.equal(nodeMapWhere(nodes, links, ['x', 'y', 'z']).name, 'Gum');
  // An island keeps its own name.
  assert.equal(nodeMapWhere(nodes, [{ from: 'a', to: 'b' }], ['a', 'b'], undefined, 'Unlinked').name, 'Alder + 1');
});
