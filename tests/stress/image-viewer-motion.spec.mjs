// ImageViewer, the huge pictures moved as a person does: zoomed in and out (the wheel; on a phone the buttons),
// panned at 100%, the window resized; nothing waits over BUDGET. And no huge picture is drawn many times smaller
// without a layer of its own. Each has a twin that must fail: the page held up on purpose during the motion (none of
// these has an old, slow way to put back that fails reliably: with the lighter copy off, zooming waited 51–59 ms in a
// Chrome window, 19–104 ms in WebKit, not at all in Firefox), and a huge picture put on the page small, for the audit.
import { test, expect, watchFrames, note, holdUpOnce, hugeShownSmall, BUDGET } from '../support/test.mjs';
import { BIG } from '../support/pictures.mjs';

async function openReady(page, picture) {
  await page.goto(`/pages/image-viewer.html?pictures=${picture}&open`);
  await expect(page.locator('.image-viewer-stage')).toHaveAttribute('data-light-ready', /.*/);
  await page.waitForTimeout(500);
}

const middle = async (page) => {
  const s = await page.locator('.image-viewer-stage').boundingBox();
  return { x: s.x + s.width / 2, y: s.y + s.height / 2 };
};

/** In 10 steps and out 10: the wheel at the middle, or on a phone the Zoom in and out buttons (till greyed out: 800%, Fit). */
async function zoomInAndOut(page, phone) {
  const m = await middle(page);
  await page.mouse.move(m.x, m.y);
  for (const [dy, name] of [[-120, 'Zoom in'], [120, 'Zoom out']]) {
    for (let i = 0; i < 10; i += 1) {
      if (phone) {
        const button = page.getByRole('button', { name, exact: true });
        if (!(await button.isEnabled())) break;
        await button.click();
      } else await page.mouse.wheel(0, dy);
      await page.waitForTimeout(40);
    }
    await page.waitForTimeout(500);
  }
}

/** At 100%: dragged about for a second, 60 moves. */
async function panAt100(page) {
  const field = page.getByLabel('Zoom percent');
  await field.fill('100');
  await field.press('Enter');
  await page.waitForTimeout(600);
  const m = await middle(page);
  await page.mouse.move(m.x, m.y);
  await page.mouse.down();
  for (let i = 0; i < 60; i += 1) {
    await page.mouse.move(m.x + Math.sin(i / 10) * 300, m.y - i * 5);
    await page.waitForTimeout(16);
  }
  await page.mouse.up();
  await page.waitForTimeout(400);
}

/** The window made smaller and bigger, 5 times (a desk window dragged by its corner). */
async function resizeWindow(page) {
  for (const [width, height] of [[1200, 760], [900, 700], [1440, 820], [700, 900], [1440, 820]]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(150);
  }
}

const MOTIONS = {
  'zoomed in and out': { run: (page, phone) => zoomInAndOut(page, phone), event: (phone) => (phone ? 'click' : 'wheel') },
  'panned at 100%': { run: (page) => panAt100(page), event: () => 'pointermove' },
  'its window resized': { run: (page) => resizeWindow(page), event: () => 'resize', desk: true },
};

for (const [what, motion] of Object.entries(MOTIONS)) {
  for (const picture of Object.keys(BIG)) {
    test(`${picture} ${what}: no frame or timer waits over ${BUDGET} ms`, async ({ page, isMobile, browserName }, info) => {
      test.skip(!!motion.desk && isMobile, 'a phone has no window to resize');
      // Known, 22 Dec 2026 (3 runs of 3): WebKit waits panning a huge picture at 100% (97–173 ms), zooming the desk
      // page with the wheel (59–66 ms) and, as an iPhone, zooming in to 800% with the buttons (118–136 ms): parts of the
      // full picture drawn for the first time. With the wait on opening one, to be found out.
      const known = what === 'panned at 100%' || (what === 'zoomed in and out' && (picture === 'desk-page' || isMobile));
      test.fail(browserName === 'webkit' && known, 'WebKit waits drawing parts of a huge picture: known, being found out');
      await openReady(page, picture);
      const stop = await watchFrames(page);
      await motion.run(page, isMobile);
      const t = await stop();
      note(info, 'longest', `frame ${t.frame} ms, timer ${t.timer} ms, ${t.frames} frames`);
      expect(t.frame).toBeLessThanOrEqual(BUDGET);
      expect(t.timer).toBeLessThanOrEqual(BUDGET);
    });
  }
  test(`calibration: ${what} with the page held up 120 ms on purpose, the check sees it`, async ({ page, isMobile }, info) => {
    test.skip(!!motion.desk && isMobile, 'a phone has no window to resize');
    await openReady(page, 'phone-page');
    const stop = await watchFrames(page);
    await holdUpOnce(page, motion.event(isMobile), 3, 120);
    await motion.run(page, isMobile);
    const t = await stop();
    note(info, 'longest', `frame ${t.frame} ms, timer ${t.timer} ms`);
    expect(t.frame).toBeGreaterThan(100);
  });
}

for (const picture of Object.keys(BIG)) {
  test(`${picture}: no huge picture drawn 8× smaller without a layer of its own, at Fit or zoomed to 25%`, async ({ page }) => {
    await openReady(page, picture);
    expect(await hugeShownSmall(page), 'at Fit').toEqual([]);
    const field = page.getByLabel('Zoom percent');
    await field.fill('25');
    await field.press('Enter');
    await page.waitForTimeout(800);
    expect(await hugeShownSmall(page), 'at 25%').toEqual([]);
  });
}

test('calibration: a huge picture put on the page small, the audit finds it', async ({ page }) => {
  await openReady(page, 'phone-page');
  await page.evaluate(() => { const i = new Image(); i.src = '/pictures/phone-page.png'; i.style.cssText = 'position:fixed;left:0;top:0;height:300px'; document.body.append(i); return i.decode(); });
  expect(await hugeShownSmall(page)).toHaveLength(1);
});
