// COPIED by native/build.mjs from NURVUS's src/tooltipFit.ts, as it is. Do not edit: change src/tooltipFit.ts, then `npm run copy` in native/.
// Where a tooltip goes so that it stays inside the window, as numbers only (no browser here): the React and the Respawn
// Tooltip measure the page and ask these (src/tooltip.ts), and @nurvus/native's Tooltip measures a phone's screen and
// asks the same ones (native/build.mjs copies this file).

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
