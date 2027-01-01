import { watchHold as watch } from '../components/Button/holdDom';
import { HOLD_TIME, HoldOptions } from '../hold';

/**
 * Press and hold on an app's own element (Patterns › Press and Hold), as Respawn's Button and a Respawn Menu's row
 * have it: held `time` ms (1000 unless given), onHold runs, with the ring drawn round the element meanwhile.
 * `options.keepMenu`: a mouse's right click keeps the browser's own menu (a link). It returns a function that takes
 * the hold off the element again. Its own function here, so this entry's types name nothing of the React parts.
 */
export function watchHold(el: HTMLElement, onHold: () => void, time: number = HOLD_TIME, options: HoldOptions = {}): () => void {
  return watch(el, onHold, time, options);
}
