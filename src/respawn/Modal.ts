import classNames from 'classnames';
import CONSTANT from '../constants';
import { fieldId } from '../fieldId';
import { dialogKeydown, markScrolled, modalOpened } from '../dialog';
import { MODAL_CLOSE_MS, ModalState } from '../components/Modal/behaviour';
import { expandFrom, originOf, showOrigin, ExpandAnchor, ExpandFlight, ExpandOrigin } from '../expandFrom';
import { restackFooter, watchFooter } from '../stackFooter';
import { swapFocus, swapMeasure, swapStill, swapWindow, SwapFrom, SwapMotion, SwapRun } from '../windowSwap';
import Button from './Button';
import Title from './Title';
import { spawn, Child, ElementProps } from './spawn';
import { NurvusElement } from './update';
import '../components/Modal/Modal.scss';

export interface ModalProps extends ElementProps {
  /** Shows it (it grows in from 60%, starting 40% of its height lower), or hides it (it sinks away as it fades). */
  visible?: boolean;
  /** Called on Esc, on its Close and on a click on the page behind it. Hide it in it: modal.update({ visible: false }). */
  onClose?: () => void;
  /** Called once it has finished closing and is gone (after its leaving time, 0.2s), as a Sheet's. */
  onClosed?: () => void;
  /** A heading at its top, with a Close beside it; the modal is named by it. */
  title?: Child;
  /** Its name for screen readers when it has no title. Or pass 'aria-labelledby', for words in it. */
  label?: string;
  /** How wide it gets at most: small 400, medium 460, large 640. As the React Modal. */
  size?: 'small' | 'medium' | 'large';
  /** What it holds. */
  children?: Child;
  /**
   * What stays at its foot while the rest scrolls: the way out on the left, the action on the right
   * (Cancel, then Save), under a hairline: sharing the width on a phone, each at least its own width, at the right edge
   * from 640 wide up. When they don't fit side by side they stack, full width, the action on top (first for Tab too), as
   * the React Modal's. Always in reach, the keyboard up too. Patterns › Actions.
   */
  footer?: Child;
  /** With a footer, one line above its buttons, under the footer's hairline and 8 from the buttons: what the press will do when the button's words cannot say it all. Give your words an id and the action aria-describedby that id. */
  footerNote?: Child;
  /** No padding of its own: what it holds runs to the window's edges (a drawing board, a picture). Sets --nurvus-modal-pad to 0. */
  flush?: boolean;
  /** What it grows out of, and shrinks back into: the card or row that was pressed (the element, or a function that finds it). Hidden while the modal is open. As the React Modal's. */
  openFrom?: ExpandOrigin;
  /** With openFrom, what keeps its place while the rest fades: pairs of CSS selectors, one in the thing pressed and one in the modal. */
  openFromAnchors?: ExpandAnchor[];
  /**
   * Says which thing it is showing (a note's id). update({ contentKey, title, children, footer }) while it is open swaps
   * one for the other: what it held slides out one way as the new slides in from the other, the box goes from the old
   * size to the new, and the dimmed page behind does not change. As the React Modal's.
   */
  contentKey?: string | number;
  /** How a change of contentKey is drawn: slide (the default), or none, the new content at once. */
  swap?: SwapMotion;
  /** With contentKey, the side the new content comes in from: end (the default) or start (going back). */
  swapFrom?: SwapFrom;
  /** Appends it to this element when it is made, e.g. document.body. */
  mountEl?: Element;
  /** Its id; the title gets "<id>-title". */
  id?: string;
}

/**
 * A panel in the middle of the screen over the dimmed page, as plain DOM: the same markup, motion and modal
 * behaviour as the React Modal. Returns its outer element (`<div class="modal-portal nurvus">`): mount it on
 * document.body, or pass `mountEl: document.body`.
 *
 *   const modal = Modal({ title: 'Rename the board', mountEl: document.body, onClose: () => modal.update({ visible: false }), children: … });
 *   modal.update({ visible: true });   // grows in; focus goes in
 *
 * update({ visible }) changes it in place, so it moves; other changes rebuild what is inside.
 */
