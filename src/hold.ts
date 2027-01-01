import metrics from './components/Button/metrics.json';

/**
 * Press and hold's rules that need no page (Patterns › Press and Hold): the ones a Button's onHold, a Menu row's
 * onHold and an app's own element (useHold, watchHold) all follow. The numbers are Button's metrics.json `hold`.
 */

/** With a hold: how it treats the browser's own menu. */
export interface HoldOptions {
  /**
   * True: a mouse's right click still opens the browser's own menu, and ends the hold (a link keeps Open in New Tab
   * on a desk). A finger's long press never opens it: that press is the hold. False (the default, a Button's): no
   * menu of the browser's own on the element at all.
   */
  keepMenu?: boolean;
}

/** How long to hold, in ms, when the app does not say: 1000. */
export const HOLD_TIME: number = metrics.hold.time;

/**
 * How long the ring takes to fill, in ms: the hold's time less the wait before the ring (ringDelay, 300), so it is
 * full the moment the hold is done. Null when the hold is over before the ring would start: no ring is drawn.
 */
export function holdRingTime(time: number, ringDelay: number = metrics.hold.ringDelay): number | null {
  return time > ringDelay ? time - ringDelay : null;
}

/** Whether the pointer has moved far enough from where it went down to let go (cancelMove, 10px, or more). */
export function holdMoved(from: readonly [number, number], x: number, y: number, cancelMove: number = metrics.hold.cancelMove): boolean {
  return Math.hypot(x - from[0], y - from[1]) >= cancelMove;
}

/**
 * Whether the browser's own menu opens on the element: only with `keepMenu`, and only when the last press was a
 * mouse's (or there was none: the keyboard's menu key). A finger's or a pen's long press is the hold.
 */
export function holdKeepsMenu(keepMenu: boolean | undefined, pointerType: string | null): boolean {
  return !!keepMenu && (pointerType === null || pointerType === 'mouse');
}
