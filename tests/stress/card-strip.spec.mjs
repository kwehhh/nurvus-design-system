// CardStrip with more cards than fit, in a narrow window: the page stays as wide as the window (the strip slides
// inside itself), the keyboard's one Tab stop moves along every card and each comes into view with its ring whole,
// Delete hands the focus to the next card, and 200 cards never hold the page up. In every engine: how a box that
// scrolls is measured, where a right-to-left one counts from, and what a focus scrolls into view differ between them.
// The comparison lets the list show what passes its edge (no scrolling, the plain row a strip replaces) and expects
// the page to be wider than the window again, so a pass means the check can see it.
import { test, expect, watchFrames, note, BUDGET } from '../support/test.mjs';

const WIDTHS = [320, 390];
const EACH = 168; // a card and the gap after it (metrics.json: 160 + 8)
const GROCERIES = 'count=8&titles=notes';
const ROOM = 40; // an arrow's own room (metrics.json: arrow 32 + arrowGap 8)
// The arrows as they were: over the cards, 4 in, nothing cut for them.
const ARROWS_OVER = '.nurvus.card-strip .card-strip-window { margin-inline: calc(-1 * var(--card-strip-pad)) calc(-1 * var(--card-strip-pad-end)) !important; } .nurvus.card-strip .card-strip-track { margin-inline: 0 !important; } .nurvus.card-strip .card-strip-arrow[data-side="next"] { inset-inline-end: 4px !important; }';
const OLD_WAY = '.nurvus.card-strip .card-strip-track, .nurvus.card-strip .card-strip-window { overflow: visible !important; }';

async function open(page, query, width) {
  if (width) await page.setViewportSize({ width, height: 700 });
  await page.goto(`/pages/card-strip.html?${query}`);
  await page.waitForFunction(() => typeof window.read === 'function' && document.querySelector('.card-strip-track'));
  // The arrows are read a frame after it is drawn.
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  return page.evaluate(() => window.read());
}
const read = (page) => page.evaluate(() => window.read());
const settle = (page) => page.waitForTimeout(250);

test.setTimeout(90_000);

for (const width of WIDTHS) {
  for (const bleed of [0, 16]) {
    test(`${width} wide, bleed ${bleed}: 20 cards leave the page as wide as the window, the first card on the content's line`, async ({ page }) => {
      const at = await open(page, `count=20&bleed=${bleed}`, width);
      expect(at.cards).toBe(20);
      expect(at.page, 'the page is no wider than the window').toBeLessThanOrEqual(at.window);
      expect(at.most, 'the strip slides inside itself').toBeGreaterThan(1000);
      expect(at.card[0], 'a card is 160 wide').toBe(160);
      expect(at.between, '8 between cards').toBe(8);
      expect(at.firstLeft, 'the first card rests on the content line, 16 in').toBe(16);
      // What scrolls reaches 4 past the strip for the ring, or as far as the bleed: to the window's edge with 16.
      expect(at.trackLeft, 'what scrolls starts at the bleed').toBe(bleed === 16 ? 0 : 12);
      expect(at.trackRight).toBe(bleed === 16 ? width : width - 12);
      // Slid to its end, the page is still no wider, and the last card rests 16 from the window's side.
      await page.evaluate(() => { const t = document.querySelector('.card-strip-track'); t.scrollLeft = t.scrollWidth; });
      await settle(page);
      const end = await read(page);
      expect(end.page).toBeLessThanOrEqual(end.window);
      expect(end.slid, 'slid to the end').toBeGreaterThanOrEqual(end.most - 1);
    });
  }

  test(`${width} wide, right to left: the first card is at the right, the page no wider, ← goes on`, async ({ page }) => {
    const at = await open(page, 'count=20&dir=rtl', width);
    expect(at.page).toBeLessThanOrEqual(at.window);
    expect(at.firstRight, 'the first card rests on the content line at the right').toBe(width - 16);
    await page.locator('.card-strip-card').first().focus();
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    expect((await read(page)).focus).toBe(2);
    await page.keyboard.press('ArrowRight');
    expect((await read(page)).focus).toBe(1);
    await page.keyboard.press('End');
    await settle(page);
    const end = await read(page);
    expect(end.focus).toBe(19);
    expect(end.ringWhole, 'the last card is in view with its ring whole').toBe(true);
    expect(end.page).toBeLessThanOrEqual(end.window);
  });
}

