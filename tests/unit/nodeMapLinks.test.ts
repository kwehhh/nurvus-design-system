// NodeMap's rules for links made and taken away by hand (linkHandles, onLink, onUnlink), and for a Fit padding given
// a side at a time (fitPadding). Sums only: what the stage draws and hears from them is in tests/stress.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  NODE_MAP, nodeMapFitPad, nodeMapFitPads, nodeMapFitTight, nodeMapHandles, nodeMapHandleAt, nodeMapHandleHit, nodeMapLinkChanges, nodeMapLinkName, nodeMapLinkReveal, nodeMapHandlePulse, nodeMapHintsFit, nodeMapLayout, nodeMapSettle, nodeMapIslands, nodeMapLinked, nodeMapCanLink, nodeMapLinkFar, nodeMapLinksOf, nodeMapNextLink,
  nodeMapLinkKey, nodeMapKey, nodeMapMove, nodeMapLinkSaid, nodeMapLinkKeys, nodeMapHints,
} from '../../src/nodeMap';
import type { NodeMapLinkSaid } from '../../src/nodeMap';

const SPACING = [4, 8, 12, 16, 24, 32, 48];
const LINKS = [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'a', to: 'd' }, { from: 'e', to: 'e' }];

test('the link handles\' numbers: 8 drawn, 12 under the pointer, its middle on the node\'s edge, a 24 target off the node and 12 on it; a link answers within 8 (12 under a finger); the button is 24 with a cross of 8', () => {
  [NODE_MAP.handle, NODE_MAP.handleOver, NODE_MAP.handleReach, NODE_MAP.linkReach, NODE_MAP.linkReachTouch, NODE_MAP.unlink, NODE_MAP.unlinkIcon, NODE_MAP.tipClear, NODE_MAP.glow].forEach((length) => assert.ok(SPACING.includes(length), `${length}`));
  assert.equal(NODE_MAP.handle, 8);
  assert.equal(NODE_MAP.handleOut, 0, 'a handle\'s middle is on its node\'s edge: half on the node, half off');
  assert.ok(2 * NODE_MAP.handleReach >= 24, 'a target of 24 at the least');
  assert.ok(NODE_MAP.unlink >= 24);
  // On the node itself a handle answers only where it is drawn under the pointer, so the node keeps its own middle.
  assert.equal(NODE_MAP.handleInner, NODE_MAP.handleOver / 2);
  // A node's tooltip begins a handle's reach further out, so it is clear of the top handle's whole target.
  assert.ok(NODE_MAP.tipClear >= NODE_MAP.handleOut + NODE_MAP.handleReach);
  assert.equal(NODE_MAP.linkGrow, 2);
  assert.equal(NODE_MAP.linkGrowOver, 1);
  assert.ok(NODE_MAP.linkGrowOver < NODE_MAP.linkGrow, 'under the pointer a link is a smaller step than chosen');
});

test('nodeMapHandles: one at the middle of each side, its middle on the edge; two for a dot, four for a card', () => {
  const card = nodeMapHandles(100, 50, 40, 12);
  assert.deepEqual(card, [{ side: 'left', x: 60, y: 50 }, { side: 'right', x: 140, y: 50 }, { side: 'top', x: 100, y: 38 }, { side: 'bottom', x: 100, y: 62 }]);
  const dot = nodeMapHandles(100, 50, 12, 12, 2);
  assert.deepEqual(dot.map((handle) => handle.side), ['left', 'right']);
  assert.deepEqual(dot.map((handle) => handle.x), [88, 112]);
});

test('nodeMapHandleAt: a press within 12 of a handle\'s middle means it, the nearest first', () => {
  const handles = nodeMapHandles(100, 50, 40, 12);
  assert.equal(nodeMapHandleAt(handles, 140, 50), 1);
  assert.equal(nodeMapHandleAt(handles, 140 + 12, 50), 1);
  assert.equal(nodeMapHandleAt(handles, 140 + 12.5, 50), -1);
  assert.equal(nodeMapHandleAt(handles, 100, 30), 2);
  assert.equal(nodeMapHandleAt([], 0, 0), -1);
  assert.equal(nodeMapHandleAt(handles, 138, 50, 4), 1);
  assert.equal(nodeMapHandleAt(handles, 134, 50, 4), -1);
});

