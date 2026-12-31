// One window, a new thing in it: what a Modal or a Sheet holds is swapped for something else while the window and the
// dimmed page behind it stay (contentKey). Shared by the React and the Respawn Modal and Sheet (no React here); React
// Native runs the same numbers (native/src/windowSwap.tsx). From WordMe.sh's linked notes: pressing a linked note's
// card in an open note, the two notes trade places.
//
// What it held (the leaving pane) is kept in the box, out of the flow and at the size it had, and slides out one way
// as it fades; what comes (the arriving pane) slides in from the other. Each moves `share` (40%) of its own width, and
// the two fades add up to one in every frame, so the window is never empty. The box goes from the size it had to the
// size it now wants, its width and its height, in the same time on the same curve: nothing jumps at either end, since
// both panes are held at their own sizes while it runs. The dimmed page is not touched. Times and distances are
// src/styles/motion.json's (windowSwap.slide), the one copy.

import motion from './styles/motion.json';

/** How the content changes: it slides (the default), or it is simply there. */
export type SwapMotion = 'slide' | 'none';
/** Which side the new content comes in from: the end (right, where a page reads left to right) or the start. */
export type SwapFrom = 'start' | 'end';

const SLIDE = motion.windowSwap.slide;

/** The swap's numbers (motion.json, windowSwap.slide): its time, its curve, how far each pane moves as a share of its own width, and how solid the arriving one starts. */
export const WINDOW_SWAP = {
  ms: SLIDE.ms as number,
  easing: SLIDE.easing as number[],
  share: SLIDE.from.translateX as number,
  fromOpacity: SLIDE.from.opacity as number,
};

/** The box and its pane as they were before the content changed. */
export interface SwapBefore {
  boxWidth: number;
  boxHeight: number;
  paneWidth: number;
  paneHeight: number;
  /** The pane's top inside the box (a Sheet's is under its handle). */
  paneTop: number;
}

/** A swap that is running: `cancel` ends it where it is and puts every style back, without the `done` call. */
export interface SwapRun {
  cancel: () => void;
}

/** Whether the device asks for less motion: the new content is then there at once. */
export const swapStill = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Which way the arriving pane comes from, as a sign along the x axis: +1 from the right, -1 from the left. */
export const swapSign = (from: SwapFrom, rtl = false): 1 | -1 => ((from === 'end') !== rtl ? 1 : -1);

/** How far a pane `width` wide moves (px): `share` of its own width. */
export const swapFar = (width: number): number => Math.round(width * WINDOW_SWAP.share * 100) / 100;

/** The two panes' keyframes: the leaving one goes the way the arriving one came from's opposite, and the fades add up to one. */
export function swapFrames(sign: 1 | -1, leavingWidth: number, arrivingWidth: number): { leaving: Keyframe[]; arriving: Keyframe[] } {
  return {
    leaving: [
      { opacity: 1, transform: 'translateX(0px)' },
      { opacity: WINDOW_SWAP.fromOpacity, transform: `translateX(${-sign * swapFar(leavingWidth)}px)` },
    ],
    arriving: [
      { opacity: WINDOW_SWAP.fromOpacity, transform: `translateX(${sign * swapFar(arrivingWidth)}px)` },
      { opacity: 1, transform: 'translateX(0px)' },
    ],
  };
}

/** Whether the box changes size at all (half a pixel or more either way): otherwise only the panes move. */
export const swapResizes = (before: Pick<SwapBefore, 'boxWidth' | 'boxHeight'>, width: number, height: number): boolean =>
  Math.abs(before.boxWidth - width) >= 0.5 || Math.abs(before.boxHeight - height) >= 0.5;

const sizeOf = (el: HTMLElement): { width: number; height: number } => {
  // The size it is laid out at, not the size a transform draws it (a Modal still growing in): and mid-swap, where the
  // box has got to.
  const style = getComputedStyle(el);
  const width = parseFloat(style.width);
  const height = parseFloat(style.height);
  return { width: Number.isFinite(width) ? width : el.offsetWidth, height: Number.isFinite(height) ? height : el.offsetHeight };
};

/** Reads the box and its pane before the content changes (call it while the old content is still the page's). */
export function swapMeasure(box: HTMLElement, pane: HTMLElement): SwapBefore {
  const b = sizeOf(box);
  const p = sizeOf(pane);
  return { boxWidth: b.width, boxHeight: b.height, paneWidth: p.width, paneHeight: p.height, paneTop: pane.offsetTop };
}