test('one Tab stop: the arrow keys reach every card, each comes into view with its ring whole, and they stop at the ends', async ({ page, browserName }) => {
  await open(page, 'count=20&after=1', 390);
  await page.locator('.card-strip-card').first().focus();
  for (let i = 1; i < 20; i += 1) {
    await page.keyboard.press('ArrowRight');
    await page.waitForFunction((n) => window.read().focus === n, i);
    await page.waitForFunction(() => window.read().ringWhole === true);
    expect((await read(page)).stops, 'one Tab stop').toBe(1);
  }
  await page.keyboard.press('ArrowRight');
  expect((await read(page)).focus, '→ stops at the last card').toBe(19);
  await page.keyboard.press('Home');
  await page.waitForFunction(() => window.read().focus === 0 && window.read().ringWhole === true);
  await page.keyboard.press('ArrowLeft');
  expect((await read(page)).focus, '← stops at the first card').toBe(0);
  await page.keyboard.press('Enter');
  expect(await page.evaluate(() => window.opened)).toEqual(['c1']);
  // Tab leaves the cards for what follows them, in one press. (Safari's Tab skips buttons unless its "Press Tab to
  // highlight each item" is on; Option+Tab is its key for every control.)
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  expect((await read(page)).focusId).toBe('add');
});

test('Delete and Backspace: the card goes, the focus takes the card in its place, then what follows the cards', async ({ page }) => {
  await open(page, 'count=3&after=1', 390);
  await page.locator('.card-strip-card').nth(1).focus();
  await page.keyboard.press('Delete');
  await page.waitForFunction(() => window.read().cards === 2 && window.read().focus === 1);
  await page.keyboard.press('Backspace');
  await page.waitForFunction(() => window.read().cards === 1 && window.read().focus === 0);
  await page.keyboard.press('Delete');
  await page.waitForFunction(() => window.read().cards === 0 && window.read().focusId === 'add');
  expect(await page.evaluate(() => window.removed)).toEqual(['c2', 'c3', 'c1']);
  expect((await read(page)).page).toBeLessThanOrEqual(390);
});

test('with a mouse: an arrow only at an end that has more, and a press slides whole cards', async ({ page, isMobile }) => {
  test.skip(!!isMobile, 'a finger slides the cards: no arrows are drawn');
  const at = await open(page, 'count=20');
  expect(at.arrows).toBe('- next');
  expect(at.covered, 'no card\'s words under Next').toBe(0);
  expect(at.firstLeft, 'the first card still on the content\'s line').toBe(16);
  await page.locator('.card-strip-arrow[data-side="next"] button').click();
  await page.waitForFunction(() => window.read().arrows === 'previous next');
  await page.waitForTimeout(900);
  const on = await read(page);
  expect(on.slid, 'slid by whole cards').toBeGreaterThan(0);
  // A card rests beside Previous, clear of its room: 40 further in than the content's line.
  expect((on.slid + ROOM) % EACH, 'a card rests beside the arrow').toBe(0);
  expect(on.covered, 'no card\'s words under an arrow').toBe(0);
  expect(on.arrowsOwn, 'an arrow\'s middle is the arrow\'s').toBe(true);
  expect(on.page).toBeLessThanOrEqual(on.window);
  await page.locator('.card-strip-arrow[data-side="previous"] button').click();
  await page.waitForFunction(() => window.read().arrows === '- next');
  // Cards that fit: neither arrow.
  expect((await open(page, 'count=3')).arrows).toBe('- -');
});

test('under a finger: no arrows', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'a mouse has the arrows');
  expect((await open(page, 'count=20')).arrows).toBe('- -');
});

test('200 cards: the keys from one end to the other and back never hold the page up', async ({ page }, info) => {
  await open(page, 'count=200', 390);
  await page.locator('.card-strip-card').first().focus();
  await page.waitForTimeout(300);
  const stop = await watchFrames(page);
  for (let i = 0; i < 40; i += 1) await page.keyboard.press('ArrowRight');
  await page.keyboard.press('End');
  await page.waitForFunction(() => window.read().focus === 199);
  for (let i = 0; i < 20; i += 1) await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Home');
  await page.waitForFunction(() => window.read().focus === 0);
  await page.waitForTimeout(300);
  const seen = await stop();
  note(info, 'measured', `longest: frame ${seen.frame} ms, timer ${seen.timer} ms, over ${seen.frames} frames`);
  expect(seen.timer, 'the page\'s own code is never held up').toBeLessThanOrEqual(BUDGET);
  expect((await read(page)).page).toBeLessThanOrEqual(390);
});

test('the comparison: a row that shows what passes its edge (the old way) makes the page wider than the window', async ({ page }, info) => {
  await page.addInitScript((css) => {
    const add = () => { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); };
    if (document.head) add(); else document.addEventListener('DOMContentLoaded', add);
  }, OLD_WAY);
  const at = await open(page, 'count=20', 390);
  expect(at.page, 'wider than the window, as a plain row is').toBeGreaterThan(at.window + 1000);
  note(info, 'measured', `page ${at.page} wide in a window of ${at.window}`);
});

// Round two (from WordMe.sh's linked notes): the arrows in room of their own, a control that stays, a card's own menu,
// and a press that never slides the row.

