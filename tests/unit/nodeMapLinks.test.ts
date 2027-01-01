// NodeMap's rules for links made and taken away by hand (linkHandles, onLink, onUnlink), and for a Fit padding given
// a side at a time (fitPadding). Sums only: what the stage draws and hears from them is in tests/stress.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  NODE_MAP, nodeMapFitPad, nodeMapFitPads, nodeMapFitTight, nodeMapHandles, nodeMapHandleAt, nodeMapLinked, nodeMapCanLink, nodeMapLinkFar, nodeMapLinksOf, nodeMapNextLink,
  nodeMapLinkKey, nodeMapKey, nodeMapMove, nodeMapLinkSaid, nodeMapLinkKeys, nodeMapHints,
} from '../../src/nodeMap';
import type { NodeMapLinkSaid } from '../../src/nodeMap';

const SPACING = [4, 8, 12, 16, 24, 32, 48];
const LINKS = [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'a', to: 'd' }, { from: 'e', to: 'e' }];

test('the link handles\' numbers are on the scale: 8 drawn, 12 under the pointer, 12 out, a 24 target; a link answers within 8 (12 under a finger); the button is 24 with a cross of 8', () => {
  [NODE_MAP.handle, NODE_MAP.handleOver, NODE_MAP.handleOut, NODE_MAP.handleReach, NODE_MAP.linkReach, NODE_MAP.linkReachTouch, NODE_MAP.unlink, NODE_MAP.unlinkIcon].forEach((length) => assert.ok(SPACING.includes(length), `${length}`));
  assert.equal(NODE_MAP.handle, 8);
  assert.ok(2 * NODE_MAP.handleReach >= 24, 'a finger target of 24 at the least');
  assert.ok(NODE_MAP.unlink >= 24);
  // The target reaches back to the node's edge and no further: the pointer crosses from the node to the handle without a gap.
  assert.equal(NODE_MAP.handleOut - NODE_MAP.handleReach, 0);
  // Clear of the keyboard's ring, which ends ringOut + ring out from the edge.
  assert.ok(NODE_MAP.handleOut - NODE_MAP.handleOver / 2 >= NODE_MAP.ringOut + NODE_MAP.ring);
  assert.equal(NODE_MAP.linkGrow, 2);
});

test('nodeMapHandles: one at the middle of each side, 12 out from the edge; two for a dot, four for a card', () => {
  const card = nodeMapHandles(100, 50, 40, 12);
  assert.deepEqual(card, [{ side: 'left', x: 48, y: 50 }, { side: 'right', x: 152, y: 50 }, { side: 'top', x: 100, y: 26 }, { side: 'bottom', x: 100, y: 74 }]);
  const dot = nodeMapHandles(100, 50, 12, 12, 2);
  assert.deepEqual(dot.map((handle) => handle.side), ['left', 'right']);
  assert.deepEqual(dot.map((handle) => handle.x), [76, 124]);
});

test('nodeMapHandleAt: a press within 12 of a handle\'s middle means it, the nearest first', () => {
  const handles = nodeMapHandles(100, 50, 40, 12);
  assert.equal(nodeMapHandleAt(handles, 152, 50), 1);
  assert.equal(nodeMapHandleAt(handles, 152 + 12, 50), 1);
  assert.equal(nodeMapHandleAt(handles, 152 + 12.5, 50), -1);
  assert.equal(nodeMapHandleAt(handles, 100, 30), 2);
  assert.equal(nodeMapHandleAt(handles, 100, 50), -1, 'the node\'s own middle is no handle');
  assert.equal(nodeMapHandleAt([], 0, 0), -1);
  assert.equal(nodeMapHandleAt(handles, 150, 50, 4), 1);
  assert.equal(nodeMapHandleAt(handles, 146, 50, 4), -1);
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
