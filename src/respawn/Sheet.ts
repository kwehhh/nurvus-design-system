import classNames from 'classnames';
import CONSTANT from '../constants';
import { fieldId } from '../fieldId';
import { dialogKeydown } from '../dialog';
import { markScrolled, sheetClosed, sheetDrag, sheetOpened } from '../components/Sheet/behaviour';
import metrics from '../components/Sheet/metrics.json';
import { restackFooter, watchFooter } from '../stackFooter';
import Button from './Button';
import Title from './Title';
import { spawn, Child, ElementProps } from './spawn';
import { NurvusElement } from './update';
import '../components/Sheet/Sheet.scss';

// The Close beside the title on every sheet: which Button it is, from metrics.json (the one copy).
const CLOSE = metrics.close as { type: 'ghost'; tone: 'muted'; size: 'medium'; icon: 'close'; flush: 'end'; label: string };

export interface SheetProps extends ElementProps {
  /** Shows it (it rises), or hides it (it drops away). */
  visible?: boolean;
  /** Called on Esc, on a click on the page behind it, and when a bottom sheet is swiped down. Hide it in it: sheet.update({ visible: false }); left open, a swiped sheet settles back. */
  onClose?: () => void;
  /** Called once it has finished closing and is gone (after its move; at once with less motion). As the React Sheet. */
  onClosed?: () => void;
  /** A heading at its top, with a Close beside it; the sheet is named by it. */
  title?: Child;
  /** Its name for screen readers when it has no title: a sheet must have one or the other. With no title a sheet from the foot draws no heading row and no Close, so give it a way out of its own (a Cancel row). */
  label?: string;
  /** modal: a task in a sheet; action: a short list of actions. */
  variant?: 'modal' | 'action';
  /** bottom: it rises from the foot; right: down the window's right edge, with a Close beside its title. As the React Sheet. */
  side?: 'bottom' | 'right';
  /** What it holds. */
  children?: Child;
  /**
   * What stays at its foot while the rest scrolls: the way out on the left, the action on the right
   * (Cancel, then Save), sharing the width, each at least its own width, under a hairline. When they don't fit side by
   * side they stack, full width, the action on top (first for Tab too), as the React Sheet's. Always in reach, the
   * keyboard up too. Patterns › Actions.
   */
  footer?: Child;
  /** Appends it to this element when it is made, e.g. document.body. */
  mountEl?: Element;
  /** Its id; the title gets "<id>-title". */
  id?: string;
}

/**
 * A panel that rises from the foot of the screen, as plain DOM: the same
 * markup and the same dialog behaviour as the React Sheet. Returns its outer
 * element (`<div class="sheet-portal nurvus">`): mount it on document.body,
 * or pass `mountEl: document.body`.
 *
 *   const sheet = Sheet({ title: 'Request Changes', mountEl: document.body, onClose: () => sheet.update({ visible: false }), children: … });
 *   sheet.update({ visible: true });   // rises; focus goes in
 *
 * update({ visible }) changes it in place, so it slides; other changes
 * rebuild what is inside. A bottom sheet swipes down to close, as the React
 * one: it calls onClose.
 */
export default function Sheet(props: SheetProps = {}): NurvusElement<HTMLDivElement, SheetProps> {
  const { mountEl, ...initial } = props;
  let current: SheetProps = initial;
  let closeSheet: (() => void) | null = null;
  let stopClosed: (() => void) | null = null;
  const sheetId = fieldId(current.id, 'sheet');

  const portal = spawn<HTMLDivElement>({ className: classNames('sheet-portal', CONSTANT.CLASS_PREFIX) }) as NurvusElement<HTMLDivElement, SheetProps>;
  const scrim = spawn({ className: classNames('sheet-scrim', CONSTANT.CLASS_PREFIX), 'aria-hidden': 'true', onClick: () => current.onClose?.() });

  // Its body says when it has scrolled, so the hairline where its rows are cut shows (as the React Sheet).
  const body = (children: Child) => ({ className: 'sheet-body', events: { scroll: (_event: Event, node: HTMLElement) => markScrolled(node) }, children });

  const build = () => {
    const { title, label, children, footer, className, visible: _visible, variant: _variant, side, onClose: _onClose, onClosed: _onClosed, id: _id, events, ...rest } = current;
    const titleId = `${sheetId}-title`;
    return spawn<HTMLDivElement>({
      ...rest,
      id: sheetId,
      className: classNames(className, 'sheet', CONSTANT.CLASS_PREFIX),
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': title ? titleId : undefined,
      'aria-label': title ? undefined : label,
      tabindex: -1,
      events: {
        ...(events as object),
        keydown: (event: KeyboardEvent, node: HTMLElement) => {
          dialogKeydown(event, node, current.onClose);
          if (events && (events as any).keydown) (events as any).keydown(event, node);
        },
      },
      // A Close you can see, beside its title (Patterns › Actions, rule 8). A sheet from the foot with no title draws
      // no head at all, as the React Sheet; a side sheet keeps its Close either way.
      children: [
        side === 'right' ? null : { className: 'sheet-handle', 'aria-hidden': 'true' },
        !title && side !== 'right' ? null : {
          className: 'sheet-head',
          children: [
            title ? Title({ level: 2, id: titleId, className: 'sheet-title', children: title }) : { tag: 'span' },
            Button({ type: CLOSE.type, tone: CLOSE.tone, size: CLOSE.size, icon: CLOSE.icon, flush: CLOSE.flush, 'aria-label': CLOSE.label, onClick: () => current.onClose?.() }),
          ],
        },
        body(children),
        footer ? { className: 'sheet-footer', children: footer } : null,
      ],
    });
  };

  let sheet = build();
  portal.append(scrim, sheet);
  // Swipe down to close, as the React Sheet (behaviour.ts): on the portal, so a rebuilt sheet inside keeps it.
  sheetDrag(portal, () => current.onClose?.());

  // Its footer's buttons stack, the action first, when they don't fit side by side (stackFooter.ts): looked at once it
  // is on the page, whenever the footer's size changes, and after each rebuild.
  let unwatch: (() => void) | null = null;
  const watch = () => {
    unwatch?.();
    const foot = sheet.querySelector<HTMLElement>(':scope > .sheet-footer');
    unwatch = foot ? watchFooter(foot, () => restackFooter(foot)) : null;
    if (foot?.isConnected) restackFooter(foot);
  };
  watch();

  const sync = () => {
    portal.setAttribute('data-visible', String(Boolean(current.visible)));
    portal.setAttribute('data-variant', current.variant ?? 'modal');
    portal.setAttribute('data-side', current.side ?? 'bottom');
    if (current.footer) portal.setAttribute('data-footer', 'true'); else portal.removeAttribute('data-footer');
  };
  sync();

  portal.update = (changes) => {
    const was = Boolean(current.visible);
    current = { ...current, ...changes };
    if (Object.keys(changes).some((key) => key !== 'visible')) {
      const next = build();
      sheet.replaceWith(next);
      sheet = next;
      watch();
    }
    sync();
    const visible = Boolean(current.visible);
    if (visible && !was) { closeSheet = sheetOpened(sheet); stopClosed?.(); stopClosed = null; }
    if (!visible && was && closeSheet) { closeSheet(); closeSheet = null; }
    if (!visible && was) { stopClosed?.(); stopClosed = sheetClosed(sheet, () => current.onClosed?.()); }
    return portal;
  };

  if (mountEl) mountEl.appendChild(portal);
  if (current.visible) closeSheet = sheetOpened(sheet);
  return portal;
}
