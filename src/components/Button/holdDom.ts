import metrics from './metrics.json';

/**
 * Button's `onHold` for an element made without React (Respawn's Button): the same as useHold.ts, as DOM listeners.
 * Held `time` ms, onHold runs; after metrics.json hold.ringDelay the button gets `data-holding` and
 * `--nurvus-hold-time` and Button.scss draws the ring; letting go, moving hold.cancelMove px or leaving stops it; the
 * click that follows a hold is not passed on (a capture listener, ahead of the button's own).
 */
export function watchHold(el: HTMLElement, onHold: () => void, time: number = metrics.hold.time): void {
  const { ringDelay, cancelMove } = metrics.hold;
  let timers: number[] = [];
  let from: [number, number] = [0, 0];
  let held = false;
  const stop = () => {
    timers.forEach((t) => window.clearTimeout(t));
    timers = [];
    el.removeAttribute('data-holding');
    el.style.removeProperty('--nurvus-hold-time');
  };
  el.setAttribute('data-hold', '');
  el.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    stop();
    held = false;
    from = [event.clientX, event.clientY];
    if (time > ringDelay) {
      timers.push(window.setTimeout(() => {
        el.style.setProperty('--nurvus-hold-time', `${time - ringDelay}ms`);
        el.setAttribute('data-holding', '');
      }, ringDelay));
    }
    timers.push(window.setTimeout(() => { stop(); held = true; onHold(); }, time));
  });
  el.addEventListener('pointermove', (event) => {
    if (timers.length && Math.hypot(event.clientX - from[0], event.clientY - from[1]) >= cancelMove) stop();
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((type) => el.addEventListener(type, stop));
  el.addEventListener('contextmenu', (event) => event.preventDefault());
  el.addEventListener('mousedown', (event) => { if (held) event.preventDefault(); });
  el.addEventListener('keydown', () => { held = false; });
  el.addEventListener('click', (event) => {
    if (!held) return;
    held = false;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);
}
