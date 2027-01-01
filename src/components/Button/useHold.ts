import React from 'react';
import { HOLD_TIME, holdKeepsMenu, holdMoved, holdRingTime, HoldOptions } from '../../hold';
import './hold.scss';

/** The handlers a hold needs on its element; an app's own of the same events are still called. */
export type HoldHandlers<E extends HTMLElement = HTMLElement> = Pick<
  React.HTMLAttributes<E>,
  'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerLeave' | 'onPointerCancel' | 'onContextMenu' | 'onMouseDown' | 'onKeyDown' | 'onClick'
>;

/** Runs ours, then the app's own handler of the same event. */
function chain<E>(ours: (event: E) => void, theirs?: (event: E) => void) {
  return (event: E) => { ours(event); theirs?.(event); };
}

/**
 * Press and hold on an element (metrics.json `hold`): held `time` ms (1000 unless given), onHold runs. Spread what it
 * returns on the element: a Button's `onHold` and a Menu row's are this, and an app's own element takes it the same
 * way. After `ringDelay` the element gets `data-holding` and `--nurvus-hold-time` (the time left), and the stylesheet
 * draws its ring filling round it in that time, so a click never shows a ring. Letting go, moving `cancelMove` px or
 * leaving the element stops it. The click that follows a hold is not passed on, and does not follow a link. `own` are
 * the app's handlers of the same events, still called. `options.keepMenu`: a mouse's right click keeps the browser's
 * own menu (a link). Off (no onHold): nothing added. A hold is a shortcut, never the only way: the keyboard gets no
 * hold, so give the same action another way.
 */
export function useHold<E extends HTMLElement = HTMLElement>(
  onHold: (() => void) | undefined,
  time: number = HOLD_TIME,
  own: HoldHandlers<E> = {},
  options: HoldOptions = {},
): HoldHandlers<E> & { 'data-hold'?: '' } {
  const timers = React.useRef<number[]>([]);
  const button = React.useRef<HTMLElement | null>(null);
  const from = React.useRef<[number, number]>([0, 0]);
  const held = React.useRef(false);
  const pointer = React.useRef<string | null>(null);
  const latest = React.useRef(onHold);
  latest.current = onHold;
  const stop = React.useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    button.current?.removeAttribute('data-holding');
    button.current?.style.removeProperty('--nurvus-hold-time');
  }, []);
  React.useEffect(() => stop, [stop]);
  if (!onHold) return {};
  const ringTime = holdRingTime(time);
  return {
    'data-hold': '',
    onPointerDown: chain((event: React.PointerEvent<E>) => {
      pointer.current = event.pointerType;
      if (event.button !== 0) return;
      stop();
      held.current = false;
      from.current = [event.clientX, event.clientY];
      const el = event.currentTarget;
      button.current = el;
      if (ringTime !== null) {
        timers.current.push(window.setTimeout(() => {
          el.style.setProperty('--nurvus-hold-time', `${ringTime}ms`);
          el.setAttribute('data-holding', '');
        }, time - ringTime));
      }
      timers.current.push(window.setTimeout(() => { stop(); held.current = true; latest.current?.(); }, time));
    }, own.onPointerDown),
    onPointerMove: chain((event: React.PointerEvent<E>) => {
      if (timers.current.length && holdMoved(from.current, event.clientX, event.clientY)) stop();
    }, own.onPointerMove),
    onPointerUp: chain(stop, own.onPointerUp),
    onPointerLeave: chain(stop, own.onPointerLeave),
    onPointerCancel: chain(stop, own.onPointerCancel),
    // A long press on Android is a right click: no menu of the browser's own. With keepMenu a mouse's right click
    // keeps it, and the hold is over.
    onContextMenu: chain((event: React.MouseEvent<E>) => {
      if (holdKeepsMenu(options.keepMenu, pointer.current)) stop(); else event.preventDefault();
    }, own.onContextMenu),
    // A phone sends the tap's mouse-down after the finger lifts: it would take the focus from what the hold opened.
    onMouseDown: chain((event: React.MouseEvent<E>) => { if (held.current) event.preventDefault(); }, own.onMouseDown),
    // A key's click is never the end of a hold.
    onKeyDown: chain(() => { held.current = false; pointer.current = null; }, own.onKeyDown),
    onClick: (event: React.MouseEvent<E>) => {
      if (held.current) { held.current = false; event.preventDefault(); return; }
      own.onClick?.(event);
    },
  };
}
