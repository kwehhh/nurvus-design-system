// A bottom Sheet swipes down to close from what it holds. A part marked data-own-drag (a canvas drawn on, a row moved
// by its grip) is dragged by itself: a finger moved down on it never moves or closes the sheet. The comparison: the
// same move on words beside it closes the sheet, so the check would see a swipe.
import { test, expect } from '../support/test.mjs';

async function dragDown(page, selector) {
  const box = await page.locator(selector).boundingBox();
  const x = Math.round(box.x + box.width / 2); const y = Math.round(box.y + 20);
  await page.evaluate(async ([px, py]) => {
    window.finger('pointerdown', px, py);
    for (let d = 10; d <= 300; d += 10) { window.finger('pointermove', px, py + d); await new Promise((r) => setTimeout(r, 8)); }
  }, [x, y]);
  const dragging = await page.evaluate(() => document.querySelector('.sheet').hasAttribute('data-dragging'));
  await page.evaluate(([px, py]) => window.finger('pointerup', px, py + 300), [x, y]);
  await page.waitForTimeout(500);
  return { dragging, closed: await page.evaluate(() => window.swiped) };
}

test.setTimeout(20_000);

test('a finger moved down on a part marked data-own-drag leaves the sheet where it is', async ({ page }) => {
  await page.goto('/pages/sheet-own-drag.html');
  await expect(page.getByRole('dialog', { name: 'Drawing' })).toBeVisible();
  await page.waitForTimeout(500);
  expect(await dragDown(page, '#board')).toEqual({ dragging: false, closed: 0 });
});

test('the comparison: the same move on the words beside it swipes the sheet away', async ({ page }) => {
  await page.goto('/pages/sheet-own-drag.html');
  await page.waitForTimeout(500);
  expect(await dragDown(page, '#words')).toEqual({ dragging: true, closed: 1 });
});
