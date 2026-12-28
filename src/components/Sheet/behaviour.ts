// What a Sheet does when it opens, shared by the React and the Respawn Sheet
// (no React here): the page behind stops scrolling, focus moves into the
// sheet; and when it closes, both come back. It is every
// modal's (src/dialog.ts, modalOpened), so a Sheet and a Modal share one
// scroll lock.

import motion from '../../styles/motion.json';

// markScrolled: the line where its rows are cut, once it has scrolled (every window's that scrolls under a head).
export { modalOpened as sheetOpened, markScrolled } from '../../dialog';

/** The swipe's numbers (motion.json, sheet: the one copy React Native reads too). */
export const SHEET_DRAG = motion.sheet.drag;
/** How long it takes to rise, drop away or settle back (motion.json, sheet.move.ms). */
export const SHEET_MOVE_MS = motion.sheet.move.ms;

/**
 * Tells when a sheet that was just hidden has finished dropping away: after its move (the end of its transform's
 * transition, or its time and a little if that never comes), at once when the system asks for less motion (there is
 * no move). Once. Returns how to call it off (the sheet was shown again first).
 */
export function sheetClosed(sheet: HTMLElement, done: () => void): () => void {
  const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let over = false;
  const end = (event?: Event) => {
    if (over || (event && (event.target !== sheet || (event as TransitionEvent).propertyName !== 'transform'))) return;
    over = true;
    sheet.removeEventListener('transitionend', end);
    clearTimeout(timer);
    done();
  };
  const timer = setTimeout(() => end(), still ? 0 : SHEET_MOVE_MS + 50);
  if (!still) sheet.addEventListener('transitionend', end);
  return () => { over = true; sheet.removeEventListener('transitionend', end); clearTimeout(timer); };
}

/** Where it goes, let go `at` px down (`speed` px/ms, down is more), in a sheet `height` tall: close, or settle back. */
export const sheetLetGo = (at: number, speed: number, height: number): boolean => {
  const far = at > Math.min(height * SHEET_DRAG.closeFraction, SHEET_DRAG.closePx);
  return speed > SHEET_DRAG.flickSpeed || (far && speed > -SHEET_DRAG.flickSpeed);
};

/** How far it moves for a pull of `pull` px (down is more): all of it down; up, a fifth, at most 8 (it never grows). */
export const sheetFollow = (pull: number): number => (pull >= 0 ? pull : Math.max(-SHEET_DRAG.resistPx, pull * SHEET_DRAG.resist));

/**
 * A press that can't start a swipe: a control that drags or edits text on its own, and anything the app marks as
 * dragged by itself with data-own-drag (a canvas drawn on, a row moved by its grip), or that the browser drags.
 */
const OWN_DRAG = 'input[type="range"], textarea, select, [contenteditable=""], [contenteditable="true"], [draggable="true"], [data-own-drag]';

interface Swipe {
  id: number;
  type: string;
  sheet: HTMLElement;
  scrim: HTMLElement | null;
  fromBody: boolean;
  x: number;
  y: number;
  claimed: boolean;
  height: number;
  at: number;
  samples: { at: number; t: number }[];
}

/**
 * Swipe down to close, as a big window on a phone (an opened note) is expected to, on
 * the sheet's portal, for the React and the Respawn Sheet alike. A bottom sheet follows a finger, pen or mouse dragged
 * down from its handle or title; and a finger or pen from what it holds, once that is scrolled to its top (a mouse
 * selects text there, and a list that has scrolled scrolls back up first). It starts after 8px down, so a tap and a
 * sideways or upward move are left alone. Let go past a quarter of its height or 96px (the lesser), or flicked down,
 * it slides away and calls `close` (onClose: as Esc and the dimmed page, the app sets visible to false); if the app
 * keeps it open, it settles back. Short of that it settles back. The dimmed page lightens as it goes down. The motion
 * is the sheet's own CSS transition, so with less motion asked for it jumps. A sheet beside the page doesn't move.
 * Returns what takes it off.
 */
