import React from 'react';
import ReactDOM from 'react-dom';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Button from '../Button/Button';
import Title from '../Title/Title';
import { dialogKeydown } from '../../dialog';
import { useFieldId } from '../../useFieldId';
import { useFooterStack } from '../../useFooterStack';
import { markScrolled, sheetClosed, sheetDrag, sheetOpened } from './behaviour';
import { leavingPane, useWindowSwap } from '../../useWindowSwap';
import type { SwapFrom, SwapMotion } from '../../windowSwap';
import metrics from './metrics.json';
import './Sheet.scss';

// The Close beside the title on every sheet: which Button it is, from metrics.json (the one copy).
const CLOSE = metrics.close as { type: 'ghost'; tone: 'muted'; size: 'medium'; icon: 'close'; flush: 'end'; label: string };

export type SheetVariant = 'modal' | 'action';
export type SheetSide = 'bottom' | 'right';

export interface SheetProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Shows it (it rises from the foot of the screen), or hides it (it drops away). */
  visible?: boolean;
  /**
   * Called on Esc, on a click on the page behind it, and when a bottom sheet is swiped down. Set visible to false in it;
   * leave it open (to ask "Discard your changes?" first, say) and a swiped sheet settles back.
   */
  onClose?: () => void;
  /**
   * Called once it has finished closing and is gone: the moment to drop what it held, or to open what comes next (two
   * sheets at once fight for the screen). After its move; at once when the system asks for less motion.
   */
  onClosed?: () => void;
  /** A heading at its top, with a Close beside it; the sheet is named by it. */
  title?: React.ReactNode;
  /**
   * Its name for screen readers when it has no title ("Share this run"): a sheet must have one or the other. With no
   * title a sheet from the foot draws no heading row and no Close, so give it a way out of its own (a Cancel row).
   */
  label?: string;
  /** modal: a task in a sheet, up to 92% of the screen. action: a short list of actions. Both keep 16 under their content, as at their sides, inside what scrolls. */
  variant?: SheetVariant;
  /**
   * Where it comes in from. bottom: it rises from the foot. right: it slides in from the window's right edge, its
   * whole height and at most 25rem wide, with a Close beside its title: for a list to look at beside the page
   * (a desk's notifications).
   */
  side?: SheetSide;
  /** What it holds. A tall one scrolls inside the sheet. */
  children?: React.ReactNode;
  /**
   * What stays at its foot while the rest scrolls: the way out on the left, the action on the right
   * (Cancel, then Save), sharing the width, each at least its own width, under a hairline. When they don't fit side by
   * side they stack, full width, the action on top (first for Tab too). Always in reach, the keyboard up too. Patterns › Actions.
   */
  footer?: React.ReactNode;
  /**
   * With a footer, one line above its buttons, under the footer's hairline and 8 from the buttons: what the press will
   * do when the button's words cannot say it all ("2 to link, 1 to remove"). It stays in view with the buttons while
   * the rest scrolls. Small and muted, at the end, where the action is. Give your words an id and the action
   * `aria-describedby` that id, so a screen reader hears the line with the button; pass a no-break space when it has
   * nothing to say, so the sheet does not change height as it comes and goes.
   */
  footerNote?: React.ReactNode;
  /**
   * Says which thing it is showing (a note's id). Change it while the sheet is open, with the new title, content and
   * footer, and the sheet swaps one for the other: what it held slides out one way as the new slides in from the other,
   * the sheet goes from the old height to the new, and the dimmed page behind does not change. One window, a new thing
   * in it, as a Modal's. The keyboard goes into the new content and its title is said. Left out, a change of content is
   * drawn at once.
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

interface SheetContentProps {
  title?: React.ReactNode;
  titleId?: string;
  side: SheetSide;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  footerNote?: React.ReactNode;
  onClose?: () => void;
}

/** What a sheet holds under its handle: its head, what scrolls and its footer. Drawn once, or once in each pane while the content is swapped (contentKey). */
function SheetContent({ title, titleId, side, children, footer, footerNote, onClose }: SheetContentProps) {
  const foot = useFooterStack(footer);
  return (
    <>
      { /* A Close you can see, beside its title (Patterns › Actions, rule 8). A sheet from the foot with no title
           draws no head at all: an empty row holding only a Close took a line from a short list of actions, which
           holds its own way out (a Cancel row) and still closes by Esc, a click behind and a swipe down. A side
           sheet keeps its Close either way: it has no handle to swipe. */ }
      { title || side === 'right' ? (
        <div className="sheet-head">
          { title ? <Title level={ 2 } id={ titleId } className="sheet-title">{ title }</Title> : <span /> }
          <Button type={ CLOSE.type } tone={ CLOSE.tone } size={ CLOSE.size } icon={ CLOSE.icon } flush={ CLOSE.flush } aria-label={ CLOSE.label } onClick={ () => onClose?.() } />
        </div>
      ) : null }
      <div className="sheet-body" onScroll={ (e) => markScrolled(e.currentTarget) }>{ children }</div>
      { footer && !(footerNote === undefined || footerNote === null || footerNote === false || footerNote === '') ? <div className="sheet-footer-note">{ footerNote }</div> : null }
      { footer ? <div ref={ foot.ref } className="sheet-footer" data-stacked={ foot.stacked ? 'true' : undefined }>{ foot.buttons }</div> : null }
    </>
  );
}

