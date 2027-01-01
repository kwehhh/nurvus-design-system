import classNames from 'classnames';
import CONSTANT from '../constants';
import { keyboardFocus } from '../tooltip';
import { FLOATS, placeFloat, followFloat } from '../float';
import Kbd from './Kbd';
import { spawn, Child, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/Tooltip/Tooltip.scss';

export interface TooltipProps extends ElementProps {
  /** What the tooltip says. */
  content: Child;
  /** A keyboard shortcut to show after it, as key caps: ['⌘', 'B']. */
  shortcut?: string[];
  /** The tooltip's id: the control is described by it (aria-describedby). */
  id: string;
  /**
   * The side of the control it is on: below it (default), above it, or beside it at its left or its right (for a
   * column of icon buttons, where one above or below would cover the next row). Left and right are the window's own
   * sides, in right-to-left too. It takes the opposite side where this one has no room in the window.
   */
  placement?: 'bottom' | 'top' | 'left' | 'right';
  /** Which edge it lines up with: centered (default), or the control's start or end edge. Beside the control (left or right) those are its top and bottom edges. */
  align?: 'center' | 'start' | 'end';
  /** How long the pointer must rest on the control before it shows, in ms. */
  delay?: number;
  /** It never shows while this is true, and one that is showing goes at once; the control and everything on it stay as they are. For a control whose menu or panel is open under it. */
  disabled?: boolean;
  /** The one control it describes (an element: it gets aria-describedby). */
  children: HTMLElement;
}

/** A short label for a control, the same markup and behavior as the React Tooltip; it opens and closes in place. */
export default function Tooltip(props: TooltipProps): NurvusElement<HTMLSpanElement, TooltipProps> {
  return updatable(({ content, shortcut, id, placement = 'bottom', align = 'center', delay = 300, disabled = false, children, className }: TooltipProps) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const esc = (event: KeyboardEvent) => { if (event.key === 'Escape') set(false); };
    let el: HTMLSpanElement;
    let bubble: HTMLSpanElement;
    let unfollow = () => {};
    // Its own numbers for the one placer (src/float.ts): 8 from its control, the side and the edge asked for, never cut.
    const rules = { ...FLOATS.tooltip, side: placement, align, fixed: true };
    function set(asked: boolean) {
      const open = asked && !disabled;
      clearTimeout(timer as any);
      // Collisions: it shifts along a side of the window it would pass, and flips where its side has no room; placed
      // before it shows, and again while it is open whenever its control moves.
      unfollow();
      if (open) { placeFloat(el, bubble, rules); unfollow = followFloat(el, bubble, rules, () => set(false)); } else unfollow = () => {};
      el.setAttribute('data-open', String(open));
      if (open) document.addEventListener('keydown', esc); else document.removeEventListener('keydown', esc);
    }
    // Disabled: nothing to describe it by.
    if (disabled) children.removeAttribute('aria-describedby'); else children.setAttribute('aria-describedby', id);
    el = spawn<HTMLSpanElement>({
      tag: 'span',
      className: classNames(className, 'tooltip', CONSTANT.CLASS_PREFIX),
      'data-open': false,
      ...(disabled ? { 'data-disabled': true } : null),
      'data-fixed': 'true',
      'data-placement': placement,
      'data-align': align,
      events: {
        mouseenter: () => { clearTimeout(timer as any); if (!disabled) timer = setTimeout(() => set(true), delay); },
        mouseleave: () => set(false),
        focusin: (event: FocusEvent) => { if (keyboardFocus(event.target)) set(true); },
        focusout: () => set(false),
      },
      children: [
        children,
        bubble = spawn<HTMLSpanElement>({
          tag: 'span',
          className: 'tooltip-bubble',
          role: 'tooltip',
          id,
          children: [spawn({ tag: 'span', className: 'tooltip-text', children: content }), shortcut && shortcut.length ? Kbd({ keys: shortcut }) : null],
        }),
      ],
    });
    return el;
  }, props);
}
