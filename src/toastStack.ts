// Where each toast sits when several show at once: shared by the React ToastHost and the Respawn one (no React here).
// Two stack, 8 apart, the newest at the front (the foot, nearest where it came from). A third piles them behind the
// newest: each one behind shows 8 above the one in front of it and is drawn 5% smaller, its words hidden, the front and
// two behind in sight. A pointer on the pile, focus in it or a press opens it into the stack.

/** Stacked: 8 between two cards. */
export const TOAST_GAP = 8;
/** From this many, they pile behind the newest. */
export const TOAST_PILES_FROM = 3;
/** Piled: how much of each one behind shows above the one in front of it. */
export const TOAST_PEEK = 8;
/** Piled: each one behind is drawn this much smaller. */
export const TOAST_SHRINK = 0.05;
/** Piled: the front and two behind are in sight; more wait unseen until it opens. */
export const TOAST_LAYERS = 3;
/** A card's height before it is measured: one line of words beside a 32 mark, 8 above and below, and its hairlines. */
export const TOAST_FIRST_HEIGHT = 50;

export interface ToastPlace {
  /** How far up from the foot, in px (0 or less). */
  y: number;
  scale: number;
  /** In sight (1) or not (0). */
  seen: 0 | 1;
  /** Its words show: false for one piled behind. */
  whole: boolean;
  /** From the front: 0 is the newest. */
  index: number;
}

export interface ToastLayout {
  places: Map<number, ToastPlace>;
  /** The stack's height, so a pointer crossing an open stack's gaps stays on it. */
  tall: number;
  /** The height one piled behind is cut to: the front card's. */
  clip: number;
  /** Three or more: they pile unless open. */
  piles: boolean;
}

/** `front`: the shown toasts' ids, newest first. `open`: stacked whole whatever the count. */
export function placeToasts(front: number[], heightOf: (id: number) => number, open: boolean): ToastLayout {
  const count = front.length;
  const piles = count >= TOAST_PILES_FROM;
  const whole = !piles || open ? count : Math.min(count, 1);
  const places = new Map<number, ToastPlace>();
  let up = 0;
  let lastY = 0;
  let lastHeight = TOAST_FIRST_HEIGHT;
  front.forEach((id, index) => {
    if (index < whole) {
      places.set(id, { y: -up, scale: 1, seen: 1, whole: true, index });
      lastY = -up;
      lastHeight = heightOf(id);
      up += lastHeight + TOAST_GAP;
    } else {
      // The k-th behind: its foot moves up by the peek plus what drawing it smaller takes off its top, so 8 of it shows.
      const k = index - whole + 1;
      places.set(id, { y: lastY - k * (TOAST_PEEK + lastHeight * TOAST_SHRINK), scale: 1 - k * TOAST_SHRINK, seen: k < TOAST_LAYERS ? 1 : 0, whole: false, index });
    }
  });
  const tall = count === 0 ? 0 : up - TOAST_GAP + Math.max(0, Math.min(count - whole, TOAST_LAYERS - 1)) * TOAST_PEEK;
  return { places, tall, clip: lastHeight, piles };
}

/**
 * After a Dismiss is pressed: focus must not stay on a card that is leaving, or the stack would count as focused and
 * hold the rest for good. By the keyboard (a click with no pointer: detail 0), it moves to the next toast's Dismiss,
 * the newest first, so Tab keeps its place; by a pointer or a finger, it is let go.
 */
export function afterDismiss(button: HTMLElement, byKeyboard: boolean): void {
  const place = button.closest('.toast-place');
  const others = [...(place?.parentElement?.querySelectorAll<HTMLElement>('.toast-place:not([data-leaving]) .toast-close') ?? [])].filter((b) => !place?.contains(b));
  if (byKeyboard && others.length) others[others.length - 1].focus();
  else button.blur();
}
