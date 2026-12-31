import React from 'react';
import ReactDOM from 'react-dom';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Button from '../Button/Button';
import Title from '../Title/Title';
import { dialogKeydown, markScrolled, modalOpened } from '../../dialog';
import { useFieldId } from '../../useFieldId';
import { useFooterStack } from '../../useFooterStack';
import { MODAL_CLOSE_MS, ModalState } from './behaviour';
import { expandFrom, originOf, showOrigin, ExpandAnchor, ExpandFlight, ExpandOrigin } from '../../expandFrom';
import { leavingPane, useWindowSwap } from '../../useWindowSwap';
import type { SwapFrom, SwapMotion } from '../../windowSwap';
import './Modal.scss';

export type ModalSize = 'small' | 'medium' | 'large';

export interface ModalProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Shows it (it grows in from 60%, starting 40% of its height lower), or hides it (it sinks away as it fades). */
  visible?: boolean;
  /** Called on Esc, on its Close and on a click on the page behind it. Set visible to false in it. */
  onClose?: () => void;
  /**
   * Called once it has finished closing and is gone: the moment to drop what it held, or to open what comes next. After
   * its leaving time (0.2s), as a Sheet's.
   */
  onClosed?: () => void;
  /** A heading at its top, with a Close beside it; the modal is named by it. */
  title?: React.ReactNode;
  /** Its name for screen readers when it has no title ("Your account"). Or pass aria-labelledby, for words in it. */
  label?: string;
  /** How wide it gets at most: small 400 (a question), medium 460 (a panel: the Account Panel's), large 640 (a form). */
  size?: ModalSize;
  /** What it holds. A tall one scrolls inside the modal. */
  children?: React.ReactNode;
  /**
   * What stays at its foot while the rest scrolls: the way out on the left, the action on the right
   * (Cancel, then Save), under a hairline: sharing the width on a phone, each at least its own width, at the right edge from 640 wide up.
   * When they don't fit side by side they stack, full width, the action on top (first for Tab too). Always in reach, the keyboard up too. Patterns › Actions.
   */
  footer?: React.ReactNode;
  /**
   * With a footer, one line above its buttons, under the footer's hairline and 8 from the buttons: what the press will
   * do when the button's words cannot say it all ("2 to link, 1 to remove"). It stays in view with the buttons while
   * the rest scrolls. Small and muted, at the end, where the action is. Give your words an id and the action
   * `aria-describedby` that id, so a screen reader hears the line with the button; pass a no-break space when it has
   * nothing to say, so the modal does not change height as it comes and goes.
   */
  footerNote?: React.ReactNode;
  /**
   * No padding of its own: what it holds runs to the window's edges (a drawing board, a picture, a map). The head, what
   * scrolls and the footer all lose their side padding together, so nothing reaches past the box. Without it, don't
   * set the box's padding to 0 in CSS: what scrolls is pulled out by the box's padding to keep focus rings whole, and
   * would be wider than the box. (The padding is `--nurvus-modal-pad`; `flush` sets it to 0.)
   */
  flush?: boolean;
  /**
   * What it grows out of, and shrinks back into: the card or row that was pressed (the element, or a function that
   * finds it). It then opens from that thing's place in 0.28s instead of from below, and the thing is hidden while the
   * modal is open, as if it had become it. Left out, or nothing found, or with less motion asked for: its own motion.
   */
  openFrom?: ExpandOrigin;
  /** With openFrom, what keeps its place while the rest fades: pairs of CSS selectors, one in the thing pressed and one in the modal (a picture both show, a title both show), in order of choice. */
  openFromAnchors?: ExpandAnchor[];
  /**
   * Says which thing it is showing (a note's id). Change it while the modal is open, with the new title, content and
   * footer, and the modal swaps one for the other: what it held slides out one way as the new slides in from the other,
   * the box goes from the old size to the new, and the dimmed page behind does not change. One window, a new thing in
   * it: for moving between things of one kind without leaving the window (a linked note, the next photo's details).
   * The keyboard goes into the new content and its title is said. Left out, a change of content is drawn at once.
   */
  contentKey?: string | number;
  /** How a change of contentKey is drawn: slide (the default), or none, the new content at once. Less motion asked for: at once either way. */
  swap?: SwapMotion;
  /** With contentKey, the side the new content comes in from: end (the default: forward, to the next thing) or start (back to the one before). */
  swapFrom?: SwapFrom;
  /** Its id; the title gets "<id>-title". */
  id?: string;
  /** Custom class name. */
  className?: string;
}