test('with a mouse: the arrows never cover a card\'s words, at the start, in the middle and at the end, at three widths', async ({ page, isMobile }) => {
  test.skip(!!isMobile, 'a finger slides the cards: no arrows are drawn');
  for (const width of [320, 700, 1440]) {
    for (const query of ['count=20', 'count=20&bleed=16', 'count=20&dir=rtl', 'count=20&menu=1&pinned=1']) {
      let at = await open(page, query, width);
      expect(at.covered, `${width} ${query}: at the start`).toBe(0);
      expect(at.arrowsOwn).toBe(true);
      for (const far of [300, 1000, 99999]) {
        await page.evaluate((x) => { const t = document.querySelector('.card-strip-track'); t.scrollLeft = getComputedStyle(t).direction === 'rtl' ? -x : x; }, far);
        await settle(page);
        await page.waitForTimeout(200);
        at = await read(page);
        expect(at.covered, `${width} ${query}: slid ${at.slid}`).toBe(0);
        expect(at.arrowsOwn, `${width} ${query}: slid ${at.slid}`).toBe(true);
        expect(at.page).toBeLessThanOrEqual(at.window);
      }
      expect(at.arrows, 'at the end only Previous').toBe('previous -');
    }
  }
});

test('the comparison: the arrows over the cards (the old way) cover a card\'s words', async ({ page, isMobile }, info) => {
  test.skip(!!isMobile, 'a finger slides the cards: no arrows are drawn');
  await page.addInitScript((css) => {
    const add = () => { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); };
    if (document.head) add(); else document.addEventListener('DOMContentLoaded', add);
  }, ARROWS_OVER);
  const at = await open(page, GROCERIES, 640);
  expect(at.covered, 'words under the arrow, as they were').toBeGreaterThan(0);
  note(info, 'measured', `${at.covered} lines of words under an arrow`);
});

test('the fourth card, "Groceries", cut by the row\'s end: Next stands beside it, not over its title', async ({ page, isMobile }) => {
  test.skip(!!isMobile, 'a finger slides the cards: no arrows are drawn');
  // WordMe.sh's linked notes as they were seen: four cards and more, the fourth cut, the arrow over its words.
  const at = await open(page, GROCERIES, 640);
  const look = await page.evaluate(() => {
    const card = document.querySelectorAll('.card-strip-card')[3];
    const title = card.querySelector('.card-strip-title');
    const pane = document.querySelector('.card-strip-window').getBoundingClientRect();
    const arrow = document.querySelector('.card-strip-arrow[data-side="next"] button').getBoundingClientRect();
    const t = title.getBoundingClientRect();
    return { title: title.textContent, cardLeft: card.getBoundingClientRect().left, cardRight: card.getBoundingClientRect().right, titleLeft: t.left, cut: pane.right, arrowLeft: arrow.left, arrowRight: arrow.right };
  });
  expect(look.title).toBe('Groceries');
  expect(look.cardLeft, 'the card starts in view').toBeLessThan(look.cut);
  expect(look.cardRight, 'and is cut by the row\'s end').toBeGreaterThan(look.cut);
  expect(look.titleLeft, 'its title starts in view').toBeLessThan(look.cut);
  expect(look.arrowLeft - look.cut, 'the arrow is 4 past where the cards are cut').toBe(4);
  expect(look.arrowRight, 'on the strip\'s own edge').toBe(640 - 16);
  expect(at.covered, 'nothing of a card under the arrow').toBe(0);
  expect(at.arrowsOwn).toBe(true);
});

for (const width of [320, 390, 1440]) {
  test(`${width} wide: the control that stays is in view from one end to the other, never over a card, and the page no wider`, async ({ page }) => {
    for (const bleed of [0, 16]) {
      let at = await open(page, `count=20&pinned=1&menu=1&bleed=${bleed}`, width);
      // Beside the cards while they keep a whole card and 32 of the next (200), else under them.
      expect(at.pinned).toBe(width === 320 ? 'under' : 'beside');
      expect(at.firstLeft, 'the first card on the content\'s line').toBe(16);
      expect(at.card[0], 'a card is still 160 wide').toBe(160);
      const first = at.pin;
      if (at.pinned === 'beside') {
        expect(at.pin[2], 'at the strip\'s end').toBe(width - 16);
        expect(at.pin[0] - at.seen[1], 'the cards are cut 4 before it, or before the arrow beside it').toBeGreaterThanOrEqual(4);
        expect(at.seen[1] - at.firstLeft, 'the cards keep 200').toBeGreaterThanOrEqual(200);
      } else {
        expect(at.pin[0], 'under the cards, on the content\'s line').toBe(16);
        expect(at.pin[1] - at.cardBox[3], '8 under the cards').toBe(8);
        expect(at.cardBox[2] - at.cardBox[0] + 120, 'one whole card and 120 of the next, as with no control').toBe(280);
      }
      for (const far of [200, 1500, 99999]) {
        await page.evaluate((x) => { document.querySelector('.card-strip-track').scrollLeft = x; }, far);
        await settle(page);
        at = await read(page);
        expect(at.pin, `slid ${at.slid}: it has not moved`).toEqual(first);
        expect(at.pinInView).toBe(true);
        expect(at.covered, `slid ${at.slid}: no words under it`).toBe(0);
        expect(at.page).toBeLessThanOrEqual(at.window);
      }
      expect(at.slid, 'slid to the end').toBeGreaterThanOrEqual(at.most - 1);
    }
    // An icon alone leaves the cards their room at 320 too: beside.
    expect((await open(page, 'count=20&pinned=icon', width)).pinned).toBe('beside');
  });
}

