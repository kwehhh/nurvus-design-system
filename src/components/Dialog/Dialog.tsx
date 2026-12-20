import React from 'react';
import ReactDOM from 'react-dom';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Button from '../Button/Button';
import Title from '../Title/Title';
import { dialogKeydown, modalOpened } from '../../dialog';
import { useFieldId } from '../../useFieldId';
import { DIALOG_CLOSE_MS, DialogState } from './behaviour';
import './Dialog.scss';

export type DialogSize = 'small' | 'medium' | 'large';

export interface DialogProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Shows it (it grows in from 60%, starting 40% of its height lower), or hides it (it sinks away as it fades). */
  visible?: boolean;
  /** Called on Esc, on its Close and on a click on the page behind it. Set visible to false in it. */
  onClose?: () => void;
  /** A heading at its top, with a Close beside it; the dialog is named by it. */
  title?: React.ReactNode;
  /** Its name for screen readers when it has no title ("Your account"). Or pass aria-labelledby, for words in it. */
  label?: string;
  /** How wide it gets at most: small 400 (a question), medium 460 (a panel: the Account Panel's), large 640 (a form). */
  size?: DialogSize;
  /** What it holds. A tall one scrolls inside the dialog. */
  children?: React.ReactNode;
  /** Its id; the title gets "<id>-title". */
  id?: string;
  /** Custom class name. */
  className?: string;
}

/**
 * A panel in the middle of the screen over the dimmed page, for something to read or do before going back to the
 * page: a question, a short form, a person's account. A modal dialog, rendered into <body>: focus moves into it, Tab
 * stays inside, Esc, its Close or a click on the page behind closes it, and focus goes back to the button that opened
 * it. The page behind stops scrolling. It opens by growing from 60% of its size, starting 40% of its own height lower,
 * in 0.3s, and leaves in 0.2s (a fade alone when the device asks for less motion). On a phone it takes the screen's
 * width, 16 from each edge.
 */
export default function Dialog({
  visible = false,
  onClose,
  title,
  label,
  size = 'medium',
  children,
  id,
  className,
  onKeyDown,
  ...restProps
}: DialogProps) {
  const dialogId = useFieldId(id, 'dialog');
  const ref = React.useRef<HTMLDivElement>(null);
  const [state, setState] = React.useState<DialogState>(visible ? 'open' : 'closed');
  // Changed as it renders, not in an effect after: a frame drawn "closed" between open and closing would snap it to
  // where it grows from instead of letting it sink away.
  const [was, setWas] = React.useState(visible);
  if (visible !== was) {
    setWas(visible);
    setState(visible ? 'open' : 'closing');
  }
  React.useEffect(() => {
    if (state !== 'closing') return undefined;
    const timer = setTimeout(() => setState('closed'), DIALOG_CLOSE_MS);
    return () => clearTimeout(timer);
  }, [state]);
  React.useEffect(() => {
    if (!visible || !ref.current) return undefined;
    return modalOpened(ref.current);
  }, [visible]);

  const titleId = `${dialogId}-title`;
  const dialog = (
    <div className={ classNames('dialog-portal', CONSTANT.CLASS_PREFIX) } data-state={ state } data-size={ size }>
      <div className={ classNames('dialog-scrim', CONSTANT.CLASS_PREFIX) } aria-hidden="true" onClick={ () => onClose?.() } />
      <div
        ref={ ref }
        id={ dialogId }
        className={ classNames(className, 'dialog', CONSTANT.CLASS_PREFIX) }
        role="dialog"
        aria-modal="true"
        aria-labelledby={ title ? titleId : undefined }
        aria-label={ title ? undefined : label }
        tabIndex={ -1 }
        { ...restProps }
        onKeyDown={ (e) => { dialogKeydown(e.nativeEvent, e.currentTarget, onClose); onKeyDown?.(e); } }
      >
        { title ? (
          <div className="dialog-head">
            <Title level={ 2 } id={ titleId } className="dialog-title">{ title }</Title>
            <Button type="ghost" tone="muted" icon="close" aria-label="Close" onClick={ () => onClose?.() } />
          </div>
        ) : null }
        <div className="dialog-body">{ children }</div>
      </div>
    </div>
  );
  // On a server (no document) there is no body to put it in: nothing, so a page holding a Dialog still renders there.
  if (typeof document === 'undefined') return null;
  return ReactDOM.createPortal(dialog, document.body);
}