const STYLES = ['position', 'top', 'left', 'width', 'height', 'margin', 'flex', 'alignSelf', 'pointerEvents', 'overflow'] as const;
type Kept = Partial<Record<(typeof STYLES)[number], string>>;
const keep = (el: HTMLElement): Kept => Object.fromEntries(STYLES.map((name) => [name, el.style[name]]));
const restore = (el: HTMLElement, kept: Kept): void => { STYLES.forEach((name) => { el.style[name] = kept[name] ?? ''; }); };

/**
 * Runs the swap, before the first paint of the new content: `leaving` (what it held, already in the box beside the
 * new content, or null when there is nothing to play out) slides away as `arriving` slides in, and `box` goes from
 * the size it had (`before`) to the size it wants now. Calls `done` once it is over (take the leaving pane out of the
 * page there). At once, with nothing moved, where the browser cannot animate or less motion is asked for.
 */
export function swapWindow(box: HTMLElement, leaving: HTMLElement | null, arriving: HTMLElement, before: SwapBefore, from: SwapFrom, done: () => void): SwapRun {
  let over = false;
  const runs: Animation[] = [];
  const kept: Array<[HTMLElement, Kept]> = [];
  let timer: ReturnType<typeof setTimeout> | null = null;
  const end = (tell: boolean) => {
    if (over) return;
    over = true;
    if (timer) clearTimeout(timer);
    // What left is about to be taken out of the page: it stays where it is, unseen, so no frame shows it back in the flow.
    if (tell && leaving) leaving.style.visibility = 'hidden';
    runs.forEach((run) => run.cancel());
    kept.forEach(([el, styles]) => { if (!(tell && el === leaving)) restore(el, styles); });
    box.removeAttribute('data-swapping');
    if (tell) done();
  };
  if (typeof box.animate !== 'function' || swapStill()) { end(true); return { cancel: () => undefined }; }

  // What it held: out of the flow, at the size and place it had, kept in the middle as the box changes width.
  if (leaving) {
    kept.push([leaving, keep(leaving)]);
    Object.assign(leaving.style, {
      position: 'absolute', top: `${before.paneTop}px`, left: `calc(50% - ${before.paneWidth / 2}px)`, width: `${before.paneWidth}px`, height: `${before.paneHeight}px`, margin: '0', pointerEvents: 'none',
    });
  }
  // The size the box wants now, with only the new content in its flow.
  const to = sizeOf(box);
  const pane = sizeOf(arriving);
  // What comes: held at its own size too, in the middle, so its lines do not wrap again as the box gets there.
  kept.push([arriving, keep(arriving)], [box, keep(box)]);
  Object.assign(arriving.style, { width: `${pane.width}px`, height: `${pane.height}px`, flex: 'none', alignSelf: 'center' });
  // The box cuts what is outside it while the panes pass (clip where the browser has it: nothing in it can then scroll the box).
  box.style.overflow = 'hidden';
  box.style.overflow = 'clip';
  box.setAttribute('data-swapping', '');

  const timing: KeyframeAnimationOptions = { duration: WINDOW_SWAP.ms, easing: `cubic-bezier(${WINDOW_SWAP.easing.join(', ')})`, fill: 'both' };
  const rtl = getComputedStyle(box).direction === 'rtl';
  const frames = swapFrames(swapSign(from, rtl), before.paneWidth, pane.width);
  if (swapResizes(before, to.width, to.height)) {
    runs.push(box.animate([
      { width: `${before.boxWidth}px`, height: `${before.boxHeight}px`, maxWidth: 'none' },
      { width: `${to.width}px`, height: `${to.height}px`, maxWidth: 'none' },
    ], timing));
  }
  if (leaving) runs.push(leaving.animate(frames.leaving, timing));
  runs.push(arriving.animate(frames.arriving, timing));
  Promise.all(runs.map((run) => run.finished)).then(() => end(true), () => undefined);
  // Never left half way: a tab in the background finishes no animation until it is looked at again.
  timer = setTimeout(() => end(true), WINDOW_SWAP.ms + 200);
  return { cancel: () => end(false) };
}

/**
 * After a swap (moving or not): the keyboard goes into the new content. If the app has already put it there (a field
 * of the new content), it stays; otherwise the window itself takes it, and a screen reader says the window's name,
 * which is the new content's title. Where the window already had it, or the app moved it, the name is said through
 * the window's live line instead (`live`), so the change is heard either way.
 */
export function swapFocus(box: HTMLElement, arriving: HTMLElement, live: HTMLElement | null, name: string): void {
  const at = document.activeElement;
  const inside = at instanceof HTMLElement && arriving.contains(at);
  if (!inside && at !== box) {
    box.focus({ preventScroll: true });
    if (live) live.textContent = '';
    return;
  }
  if (live) live.textContent = name;
}