test('a card\'s menu: beside the card\'s button, one Tab stop, → reaches it, ↓ opens it, Escape gives the focus back', async ({ page, browserName }) => {
  const at = await open(page, 'count=6&menu=1&pinned=1', 700);
  expect(at.nested, 'no button inside a button').toBe(0);
  expect(at.mores).toBe(6);
  expect(at.allStops, 'one Tab stop among cards and menu buttons').toBe(1);
  // The card's words stop 4 before the button; the button is 32, 4 from the card's end.
  expect(at.moreBox[2] - at.moreBox[0]).toBe(32);
  expect(at.cardBox[2] - at.moreBox[2], '4 from the card\'s end').toBe(4);
  expect(at.moreBox[0] - at.titleRight, 'the words 4 before it').toBeGreaterThanOrEqual(4);
  expect(at.covered).toBe(0);
  await page.locator('.card-strip-card').first().focus();
  await page.keyboard.press('ArrowRight');
  let now = await read(page);
  expect([now.focus, now.focusMore], '→ from a card: its menu button').toEqual([-1, 0]);
  expect(now.focusText).toBe('More, Card 1');
  expect(now.allStops).toBe(1);
  await page.keyboard.press('ArrowRight');
  now = await read(page);
  expect([now.focus, now.focusMore], '→ again: the next card').toEqual([1, -1]);
  await page.keyboard.press('ArrowLeft');
  expect((await read(page)).focusMore, '← : back to the menu button').toBe(0);
  await page.keyboard.press('End');
  expect((await read(page)).focus, 'End: the last card').toBe(5);
  await page.keyboard.press('ArrowRight');
  expect((await read(page)).focusMore, '→ : its menu button, the last stop').toBe(5);
  await page.keyboard.press('ArrowRight');
  expect((await read(page)).focusMore, '→ stops there').toBe(5);
  await page.keyboard.press('Home');
  expect((await read(page)).focus, 'Home: the first card').toBe(0);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowDown');
  await page.waitForFunction(() => window.read().menuOpen);
  now = await read(page);
  expect(now.menuItems).toEqual(['Move Earlier', 'Move Later', 'Remove']);
  // A choice that can't be made is skipped: the first card can't move earlier.
  expect(now.focusText, 'the focus in the menu').toMatch(/Move (Earlier|Later)/);
  expect(now.menuWhole, 'whole in the window').toBe(true);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !window.read().menuOpen);
  expect((await read(page)).focusText, 'Escape: back on its button').toBe('More, Card 1');
  // Tab leaves the cards for the control that stays, in one press.
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  expect((await read(page)).focusId).toBe('pin');
});

test('a card\'s menu moves and removes: the focus follows the card, then takes the one in its place', async ({ page }) => {
  await open(page, 'count=4&menu=1', 700);
  const choose = async (card, name) => {
    await page.locator('.card-strip-more button').nth(card).focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.read().menuOpen);
    await page.getByRole('menuitem', { name }).click();
    await page.waitForFunction(() => !window.read().menuOpen);
    await page.waitForTimeout(150);
    return read(page);
  };
  let now = await choose(1, 'Move Later');
  expect(now.order).toBe('Card 1 Card 3 Card 2 Card 4');
  expect(now.focusText, 'the focus on the same card\'s menu button, where it is now').toBe('More, Card 2');
  expect(now.allStops).toBe(1);
  now = await choose(2, 'Move Earlier');
  expect(now.order).toBe('Card 1 Card 2 Card 3 Card 4');
  expect(now.focusText).toBe('More, Card 2');
  now = await choose(1, 'Remove');
  expect(now.order).toBe('Card 1 Card 3 Card 4');
  expect(now.focus, 'the card that took its place').toBe(1);
  // Delete on a menu button removes its card too.
  await page.keyboard.press('ArrowRight');
  expect((await read(page)).focusText).toBe('More, Card 3');
  await page.keyboard.press('Delete');
  await page.waitForFunction(() => window.read().cards === 2 && window.read().focus === 1);
  expect(await page.evaluate(() => [window.acted, window.removed])).toEqual([['later:c2', 'earlier:c2', 'remove:c2'], ['c3']]);
});