export function sheetDrag(portal: HTMLElement, close: () => void): () => void {
  let swipe: Swipe | null = null;

  const put = (s: Swipe, at: number) => {
    s.at = at;
    s.sheet.style.transform = `translateY(${at}px)`;
    if (s.scrim) s.scrim.style.opacity = String(Math.max(0, 1 - Math.max(0, at) / s.height));
  };
  // Hand the sheet back to its CSS: its place and the dim follow data-visible again, on its own transition.
  const release = (s: Swipe) => {
    s.sheet.style.transition = '';
    s.sheet.style.transform = '';
    s.sheet.removeAttribute('data-dragging');
    if (s.scrim) { s.scrim.style.transition = ''; s.scrim.style.opacity = ''; }
  };
  // A press ends a drag that moved: the click that follows is not a press on what it started on.
  const swallowClick = () => {
    const stop = (event: Event) => { event.stopPropagation(); event.preventDefault(); };
    portal.addEventListener('click', stop, { capture: true, once: true });
    setTimeout(() => portal.removeEventListener('click', stop, { capture: true }), 0);
  };

  const down = (event: PointerEvent) => {
    if (swipe || portal.getAttribute('data-visible') !== 'true' || portal.getAttribute('data-side') === 'right') return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const target = event.target as Element;
    const sheet = target.closest('.sheet') as HTMLElement | null;
    if (!sheet || !portal.contains(sheet) || target.closest('.sheet-footer') || target.closest(OWN_DRAG)) return;
    const body = target.closest('.sheet-body') as HTMLElement | null;
    if (body) {
      if (event.pointerType === 'mouse') return;
      // At its top, and nothing inside it scrolled down either (a list in it that scrolls on its own).
      for (let el: Element | null = target; el && el !== sheet; el = el.parentElement) if (el.scrollTop > 0) return;
    } else if (target.closest('a, button, input, label, [tabindex]:not(.sheet)')) return;
    swipe = { id: event.pointerId, type: event.pointerType, sheet, scrim: portal.querySelector('.sheet-scrim'), fromBody: !!body, x: event.clientX, y: event.clientY, claimed: false, height: 1, at: 0, samples: [] };
  };

  const move = (event: PointerEvent) => {
    const s = swipe;
    if (!s || event.pointerId !== s.id) return;
    if (!s.sheet.isConnected) { swipe = null; return; }
    const dy = event.clientY - s.y;
    const dx = event.clientX - s.x;
    if (!s.claimed) {
      if (Math.abs(dy) < SHEET_DRAG.startPx && Math.abs(dx) < SHEET_DRAG.startPx) return;
      // Down, more than sideways: a swipe; by its handle or title, up too (it gives a little). Anything else is a scroll,
      // a slider, a sideways move: not ours.
      if (!(Math.abs(dy) > Math.abs(dx) && (dy > 0 || !s.fromBody))) { swipe = null; return; }
      s.claimed = true;
      s.height = Math.max(1, s.sheet.getBoundingClientRect().height);
      s.y += Math.sign(dy) * SHEET_DRAG.startPx; // follow from here, so it doesn't jump by the 8
      s.sheet.setAttribute('data-dragging', 'true');
      s.sheet.style.transition = 'none';
      if (s.scrim) s.scrim.style.transition = 'none';
      try { s.sheet.setPointerCapture(event.pointerId); } catch { /* the pointer is gone */ }
      window.getSelection?.()?.removeAllRanges();
    }
    const at = sheetFollow(event.clientY - s.y);
    put(s, at);
    const t = event.timeStamp || performance.now();
    s.samples.push({ at, t });
    while (s.samples.length > 2 && t - s.samples[0].t > SHEET_DRAG.flickWindowMs) s.samples.shift();
  };

  const up = (event: PointerEvent, cancelled: boolean) => {
    const s = swipe;
    if (!s || event.pointerId !== s.id) return;
    swipe = null;
    if (!s.claimed) return;
    swallowClick();
    const first = s.samples[0];
    const last = s.samples[s.samples.length - 1];
    const speed = first && last && last.t > first.t ? (last.at - first.at) / (last.t - first.t) : 0;
    if (cancelled || !sheetLetGo(s.at, speed, s.height)) { release(s); return; }
    // Away, from where the finger left it, on the sheet's own transition; then onClose.
    s.sheet.removeAttribute('data-dragging');
    s.sheet.style.transition = '';
    s.sheet.style.transform = 'translateY(100%)';
    if (s.scrim) { s.scrim.style.transition = ''; s.scrim.style.opacity = '0'; }
    close();
    // Once the motion is over: shut, its CSS holds it where it is; kept open by the app, it settles back.
    setTimeout(() => release(s), SHEET_MOVE_MS + 50);
  };

  // A finger's move at the top of what it holds would scroll it (or bounce the page on iOS): a swipe takes it instead.
  const touchMove = (event: TouchEvent) => {
    const s = swipe;
    if (!s || s.type === 'mouse') return;
    const touch = event.touches[0];
    if (s.claimed || !s.fromBody || (touch && touch.clientY > s.y)) { if (event.cancelable) event.preventDefault(); }
  };

  const onDown = (event: Event) => down(event as PointerEvent);
  const onMove = (event: Event) => move(event as PointerEvent);
  const onUp = (event: Event) => up(event as PointerEvent, false);
  const onCancel = (event: Event) => up(event as PointerEvent, true);
  portal.addEventListener('pointerdown', onDown);
  portal.addEventListener('pointermove', onMove);
  portal.addEventListener('pointerup', onUp);
  portal.addEventListener('pointercancel', onCancel);
  portal.addEventListener('touchmove', touchMove, { passive: false });
  return () => {
    portal.removeEventListener('pointerdown', onDown);
    portal.removeEventListener('pointermove', onMove);
    portal.removeEventListener('pointerup', onUp);
    portal.removeEventListener('pointercancel', onCancel);
    portal.removeEventListener('touchmove', touchMove);
    swipe = null;
  };
}