interface ModalContentProps {
  title?: React.ReactNode;
  titleId?: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  footerNote?: React.ReactNode;
  onClose?: () => void;
}

/** What a modal holds: its head, what scrolls and its footer. Drawn once, or once in each pane while the content is swapped (contentKey). */
function ModalContent({ title, titleId, children, footer, footerNote, onClose }: ModalContentProps) {
  const foot = useFooterStack(footer);
  return (
    <>
      { title ? (
        <div className="modal-head">
          <Title level={ 2 } id={ titleId } className="modal-title">{ title }</Title>
          <Button type="ghost" tone="muted" icon="close" flush="end" aria-label="Close" onClick={ () => onClose?.() } />
        </div>
      ) : null }
      <div className="modal-body" onScroll={ (e) => markScrolled(e.currentTarget) }>{ children }</div>
      { footer && !(footerNote === undefined || footerNote === null || footerNote === false || footerNote === '') ? <div className="modal-footer-note">{ footerNote }</div> : null }
      { footer ? <div ref={ foot.ref } className="modal-footer" data-stacked={ foot.stacked ? 'true' : undefined }>{ foot.buttons }</div> : null }
    </>
  );
}

/**
 * A panel in the middle of the screen over the dimmed page, for something to read or do before going back to the
 * page: a question, a short form, a person's account. A modal dialog, rendered into <body>: focus moves into it, Tab
 * stays inside, Esc, its Close or a click on the page behind closes it, and focus goes back to the button that opened
 * it. The page behind stops scrolling. It opens by growing from 60% of its size, starting 40% of its own height lower,
 * in 0.3s, and leaves in 0.2s (a fade alone when the device asks for less motion). On a phone it takes the screen's
 * width, 16 from each edge. A footer (Cancel, then the action) stays at its foot while the rest scrolls, as a Sheet's.
 * With a contentKey, what it holds can be swapped for another thing of the same kind while the window and the dimmed
 * page stay: the old slides out, the new slides in, the box goes from one size to the other.
 */
