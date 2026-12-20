import React from 'react';
import metrics from './metrics.json';

type Handlers = Pick<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerLeave' | 'onPointerCancel' | 'onContextMenu' | 'onMouseDown' | 'onKeyDown' | 'onClick'
>;

/** Runs ours, then the app's own handler of the same event. */
function chain<E>(ours: (event: E) => void, theirs?: (event: E) => void) {
  return (event: E) => { ours(event); theirs?.(event); };
}

/**
 * Button's `onHold` (metrics.json `hold`): held `time` ms, onHold runs. After `ringDelay` the button gets
 * `data-holding` and `--nurvus-hold-time` (the time left), and Button.scss draws its ring filling round it in that
 * time, so a click never shows a ring. Letting go, moving `cancelMove` px or leaving the button stops it. The click
 * that follows a hold is not passed on. `own` are the app's handlers, still called. Off (no onHold): nothing added.
 * The docs' header switch uses it since 19 Dec 2026 (John: hold 1 s, the ring from 0.3 s).
 */
export function useHold(onHold: (() => void) | undefined, time: number, own: Handlers): Handlers & { 'data-hold'?: '' } {
  const timers = React.useRef<number[]>([]);
  const button = React.useRef<HTMLElement | null>(null);
  const from = React.useRef<[number, number]>([0, 0]);
  const held = React.useRef(false);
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
  const { ringDelay, cancelMove } = metrics.hold;
  return {
    'data-hold': '',
    onPointerDown: chain((event: React.PointerEvent<HTMLButtonElement>) => {
      if (event.button !== 0) return;
      stop();
      held.current = false;
      from.current = [event.clientX, event.clientY];
      const el = event.currentTarget;
      button.current = el;
      if (time > ringDelay) {
        timers.current.push(window.setTimeout(() => {
          el.style.setProperty('--nurvus-hold-time', `${time - ringDelay}ms`);
          el.setAttribute('data-holding', '');
        }, ringDelay));
      }
      timers.current.push(window.setTimeout(() => { stop(); held.current = true; latest.current?.(); }, time));
    }, own.onPointerDown),
    onPointerMove: chain((event: React.PointerEvent<HTMLButtonElement>) => {
      if (timers.current.length && Math.hypot(event.clientX - from.current[0], event.clientY - from.current[1]) >= cancelMove) stop();
    }, own.onPointerMove),
    onPointerUp: chain(stop, own.onPointerUp),
    onPointerLeave: chain(stop, own.onPointerLeave),
    onPointerCancel: chain(stop, own.onPointerCancel),
    // A long press on Android is a right click: no menu of the browser's own.
    onContextMenu: chain((event: React.MouseEvent<HTMLButtonElement>) => event.preventDefault(), own.onContextMenu),
    // A phone sends the tap's mouse-down after the finger lifts: it would take the focus from what the hold opened.
    onMouseDown: chain((event: React.MouseEvent<HTMLButtonElement>) => { if (held.current) event.preventDefault(); }, own.onMouseDown),
    // A key's click is never the end of a hold.
    onKeyDown: chain(() => { held.current = false; }, own.onKeyDown),
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
      if (held.current) { held.current = false; event.preventDefault(); return; }
      own.onClick?.(event);
    },
  };
}
