import classNames from 'classnames';
import CONSTANT from '../constants';
import Icon from './Icon';
import { spawn, ElementProps } from './spawn';
import { TOAST_ICON, toastStore, ToastItem, ToastState } from '../toast';
import { afterDismiss, placeToasts, TOAST_FIRST_HEIGHT } from '../toastStack';
import '../components/ToastHost/ToastHost.scss';

export { toast, TOAST_MS, TOAST_MS_PER_WORD, TOAST_ACTION_MS, TOAST_CAP, toastMsFor } from '../toast';
export type { ToastTone, ToastAction, ToastOptions } from '../toast';

export type ToastPlacement = 'bottom' | 'top';

export interface ToastHostProps extends ElementProps {
  /**
   * Where toasts show. `bottom`: at the foot of the screen. `top`: under the page's top bar, for a page with a bar
   * pinned at its foot (an action bar, an Island), so a message never covers the page's main action.
   */
  placement?: ToastPlacement;
  /**
   * With `placement: 'top'`: the bottom edge of the page's top bar, in px from the top of the window. The toast stands
   * 16 under it. With none, 16 under the top of the window.
   */
  topOffset?: number;
}

/**
 * Where toasts show, as plain DOM: the same markup as the React ToastHost.
 * Append it to the page once (`document.body.append(ToastHost())`), then
 * `toast.success('Saved')` from anywhere. Several at once: two stack, a third
 * piles them behind the newest, and a pointer, focus or a press opens the
 * pile. It follows the store by itself; once it has been on the page and is
 * taken off, it stops listening. On a page with a bar pinned at its foot,
 * `placement: 'top'` shows them under the page's top bar instead
 * (`topOffset`: that bar's bottom edge), so a message never covers the
 * page's main action.
 */
export default function ToastHost(props: ToastHostProps = {}): HTMLDivElement {
  const { className, placement = 'bottom', topOffset, ...rest } = props;
  const top = placement === 'top';
  const live = spawn<HTMLParagraphElement>({ tag: 'p', className: 'toast-live', role: 'status' });
  const stack = spawn<HTMLDivElement>({ className: 'toast-stack' });
  const host = spawn<HTMLDivElement>({ ...rest, className: classNames(className, 'toast-host', CONSTANT.CLASS_PREFIX), children: [live, stack] });
  if (top) {
    host.setAttribute('data-placement', 'top');
    if (topOffset != null) host.style.setProperty('--toast-top', `${topOffset}px`);
  }

  let hovered = false;
  let focused = false;
  let opened = false;
  let saidId = 0;
  let piles = false;
  const places = new Map<number, HTMLDivElement>();

  const card = (item: ToastItem): HTMLDivElement => spawn<HTMLDivElement>({
    className: 'toast-place',
    'data-toast': item.id,
    children: spawn({
      className: classNames('toast', CONSTANT.CLASS_PREFIX),
      'data-tone': item.tone,
      children: [
        spawn({ tag: 'span', className: 'toast-mark', 'aria-hidden': 'true', children: Icon({ name: TOAST_ICON[item.tone], className: 'toast-icon' }) }),
        spawn({ tag: 'p', className: 'toast-message', children: item.message }),
        item.action ? spawn({
          tag: 'button',
          type: 'button',
          className: classNames('toast-action', CONSTANT.CLASS_PREFIX),
          onClick: (event: MouseEvent) => { event.stopPropagation(); afterDismiss(event.currentTarget as HTMLElement, event.detail === 0); toastStore.act(item.id); },
          children: item.action.label,
        }) : null,
        spawn({
          tag: 'button',
          type: 'button',
          className: classNames('toast-close', CONSTANT.CLASS_PREFIX),
          'aria-label': 'Dismiss',
          title: 'Dismiss',
          onClick: (event: MouseEvent) => { event.stopPropagation(); afterDismiss(event.currentTarget as HTMLElement, event.detail === 0); toastStore.dismiss(item.id); },
          children: Icon({ name: 'close', size: '1.25rem' }),
        }),
      ],
    }),
  });

  const flag = (el: Element, name: string, on: boolean) => { if (on) el.setAttribute(name, 'true'); else el.removeAttribute(name); };

  let seen = false;
  const draw = (state: ToastState = toastStore.get()) => {
    if (seen && !host.isConnected) { stop(); return; }
    if (host.isConnected) seen = true;
    const { items, said } = state;
    const shown = items.filter((t) => t.shown);
    const count = shown.length;
    if (count === 0) { hovered = false; focused = false; opened = false; }
    const held = count > 0 && (hovered || focused || opened);
    if (held) toastStore.hold(); else toastStore.release();

    // A new span per toast says the words again; one leaving changes nothing here.
    if (said && said.id !== saidId) {
      saidId = said.id;
      live.replaceChildren(spawn({ tag: 'span', children: said.message }));
    }

    // The cards: one per toast, in the order they came; gone ones are taken off.
    places.forEach((el, id) => { if (!items.some((t) => t.id === id)) { el.remove(); places.delete(id); } });
    items.forEach((item) => {
      if (places.has(item.id)) return;
      const el = card(item);
      places.set(item.id, el);
      stack.append(el);
      // Drawn below the foot first, then moved to its place, so it rises in.
      requestAnimationFrame(() => { if (el.isConnected && !el.hasAttribute('data-leaving')) el.setAttribute('data-risen', 'true'); });
    });

    const front = [...shown].reverse().map((t) => t.id);
    const layout = placeToasts(front, (id) => (places.get(id)?.firstElementChild as HTMLElement | null)?.offsetHeight || TOAST_FIRST_HEIGHT, held);
    piles = layout.piles;
    stack.style.height = `${layout.tall}px`;
    flag(host, 'data-shown', count > 0);
    flag(host, 'data-piled', layout.piles && !held);
    items.forEach((item) => {
      const el = places.get(item.id)!;
      const place = layout.places.get(item.id);
      flag(el, 'data-leaving', !item.shown);
      flag(el, 'aria-hidden', !item.shown);
      if (!item.shown) { el.removeAttribute('data-risen'); el.querySelectorAll('button').forEach((button) => button.setAttribute('tabindex', '-1')); }
      // One leaving stays where it was: its place is the one it last had.
      if (!place) return;
      // At the top the stack grows downward: the same distance, the other way.
      el.style.setProperty('--toast-y', `${top ? -place.y : place.y}px`);
      el.style.setProperty('--toast-scale', String(place.scale));
      el.style.setProperty('--toast-seen', String(place.seen));
      el.style.zIndex = String(count - place.index);
      el.style.height = place.whole ? '' : `${layout.clip}px`;
      flag(el, 'data-front', place.index === 0);
      flag(el, 'data-behind', !place.whole);
    });
  };

  stack.addEventListener('mouseenter', () => { hovered = true; draw(); });
  stack.addEventListener('mouseleave', () => { hovered = false; draw(); });
  stack.addEventListener('focusin', () => { focused = true; draw(); });
  stack.addEventListener('focusout', (event) => { if (!stack.contains(event.relatedTarget as Node | null)) { focused = false; draw(); } });
  // A press opens a pile, and closes it again: a phone has no pointer to rest on it.
  stack.addEventListener('click', () => { if (!piles) return; opened = !opened; draw(); });
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => draw()).observe(stack);

  const stop = toastStore.subscribe(draw);
  draw();
  return host;
}