test('nodeMapHandleHit: off the node a handle answers within 12, on the node only within 6, so a small card\'s middle is the card\'s', () => {
  // A small card 80 by 24 at (100, 50): its top handle is at (100, 38), its bottom one at (100, 62).
  const node = { x: 100, y: 50, halfW: 40, halfH: 12 };
  const handles = nodeMapHandles(node.x, node.y, node.halfW, node.halfH);
  assert.equal(nodeMapHandleHit(handles, 100, 30, node), 2, '8 over the card: the top handle');
  assert.equal(nodeMapHandleHit(handles, 100, 26.5, node), 2, '11.5 over the card');
  assert.equal(nodeMapHandleHit(handles, 100, 25, node), -1, '13 over the card: past its reach');
  assert.equal(nodeMapHandleHit(handles, 100, 43, node), 2, 'on the card, 5 from the handle\'s middle');
  assert.equal(nodeMapHandleHit(handles, 100, 45, node), -1, 'on the card, 7 from it: the card\'s');
  assert.equal(nodeMapHandleHit(handles, 100, 50, node), -1, 'the card\'s middle');
  assert.equal(nodeMapHandleHit(handles, 100, 55, node), -1);
  assert.equal(nodeMapHandleHit(handles, 100, 57, node), 3, 'the bottom handle');
  assert.equal(nodeMapHandleHit(handles, 150, 50, node), 1, 'off the card at its end: the right handle');
  assert.equal(nodeMapHandleHit(handles, 133, 50, node), -1, 'on the card, 7 from the right handle');
  // A dot, whose edge is the round of its wash, 12 from its middle.
  const dot = { x: 0, y: 0, halfW: 12, halfH: 12, round: true };
  const two = nodeMapHandles(0, 0, 12, 12, 2);
  assert.equal(nodeMapHandleHit(two, 20, 0, dot), 1);
  assert.equal(nodeMapHandleHit(two, 7, 0, dot), 1, 'on the wash, 5 from the handle');
  assert.equal(nodeMapHandleHit(two, 4, 0, dot), -1, 'on the wash, 8 from it: the dot\'s');
  assert.equal(nodeMapHandleHit(two, 10, 9, dot), 1, 'off the round at its corner: within 12');
});

test('nodeMapLinkChanges: what is new and what is gone, whichever end a link was drawn from', () => {
  const was = [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'e', to: 'e' }];
  assert.deepEqual(nodeMapLinkChanges(was, was), { added: [], removed: [] });
  assert.deepEqual(nodeMapLinkChanges(was, [{ from: 'b', to: 'a' }, { from: 'b', to: 'c' }]), { added: [], removed: [] }, 'the same link drawn from its other end is the same link');
  assert.deepEqual(nodeMapLinkChanges(was, [{ from: 'a', to: 'b' }]), { added: [], removed: [{ from: 'b', to: 'c' }] });
  assert.deepEqual(nodeMapLinkChanges(was, [...was, { from: 'c', to: 'd' }, { from: 'd', to: 'c' }]), { added: [{ from: 'c', to: 'd' }], removed: [] }, 'given twice, new once');
  assert.deepEqual(nodeMapLinkChanges([], [{ from: 'x', to: 'x' }]), { added: [], removed: [] }, 'a node to itself is no link');
  assert.equal(nodeMapLinkName('a', 'b'), nodeMapLinkName('b', 'a'));
  assert.notEqual(nodeMapLinkName('a', 'b'), nodeMapLinkName('a', 'c'));
});

test('nodeMapLinkReveal: a new link is drawn from its first node, from nothing to whole, and is at rest at both ends', () => {
  assert.deepEqual(nodeMapLinkReveal(0), { length: 0, alpha: 0 });
  assert.deepEqual(nodeMapLinkReveal(1), { length: 1, alpha: 1 });
  assert.deepEqual(nodeMapLinkReveal(-1), { length: 0, alpha: 0 });
  assert.deepEqual(nodeMapLinkReveal(2), { length: 1, alpha: 1 });
  assert.equal(nodeMapLinkReveal(0.5).length, 0.5);
  let before = -1;
  for (let k = 0; k <= 1.0001; k += 0.05) { const way = nodeMapLinkReveal(k); assert.ok(way.length >= before, 'it never goes back'); assert.ok(way.alpha >= 0 && way.alpha <= 1); before = way.length; }
  assert.ok(NODE_MAP.linkRevealMs > NODE_MAP.linkFadeMs, 'it comes in slower than it goes');
});

