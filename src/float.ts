// The one placer of everything that floats beside a control (no React here): Tooltip's bubble, Dropdown's menu,
// Select's list, DateField's calendar and TimeField's list, in React and in Respawn, all call it as they open and are
// followed by it while they are open. The numbers are src/floatFit.ts (shift, flip, room); a part passes only its own
// (FLOATS there), and whether it is fixed to the window.
import { FLOAT_PADDING, floatBeside, floatFit, floatWidth, restScale } from './floatFit';
import type { FloatRules, FloatFit } from './floatFit';

export { FLOAT_PADDING, FLOAT_MIN_ROOM, FLOATS, floatStart, floatShift, floatSide, floatBeside, floatRoom, floatWidth, floatFit } from './floatFit';
export type { FloatSide, FloatAlign, FloatRules, FloatBox, FloatFit } from './floatFit';

/** A part's own numbers, and how it sits in the page. */
export interface FloatOptions extends FloatRules {
  /**
   * It is fixed to the window (`position: fixed`, DateField's calendar and TimeField's list, so a scrolling pane does
   * not cut them off): its `top` and `left` are written here. Left out, it is `position: absolute` beside its control
   * and its own CSS places it from what is written here: `data-side` and `--float-shift-x` (`--float-shift-y` for one
   * at its control's left or right).
   */
  fixed?: boolean;
  /** A fixed one is at least as wide as its control (TimeField's list). */
  fill?: boolean;
}

const px = (n: number): string => `${n}px`;

/**
 * A floating part's width as it is laid out, in px, parts of a px kept (words are seldom a whole number wide, and
 * `offsetWidth` rounds): one at its control's left ends the gap from it, not up to half a px nearer or further. Its
 * scale at rest does not count, as it does not for `offsetWidth`.
 */
function widthOf(float: HTMLElement, style: CSSStyleDeclaration): number {
  const num = (value: string): number => parseFloat(value) || 0;
  const inner = parseFloat(style.width);
  if (!Number.isFinite(inner)) return float.offsetWidth;
  const width = style.boxSizing === 'border-box' ? inner : inner + num(style.paddingLeft) + num(style.paddingRight) + num(style.borderLeftWidth) + num(style.borderRightWidth);
  // Only the part of a px `offsetWidth` dropped is taken from it: anything else, and `offsetWidth` is what it is.
  return Math.abs(width - float.offsetWidth) <= 0.5 ? width : float.offsetWidth;
}

/**
 * Places `float` for where its `control` is now. On the floating part it writes its side (`data-side`: the one asked
 * for, or the other where that one has no room and the other has more), its shift along the window's width
 * (`--float-shift-x`), and, only where it would still pass the window, its width (`--float-width`, with `data-wrap`)
 * and, where the part may be cut, its height (`--float-room`, with `data-cut`, so it scrolls); a fixed one gets its
 * `top` and `left` instead of the shift. One at its control's left or right (a Tooltip beside a column of buttons)
 * keeps the same rules turned a quarter: it flips between left and right and its shift is along the window's height
 * (`--float-shift-y`). It is in the page while closed (hidden), so this is called before it shows: it never opens in
 * the wrong place. Called again while it is open, a cut list keeps where it was scrolled to.
 */
