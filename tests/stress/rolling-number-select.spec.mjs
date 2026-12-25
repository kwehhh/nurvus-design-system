// RollingNumber in a line of words, selected and copied right after it rolls: the copy is the value, "10 selected",
// never the digits drawn over it as well ("109 selected": Safari, which wants -webkit-user-select on them). Checked
// mid-roll, while the old digit is still on its way out.
import { test, expect } from '../support/test.mjs';

async function selectedAfterRoll(page, query) {
  await page.goto(`/pages/rolling-number.html${query}`);
  await page.waitForTimeout(200);
  await page.evaluate(() => {
    window.roll();
    const range = document.createRange();
    range.selectNodeContents(document.getElementById('line'));
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  });
  await page.waitForTimeout(60);
  return page.evaluate(() => ({ text: getSelection().toString().replace(/\s+/g, ' ').trim(), drawn: !!document.querySelector('.rolling-number-drawn') }));
}

test('a selection after a roll copies the value alone', async ({ page, browserName }) => {
  // Chrome's getSelection().toString() reads text that can't be selected too (its copy leaves it out), so it can't tell here.
  test.skip(browserName === 'chromium', 'Chrome reads unselectable text in toString()');
  const got = await selectedAfterRoll(page, '');
  expect(got.drawn, 'the digits are mid-roll').toBe(true);
  expect(got.text).toBe('10 selected');
});

test('the comparison: with the digits selectable in Safari again, the copy holds them too', async ({ page, browserName }) => {
  test.skip(browserName !== 'webkit', 'only Safari needed its own name for user-select');
  const got = await selectedAfterRoll(page, '?old');
  expect(got.text).not.toBe('10 selected');
});
