// What a Sheet does when it opens, shared by the React and the Respawn Sheet
// (no React here): the page behind stops scrolling, focus moves into the
// sheet; and when it closes, both come back. Since 19 Dec 2026 it is every
// modal's (src/dialog.ts, modalOpened), so a Sheet and a Modal share one
// scroll lock.

export { modalOpened as sheetOpened } from '../../dialog';

/**
 * On its body's scroll: says whether it has scrolled (data-scrolled), so the
 * hairline where its rows are cut shows (Sheet.scss; John, 20 Dec 2026,
 * FieldRun's notifications: "YES! C is perfect"). Back at the top it goes.
 */
export const markScrolled = (body: HTMLElement): void => {
  const scrolled = String(body.scrollTop > 0);
  if (body.getAttribute('data-scrolled') !== scrolled) body.setAttribute('data-scrolled', scrolled);
};
