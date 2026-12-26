// Tooltip rules shared by the React and the Respawn Tooltip (no React here).

/** True when focus on `el` came from the keyboard (the browser shows a focus ring). */
export const keyboardFocus = (el: EventTarget | null): boolean => {
  try { return !!el && (el as Element).matches(':focus-visible'); } catch (e) { return true; }
};

/** The platform's modifier for shortcuts: ⌘ on Apple devices, Ctrl elsewhere. */
export const modKey = (): '⌘' | 'Ctrl' => {
  if (typeof navigator === 'undefined') return 'Ctrl';
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  const platform = (nav.userAgentData && nav.userAgentData.platform) || navigator.platform || navigator.userAgent;
  return /mac|iphone|ipad|ipod/i.test(platform) ? '⌘' : 'Ctrl';
};

/** How near a window edge a tooltip may come, in px (the padding of its collisions). */
export const TOOLTIP_PADDING = 8;

/** The gap between a control and its tooltip, in px (Tooltip.scss $tooltip-gap). */
export const TOOLTIP_GAP = 8;

/**
 * Shift: how far a tooltip moves along the window's width, in px, so both its ends stay `padding` inside. `left` and
 * `width` are where it would sit unmoved. 0 where it fits; one wider than the window starts `padding` from the left,
 * so its first words are the ones on screen.
 */
export const tooltipShift = (left: number, width: number, windowWidth: number, padding: number = TOOLTIP_PADDING): number => {
  const max = windowWidth - padding - width;
  if (left < padding || max < padding) return padding - left;
  return left > max ? max - left : 0;
};

/**
 * Flip: the side a tooltip takes. The side asked for, unless it would pass that edge of the window (less `padding`)
 * and the other side has more room. `top` and `bottom` are the control's, `height` the tooltip's.
 */
export const tooltipSide = (
  placement: 'bottom' | 'top', top: number, bottom: number, height: number, windowHeight: number,
  gap: number = TOOLTIP_GAP, padding: number = TOOLTIP_PADDING,
): 'bottom' | 'top' => {
  const room = { top: top - gap - padding, bottom: windowHeight - bottom - gap - padding };
  const other = placement === 'bottom' ? 'top' : 'bottom';
  return height > room[placement] && room[other] > room[placement] ? other : placement;
};

/**
 * Where an open tooltip goes so that it stays inside the window: its shift along the width and its side. `root` is
 * the tooltip's wrapper (.tooltip), `shifted` the shift it has now (taken off what is measured).
 */
export const fitTooltip = (root: HTMLElement, placement: 'bottom' | 'top', shifted: number = 0): { shift: number; side: 'bottom' | 'top' } => {
  const bubble = root.querySelector('.tooltip-bubble') as HTMLElement | null;
  if (!bubble || typeof window === 'undefined') return { shift: 0, side: placement };
  const view = document.documentElement;
  const at = bubble.getBoundingClientRect();
  const control = root.getBoundingClientRect();
  return {
    shift: Math.round(tooltipShift(at.left - shifted, at.width, view.clientWidth || window.innerWidth)),
    side: tooltipSide(placement, control.top, control.bottom, bubble.offsetHeight, view.clientHeight || window.innerHeight),
  };
};
