// What a Sheet does when it opens, shared by the React and the Respawn Sheet
// (no React here): the page behind stops scrolling, focus moves into the
// sheet; and when it closes, both come back.

import { focusDialog, restoreFocus } from '../../dialog';

let locks = 0;
let before = '';

/**
 * Call when the sheet opens. Returns what to call when it closes: the page
 * scrolls again (once no other sheet is open) and focus goes back to what
 * had it, usually the button that opened the sheet.
 */
export function sheetOpened(sheet: HTMLElement): () => void {
  const opener = document.activeElement;
  const root = document.documentElement;
  if (locks === 0) {
    before = root.style.overflow;
    root.style.overflow = 'hidden';
  }
  locks += 1;
  focusDialog(sheet);
  return () => {
    locks -= 1;
    if (locks === 0) root.style.overflow = before;
    restoreFocus(opener);
  };
}
