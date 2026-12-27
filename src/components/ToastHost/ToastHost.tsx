import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import { TOAST_ICON, toastStore, ToastState } from '../../toast';
import { afterDismiss, placeToasts, TOAST_FIRST_HEIGHT } from '../../toastStack';
import './ToastHost.scss';

export { toast, TOAST_MS, TOAST_MS_PER_WORD, TOAST_ACTION_MS, TOAST_CAP, toastMsFor } from '../../toast';
export type { ToastTone, ToastAction, ToastOptions } from '../../toast';

export type ToastPlacement = 'bottom' | 'top';

export interface ToastHostProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Where toasts show. `bottom`: at the foot of the screen. `top`: under the page's top bar, for a page with a bar
   * pinned at its foot (an action bar, an Island), so a message never covers the page's main action.
   */
  placement?: ToastPlacement;
  /**
   * With `placement="top"`: the bottom edge of the page's top bar, in px from the top of the window. The toast stands
   * 16 under it. With none, 16 under the top of the window.
   */
  topOffset?: number;
  /** Custom class name. */
  className?: string;
}

/**
 * Where toasts show: put one on the page, once, at the end of the app.
 * Then `toast.success('Saved')` or `toast.error('Could not save. Try again.')`
 * from anywhere, no provider or prop needed. At the foot of the screen, each
 * for 3 seconds (longer words longer). Several at once: two stack, the newest
 * at the front; a third piles them behind the newest, and a pointer, focus or
 * a press opens the pile. At most five. None leaves while a pointer or focus
 * is on them. Screen readers hear each one's words (a status), and Dismiss
 * closes one. A toast can carry one action (`{ action: { label: 'Undo',
 * onPress } }`): a button after the words, and it stays at least 8 seconds.
 *
 * For work with no obvious place on the page: a save, a copy, a send. Not
 * for what is wrong with something typed: that goes under the field.
 *
 * On a page with a bar pinned at its foot, `placement="top"` shows them under
 * the page's top bar instead (`topOffset`: that bar's bottom edge), coming
 * from above, the stack growing downward: a message never covers the page's
 * main action.
 */
export default function ToastHost({ placement = 'bottom', topOffset, className, style, ...restProps }: ToastHostProps) {
  const top = placement === 'top';
  const [state, setState] = React.useState<ToastState>(toastStore.get);
  React.useEffect(() => toastStore.subscribe(setState), []);
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [opened, setOpened] = React.useState(false);
  const [heights, setHeights] = React.useState<Record<number, number>>({});
  // A new card is drawn below the foot first, then moved to its place, so it rises in.
  const [risen, setRisen] = React.useState<Record<number, true>>({});
  const stack = React.useRef<HTMLDivElement>(null);
  const kept = React.useRef<Record<number, React.CSSProperties>>({});

  const { items, said } = state;
  const live = items.filter((t) => t.shown);
  const count = live.length;
  // The last one gone: closed again, so the next ones come piled (set while rendering, React's way to follow a value).
  if (count === 0 && (opened || hovered || focused)) { setOpened(false); setHovered(false); setFocused(false); }

  const held = count > 0 && (hovered || focused || opened);
  React.useEffect(() => { if (held) toastStore.hold(); else toastStore.release(); }, [held]);

  const front = [...live].reverse().map((t) => t.id);
  const layout = placeToasts(front, (id) => heights[id] ?? TOAST_FIRST_HEIGHT, held);

  // Each card's own height, read once it is drawn and whenever the stack's width changes.
  React.useLayoutEffect(() => {
    const el = stack.current;
    if (!el) return undefined;
    const measure = () => {
      const next: Record<number, number> = {};
      el.querySelectorAll<HTMLElement>('[data-toast]').forEach((place) => {
        const card = place.firstElementChild as HTMLElement | null;
        if (card) next[Number(place.dataset.toast)] = card.offsetHeight;
      });
      setHeights((was) => (Object.keys(next).length === Object.keys(was).length && Object.keys(next).every((id) => was[Number(id)] === next[Number(id)]) ? was : next));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [items.length]);

  React.useEffect(() => {
    const fresh = items.filter((t) => !risen[t.id]);
    if (!fresh.length) return undefined;
    const frame = requestAnimationFrame(() => setRisen((was) => ({ ...Object.fromEntries(items.map((t) => [t.id, true as const])), ...was })));
    return () => cancelAnimationFrame(frame);
  }, [items, risen]);

  return (
    <div
      className={ classNames(className, 'toast-host', CONSTANT.CLASS_PREFIX) }
      data-placement={ top ? 'top' : undefined }
      data-shown={ count > 0 || undefined }
      data-piled={ (layout.piles && !held) || undefined }
      style={ top && topOffset != null ? { '--toast-top': `${topOffset}px`, ...style } as React.CSSProperties : style }
      { ...restProps }
    >
      { /* Always here, so screen readers are listening before the words come. A new span per toast says the same
          words again; one leaving changes nothing here, so it is not said again on the way out. */ }
      <p className="toast-live" role="status">{ said ? <span key={ said.id }>{ said.message }</span> : null }</p>
      <div
        ref={ stack }
        className="toast-stack"
        style={ { height: layout.tall } }
        onMouseEnter={ () => setHovered(true) }
        onMouseLeave={ () => setHovered(false) }
        onFocus={ () => setFocused(true) }
        onBlur={ (e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false); } }
        // A press opens a pile, and closes it again: a phone has no pointer to rest on it.
        onClick={ layout.piles ? () => setOpened((o) => !o) : undefined }
      >
        { items.map((item) => {
          const place = layout.places.get(item.id);
          // One leaving stays where it was: its place is the one it last had.
          // (At the top the stack grows downward: the same distance, the other way.)
          if (place) kept.current[item.id] = { '--toast-y': `${top ? -place.y : place.y}px`, '--toast-scale': place.scale, '--toast-seen': place.seen, zIndex: count - place.index, height: place.whole ? undefined : layout.clip } as React.CSSProperties;
          return (
            <div
              key={ item.id }
              className="toast-place"
              data-toast={ item.id }
              data-front={ place?.index === 0 || undefined }
              data-behind={ (place && !place.whole) || undefined }
              data-risen={ (risen[item.id] && item.shown) || undefined }
              data-leaving={ !item.shown || undefined }
              style={ kept.current[item.id] }
              aria-hidden={ item.shown ? undefined : true }
            >
              <div className={ classNames('toast', CONSTANT.CLASS_PREFIX) } data-tone={ item.tone }>
                <span className="toast-mark" aria-hidden="true"><Icon name={ TOAST_ICON[item.tone] } className="toast-icon" /></span>
                <p className="toast-message">{ item.message }</p>
                { item.action ? (
                  <button
                    type="button"
                    className={ classNames('toast-action', CONSTANT.CLASS_PREFIX) }
                    tabIndex={ item.shown ? undefined : -1 }
                    onClick={ (e) => { e.stopPropagation(); afterDismiss(e.currentTarget, e.detail === 0); toastStore.act(item.id); } }
                  >
                    { item.action.label }
                  </button>
                ) : null }
                <button
                  type="button"
                  className={ classNames('toast-close', CONSTANT.CLASS_PREFIX) }
                  aria-label="Dismiss"
                  title="Dismiss"
                  tabIndex={ item.shown ? undefined : -1 }
                  onClick={ (e) => { e.stopPropagation(); afterDismiss(e.currentTarget, e.detail === 0); toastStore.dismiss(item.id); } }
                >
                  <Icon name="close" size="1.25rem" />
                </button>
              </div>
            </div>
          );
        }) }
      </div>
    </div>
  );
}