export default function Modal(props: ModalProps = {}): NurvusElement<HTMLDivElement, ModalProps> {
  const { mountEl, ...initial } = props;
  let current: ModalProps = initial;
  let state: ModalState = current.visible ? 'open' : 'closed';
  let closeModal: (() => void) | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const modalId = fieldId(current.id, 'modal');

  const portal = spawn<HTMLDivElement>({ className: classNames('modal-portal', CONSTANT.CLASS_PREFIX) }) as NurvusElement<HTMLDivElement, ModalProps>;
  const scrim = spawn({ className: classNames('modal-scrim', CONSTANT.CLASS_PREFIX), 'aria-hidden': 'true', onClick: () => current.onClose?.() });

  const build = () => {
    const { title, label, children, footer, footerNote, flush: _flush, className, visible: _visible, size: _size, onClose: _onClose, onClosed: _onClosed, id: _id, openFrom: _openFrom, openFromAnchors: _anchors, contentKey, swap: _swap, swapFrom: _swapFrom, events, ...rest } = current;
    const titleId = `${modalId}-title`;
    const content = [
      title
        ? {
          className: 'modal-head',
          children: [
            Title({ level: 2, id: titleId, className: 'modal-title', children: title }),
            Button({ type: 'ghost', tone: 'muted', icon: 'close', flush: 'end', 'aria-label': 'Close', onClick: () => current.onClose?.() }),
          ],
        }
        : null,
      // Its body says when it has scrolled, so the line where its rows are cut shows (as the React Modal).
      { className: 'modal-body', events: { scroll: (_event: Event, node: HTMLElement) => markScrolled(node) }, children },
      footer && !(footerNote === undefined || footerNote === null || footerNote === false || footerNote === '') ? { className: 'modal-footer-note', children: footerNote } : null,
      footer ? { className: 'modal-footer', children: footer } : null,
    ];
    return spawn<HTMLDivElement>({
      id: modalId,
      className: classNames(className, 'modal-box', CONSTANT.CLASS_PREFIX),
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
      // contentKey: what it holds is in a pane, so it can be swapped (as the React Modal), with a line that says the
      // new content's name to a screen reader.
      children: contentKey === undefined ? content : [
        { className: 'modal-pane', 'data-pane': 'in', 'data-footer': footer ? 'true' : undefined, children: content },
        { className: 'window-live', role: 'status', 'aria-live': 'polite' },
      ],
    });
  };

  let box = build();
  portal.append(scrim, box);

  // Its footer's buttons stack, the action first, when they don't fit side by side (stackFooter.ts): looked at once it
  // is on the page, whenever the footer's size changes, and after each rebuild.
  let unwatch: (() => void) | null = null;
  const watch = () => {
    unwatch?.();
    const foot = box.querySelector<HTMLElement>(':scope > .modal-footer, :scope > [data-pane="in"] > .modal-footer');
    unwatch = foot ? watchFooter(foot, () => restackFooter(foot)) : null;
    if (foot?.isConnected) restackFooter(foot);
  };
  watch();

  const sync = () => {
    portal.setAttribute('data-state', state);
    portal.setAttribute('data-size', current.size ?? 'medium');
    if (current.footer) portal.setAttribute('data-footer', 'true'); else portal.removeAttribute('data-footer');
    if (current.flush) portal.setAttribute('data-flush', 'true'); else portal.removeAttribute('data-flush');
  };
  sync();

  // openFrom: it grows out of the thing pressed, and back into it (src/expandFrom.ts).
  let flight: { move: ExpandFlight; origin: HTMLElement | null } | null = null;
  const land = () => { flight?.move.clear(); showOrigin(flight?.origin); flight = null; };
  const fly = (opening: boolean) => {
    if (current.openFrom === undefined) { land(); return; }
    const kept = flight?.origin;
    flight?.move.clear();
    const origin = originOf(current.openFrom);
    const move = expandFrom(box, origin, { opening, anchors: current.openFromAnchors });
    if (kept && kept !== origin) showOrigin(kept);
    if (!move.ran) showOrigin(origin);
    flight = { move, origin: move.ran ? origin : null };
  };

  // contentKey changed while it is open: the pane it held is put in the new box to play its way out (src/windowSwap.ts).
  let swapRun: SwapRun | null = null;
  portal.update = (changes) => {
    const was = Boolean(current.visible);
    const keyWas = current.contentKey;
    current = { ...current, ...changes };
    if (Object.keys(changes).some((key) => key !== 'visible')) {
      const swaps = was && state === 'open' && current.contentKey !== undefined && keyWas !== undefined && current.contentKey !== keyWas;
      swapRun?.cancel();
      swapRun = null;
      box.querySelector(':scope > [data-pane="out"]')?.remove();
      const paneWas = swaps ? box.querySelector<HTMLElement>(':scope > [data-pane="in"]') : null;
      const before = paneWas ? swapMeasure(box, paneWas) : null;
      const next = build();
      box.replaceWith(next);
      box = next;
      watch();
      // Its size and footer are said on the portal: before the new box is measured.
      sync();
      const arriving = box.querySelector<HTMLElement>(':scope > [data-pane="in"]');
      if (swaps && arriving) {
        if (paneWas && before && (current.swap ?? 'slide') !== 'none' && !swapStill()) {
          // Out of the keyboard's and a screen reader's reach, and no id is in the page twice.
          paneWas.setAttribute('data-pane', 'out');
          paneWas.setAttribute('aria-hidden', 'true');
          paneWas.setAttribute('inert', '');
          paneWas.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'));
          box.prepend(paneWas);
          swapRun = swapWindow(box, paneWas, arriving, before, current.swapFrom ?? 'end', () => { paneWas.remove(); swapRun = null; });
        }
        const titleEl = arriving.querySelector('.modal-title');
        swapFocus(box, arriving, box.querySelector<HTMLElement>(':scope > .window-live'), (titleEl && titleEl.textContent) || current.label || '');
      }
    }
    const visible = Boolean(current.visible);
    if (visible !== was) {
      if (timer) { clearTimeout(timer); timer = null; }
      state = visible ? 'open' : 'closing';
      if (!visible) timer = setTimeout(() => { timer = null; state = 'closed'; sync(); land(); current.onClosed?.(); }, MODAL_CLOSE_MS);
    }
    sync();
    if (visible !== was) fly(visible);
    if (visible && !was) closeModal = modalOpened(box);
    if (!visible && was && closeModal) { closeModal(); closeModal = null; }
    return portal;
  };

  if (mountEl) mountEl.appendChild(portal);
  if (current.visible) {
    closeModal = modalOpened(box);
    // On the page first: it is measured there.
    if (current.openFrom !== undefined) queueMicrotask(() => { if (state === 'open' && portal.isConnected) fly(true); });
  }
  return portal;
}
