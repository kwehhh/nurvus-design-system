// A popup that opens from a button, kept inside the window: the React and the Respawn Dropdown and Select both call
// this as they open (no React here). The numbers are src/popupFit.ts, Tooltip's own shift and flip.
import { popupWidth, popupShift, popupSide, popupRoom } from './popupFit';

export { POPUP_PADDING, POPUP_GAP, POPUP_MIN_ROOM, popupWidth, popupShift, popupSide, popupRoom } from './popupFit';
export type { PopupSide } from './popupFit';

const px = (n: number): string => `${n}px`;

/**
 * Places `popup` for where its button is now: its side (`data-side`: bottom, or top where under the button has no
 * room and above has more), its shift along the window's width (`--popup-shift-x`), and, only where it would still
 * pass the window, its width (`--popup-width`) and its height (`--popup-room`, with `data-cut` so it scrolls). `root`
 * is the part's wrapper, whose box is its button's; its `data-align` says which edge the popup hangs from. The popup
 * is in the page while closed (hidden), so this is called before it shows: it never opens in the wrong place.
 */
export function placePopup(root: HTMLElement | null, popup: HTMLElement | null): void {
  if (!root || !popup || typeof window === 'undefined') return;
  const view = document.documentElement;
  const windowWidth = view.clientWidth || window.innerWidth;
  const windowHeight = view.clientHeight || window.innerHeight;
  // As it is by itself first: what the last opening set is taken off.
  popup.style.removeProperty('--popup-width');
  popup.style.removeProperty('--popup-room');
  popup.removeAttribute('data-cut');
  const wide = popupWidth(popup.offsetWidth, windowWidth);
  if (wide !== null) popup.style.setProperty('--popup-width', px(wide));
  const button = root.getBoundingClientRect();
  const align = root.getAttribute('data-align') === 'end' ? 'end' : 'start';
  const shift = popupShift(button.left, button.right, popup.offsetWidth, windowWidth, align);
  // Whole px, rounded towards the inside, so a button at half a px never leaves the popup half a px past the padding.
  const whole = shift < 0 ? Math.floor(shift) : Math.ceil(shift);
  if (whole) popup.style.setProperty('--popup-shift-x', px(whole)); else popup.style.removeProperty('--popup-shift-x');
  const height = popup.offsetHeight;
  const side = popupSide(button.top, button.bottom, height, windowHeight);
  popup.setAttribute('data-side', side);
  const room = popupRoom(side, button.top, button.bottom, height, windowHeight);
  if (room !== null) { popup.style.setProperty('--popup-room', px(Math.floor(room))); popup.setAttribute('data-cut', ''); }
}

/**
 * Keeps an open popup placed while the window changes size. Returns the function that stops it.
 */
export function followWindow(root: HTMLElement | null, popup: HTMLElement | null): () => void {
  if (typeof window === 'undefined') return () => {};
  const place = () => placePopup(root, popup);
  window.addEventListener('resize', place);
  return () => window.removeEventListener('resize', place);
}