test('nodeMapHandlePulse: a ring that grows 6 from the handle and fades, then rests until the next beat', () => {
  assert.deepEqual(nodeMapHandlePulse(0), { out: 0, alpha: 0.6 });
  const mid = nodeMapHandlePulse(NODE_MAP.handlePulseMs * 0.3);
  assert.ok(mid.out > 0 && mid.out < NODE_MAP.handlePulse && mid.alpha > 0 && mid.alpha < 0.6);
  const rest = nodeMapHandlePulse(NODE_MAP.handlePulseMs * 0.8);
  assert.equal(rest.alpha, 0, 'a rest between two beats');
  assert.equal(rest.out, NODE_MAP.handlePulse);
  assert.deepEqual(nodeMapHandlePulse(NODE_MAP.handlePulseMs), nodeMapHandlePulse(0), 'it comes round');
});

test('nodeMapHintsFit: the hints that fit one line, left out from the end; what closes the row always has its room', () => {
  const widths = [60, 80, 60, 70];
  assert.equal(nodeMapHintsFit(widths, 12, 1000), 4);
  assert.equal(nodeMapHintsFit(widths, 12, 60 + 12 + 80 + 12 + 60 + 12 + 70), 4, 'exactly');
  assert.equal(nodeMapHintsFit(widths, 12, 60 + 12 + 80 + 12 + 60 + 12 + 69), 3);
  assert.equal(nodeMapHintsFit(widths, 12, 306, 24), 3, 'the close button takes 24 and a gap');
  assert.equal(nodeMapHintsFit(widths, 12, 306 + 36, 24), 4);
  assert.equal(nodeMapHintsFit(widths, 12, 100, 24), 1);
  assert.equal(nodeMapHintsFit(widths, 12, 10), 1, 'the first always stays');
  assert.equal(nodeMapHintsFit([], 12, 100), 0);
});

test('the layout: nodes with no link rest as one group beside the linked ones, not in a ring round them', () => {
  const nodes = ['a', 'b', 'c', 'd'].map((id) => ({ id }));
  for (let i = 0; i < 8; i += 1) nodes.push({ id: `loose${i}` });
  const layout = nodeMapSettle(nodeMapLayout(nodes, [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'a', to: 'd' }]));
  const far = (i: number, j: number) => Math.hypot(layout.x[i] - layout.x[j], layout.y[i] - layout.y[j]);
  const linked = [0, 1, 2, 3];
  const loose = [4, 5, 6, 7, 8, 9, 10, 11];
  loose.forEach((i) => assert.equal(layout.degree[i], 0));
  // Each is still by itself as the islands go: it takes no name.
  assert.equal(nodeMapIslands(layout.island, layout.degree, nodes.length).length, 1);
  // One group: its middle is outside the linked nodes, and every loose node is nearer that middle than the linked ones' middle.
  const mid = (rows: number[]) => ({ x: rows.reduce((sum, i) => sum + layout.x[i], 0) / rows.length, y: rows.reduce((sum, i) => sum + layout.y[i], 0) / rows.length });
  const a = mid(linked);
  const b = mid(loose);
  loose.forEach((i) => assert.ok(Math.hypot(layout.x[i] - b.x, layout.y[i] - b.y) < Math.hypot(layout.x[i] - a.x, layout.y[i] - a.y), `loose ${i} is on its group's side`));
  // None on another, and none among the linked nodes.
  let least = Infinity;
  loose.forEach((i) => loose.forEach((j) => { if (i < j) least = Math.min(least, far(i, j)); }));
  assert.ok(least > 24, `two loose nodes are ${least.toFixed(1)} apart at the nearest`);
  let gap = Infinity;
  loose.forEach((i) => linked.forEach((j) => { gap = Math.min(gap, far(i, j)); }));
  assert.ok(gap > NODE_MAP.spacing, `a loose node is ${gap.toFixed(1)} from a linked one at the nearest`);
  // They do not fly off: the whole is no wider than a map of that many linked nodes would be.
  let wide = 0;
  for (let i = 0; i < nodes.length; i += 1) for (let j = i + 1; j < nodes.length; j += 1) wide = Math.max(wide, far(i, j));
  assert.ok(wide < 12 * NODE_MAP.spacing, `the map is ${wide.toFixed(0)} across`);
});


