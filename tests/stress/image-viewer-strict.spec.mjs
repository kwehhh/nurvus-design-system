// ImageViewer inside React's StrictMode, as an app's dev server runs it (React 18's development build runs every effect
// twice on mount): opened from a picture on the page (openFrom), one copy of the picture flies, not two, and closing
// gives focus back to the picture that was pressed. The same page without StrictMode is the comparison: both must
// agree. Before the fix StrictMode made two copies fly at once, and focus went to the page.
import { test, expect } from '../support/test.mjs';

async function openAndClose(page, query) {
  await page.goto(`/pages/image-viewer-strict.html${query}`);
  const opener = page.locator('#open');
  // By the keyboard: Safari gives a button no focus on a click, so there would be nothing to give focus back to.
  await opener.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Strict' })).toBeVisible();
  await page.waitForTimeout(900); // the opening has run: 0.28 s, and the frames it waits for the picture's size
  const ghosts = await page.evaluate(() => window.ghosts);
  const focusInside = await page.evaluate(() => !!document.activeElement?.closest('.image-viewer'));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(600);
  const back = await page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName);
  const left = await page.evaluate(() => document.querySelectorAll('.image-viewer-ghost, .image-viewer[data-leaving]').length);
  return { ghosts, focusInside, back, left };
}

test('StrictMode: one copy of the picture flies, and focus returns to the picture pressed', async ({ page }) => {
  const strict = await openAndClose(page, '');
  expect(strict.ghosts.most, 'copies of the picture in flight at once').toBe(1);
  expect(strict.focusInside, 'focus is in the viewer while it is open').toBe(true);
  expect(strict.back, 'focus after Esc').toBe('open');
  expect(strict.left, 'nothing left over the page').toBe(0);
});

test('without StrictMode the same page does the same (the comparison)', async ({ page }) => {
  const plain = await openAndClose(page, '?no-strict');
  expect(plain.ghosts.most).toBe(1);
  expect(plain.back).toBe('open');
  expect(plain.left).toBe(0);
});