export function placeFloat(control: HTMLElement | null, float: HTMLElement | null, options: FloatOptions): FloatFit | null {
  if (!control || !float || typeof window === 'undefined') return null;
  const view = document.documentElement;
  const windowWidth = view.clientWidth || window.innerWidth;
  const windowHeight = view.clientHeight || window.innerHeight;
  const padding = options.padding === undefined ? FLOAT_PADDING : options.padding;
  // As it is by itself first: what the last placing set is taken off (and put back below where it still holds).
  const scrolled = float.scrollTop;
  float.style.removeProperty('--float-width');
  float.style.removeProperty('--float-room');
  float.removeAttribute('data-cut');
  float.removeAttribute('data-wrap');
  const at = control.getBoundingClientRect();
  if (options.fixed && options.fill) float.style.minWidth = px(Math.round(at.width));
  // Its width first: one cut to the window's width may wrap its words, and is then taller.
  const wide = floatWidth(float.offsetWidth, windowWidth, padding);
  if (wide !== null) { float.style.setProperty('--float-width', px(wide)); float.setAttribute('data-wrap', ''); }
  const fit = floatFit(at, float.offsetWidth, float.offsetHeight, windowWidth, windowHeight, { ...options, padding });
  float.setAttribute('data-side', fit.side);
  if (fit.room !== null) { float.style.setProperty('--float-room', px(Math.floor(fit.room))); float.setAttribute('data-cut', ''); }
  // Whole px, rounded towards the inside, so a control at half a px never leaves it half a px past the padding. One
  // as wide as the window allows has no inside to round towards (a px more at one side is a px past the other): it
  // takes the shift as it is, which puts it on the padding exactly.
  // Beside its control the shift is down the window, and the one with no inside is one as tall as the window allows.
  const beside = floatBeside(fit.side);
  const whole = beside ? float.offsetHeight >= windowHeight - padding * 2 : wide !== null;
  const shift = whole ? fit.shift : fit.shift < 0 ? Math.floor(fit.shift) : Math.ceil(fit.shift);
  if (options.fixed) {
    // Measured from where top 0, left 0 lands, so a transformed ancestor (which moves what "fixed" is fixed to) does
    // not move it off its control; its height is read again, now that it may be cut.
    float.style.top = '0px';
    float.style.left = '0px';
    const origin = float.getBoundingClientRect();
    // Its own slide (a Tooltip rises 4 as it shows) is in that box too and is gone once it has shown: taken off, so it
    // lands where it rests, not that much short.
    const style = getComputedStyle(float);
    const own = typeof DOMMatrixReadOnly === 'function' ? new DOMMatrixReadOnly(style.transform) : { m41: 0, m42: 0 };
    // At rest a Tooltip's bubble is shrunk to nothing (its `scale`, so it takes no room in the page), and that takes
    // its slide to nothing with it: only what of the slide is in the box is taken off.
    const [scaleX, scaleY] = restScale(style.scale);
    // Beside its control: its width is read again too (it may have been cut to the window's), and the shift is its top's.
    const top = beside ? fit.top - fit.shift + shift : fit.side === 'top' ? at.top - options.gap - float.offsetHeight : at.bottom + options.gap;
    const left = beside ? (fit.side === 'left' ? at.left - options.gap - widthOf(float, style) : at.right + options.gap) : fit.left - fit.shift + shift;
    float.style.top = px(Math.round(top - (origin.top - own.m42 * scaleY)));
    float.style.left = px(Math.round(left - (origin.left - own.m41 * scaleX)));
  } else {
    // One shift at a time: along the window's width under or over its control, down its height beside it.
    const [mine, other] = beside ? ['--float-shift-y', '--float-shift-x'] : ['--float-shift-x', '--float-shift-y'];
    if (shift) float.style.setProperty(mine, px(shift)); else float.style.removeProperty(mine);
    float.style.removeProperty(other);
  }
  if (scrolled && float.scrollTop !== scrolled) float.scrollTop = scrolled;
  return fit;
}

/**
 * Keeps an open floating part placed: each frame it reads its control's box and the window's size, and places it
 * again only when one of them has changed. That is every way a control moves: the window changes size, the page or
 * any box the control is in scrolls, the layout shifts above it. So one that opened under its control goes above it
 * once the control nears the foot of the window, and back. The floating part's own scrolling (a cut list) and a
 * scroll somewhere else on the page are not its control moving, and place nothing. `gone` is called, once, where the
 * control has left the page. Returns the function that stops it.
 */
export function followFloat(control: HTMLElement | null, float: HTMLElement | null, options: FloatOptions, gone?: () => void): () => void {
  if (!control || !float || typeof window === 'undefined' || typeof requestAnimationFrame !== 'function') return () => {};
  const read = (): string => {
    const r = control.getBoundingClientRect();
    const view = document.documentElement;
    return `${r.left} ${r.top} ${r.right} ${r.bottom} ${view.clientWidth || window.innerWidth} ${view.clientHeight || window.innerHeight}`;
  };
  let at = read();
  let frame = 0;
  const watch = () => {
    if (!control.isConnected) { if (gone) gone(); return; }
    const now = read();
    if (now !== at) { at = now; placeFloat(control, float, options); }
    frame = requestAnimationFrame(watch);
  };
  frame = requestAnimationFrame(watch);
  return () => cancelAnimationFrame(frame);
}