for (const width of [320, 1440]) {
  test(`${width} wide: an open menu is whole in the window though its home cuts what passes it, and a press elsewhere closes it`, async ({ page, isMobile }) => {
    // The strip's home is 90 tall and cuts (as a Modal's body or a card with round corners does): the menu is taller.
    for (const which of [0, 'last']) {
      await open(page, 'count=20&menu=1&pinned=1&box=1&bleed=16', width);
      if (which === 'last') { await page.evaluate(() => { const t = document.querySelector('.card-strip-track'); t.scrollLeft = t.scrollWidth; }); await settle(page); await page.waitForTimeout(200); }
      const button = which === 'last' ? page.locator('.card-strip-more button').last() : page.locator('.card-strip-more button').first();
      if (isMobile) await button.tap(); else await button.click();
      await page.waitForFunction(() => window.read().menuOpen);
      await page.waitForTimeout(300);
      const at = await read(page);
      expect(at.menuWhole, `${which}: whole, and nothing over its corners`).toBe(true);
      expect(at.menuBox[3], 'it reaches past its home\'s foot').toBeGreaterThan(106);
      expect(at.menuBox[0]).toBeGreaterThanOrEqual(8);
      expect(at.menuBox[2]).toBeLessThanOrEqual(width - 8);
      expect(at.page).toBeLessThanOrEqual(at.window);
      if (isMobile) await page.touchscreen.tap(width / 2, 400); else await page.mouse.click(width / 2, 400);
      await page.waitForFunction(() => !window.read().menuOpen);
    }
  });
}

test('under a finger: a card\'s menu button takes a press 44 across, and never its neighbour\'s', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'a mouse presses the 32 that is drawn');
  await open(page, 'count=6&menu=1');
  const hit = await page.evaluate(() => {
    const b = document.querySelector('.card-strip-more button');
    const r = b.getBoundingClientRect();
    const x = r.left + r.width / 2; const y = r.top + r.height / 2;
    const own = (dx, dy) => { const at = document.elementFromPoint(x + dx, y + dy); return !!at && b.contains(at); };
    const next = document.querySelectorAll('.card-strip-card')[1].getBoundingClientRect();
    return { size: [r.width, r.height], reach: [own(-21, 0), own(21, 0), own(0, -21), own(0, 21)], past: [own(-23, 0), own(23, 0), own(0, -23), own(0, 23)], toNext: next.left - (x + 22) };
  });
  expect(hit.size).toEqual([32, 32]);
  expect(hit.reach, '21 from its middle on every side is the button').toEqual([true, true, true, true]);
  expect(hit.past, '23 from its middle is not').toEqual([false, false, false, false]);
  expect(hit.toNext, 'its reach stops short of the next card').toBeGreaterThan(0);
});

test('a press never slides the row: a control after the cards that is cut by the edge is pressed, then given the focus back', async ({ page, isMobile }) => {
  // 724 wide under a finger: the control after four cards shows 24 of itself at the row's end.
  test.skip(!isMobile, 'with a mouse the control is in the Next arrow\'s room until the row is slid');
  await open(page, 'count=4&after=1', 724);
  const box = await page.evaluate(() => { const a = document.getElementById('add').getBoundingClientRect(); const t = document.querySelector('.card-strip-track').getBoundingClientRect(); return { left: a.left, right: a.right, y: a.top + a.height / 2, edge: t.right }; });
  expect(box.left, 'it starts in view').toBeLessThan(box.edge);
  expect(box.right, 'and is cut by the edge').toBeGreaterThan(box.edge);
  await page.touchscreen.tap(box.left + 8, box.y);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => window.pressed)).toEqual(['add']);
  expect((await read(page)).slid, 'the press did not slide the row').toBe(0);
  // What a window that closes does: the focus handed back to the control that opened it.
  await page.evaluate(() => { const a = document.getElementById('add'); a.blur(); a.focus(); });
  await page.waitForTimeout(500);
  expect((await read(page)).slid, 'nor did the focus coming back').toBe(0);
});

test('the keyboard still brings a control after the cards into view', async ({ page, browserName }) => {
  await open(page, 'count=20&after=1', 390);
  await page.locator('.card-strip-card').first().focus();
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  await page.waitForTimeout(500);
  const at = await read(page);
  expect(at.focusId).toBe('add');
  expect(at.slid, 'slid to the end').toBeGreaterThanOrEqual(at.most - 1);
});

