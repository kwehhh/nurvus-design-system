// COPIED by native/build.mjs from NURVUS's src/popupFit.ts, as it is. Do not edit: change src/popupFit.ts, then `npm run copy` in native/.
// Where a popup that opens from a button (Dropdown's menu, Select's list) goes so that it stays inside the window, as
// numbers only (no browser here). It is Tooltip's own shift and flip (src/tooltipFit.ts) with a popup's gap, and one
// rule more, the room: a popup taller than the side it takes is cut to that side's room and scrolls. The React and the
// Respawn parts measure the page and ask these (src/popup.ts); @nurvus/native's Select measures a phone's screen and
// asks the same ones (native/build.mjs copies this file).
import { tooltipShift, tooltipSide } from './tooltipFit';

/** How near a window edge a popup may come, in px (the padding of its collisions; Tooltip's is the same). */
export const POPUP_PADDING = 8;

/** The gap between a button and its popup, in px (Dropdown.scss and Select.scss: `--space--4`). */
export const POPUP_GAP = 4;

/** The least height a popup is cut to, in px: about three rows, so a list in a very short window can still be read. */
export const POPUP_MIN_ROOM = 120;

export type PopupSide = 'bottom' | 'top';

/**
 * The widest a popup may be, in px, where it is wider than the window less `padding` at each side; null where it fits.
 */
export const popupWidth = (width: number, windowWidth: number, padding: number = POPUP_PADDING): number | null => (
  width > windowWidth - padding * 2 ? Math.max(0, windowWidth - padding * 2) : null
);

/**
 * Shift: how far a popup moves along the window's width, in px, so both its ends stay `padding` inside. It hangs from
 * its button's start edge (`left`), or ends at its end edge (`right`) with `align` 'end'.
 */
export const popupShift = (
  left: number, right: number, width: number, windowWidth: number, align: 'start' | 'end' = 'start', padding: number = POPUP_PADDING,
): number => tooltipShift(align === 'end' ? right - width : left, width, windowWidth, padding);

/**
 * Flip: the side a popup takes. Under its button, unless it would pass the foot of the window (less `padding`) and
 * there is more room above. `top` and `bottom` are the button's, `height` the popup's.
 */
export const popupSide = (
  top: number, bottom: number, height: number, windowHeight: number, gap: number = POPUP_GAP, padding: number = POPUP_PADDING,
): PopupSide => tooltipSide('bottom', top, bottom, height, windowHeight, gap, padding);

/**
 * Room: the tallest a popup may be on the side it took, in px, where it is taller than that side's room (never under
 * POPUP_MIN_ROOM); null where it fits as it is.
 */
export const popupRoom = (
  side: PopupSide, top: number, bottom: number, height: number, windowHeight: number, gap: number = POPUP_GAP, padding: number = POPUP_PADDING,
): number | null => {
  const room = side === 'top' ? top - gap - padding : windowHeight - bottom - gap - padding;
  return height > room ? Math.max(room, POPUP_MIN_ROOM) : null;
};
