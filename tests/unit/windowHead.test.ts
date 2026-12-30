// A window's head (Modal's and Sheet's metrics.json): its title, how tall the row is, and how far its Close reaches
// over it. The one copy the stylesheet and React Native both read.
import test from 'node:test';
import assert from 'node:assert/strict';
import modal from '../../src/components/Modal/metrics.json';
import sheet from '../../src/components/Sheet/metrics.json';
import button from '../../src/components/Button/metrics.json';
import nativeModal from '../../native/src/shared/modalMetrics.json';
import nativeSheet from '../../native/src/shared/sheetMetrics.json';

const STEPS = [4, 8, 12, 16, 24, 32, 48];
const WINDOWS = { Modal: modal, Sheet: sheet };

for (const [name, m] of Object.entries(WINDOWS)) {
  test(`${name}: its title is Title level 3 (18) on a 24 line`, () => {
    assert.equal(m.titleSize, 18);
    assert.equal(m.titleLine, 24);
  });

  test(`${name}: its head is as tall as its title's line, not as its Close`, () => {
    assert.equal(m.headHeight, m.titleLine);
    assert.ok(m.headHeight < button.sizes.medium.height);
  });

  test(`${name}: its Close's square is centred on the title's line, reaching a spacing step over and under it`, () => {
    assert.equal(m.closeOverhang, (button.sizes.medium.height - m.titleLine) / 2);
    assert.equal(m.closeOverhang, 8);
    assert.ok(STEPS.includes(m.closeOverhang));
  });
}

test('a Modal and a Sheet have the same head', () => {
  const head = (m: typeof modal | typeof sheet) => [m.titleSize, m.titleLine, m.headHeight, m.closeOverhang];
  assert.deepEqual(head(modal), head(sheet));
});

test('the Close does not reach past the window: its overhang is no more than the room over the head', () => {
  // A Modal: its padding. A Sheet from the side: its padding; from the foot: the handle's room.
  assert.ok(modal.closeOverhang <= modal.padding);
  assert.ok(sheet.closeOverhang <= sheet.sidePadding);
  assert.ok(sheet.closeOverhang <= sheet.handleBelow);
  // Under it, the Close ends no lower than what the window holds starts.
  assert.ok(modal.closeOverhang <= modal.headBelow);
  assert.ok(sheet.closeOverhang <= sheet.headBelow);
});

test('the older names are kept, with their numbers', () => {
  assert.deepEqual([modal.headBelow, modal.headBelowWide, modal.padding, modal.paddingWide], [16, 16, 16, 16]);
  assert.deepEqual([sheet.headBelow, sheet.headGap, sheet.handleBelow, sheet.paddingX], [8, 8, 16, 16]);
  assert.equal(sheet.close.size, 'medium');
  assert.equal(sheet.close.flush, 'end');
});

test('React Native reads the same numbers (its copies)', () => {
  assert.deepEqual(nativeModal, modal);
  assert.deepEqual(nativeSheet, sheet);
});