test('one action is a button on the card: with a mouse it shows on the card pointed at or focused, and does it in one press', async ({ page, isMobile }) => {
  test.skip(!!isMobile, 'under a finger it always shows');
  let at = await open(page, 'count=4&menu=one', 900);
  expect(at.nested, 'no button inside a button').toBe(0);
  expect(at.mores).toBe(4);
  expect(at.moreShown, 'none drawn at rest').toBe(0);
  expect(at.menuItems, 'no menu to open').toEqual([]);
  expect(at.cardBox[2] - at.moreBox[2], '4 from the card\'s end').toBe(4);
  expect(at.moreBox[0] - at.titleRight, 'the title ends 4 before it, shown or not').toBeGreaterThanOrEqual(4);
  await page.locator('.card-strip-card').nth(1).hover();
  await page.waitForFunction(() => window.read().moreShown === 1);
  await page.locator('.card-strip-more button').nth(1).hover();
  await page.waitForFunction(() => window.read().tips.join() === 'Remove');
  expect((await read(page)).covered, 'shown, it covers no words').toBe(0);
  await page.mouse.move(450, 500);
  await page.waitForFunction(() => window.read().moreShown === 0);
  // The keyboard: the focus on a card shows its button; → reaches it; Enter does it.
  await page.locator('.card-strip-card').first().focus();
  await page.waitForFunction(() => window.read().moreShown === 1);
  await page.keyboard.press('ArrowRight');
  at = await read(page);
  expect(at.focusText).toBe('Remove, Card 1');
  expect(at.allStops).toBe(1);
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.read().cards === 3 && window.read().focus === 0);
  expect((await read(page)).order).toBe('Card 2 Card 3 Card 4');
  // A press with the mouse.
  await page.locator('.card-strip-card').nth(2).hover();
  await page.locator('.card-strip-more button').nth(2).click();
  await page.waitForFunction(() => window.read().cards === 2);
  expect(await page.evaluate(() => window.acted)).toEqual(['remove:c1', 'remove:c4']);
  expect(await page.evaluate(() => window.opened), 'the card itself was never opened').toEqual([]);
});

test('under a finger: one action always shows, takes a press 44 across, and removes its card', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'with a mouse it shows on the card pointed at');
  const at = await open(page, 'count=4&menu=one');
  expect(at.moreShown, 'every card shows its button').toBe(4);
  expect(at.covered).toBe(0);
  const reach = await page.evaluate(() => {
    const b = document.querySelector('.card-strip-more button');
    const r = b.getBoundingClientRect();
    const x = r.left + r.width / 2; const y = r.top + r.height / 2;
    const own = (dx, dy) => { const el = document.elementFromPoint(x + dx, y + dy); return !!el && b.contains(el); };
    return [own(-21, 0), own(21, 0), own(0, -21), own(0, 21)];
  });
  expect(reach).toEqual([true, true, true, true]);
  await page.locator('.card-strip-more button').nth(1).tap();
  await page.waitForFunction(() => window.read().cards === 3);
  expect(await page.evaluate(() => [window.acted, window.opened])).toEqual([['remove:c2'], []]);
});

// Round three: `position`, the caption that says where the person is among the cards ("3 of 20"), and onPosition. In
// both twins: the Respawn strip, and with ?react the React one.
const TWINS = [['Respawn', ''], ['React', '&react']];
const slideTo = (page, x) => page.evaluate((to) => { const t = document.querySelector('.card-strip-track'); t.scrollLeft = getComputedStyle(t).direction === 'rtl' ? -to : to; }, x);
const repeats = (pairs) => pairs.filter((pair, i) => i > 0 && pair[0] === pairs[i - 1][0] && pair[1] === pairs[i - 1][1]).length;
const says = (page, words) => page.waitForFunction((w) => window.read().position === w, words);

