import classNames from 'classnames';
import CONSTANT from '../constants';
import { fieldId } from '../fieldId';
import { dialogKeydown, modalOpened } from '../dialog';
import { DIALOG_CLOSE_MS, DialogState } from '../components/Dialog/behaviour';
import Button from './Button';
import Title from './Title';
import { spawn, Child, ElementProps } from './spawn';
import { NurvusElement } from './update';
import '../components/Dialog/Dialog.scss';

export interface DialogProps extends ElementProps {
  /** Shows it (it grows in from 60%, starting 40% of its height lower), or hides it (it sinks away as it fades). */
  visible?: boolean;
  /** Called on Esc, on its Close and on a click on the page behind it. Hide it in it: dialog.update({ visible: false }). */
  onClose?: () => void;
  /** A heading at its top, with a Close beside it; the dialog is named by it. */
  title?: Child;
  /** Its name for screen readers when it has no title. Or pass 'aria-labelledby', for words in it. */
  label?: string;
  /** How wide it gets at most: small 400, medium 460, large 640. As the React Dialog. */
  size?: 'small' | 'medium' | 'large';
  /** What it holds. */
  children?: Child;
  /** Appends it to this element when it is made, e.g. document.body. */
  mountEl?: Element;
  /** Its id; the title gets "<id>-title". */
  id?: string;
}

/**
 * A panel in the middle of the screen over the dimmed page, as plain DOM: the same markup, motion and dialog
 * behaviour as the React Dialog. Returns its outer element (`<div class="dialog-portal nurvus">`): mount it on
 * document.body, or pass `mountEl: document.body`.
 *
 *   const dialog = Dialog({ title: 'Rename the board', mountEl: document.body, onClose: () => dialog.update({ visible: false }), children: … });
 *   dialog.update({ visible: true });   // grows in; focus goes in
 *
 * update({ visible }) changes it in place, so it moves; other changes rebuild what is inside.
 */
export default function Dialog(props: DialogProps = {}): NurvusElement<HTMLDivElement, DialogProps> {
  const { mountEl, ...initial } = props;
  let current: DialogProps = initial;
  let state: DialogState = current.visible ? 'open' : 'closed';
  let closeModal: (() => void) | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const dialogId = fieldId(current.id, 'dialog');

  const portal = spawn<HTMLDivElement>({ className: classNames('dialog-portal', CONSTANT.CLASS_PREFIX) }) as NurvusElement<HTMLDivElement, DialogProps>;
  const scrim = spawn({ className: classNames('dialog-scrim', CONSTANT.CLASS_PREFIX), 'aria-hidden': 'true', onClick: () => current.onClose?.() });

  const build = () => {
    const { title, label, children, className, visible: _visible, size: _size, onClose: _onClose, id: _id, events, ...rest } = current;
    const titleId = `${dialogId}-title`;
    return spawn<HTMLDivElement>({
      id: dialogId,
      className: classNames(className, 'dialog', CONSTANT.CLASS_PREFIX),
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': title ? titleId : undefined,
      'aria-label': title ? undefined : label,
      tabindex: -1,
      ...rest,
      events: {
        ...(events as object),
        keydown: (event: KeyboardEvent, node: HTMLElement) => {
          dialogKeydown(event, node, current.onClose);
          if (events && (events as any).keydown) (events as any).keydown(event, node);
        },
      },
      children: [
        title
          ? {
            className: 'dialog-head',
            children: [
              Title({ level: 2, id: titleId, className: 'dialog-title', children: title }),
              Button({ type: 'ghost', tone: 'muted', icon: 'close', 'aria-label': 'Close', onClick: () => current.onClose?.() }),
            ],
          }
          : null,
        { className: 'dialog-body', children },
      ],
    });
  };

  let dialog = build();
  portal.append(scrim, dialog);

  const sync = () => {
    portal.setAttribute('data-state', state);
    portal.setAttribute('data-size', current.size ?? 'medium');
  };
  sync();

  portal.update = (changes) => {
    const was = Boolean(current.visible);
    current = { ...current, ...changes };
    if (Object.keys(changes).some((key) => key !== 'visible')) {
      const next = build();
      dialog.replaceWith(next);
      dialog = next;
    }
    const visible = Boolean(current.visible);
    if (visible !== was) {
      if (timer) { clearTimeout(timer); timer = null; }
      state = visible ? 'open' : 'closing';
      if (!visible) timer = setTimeout(() => { timer = null; state = 'closed'; sync(); }, DIALOG_CLOSE_MS);
    }
    sync();
    if (visible && !was) closeModal = modalOpened(dialog);
    if (!visible && was && closeModal) { closeModal(); closeModal = null; }
    return portal;
  };

  if (mountEl) mountEl.appendChild(portal);
  if (current.visible) closeModal = modalOpened(dialog);
  return portal;
}