/**
 * A panel that rises from the foot of the screen over the page, for a short
 * task that belongs to the page under it: request changes, pick an action,
 * write a note. A modal dialog, rendered into <body>: focus moves into it,
 * Tab stays inside, Esc or a click on the page behind closes it, and focus
 * goes back to the button that opened it. The page behind stops scrolling.
 * On a wide screen it stays at the foot, up to 640 wide. side="right": down
 * the window's right edge instead, its whole height, with a Close. A footer
 * (Cancel, then the action) stays at its foot while the rest scrolls. A bottom
 * sheet swipes down to close (behaviour.ts, sheetDrag): from its handle and
 * title, or from what it holds at its top; it calls onClose, as Esc does.
 * With a contentKey, what it holds can be swapped for another thing of the
 * same kind while the sheet and the dimmed page stay, as a Modal's.
 */
export default function Sheet({
  visible = false,
  onClose,
  onClosed,
  title,
  label,
  variant = 'modal',
  side = 'bottom',
  children,
  footer,
  footerNote,
  contentKey,
  swap = 'slide',
  swapFrom = 'end',
  id,
  className,
  onKeyDown,
  ...restProps
}: SheetProps) {
  const sheetId = useFieldId(id, 'sheet');
  const ref = React.useRef<HTMLDivElement>(null);
  const portalRef = React.useRef<HTMLDivElement>(null);
  // The swipe reads the newest onClose, so it is set up once.
  const closeRef = React.useRef(onClose);
  closeRef.current = onClose;
  React.useEffect(() => {
    if (!visible || !ref.current) return undefined;
    return sheetOpened(ref.current);
  }, [visible]);
  React.useEffect(() => (portalRef.current ? sheetDrag(portalRef.current, () => closeRef.current?.()) : undefined), []);

  // onClosed: once a sheet that was open has dropped away.
  const closedRef = React.useRef(onClosed);
  closedRef.current = onClosed;
  const wasOpen = React.useRef(false);
  React.useEffect(() => {
    if (visible) { wasOpen.current = true; return undefined; }
    if (!wasOpen.current || !ref.current) return undefined;
    wasOpen.current = false;
    return sheetClosed(ref.current, () => closedRef.current?.());
  }, [visible]);

  // contentKey: what it holds is drawn in a pane, and the pane it held before plays its way out (src/windowSwap.ts).
  const leaving = useWindowSwap(ref, contentKey, { title, children, footer, footerNote }, visible, swap, swapFrom, label);

  const titleId = `${sheetId}-title`;
  const sheet = (
    <div ref={ portalRef } className={ classNames('sheet-portal', CONSTANT.CLASS_PREFIX) } data-visible={ visible } data-variant={ variant } data-side={ side } data-footer={ footer ? 'true' : undefined }>
      <div className={ classNames('sheet-scrim', CONSTANT.CLASS_PREFIX) } aria-hidden="true" onClick={ () => onClose?.() } />
      <div
        ref={ ref }
        id={ sheetId }
        className={ classNames(className, 'sheet', CONSTANT.CLASS_PREFIX) }
        role="dialog"
        aria-modal="true"
        aria-labelledby={ title ? titleId : undefined }
        aria-label={ title ? undefined : label }
        tabIndex={ -1 }
        { ...restProps }
        onKeyDown={ (e) => { dialogKeydown(e.nativeEvent, e.currentTarget, onClose); onKeyDown?.(e); } }
      >
        { side === 'right' ? null : <div className="sheet-handle" aria-hidden="true" /> }
        { contentKey === undefined ? (
          <SheetContent title={ title } titleId={ titleId } side={ side } footer={ footer } footerNote={ footerNote } onClose={ onClose }>{ children }</SheetContent>
        ) : (
          <>
            { /* What it held, playing its way out: out of the keyboard's and a screen reader's reach, and its title has no id (the one coming has it). */ }
            { leaving ? (
              <div key={ `pane-${leaving.key}` } ref={ leavingPane } className="sheet-pane" data-pane="out" aria-hidden="true">
                <SheetContent title={ leaving.content.title } side={ side } footer={ leaving.content.footer } footerNote={ leaving.content.footerNote }>{ leaving.content.children }</SheetContent>
              </div>
            ) : null }
            <div key={ `pane-${contentKey}` } className="sheet-pane" data-pane="in">
              <SheetContent title={ title } titleId={ titleId } side={ side } footer={ footer } footerNote={ footerNote } onClose={ onClose }>{ children }</SheetContent>
            </div>
            { /* Says the new content's name when the keyboard did not have to move (src/windowSwap.ts, swapFocus). */ }
            <div className="window-live" role="status" aria-live="polite" />
          </>
        ) }
      </div>
    </div>
  );
  // On a server (no document) there is no body to put it in: nothing, so a page holding a Sheet still renders there.
  if (typeof document === 'undefined') return null;
  return ReactDOM.createPortal(sheet, document.body);
}
