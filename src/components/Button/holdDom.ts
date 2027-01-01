import { HOLD_TIME, holdKeepsMenu, holdMoved, holdRingTime, HoldOptions } from '../../hold';
import './hold.scss';

/**
 * Press and hold for an element made without React (Respawn's Button, a Respawn Menu's row, an app's own element):
 * the same as useHold.ts, as DOM listeners. Held `time` ms (1000 unless given), onHold runs; after metrics.json
 * hold.ringDelay the element gets `data-holding` and `--nurvus-hold-time` and the stylesheet draws the ring; letting
 * go, moving hold.cancelMove px or leaving stops it; the click that follows a hold is not passed on and does not
 * follow a link (a capture listener, ahead of the element's own). `options.keepMenu`: a mouse's right click keeps the
 * browser's own menu (a link). It returns a function that takes the hold off the element again.
 */
export function watchHold(el: HTMLElement, onHold: () => void, time: number = HOLD_TIME, options: HoldOptions = {}): () => void {
  const ringTime = holdRingTime(time);
  let timers: number[] = [];
  let from: [number, number] = [0, 0];
  let held = false;
  let pointer: string | null = null;
  const stop = () => {
    timers.forEach((t) => window.clearTimeout(t));
    timers = [];
    el.removeAttribute('data-holding');
    el.style.removeProperty('--nurvus-hold-time');
  };
  const off: Array<() => void> = [];
  const on = <K extends keyof HTMLElementEventMap>(type: K, listener: (event: HTMLElementEventMap[K]) => void, capture = false) => {
    el.addEventListener(type, listener, capture);
    off.push(() => el.removeEventListener(type, listener, capture));
  };
  el.setAttribute('data-hold', '');
  on('pointerdown', (event) => {
    pointer = event.pointerType;
    if (event.button !== 0) return;
    stop();
    held = false;
    from = [event.clientX, event.clientY];
    if (ringTime !== null) {
      timers.push(window.setTimeout(() => {
        el.style.setProperty('--nurvus-hold-time', `${ringTime}ms`);
        el.setAttribute('data-holding', '');
      }, time - ringTime));
    }
    timers.push(window.setTimeout(() => { stop(); held = true; onHold(); }, time));
  });
  on('pointermove', (event) => {
    if (timers.length && holdMoved(from, event.clientX, event.clientY)) stop();
  });
  on('pointerup', stop);
  on('pointerleave', stop);
  on('pointercancel', stop);
  on('contextmenu', (event) => { if (holdKeepsMenu(options.keepMenu, pointer)) stop(); else event.preventDefault(); });
  on('mousedown', (event) => { if (held) event.preventDefault(); });
  on('keydown', () => { held = false; pointer = null; });
  on('click', (event) => {
    if (!held) return;
    held = false;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);
  return () => {
    stop();
    off.forEach((remove) => remove());
    el.removeAttribute('data-hold');
  };
}