test('nodeMapLinked and nodeMapCanLink: a link joins its two nodes whichever way it was drawn; a node is not linked to itself, nor two nodes twice', () => {
  assert.equal(nodeMapLinked(LINKS, 'a', 'b'), true);
  assert.equal(nodeMapLinked(LINKS, 'b', 'a'), true);
  assert.equal(nodeMapLinked(LINKS, 'a', 'c'), false);
  assert.equal(nodeMapLinked(LINKS, 'e', 'e'), false);
  assert.equal(nodeMapCanLink(LINKS, 'a', 'c'), 'ok');
  assert.equal(nodeMapCanLink(LINKS, 'c', 'a'), 'ok');
  assert.equal(nodeMapCanLink(LINKS, 'b', 'a'), 'linked');
  assert.equal(nodeMapCanLink(LINKS, 'a', 'a'), 'same');
  assert.equal(nodeMapCanLink([], 'a', 'b'), 'ok');
});

test('nodeMapLinkFar: how far a spot is from a link\'s line, its ends included', () => {
  assert.equal(nodeMapLinkFar(0, 0, 100, 0, 50, 8), 8);
  assert.equal(nodeMapLinkFar(0, 0, 100, 0, 50, -3), 3);
  assert.equal(nodeMapLinkFar(0, 0, 100, 0, 50, 0), 0);
  // Past an end it is the distance to that end, so a link is not chosen from beyond its node.
  assert.equal(nodeMapLinkFar(0, 0, 100, 0, 106, 8), 10);
  assert.equal(nodeMapLinkFar(0, 0, 100, 0, -3, 4), 5);
  // A line with no length is a point.
  assert.equal(nodeMapLinkFar(10, 10, 10, 10, 13, 14), 5);
  assert.ok(Math.abs(nodeMapLinkFar(0, 0, 100, 100, 100, 0) - Math.SQRT2 * 50) < 1e-9);
});

test('nodeMapLinksOf and nodeMapNextLink: Shift L goes through a node\'s links in the order given, and round again', () => {
  assert.deepEqual(nodeMapLinksOf(LINKS, 'a'), [0, 2]);
  assert.deepEqual(nodeMapLinksOf(LINKS, 'b'), [0, 1]);
  assert.deepEqual(nodeMapLinksOf(LINKS, 'e'), [], 'a link from a node to itself is none');
  assert.deepEqual(nodeMapLinksOf(LINKS, 'z'), []);
  assert.equal(nodeMapNextLink([0, 2]), 0);
  assert.equal(nodeMapNextLink([0, 2], 0), 2);
  assert.equal(nodeMapNextLink([0, 2], 2), 0);
  assert.equal(nodeMapNextLink([0, 2], 1), 0, 'a link chosen at another node: the first of this one');
  assert.equal(nodeMapNextLink([], 0), -1);
});

test('nodeMapLinkKey: L, Shift L, Delete and Backspace, and none of them is a key the map had', () => {
  assert.equal(nodeMapLinkKey('l'), 'link');
  assert.equal(nodeMapLinkKey('L'), 'link', 'Caps Lock');
  assert.equal(nodeMapLinkKey('L', true), 'links');
  assert.equal(nodeMapLinkKey('l', true), 'links');
  assert.equal(nodeMapLinkKey('Delete'), 'unlink');
  assert.equal(nodeMapLinkKey('Backspace'), 'unlink');
  assert.equal(nodeMapLinkKey('f'), null);
  assert.equal(nodeMapLinkKey('Enter'), null);
  ['l', 'L', 'Delete', 'Backspace'].forEach((key) => {
    assert.equal(nodeMapKey(key), null, `${key} is not open, zoom, fit or leave`);
    assert.equal(nodeMapMove(key, 0, [0, 10], [0, 0], 2), null, `${key} moves nothing`);
    assert.ok(!['f', 'F', ' '].includes(key));
  });
});

