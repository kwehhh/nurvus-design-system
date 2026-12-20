// What a Sheet does when it opens, shared by the React and the Respawn Sheet
// (no React here): the page behind stops scrolling, focus moves into the
// sheet; and when it closes, both come back. Since 19 Dec 2026 it is every
// modal's (src/dialog.ts, modalOpened), so a Sheet and a Dialog share one
// scroll lock.

export { modalOpened as sheetOpened } from '../../dialog';