export default function Modal({
  visible = false,
  onClose,
  onClosed,
  title,
  label,
  size = 'medium',
  children,
  footer,
  footerNote,
  flush = false,
  openFrom,
  openFromAnchors,
  contentKey,
  swap = 'slide',
  swapFrom = 'end',
  id,
  className,
  onKeyDown,
  ...restProps
}: ModalProps) {
  const modalId = useFieldId(id, 'modal');
  const ref = React.useRef<HTMLDivElement>(null);
  const [state, setState] = React.useState<ModalState>(visible ? 'open' : 'closed');
  // Changed as it renders, not in an effect after: a frame drawn "closed" between open and closing would snap it to
  // where it grows from instead of letting it sink away.
  const [was, setWas] = React.useState(visible);
  if (visible !== was) {
    setWas(visible);
    setState(visible ? 'open' : 'closing');
  }
  // onClosed: once a modal that was open has left (the newest one, read when the leaving ends).
  const closedRef = React.useRef(onClosed);
  closedRef.current = onClosed;
  React.useEffect(() => {
    if (state !== 'closing') return undefined;
    const timer = setTimeout(() => { setState('closed'); closedRef.current?.(); }, MODAL_CLOSE_MS);
    return () => clearTimeout(timer);
  }, [state]);
  React.useEffect(() => {
    if (!visible || !ref.current) return undefined;
    return modalOpened(ref.current);
  }, [visible]);

  // openFrom: it grows out of the thing pressed, and back into it (src/expandFrom.ts), before the first paint of each
  // state. Its layers and the hidden origin are cleared in the frame it is hidden (closed), and if it is taken away.
  const flight = React.useRef<{ move: ExpandFlight; origin: HTMLElement | null } | null>(null);
  const from = React.useRef({ openFrom, openFromAnchors });
  from.current = { openFrom, openFromAnchors };
  React.useLayoutEffect(() => {
    const land = () => { flight.current?.move.clear(); showOrigin(flight.current?.origin); flight.current = null; };
    if (state === 'closed' || from.current.openFrom === undefined) { land(); return undefined; }
    const opening = state === 'open';
    const kept = flight.current?.origin;
    flight.current?.move.clear();
    const origin = originOf(from.current.openFrom);
    const move = expandFrom(ref.current, origin, { opening, anchors: from.current.openFromAnchors });
    // The thing hidden when it opened may not be the one found now (drawn again): that one is shown.
    if (kept && kept !== origin) showOrigin(kept);
    if (!move.ran) showOrigin(origin);
    flight.current = { move, origin: move.ran ? origin : null };
    return undefined;
  }, [state]);
  React.useEffect(() => () => { flight.current?.move.clear(); showOrigin(flight.current?.origin); }, []);

  // contentKey: what it holds is drawn in a pane, and the pane it held before plays its way out (src/windowSwap.ts).
  const leaving = useWindowSwap(ref, contentKey, { title, children, footer, footerNote }, state === 'open', swap, swapFrom, label);

  const titleId = `${modalId}-title`;
  const modal = (
    <div className={ classNames('modal-portal', CONSTANT.CLASS_PREFIX) } data-state={ state } data-size={ size } data-footer={ footer ? 'true' : undefined } data-flush={ flush ? 'true' : undefined }>
      <div className={ classNames('modal-scrim', CONSTANT.CLASS_PREFIX) } aria-hidden="true" onClick={ () => onClose?.() } />
      <div
        ref={ ref }
        id={ modalId }
        className={ classNames(className, 'modal-box', CONSTANT.CLASS_PREFIX) }
        role="dialog"
        aria-modal="true"
        aria-labelledby={ title ? titleId : undefined }
        aria-label={ title ? undefined : label }
        tabIndex={ -1 }
        { ...restProps }
        onKeyDown={ (e) => { dialogKeydown(e.nativeEvent, e.currentTarget, onClose); onKeyDown?.(e); } }
      >
        { contentKey === undefined ? (
          <ModalContent title={ title } titleId={ titleId } footer={ footer } footerNote={ footerNote } onClose={ onClose }>{ children }</ModalContent>
        ) : (
          <>
            { /* What it held, playing its way out: out of the keyboard's and a screen reader's reach, and its title has no id (the one coming has it). */ }
            { leaving ? (
              <div key={ `pane-${leaving.key}` } ref={ leavingPane } className="modal-pane" data-pane="out" data-footer={ leaving.content.footer ? 'true' : undefined } aria-hidden="true">
                <ModalContent title={ leaving.content.title } footer={ leaving.content.footer } footerNote={ leaving.content.footerNote }>{ leaving.content.children }</ModalContent>
              </div>
            ) : null }
            <div key={ `pane-${contentKey}` } className="modal-pane" data-pane="in" data-footer={ footer ? 'true' : undefined }>
              <ModalContent title={ title } titleId={ titleId } footer={ footer } footerNote={ footerNote } onClose={ onClose }>{ children }</ModalContent>
            </div>
            { /* Says the new content's name when the keyboard did not have to move (src/windowSwap.ts, swapFocus). */ }
            <div className="window-live" role="status" aria-live="polite" />
          </>
        ) }
      </div>
    </div>
  );
  // On a server (no document) there is no body to put it in: nothing, so a page holding a Modal still renders there.
  if (typeof document === 'undefined') return null;
  return ReactDOM.createPortal(modal, document.body);
}
