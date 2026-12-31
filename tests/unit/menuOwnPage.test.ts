// Menu's ownPageOpens (src/menuState.ts): a section's own page, the one its title links to, opens it by default; with
// ownPageOpens false only a page inside it does. The copy React Native reads is the same file.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { menuGroups, menuOpenState, ownPageCounts } from '../../src/menuState';

const sections = [
  { id: 'start', title: 'Get Started', href: '#/', items: [{ label: 'React', href: '#/react' }] },
  { id: 'parts', title: 'Parts', items: [{ label: 'Button', href: '#/button' }, { id: 'over', label: 'Overlays', href: '#/over', items: [{ label: 'Modal', href: '#/modal' }] }] },
];

test('by default a section\'s own page opens it, as a page inside it does', () => {
  assert.deepEqual(menuOpenState(sections, '#/', false), { start: true, parts: false, over: false });
  assert.deepEqual(menuOpenState(sections, '#/react', false), { start: true, parts: false, over: false });
  assert.deepEqual(menuOpenState(sections, '#/over', false), { start: false, parts: true, over: true });
});

test('ownPageOpens false: on its own page a section stays as defaultOpen says; a page inside it still opens it', () => {
  assert.deepEqual(menuOpenState(sections, '#/', false, false), { start: false, parts: false, over: false });
  assert.deepEqual(menuOpenState(sections, '#/', true, false), { start: true, parts: true, over: true });
  assert.deepEqual(menuOpenState(sections, '#/react', false, false), { start: true, parts: false, over: false });
  // A nested group the same: its own page opens the section it is in, not the group.
  assert.deepEqual(menuOpenState(sections, '#/over', false, false), { start: false, parts: true, over: false });
  assert.deepEqual(menuOpenState(sections, '#/modal', false, false), { start: false, parts: true, over: true });
  assert.deepEqual(menuGroups(sections, '#/', false), [['start', false], ['parts', false], ['over', false]]);
});

test('a map of ids says it for the ones named; a missing id keeps the default', () => {
  assert.deepEqual(menuOpenState(sections, '#/', false, { start: false }), { start: false, parts: false, over: false });
  assert.deepEqual(menuOpenState(sections, '#/over', false, { start: false }), { start: false, parts: true, over: true });
  assert.deepEqual(menuOpenState(sections, '#/over', false, { over: false }), { start: false, parts: true, over: false });
  assert.deepEqual(menuOpenState(sections, '#/', false, { over: false }), { start: true, parts: false, over: false });
  assert.equal(ownPageCounts(undefined, 'start'), true);
  assert.equal(ownPageCounts({ start: false }, 'start'), false);
  assert.equal(ownPageCounts({ start: false }, 'parts'), true);
  assert.equal(ownPageCounts(false, 'parts'), false);
});

test('React Native reads the same rule', () => {
  const read = (f: string) => fs.readFileSync(path.resolve(process.cwd(), f), 'utf8');
  assert.ok(read('native/src/shared/menuState.ts').endsWith(read('src/menuState.ts')));
});