for (const [twin, react] of TWINS) {
  test(`position, ${twin}: off unless asked for, and nothing of it is in the strip`, async ({ page }) => {
    for (const query of ['count=20', 'count=20&pinned=1&menu=1', 'count=0']) {
      if (react && query.includes('menu')) continue; // the page's menus are the Respawn strip's
      await page.setViewportSize({ width: 700, height: 700 });
      await page.goto(`/pages/card-strip.html?${query}${react}`);
      await page.waitForFunction(() => typeof window.read === 'function' && document.querySelector('.card-strip-track'));
      await settle(page);
      const at = await page.evaluate(() => ({ html: document.querySelector('.card-strip').outerHTML, positions: window.positions }));
      expect(at.html, query).not.toMatch(/card-strip-position|data-position/);
      expect(at.positions).toEqual([]);
    }
  });

  for (const dir of ['', '&dir=rtl']) {
    test(`position, ${twin}${dir ? ', right to left' : ''}: "1 of 20" at rest, "20 of 20" at the end, never back a card on the way, and no pair told twice`, async ({ page }, info) => {
      let at = await open(page, `count=20&position=1${dir}${react}`, 390);
      expect(at.position).toBe('1 of 20');
      expect(at.positions).toEqual([[0, 20]]);
      const first = at.positionBox;
      const seen = [1];
      for (let to = EACH; to < at.most + EACH; to += EACH) {
        await slideTo(page, to);
        await settle(page);
        at = await read(page);
        seen.push(Number(at.position.split(' ')[0]));
        expect(at.position).toMatch(/^\d+ of 20$/);
        expect([at.positionBox[1], at.positionBox[3]], 'the caption does not move as the cards slide').toEqual([first[1], first[3]]);
        expect(dir ? at.positionBox[0] : at.positionBox[2], 'nor does its end edge').toBe(dir ? first[0] : first[2]);
      }
      expect(at.slid, 'slid to the end').toBeGreaterThanOrEqual(at.most - 1);
      expect(at.position).toBe('20 of 20');
      expect(seen.every((n, i) => i === 0 || n >= seen[i - 1]), `never back: ${seen.join(' ')}`).toBe(true);
      expect(at.positions[at.positions.length - 1]).toEqual([19, 20]);
      expect(repeats(at.positions), 'no pair told twice running').toBe(0);
      expect(at.positions.every((pair, i) => i === 0 || pair[0] > at.positions[i - 1][0]), 'each pair told is further on').toBe(true);
      expect(at.page).toBeLessThanOrEqual(at.window);
      // And back to the start.
      await slideTo(page, 0);
      await says(page, '1 of 20');
      note(info, 'measured', `at each place the row rests on the way: ${seen.join(' ')}`);
    });
  }

  test(`position, ${twin}: it follows the keyboard's focus, and says where the row is slid once the focus has left`, async ({ page }) => {
    await open(page, `count=20&position=1${react}`, 700);
    await page.locator('.card-strip-card').first().focus();
    for (let i = 2; i <= 4; i += 1) { await page.keyboard.press('ArrowRight'); await says(page, `${i} of 20`); }
    await page.keyboard.press('ArrowLeft');
    await says(page, '3 of 20');
    await page.keyboard.press('End');
    await says(page, '20 of 20');
    await page.keyboard.press('Home');
    await says(page, '1 of 20');
    await page.keyboard.press('ArrowRight');
    await says(page, '2 of 20');
    // The focus gone: the row is at its start, so the first card.
    await page.evaluate(() => document.activeElement.blur());
    await says(page, '1 of 20');
    const at = await read(page);
    expect(at.positions.map((pair) => pair[0])).toEqual([0, 1, 2, 3, 2, 19, 0, 1, 0]);
    expect(repeats(at.positions)).toBe(0);
    // Right to left: ← goes on.
    await open(page, `count=20&position=1&dir=rtl${react}`, 700);
    await page.locator('.card-strip-card').first().focus();
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await says(page, '3 of 20');
  });

  test(`position, ${twin}: onPosition with no caption, and as cards go: the pair when either number changes, never with no cards`, async ({ page }) => {
    let at = await open(page, `count=20&position=tell${react}`, 700);
    expect(at.position, 'no caption').toBe(null);
    expect(at.marked).toBe(false);
    expect(at.positions).toEqual([[0, 20]]);
    await slideTo(page, 99999);
    await page.waitForFunction(() => window.positions.length > 1 && window.positions[window.positions.length - 1][0] === 19);
    // Three cards: the second takes the focus and is removed, then the next, then the last.
    await open(page, `count=3&position=1${react}`, 700);
    // (It is told a frame after each change: the next key waits for that.)
    const told = (n) => page.waitForFunction((count) => window.positions.length === count, n);
    await page.locator('.card-strip-card').nth(1).focus();
    await says(page, '2 of 3');
    await told(2);
    await page.keyboard.press('Delete');
    await page.waitForFunction(() => window.read().cards === 2 && window.read().focus === 1);
    await says(page, '2 of 2');
    await told(3);
    await page.keyboard.press('Delete');
    await page.waitForFunction(() => window.read().cards === 1 && window.read().focus === 0);
    await says(page, '1 of 1');
    await told(4);
    await page.keyboard.press('Delete');
    await page.waitForFunction(() => window.read().cards === 0);
    await settle(page);
    at = await read(page);
    expect(at.position, 'no cards, no caption').toBe(null);
    expect(at.marked).toBe(false);
    expect(at.positions).toEqual([[0, 3], [1, 3], [1, 2], [0, 1]]);
  });

  test(`position, ${twin}: the caption is as wide at every place of one figure, a figure more is added at its start, and it is a muted caption a screen reader is not told`, async ({ page }, info) => {
    let at = await open(page, `count=20&position=1${react}`, 700);
    expect(at.positionLook).toEqual({ size: '14px', line: '20px', figures: 'tabular-nums', hidden: 'true', muted: true, live: 0, moves: '0s none' });
    await page.locator('.card-strip-card').first().focus();
    const widths = [at.positionWidth];
    const ends = [at.positionBox[2]];
    for (let i = 2; i <= 10; i += 1) {
      await page.keyboard.press('ArrowRight');
      await says(page, `${i} of 20`);
      at = await read(page);
      widths.push(at.positionWidth);
      ends.push(at.positionBox[2]);
    }
    expect(new Set(widths.slice(0, 9)).size, `"1 of 20" to "9 of 20": ${widths.join(' ')}`).toBe(1);
    expect(widths[9], '"10 of 20" is a figure wider').toBeGreaterThan(widths[8]);
    expect(new Set(ends).size, 'its end edge never moves').toBe(1);
    note(info, 'measured', `the caption's width at 1 to 10 of 20: ${widths.join(' ')}`);
  });

  test(`position, ${twin}: the cards, the arrows and the control that stays are where they are without it; the caption 8 under the cards, at their end`, async ({ page }, info) => {
    const told = [];
    for (const width of [320, 700, 1440]) {
      for (const query of ['count=20', 'count=20&bleed=16', 'count=20&dir=rtl', 'count=3', 'count=20&after=1', 'count=20&pinned=1', 'count=20&pinned=1&bleed=16', 'count=20&pinned=1&dir=rtl', 'count=20&pinned=icon']) {
        const why = `${width} ${query}`;
        const bare = await open(page, `${query}${react}`, width);
        const at = await open(page, `${query}&position=1${react}`, width);
        const rtl = query.includes('rtl');
        expect(at.boxes, `${why}: every box where it was`).toEqual(bare.boxes);
        expect(at.pinned).toBe(bare.pinned);
        expect(at.arrows).toBe(bare.arrows);
        expect(at.position).toBe(`1 of ${at.cards}`);
        expect(at.page, why).toBeLessThanOrEqual(at.window);
        const [left, top, right, bottom] = at.positionBox;
        const end = rtl ? left : right;
        expect(bottom - top, `${why}: one line of 20`).toBe(20);
        expect([at.rootBox[0], at.rootBox[1], at.rootBox[2]], `${why}: the strip's own box starts where it did`).toEqual([bare.rootBox[0], bare.rootBox[1], bare.rootBox[2]]);
        if (at.pinned === 'under') {
          // On the control's own line, 8 under the cards: at its end, and centred on the control.
          expect(at.boxes.pin[1] - at.boxes.cards[0][3], `${why}: the control 8 under the cards`).toBe(8);
          expect(Math.abs((top + bottom) / 2 - (at.boxes.pin[1] + at.boxes.pin[3]) / 2), `${why}: on the control's line`).toBeLessThanOrEqual(0.5);
          expect(end, `${why}: at the strip's end`).toBe(rtl ? at.rootBox[0] : at.rootBox[2]);
          expect(rtl ? at.boxes.pin[0] - right : left - at.boxes.pin[2], `${why}: clear of the control`).toBeGreaterThanOrEqual(8);
          expect(at.rootBox[3], `${why}: the strip is no taller`).toBe(bare.rootBox[3]);
        } else {
          expect(top - at.boxes.cards[0][3], `${why}: 8 under the cards`).toBe(8);
          expect(end, `${why}: at the cards' end edge`).toBe(rtl ? at.boxes.view[0] : at.boxes.view[2]);
          expect(at.rootBox[3] - bare.rootBox[3], `${why}: the strip is 28 taller (8 and a line of 20)`).toBe(28);
          if (!at.pinned) expect(end, `${why}: which is the strip's`).toBe(rtl ? at.rootBox[0] : at.rootBox[2]);
          else expect(Math.round(((rtl ? end - at.boxes.pin[2] : at.boxes.pin[0] - end)) * 100) / 100, `${why}: 8 before the control that stays`).toBe(8);
        }
        if (query === 'count=20' || query.includes('pinned=1&bleed')) told.push(`${why}: ${at.pinned || 'no control'}, caption ${at.positionBox.join(' ')}, first card ${at.boxes.cards[0].join(' ')}`);
      }
    }
    note(info, 'measured', told.join('; '));
  });

  test(`position, ${twin}: 200 cards walked end to end with the caption on, the place told at each and the page not held up`, async ({ page }, info) => {
    await open(page, `count=200&position=1${react}`, 390);
    await page.locator('.card-strip-card').first().focus();
    await page.waitForTimeout(300);
    const stop = await watchFrames(page);
    for (let i = 0; i < 40; i += 1) await page.keyboard.press('ArrowRight');
    await page.keyboard.press('End');
    await says(page, '200 of 200');
    for (let i = 0; i < 20; i += 1) await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Home');
    await says(page, '1 of 200');
    await page.waitForTimeout(300);
    const seen = await stop();
    note(info, 'measured', `longest: frame ${seen.frame} ms, timer ${seen.timer} ms, over ${seen.frames} frames`);
    // The React strip draws its 200 cards again at each key, with the caption or without: its time is noted, and
    // the Respawn strip's is held to the budget, as it is without the caption.
    if (!react) expect(seen.timer, 'the page\'s own code is never held up').toBeLessThanOrEqual(BUDGET);
    expect(repeats((await read(page)).positions)).toBe(0);
  });

  test(`position, ${twin}: the app's own long words go onto more lines, move no card and never widen the page`, async ({ page }) => {
    for (const query of ['count=20', 'count=20&pinned=1']) {
      const bare = await open(page, `${query}${react}`, 320);
      const at = await open(page, `${query}&position=1&words=own${react}`, 320);
      expect(at.position).toBe('Linked note 1, which is one of the 20 notes that are linked to the note that is open now');
      expect(at.boxes).toEqual(bare.boxes);
      expect(at.positionBox[3] - at.positionBox[1], 'more than one line').toBeGreaterThan(20);
      expect(at.positionBox[0]).toBeGreaterThanOrEqual(at.rootBox[0]);
      expect(at.positionBox[2]).toBeLessThanOrEqual(at.rootBox[2]);
      expect(at.page).toBeLessThanOrEqual(at.window);
    }
  });
}