test('nodeMapLinkSaid: every step is said, names the nodes, and no line ends with dots', () => {
  const base: NodeMapLinkSaid = { what: 'from', from: 'Birch', to: 'Elm', at: 0, count: 0, by: 'key' };
  assert.equal(nodeMapLinkSaid(base), 'Linking from Birch. Arrow keys choose a node, Enter links, Escape cancels');
  assert.equal(nodeMapLinkSaid({ ...base, what: 'to' }), 'Link Birch to Elm');
  assert.equal(nodeMapLinkSaid({ ...base, what: 'linked' }), 'Linked Birch to Elm');
  assert.equal(nodeMapLinkSaid({ ...base, what: 'already' }), 'Birch is already linked to Elm');
  assert.equal(nodeMapLinkSaid({ ...base, what: 'same' }), 'Birch is where the link starts. Choose another node');
  assert.equal(nodeMapLinkSaid({ ...base, what: 'cancelled' }), 'Link cancelled');
  assert.equal(nodeMapLinkSaid({ ...base, what: 'picked', at: 2, count: 3 }), 'Link from Birch to Elm, 2 of 3. Delete removes it');
  assert.equal(nodeMapLinkSaid({ ...base, what: 'picked', by: 'pointer' }), 'Link from Birch to Elm. Delete removes it');
  assert.equal(nodeMapLinkSaid({ ...base, what: 'unlinked' }), 'Removed the link from Birch to Elm');
  assert.equal(nodeMapLinkSaid({ ...base, what: 'none' }), 'Birch has no links');
  (['from', 'to', 'linked', 'same', 'already', 'cancelled', 'picked', 'unlinked', 'none'] as const).forEach((what) => assert.ok(!/\.\.\.|\u2026|\.$/.test(nodeMapLinkSaid({ ...base, what }))));
});

test('nodeMapLinkKeys and nodeMapHints: the keys for links are named only on a map that has them', () => {
  assert.equal(nodeMapLinkKeys(), '');
  assert.ok(nodeMapLinkKeys({ linkHandles: true }).startsWith('L starts a link'));
  assert.ok(!nodeMapLinkKeys({ linkHandles: true }).includes('Shift L'));
  assert.ok(nodeMapLinkKeys({ unlink: true }).startsWith('Shift L'));
  assert.ok(nodeMapLinkKeys({ linkHandles: true, unlink: true }).includes('Delete removes it'));
  const plain = nodeMapHints();
  assert.ok(!plain.some((hint) => hint.keys.includes('L')));
  const both = nodeMapHints({ linkHandles: true, unlink: true });
  assert.deepEqual(both.filter((hint) => !plain.some((each) => each.label === hint.label)), [{ keys: ['L'], label: 'Link' }, { keys: ['Shift', 'L'], label: 'Choose Link' }, { keys: ['Del'], label: 'Remove Link' }]);
  assert.deepEqual(both[both.length - 1], { keys: ['Esc'], label: 'Back' }, 'Esc stays last');
  assert.deepEqual(nodeMapHints({ linkHandles: true }).filter((hint) => hint.keys.includes('L')), [{ keys: ['L'], label: 'Link' }]);
  both.forEach((hint) => assert.ok(!/\.\.\.|\u2026/.test(hint.label)));
});

