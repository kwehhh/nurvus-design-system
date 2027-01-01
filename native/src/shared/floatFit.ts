// COPIED by native/build.mjs from NURVUS's src/floatFit.ts, as it is. Do not edit: change src/floatFit.ts, then `npm run copy` in native/.
// Where a floating part goes so that it stays inside the window, as numbers only (no browser here). Everything that
// opens beside a control asks these: Tooltip's bubble, Dropdown's menu, Select's list, DateField's calendar,
// TimeField's list and the charts' bubbles. The React and the Respawn parts measure the page and ask them through
// src/float.ts; @nurvus/native's parts measure a phone's screen and ask the same ones (native/build.mjs copies this
// file). There are three rules: shift (along the window's width), flip (to the other side of the control) and room
// (cut to the side it took, where the part may be cut). A part passes only its own numbers (FLOATS below).
// A part beside its control (the sides left and right, a Tooltip in a column of buttons) keeps the same rules turned
// a quarter: it shifts along the window's height and flips between the control's left and its right.

/** How near a window edge a floating part may come, in px (the padding of its collisions). */
export const FLOAT_PADDING = 8;

/** The least height a floating part is cut to, in px: about three rows, so a list in a very short window can still be read. */
export const FLOAT_MIN_ROOM = 120;

export type FloatSide = 'bottom' | 'top' | 'left' | 'right';

/** Whether a side is beside the control (left or right) and not under or over it. */
export const floatBeside = (side: FloatSide): boolean => side === 'left' || side === 'right';
export type FloatAlign = 'start' | 'center' | 'end';

/** A part's own numbers: all a part passes to be placed. */
export interface FloatRules {
  /** The gap between the control and the floating part, in px. */
  gap: number;
  /** How near a window edge it may come, in px. FLOAT_PADDING where left out. */
  padding?: number;
  /** The side of the control it takes where there is room: under it (default), above it, or beside it at its left or its right. */
  side?: FloatSide;
  /**
   * Which edge of the control it lines up with: its start (default), its middle or its end. Beside the control these
   * are down its height: its top edge, its middle, its bottom edge.
   */
  align?: FloatAlign;
  /** Whether it may be cut to the room on the side it took (it then scrolls). A part with nothing to scroll to, a tooltip, says false. */
  cut?: boolean;
}

/** Each part's own numbers, the one copy: the web parts and @nurvus/native's read them here. */
export const FLOATS: Record<'tooltip' | 'dropdown' | 'select' | 'calendar' | 'times', FloatRules> = {
  /** Tooltip, and the bubble of a ColumnChart, a LineChart and a Heatmap: 8 from its control, centred, never cut. */
  tooltip: { gap: 8, side: 'bottom', align: 'center', cut: false },
  /** Dropdown's menu: 4 from its button, from the button's start edge, cut to the room. */
  dropdown: { gap: 4, side: 'bottom', align: 'start', cut: true },
  /** Select's list: Dropdown's numbers. */
  select: { gap: 4, side: 'bottom', align: 'start', cut: true },
  /** DateField's calendar: 4 from its field, from the field's start edge, cut to the room. */
  calendar: { gap: 4, side: 'bottom', align: 'start', cut: true },
  /** TimeField's list of times: 4 from its field, from the field's start edge, cut to the room. */
  times: { gap: 4, side: 'bottom', align: 'start', cut: true },
};

/** A box in the window, in px: a control's, as `getBoundingClientRect` or a phone's `measureInWindow` gives it. */
export interface FloatBox { left: number; top: number; right: number; bottom: number }

/** Where a floating part goes. */
export interface FloatFit {
  /** The side of the control it takes. */
  side: FloatSide;
  /**
   * How far it moves along the window's width from where `align` puts it, in px. 0 where it fits. Beside the control
   * (left or right) it is along the window's height.
   */
  shift: number;
  /** Its left and top edges in the window, in px, the shift and the cut counted. */
  left: number;
  top: number;
  /** The widest it may be, in px, where it is wider than the window less the padding at each side; null where it fits. */
  width: number | null;
  /**
   * The tallest it may be, in px, where it is taller than the side it took and may be cut; null where it is not cut.
   * Beside the control the room is the window's height less the padding at each end.
   */
  room: number | null;
}

/** Where a floating part's left edge sits unmoved, in px: from its control's start edge, middle or end edge. */
export const floatStart = (left: number, right: number, width: number, align: FloatAlign = 'start'): number => (
  align === 'end' ? right - width : align === 'center' ? (left + right) / 2 - width / 2 : left
);

/**
 * Shift: how far a floating part moves along the window's width, in px, so both its ends stay `padding` inside.
 * `left` and `width` are where it would sit unmoved. 0 where it fits; one wider than the window starts `padding` from
 * the left, so its first words are the ones on screen.
 */
export const floatShift = (left: number, width: number, windowWidth: number, padding: number = FLOAT_PADDING): number => {
  const max = windowWidth - padding - width;
  if (left < padding || max < padding) return padding - left;
  return left > max ? max - left : 0;
};

