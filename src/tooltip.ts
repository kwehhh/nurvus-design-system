// Tooltip rules shared by the React and the Respawn Tooltip (no React here).
import { tooltipShift, tooltipSide } from './tooltipFit';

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

// The collisions' numbers (shift, then flip), with no browser in them: src/tooltipFit.ts.
export { TOOLTIP_PADDING, TOOLTIP_GAP, tooltipShift, tooltipSide } from './tooltipFit';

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