test('nodeMapFitPads: a number is every side\'s; a number a side leaves 16 at the sides left out; a side is never more than a quarter of the map along it', () => {
  assert.deepEqual(nodeMapFitPads(undefined, 800, 600), { left: 16, right: 16, top: 16, bottom: 16 });
  assert.deepEqual(nodeMapFitPads(null, 800, 600), { left: 16, right: 16, top: 16, bottom: 16 });
  assert.deepEqual(nodeMapFitPads(32, 800, 600), { left: 32, right: 32, top: 32, bottom: 32 });
  // A number is as before: nodeMapFitPad's, every side.
  [0, 16, 48, 64, 500, -8, Number.NaN].forEach((pad) => { const one = nodeMapFitPad(pad, 320, 200); assert.deepEqual(nodeMapFitPads(pad, 320, 200), { left: one, right: one, top: one, bottom: one }); });
  assert.deepEqual(nodeMapFitPads({ top: 72, bottom: 72 }, 1408, 480), { left: 16, right: 16, top: 72, bottom: 72 });
  assert.deepEqual(nodeMapFitPads({ top: 72 }, 1408, 480), { left: 16, right: 16, top: 72, bottom: 16 });
  assert.deepEqual(nodeMapFitPads({ left: 48, right: 0 }, 1408, 480), { left: 48, right: 0, top: 16, bottom: 16 });
  assert.deepEqual(nodeMapFitPads({}, 1408, 480), { left: 16, right: 16, top: 16, bottom: 16 });
  assert.deepEqual(nodeMapFitPads({ top: -4, left: Number.NaN }, 1408, 480), { left: 16, right: 16, top: 16, bottom: 16 });
  // A quarter of the map along the side: top and bottom by its height, left and right by its width.
  assert.deepEqual(nodeMapFitPads({ top: 200, bottom: 200, left: 200 }, 400, 240), { left: 100, right: 16, top: 60, bottom: 60 });
  // Before the map has a size, as given.
  assert.deepEqual(nodeMapFitPads({ top: 72 }), { left: 16, right: 16, top: 72, bottom: 16 });
});

test('Fit with a padding a side: what is drawn keeps that much at each side and sits in the middle of the room left', () => {
  const x = [-150, 0, 150, -150, 0, 150];
  const y = [-60, -60, -60, 60, 60, 60];
  const extent = () => [4, 4, 4, 4] as const;
  const fit = (pads: Parameters<typeof nodeMapFitPads>[0], width: number, height: number) => {
    const keep = nodeMapFitPads(pads, width, height);
    const view = nodeMapFitTight(x, y, 6, width, height, extent, 8, keep);
    const sx = x.map((v) => v * view.scale + view.x); const sy = y.map((v) => v * view.scale + view.y);
    return { view, keep, left: Math.min(...sx) - 4, right: width - Math.max(...sx) - 4, top: Math.min(...sy) - 4, bottom: height - Math.max(...sy) - 4 };
  };
  const even = fit(undefined, 1408, 360);
  const both = fit({ top: 72, bottom: 72 }, 1408, 360);
  assert.ok(Math.abs(both.top - 72) < 0.5 && Math.abs(both.bottom - 72) < 0.5, `top ${both.top}, bottom ${both.bottom}`);
  assert.ok(both.left >= 16 && both.right >= 16);
  assert.ok(both.view.scale < even.view.scale, 'less room: further out');
  const top = fit({ top: 72 }, 1408, 360);
  assert.ok(Math.abs(top.top - 72) < 0.5 && Math.abs(top.bottom - 16) < 0.5, `top ${top.top}, bottom ${top.bottom}`);
  const side = fit({ left: 48, right: 32 }, 400, 800);
  assert.ok(Math.abs(side.left - 48) < 0.5 && Math.abs(side.right - 32) < 0.5, `left ${side.left}, right ${side.right}`);
});

test('a link\'s three states are three steps in every theme: at rest the strong border, under the pointer the muted text, pressed the text', async () => {
  const root = [process.cwd(), path.resolve(__dirname, '../../..'), path.resolve(__dirname, '../..')].find((dir) => fs.existsSync(path.join(dir, 'tools/contrast.mjs'))) as string;
  const { contrast } = await (new Function('p', 'return import(p)'))(`file://${path.join(root, 'tools/contrast.mjs')}`);
  const dir = path.join(root, 'src/themes');
  const themes = fs.readdirSync(dir).filter((f) => f.endsWith('.json') && !['roles.json', 'look.json'].includes(f)).map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
  assert.ok(themes.length >= 9);
  themes.forEach((theme) => {
    const c = theme.colors;
    const rest = contrast(c['border-strong'], c.bg);
    const over = contrast(c['text-muted'], c.bg);
    const down = contrast(c.text, c.bg);
    assert.ok(rest >= 3, `${theme.id}: at rest ${rest.toFixed(2)}`);
    assert.ok(over > rest, `${theme.id}: under the pointer ${over.toFixed(2)} is a step up from ${rest.toFixed(2)}`);
    assert.ok(down > over, `${theme.id}: pressed ${down.toFixed(2)} is a step up from ${over.toFixed(2)}`);
  });
});
