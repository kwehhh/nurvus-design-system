import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PHONE, isPhone, pageFrame, phoneSpace } from '../../src/phone';
import { BREAKPOINTS } from '../../src/breakpoints';
import { CARD_GRID } from '../../src/cardGrid';
import modal from '../../src/components/Modal/metrics.json';
import sheet from '../../src/components/Sheet/metrics.json';

test('a phone is a window under 640, the sm breakpoint, where a Modal and a Sheet turn wide', () => {
  assert.equal(PHONE.below, parseFloat(BREAKPOINTS.sm) * 16);
  assert.equal(modal.wideFrom, PHONE.below);
  assert.equal(sheet.wideFrom, PHONE.below);
  assert.deepEqual([isPhone(320), isPhone(390), isPhone(639), isPhone(640), isPhone(1440)], [true, true, true, false, false]);
  assert.equal(isPhone(NaN), false);
});

test('on a phone a card keeps 8 where a desk keeps 16, and the page\'s frame 16; a desk is as it was', () => {
  assert.deepEqual([phoneSpace(16, 390), phoneSpace(12, 390)], [8, 8]);
  assert.deepEqual([phoneSpace(16, 640), phoneSpace(12, 1440), phoneSpace(16, 1440)], [16, 12, 16]);
  // smaller steps, and the room between sections, are a phone's too
  assert.deepEqual([0, 2, 4, 8, 24, 32, 48].map((n) => phoneSpace(n, 390)), [0, 2, 4, 8, 24, 32, 48]);
  assert.deepEqual([pageFrame(390), pageFrame(640), pageFrame(1440)], [16, 32, 32]);
  assert.equal(PHONE.frame.phone, PHONE.edge);
});

test('the parts hold the same numbers: a grid of cards, a Modal, a Sheet', () => {
  assert.equal(CARD_GRID.compactGap, PHONE.space);
  assert.equal(CARD_GRID.gap, PHONE.deskSpace);
  // a window keeps 16 on a phone: from the screen and inside
  assert.deepEqual([modal.padding, modal.edge, modal.headBelow, modal.footerAbove], [PHONE.edge, PHONE.edge, PHONE.edge, PHONE.edge]);
  // and a desk keeps the same 16: a window is 16 in on every side at every width, so every Wide twin equals its name alone
  assert.deepEqual([modal.paddingWide, modal.edgeWide, modal.headBelowWide, modal.bodyBelowFooterWide], [16, 16, 16, 16]);
  // A window's actions row is framed as the window is: from its hairline to the buttons is the window's own padding,
  // on a phone and on a desk, so the buttons have the same room above them as under them and beside them.
  assert.equal(modal.footerAbove, modal.padding);
  assert.equal(modal.footerAboveWide, modal.paddingWide);
  assert.equal(modal.bodyBelowFooter, PHONE.edge);
  const names = ['paddingX', 'handleBelow', 'bodyBelow', 'bodyBelowFooter', 'footerAbove', 'footerBelow', 'sidePadding'] as const;
  names.forEach((name) => {
    assert.equal(sheet[name], PHONE.edge, name);
    assert.equal(sheet[`${name}Wide`], PHONE.deskSpace, `${name}Wide`);
  });
});
