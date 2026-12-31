import React from 'react';
import { swapFocus, swapMeasure, swapStill, swapWindow, SwapBefore, SwapFrom, SwapMotion } from './windowSwap';

/** What a window showed before its content changed, kept while it plays its way out. */
export interface SwapLeaving<C> {
  key: string | number;
  content: C;
  before: SwapBefore;
  from: SwapFrom;
}

/** Marks what is leaving as out of reach of the keyboard and a screen reader (set from code: React 16 to 19 write the attribute differently). */
export const leavingPane = (el: HTMLElement | null): void => { if (el) el.setAttribute('inert', ''); };

/**
 * A Modal's and a Sheet's contentKey, in React (the rules are src/windowSwap.ts's): when the key changes while the
 * window is open, what it showed is kept (`leaving`, drawn by the window in a pane marked data-pane="out") while the
 * new content comes in (data-pane="in"), and the box goes from the old size to the new. Afterwards the keyboard is in
 * the new content and its name has been said. `content` is whatever the window needs to draw a pane again.
 */
export function useWindowSwap<C>(
  box: React.RefObject<HTMLElement | null>,
  contentKey: string | number | undefined,
  content: C,
  open: boolean,
  swap: SwapMotion,
  swapFrom: SwapFrom,
  label: string | undefined,
): SwapLeaving<C> | null {
  // What the last finished render drew: the content that leaves when the key changes.
  const last = React.useRef(content);
  const [shown, setShown] = React.useState(contentKey);
  const [leaving, setLeaving] = React.useState<SwapLeaving<C> | null>(null);
  const [turn, setTurn] = React.useState(0);
  // Followed as it renders, not in an effect after: the old content must still be in the page when it is measured,
  // and no frame may be drawn with the new content at the old size.
  if (contentKey !== shown) {
    setShown(contentKey);
    const el = box.current;
    const pane = el ? el.querySelector<HTMLElement>(':scope > [data-pane="in"]') : null;
    const moves = open && el && pane && contentKey !== undefined && shown !== undefined && swap !== 'none' && !swapStill();
    setLeaving(moves ? { key: shown as string | number, content: last.current, before: swapMeasure(el as HTMLElement, pane as HTMLElement), from: swapFrom } : null);
    if (open && contentKey !== undefined && shown !== undefined) setTurn((n) => n + 1);
  }
  React.useLayoutEffect(() => { last.current = content; });

  const now = React.useRef(leaving);
  now.current = leaving;
  // The motion, before the first paint of the new content.
  React.useLayoutEffect(() => {
    const mine = now.current;
    const el = box.current;
    if (!turn || !mine || !el) return undefined;
    const arriving = el.querySelector<HTMLElement>(':scope > [data-pane="in"]');
    if (!arriving) { setLeaving(null); return undefined; }
    const run = swapWindow(el, el.querySelector<HTMLElement>(':scope > [data-pane="out"]'), arriving, mine.before, mine.from, () => setLeaving((cur) => (cur === mine ? null : cur)));
    return () => run.cancel();
  }, [turn]); // eslint-disable-line react-hooks/exhaustive-deps

  // The keyboard and the name, after the app's own effects: a field the app has focused in the new content keeps it.
  const named = React.useRef(label);
  named.current = label;
  React.useEffect(() => {
    const el = box.current;
    if (!turn || !el) return;
    const arriving = el.querySelector<HTMLElement>(':scope > [data-pane="in"]');
    if (!arriving) return;
    const title = arriving.querySelector('.modal-title, .sheet-title');
    swapFocus(el, arriving, el.querySelector<HTMLElement>(':scope > .window-live'), (title && title.textContent) || named.current || '');
  }, [turn]); // eslint-disable-line react-hooks/exhaustive-deps

  return leaving;
}
