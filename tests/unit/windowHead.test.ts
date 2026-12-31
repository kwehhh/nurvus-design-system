// A window's head (Modal's and Sheet's metrics.json): its title, how tall the row is, how far its Close reaches
// over it, and the room under it. A Panel's title (its metrics.json) is a window's. The one copy the stylesheet and
// React Native both read.
import test from 'node:test';
import assert from 'node:assert/strict';
import modal from '../../src/components/Modal/metrics.json';
import sheet from '../../src/components/Sheet/metrics.json';
import panel from '../../src/components/Panel/metrics.json';
import button from '../../src/components/Button/metrics.json';
import nativeModal from '../../native/src/shared/modalMetrics.json';
import nativeSheet from '../../native/src/shared/sheetMetrics.json';
import nativePanel from '../../native/src/shared/panelMetrics.json';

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
  assert.deepEqual([sheet.headGap, sheet.handleBelow, sheet.paddingX, sheet.paddingTop], [8, 16, 16, 8]);
  assert.equal(sheet.close.size, 'medium');
  assert.equal(sheet.close.flush, 'end');
});

test('a Sheet has as much under its head as a Modal: 16, a spacing step', () => {
  assert.equal(sheet.headBelow, 16);
  assert.equal(sheet.headBelow, modal.headBelow);
  assert.equal(sheet.headBelow, modal.headBelowWide);
  assert.ok(STEPS.includes(sheet.headBelow));
});

test('a Sheet with no head: what it holds is 16 under the handle, the line where it is cut 8 under it', () => {
  // Sheet.scss and the React Native Sheet: the room inside what scrolls is handleBelow less paddingTop.
  const inside = sheet.handleBelow - sheet.paddingTop;
  assert.equal(sheet.handleBelow, 16);
  assert.equal(inside, 8);
  assert.ok(STEPS.includes(inside));
  assert.equal(sheet.handleBelow - inside, sheet.paddingTop);
});

test("a Panel's title is a window's: Title level 3 (18) on a 24 line", () => {
  assert.deepEqual([panel.titleSize, panel.titleLine], [18, 24]);
  assert.deepEqual([panel.titleSize, panel.titleLine], [modal.titleSize, modal.titleLine]);
  assert.deepEqual([panel.titleSize, panel.titleLine], [sheet.titleSize, sheet.titleLine]);
});

test("a Panel keeps 8 under its title, a spacing step, less than a window's head has", () => {
  assert.equal(panel.titleBelow, 8);
  assert.ok(STEPS.includes(panel.titleBelow));
  assert.ok(panel.titleBelow < modal.headBelow);
});

test('React Native reads the same numbers (its copies)', () => {
  assert.deepEqual(nativeModal, modal);
  assert.deepEqual(nativeSheet, sheet);
  assert.deepEqual(nativePanel, panel);
});
