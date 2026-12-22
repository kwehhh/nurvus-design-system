import classNames from 'classnames';
import CONSTANT from '../constants';
import Icon from './Icon';
import { spawn, ElementProps } from './spawn';
import { TOAST_ICON, toastStore, ToastState } from '../toast';
import '../components/ToastHost/ToastHost.scss';

export { toast, TOAST_MS, TOAST_MS_PER_WORD, toastMsFor } from '../toast';
export type { ToastTone } from '../toast';

export type ToastHostProps = ElementProps;

/**
 * Where toasts show, as plain DOM: the same markup as the React ToastHost.
 * Append it to the page once (`document.body.append(ToastHost())`), then
 * `toast.success('Saved')` from anywhere. It follows the store by itself;
 * once it has been on the page and is taken off, it stops listening.
 */
export default function ToastHost(props: ToastHostProps = {}): HTMLDivElement {
  const { className, ...rest } = props;
  const message = spawn<HTMLParagraphElement>({ tag: 'p', className: 'toast-message', role: 'status' });
  const close = spawn<HTMLButtonElement>({
    tag: 'button',
    type: 'button',
    className: classNames('toast-close', CONSTANT.CLASS_PREFIX),
    'aria-label': 'Dismiss',
    title: 'Dismiss',
    onClick: () => toastStore.dismiss(),
    children: Icon({ name: 'close' }),
  });
  let icon = Icon({ name: 'check-circle', className: 'toast-icon' });
  const mark = spawn<HTMLSpanElement>({ tag: 'span', className: 'toast-mark', 'aria-hidden': 'true', children: icon });
  const card = spawn<HTMLDivElement>({
    className: classNames('toast', CONSTANT.CLASS_PREFIX),
    onMouseEnter: () => toastStore.hold(),
    onMouseLeave: () => toastStore.release(),
    onFocusin: () => toastStore.hold(),
    onFocusout: () => toastStore.release(),
    children: [mark, message],
  });
  const host = spawn<HTMLDivElement>({ ...rest, className: classNames(className, 'toast-host', CONSTANT.CLASS_PREFIX), children: card });

  let nonce = 0;
  let seen = false;
  const draw = (state: ToastState) => {
    if (seen && !host.isConnected) { stop(); return; }
    if (host.isConnected) seen = true;
    host.toggleAttribute('data-shown', state.shown);
    card.setAttribute('data-tone', state.tone);
    const next = Icon({ name: TOAST_ICON[state.tone], className: 'toast-icon' });
    icon.replaceWith(next);
    icon = next;
    // A new span per show says the words again; dismissing leaves them be.
    if (state.nonce !== nonce) {
      nonce = state.nonce;
      message.replaceChildren(spawn({ tag: 'span', children: state.message }));
    }
    if (state.shown && !close.isConnected) card.append(close);
    if (!state.shown && close.isConnected) close.remove();
  };
  const stop = toastStore.subscribe(draw);
  draw(toastStore.get());
  return host;
}