/**
 * Keep: where a floating part drawn inside its own part starts, so it stays between that part's `from` and `to` (its
 * left and right edges, in the same coordinates as `left`). What holds a part may cut what passes its edges (a
 * scrolling page, a card), and the window's own sides are further out than that. One wider than the part is left
 * where it is: the window's shift has already placed it.
 */
export const floatKeep = (left: number, width: number, from: number, to: number): number =>
  (width > to - from ? left : Math.min(Math.max(left, from), to - width));

/**
 * Flip: the side a floating part takes. The side asked for, unless it would pass that edge of the window (less
 * `padding`) and the other side has more room. `top` and `bottom` are the control's, `height` the floating part's.
 * For left and right the same sum is asked across: the control's left and right, the part's width, the window's width.
 */
export const floatSide = (
  side: FloatSide, top: number, bottom: number, height: number, windowHeight: number, gap: number, padding: number = FLOAT_PADDING,
): FloatSide => {
  const before = top - gap - padding;
  const after = windowHeight - bottom - gap - padding;
  const room: Record<FloatSide, number> = { top: before, left: before, bottom: after, right: after };
  const others: Record<FloatSide, FloatSide> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
  const other = others[side];
  return height > room[side] && room[other] > room[side] ? other : side;
};

/**
 * Room: the tallest a floating part may be on the side it took, in px, where it is taller than that side's room (never
 * under FLOAT_MIN_ROOM); null where it fits as it is. Beside the control (left or right) nothing of the control is in
 * its way down the window: its room is the window's height less `padding` at each end.
 */
export const floatRoom = (
  side: FloatSide, top: number, bottom: number, height: number, windowHeight: number, gap: number, padding: number = FLOAT_PADDING,
): number | null => {
  const room = floatBeside(side) ? windowHeight - padding * 2 : side === 'top' ? top - gap - padding : windowHeight - bottom - gap - padding;
  return height > room ? Math.max(room, FLOAT_MIN_ROOM) : null;
};

/**
 * The widest a floating part may be, in px, where it is wider than the window less `padding` at each side; null where
 * it fits.
 */
export const floatWidth = (width: number, windowWidth: number, padding: number = FLOAT_PADDING): number | null => (
  width > windowWidth - padding * 2 ? Math.max(0, windowWidth - padding * 2) : null
);

/**
 * All three rules at once: where a floating part `width` by `height` goes beside the control at `control`, in a
 * window `windowWidth` by `windowHeight`, by the part's own `rules`. Under or over the control it shifts along the
 * window's width and flips between top and bottom; at its left or right it shifts along the window's height and flips
 * between left and right. Either way the window is its only bound.
 */
export const floatFit = (
  control: FloatBox, width: number, height: number, windowWidth: number, windowHeight: number, rules: FloatRules,
): FloatFit => {
  const { gap, padding = FLOAT_PADDING, side: asked = 'bottom', align = 'start', cut = false } = rules;
  const wide = floatWidth(width, windowWidth, padding);
  const across = wide === null ? width : wide;
  if (floatBeside(asked)) {
    const side = floatSide(asked, control.left, control.right, across, windowWidth, gap, padding);
    const room = cut ? floatRoom(side, control.top, control.bottom, height, windowHeight, gap, padding) : null;
    const tall = room === null ? height : room;
    // Down the control's height: its top edge, its middle or its bottom edge, then moved in from the window's top or foot.
    const from = floatStart(control.top, control.bottom, tall, align);
    const shift = floatShift(from, tall, windowHeight, padding);
    return { side, shift, left: side === 'left' ? control.left - gap - across : control.right + gap, top: from + shift, width: wide, room };
  }
  const start = floatStart(control.left, control.right, across, align);
  const shift = floatShift(start, across, windowWidth, padding);
  const side = floatSide(asked, control.top, control.bottom, height, windowHeight, gap, padding);
  const room = cut ? floatRoom(side, control.top, control.bottom, height, windowHeight, gap, padding) : null;
  const tall = room === null ? height : room;
  return { side, shift, left: start + shift, top: side === 'top' ? control.top - gap - tall : control.bottom + gap, width: wide, room };
};

/**
 * A floating part's computed `scale` ("none", "0", "1 0.5") as its two numbers, along the window's width and its
 * height. At rest a Tooltip's bubble, a Dropdown's popup and a Select's list are shrunk to nothing (`scale: 0`), so
 * one that is not showing takes no room in the page; the placer reads it to know how much of a part's own slide is in
 * the box it measures.
 */
export function restScale(scale: string | undefined | null): [number, number] {
  if (!scale || scale === 'none') return [1, 1];
  const parts = scale.trim().split(/\s+/).map(Number);
  const x = Number.isFinite(parts[0]) ? parts[0] : 1;
  const y = parts.length > 1 && Number.isFinite(parts[1]) ? parts[1] : x;
  return [x, y];
}
