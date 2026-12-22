import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import { TOAST_ICON, toastStore, ToastState } from '../../toast';
import './ToastHost.scss';

export { toast, TOAST_MS, TOAST_MS_PER_WORD, toastMsFor } from '../../toast';
export type { ToastTone } from '../../toast';

export interface ToastHostProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Custom class name. */
  className?: string;
}

/**
 * Where toasts show: put one on the page, once, at the end of the app.
 * Then `toast.success('Saved')` or `toast.error('Could not save. Try again.')`
 * from anywhere, no provider or prop needed. One at a time, at the foot of the
 * screen, for 4 seconds; a pointer or focus on it keeps it there. Screen
 * readers hear the words (a status), and Dismiss closes it.
 *
 * For work with no obvious place on the page: a save, a copy, a send. Not
 * for what is wrong with something typed: that goes under the field.
 */
export default function ToastHost({ className, ...restProps }: ToastHostProps) {
  const [state, setState] = React.useState<ToastState>(toastStore.get);
  React.useEffect(() => toastStore.subscribe(setState), []);
  const { message, tone, shown, nonce } = state;
  return (
    <div className={ classNames(className, 'toast-host', CONSTANT.CLASS_PREFIX) } data-shown={ shown || undefined } { ...restProps }>
      <div
        className={ classNames('toast', CONSTANT.CLASS_PREFIX) }
        data-tone={ tone }
        onMouseEnter={ toastStore.hold }
        onMouseLeave={ toastStore.release }
        onFocus={ toastStore.hold }
        onBlur={ toastStore.release }
      >
        <span className="toast-mark" aria-hidden="true"><Icon name={ TOAST_ICON[tone] } className="toast-icon" /></span>
        { /* Always here, so screen readers are listening before the words come. A new
            span per show says the same words again; dismissing changes nothing here,
            so it is not said again on the way out. */ }
        <p className="toast-message" role="status">{ nonce ? <span key={ nonce }>{ message }</span> : null }</p>
        { shown ? (
          <button type="button" className={ classNames('toast-close', CONSTANT.CLASS_PREFIX) } aria-label="Dismiss" title="Dismiss" onClick={ toastStore.dismiss }>
            <Icon name="close" />
          </button>
        ) : null }
      </div>
    </div>
  );
}
