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
  /** Below the control (default) or above it. It takes the other side where this one has no room in the window. */
  placement?: 'bottom' | 'top';
  /** Which edge it lines up with: centered (default), or the control's start or end edge. */
  align?: 'center' | 'start' | 'end';
  /** How long the pointer must rest on the control before it shows, in ms. */
  delay?: number;
  /** The one control it describes (an element: it gets aria-describedby). */
  children: HTMLElement;
}

/** A short label for a control, the same markup and behavior as the React Tooltip; it opens and closes in place. */
export default function Tooltip(props: TooltipProps): NurvusElement<HTMLSpanElement, TooltipProps> {
  return updatable(({ content, shortcut, id, placement = 'bottom', align = 'center', delay = 300, children, className }: TooltipProps) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const esc = (event: KeyboardEvent) => { if (event.key === 'Escape') set(false); };
    let el: HTMLSpanElement;
    let bubble: HTMLSpanElement;
    let unfollow = () => {};
    // Its own numbers for the one placer (src/float.ts): 8 from its control, the side and the edge asked for, never cut.
    const rules = { ...FLOATS.tooltip, side: placement, align };
    function set(open: boolean) {
      clearTimeout(timer as any);
      // Collisions: it shifts along a side of the window it would pass, and flips where its side has no room; placed
      // before it shows, and again while it is open whenever its control moves.
      unfollow();
      if (open) { placeFloat(el, bubble, rules); unfollow = followFloat(el, bubble, rules, () => set(false)); } else unfollow = () => {};
      el.setAttribute('data-open', String(open));
      if (open) document.addEventListener('keydown', esc); else document.removeEventListener('keydown', esc);
    }
    children.setAttribute('aria-describedby', id);
    el = spawn<HTMLSpanElement>({
      tag: 'span',
      className: classNames(className, 'tooltip', CONSTANT.CLASS_PREFIX),
      'data-open': false,
      'data-placement': placement,
      'data-align': align,
      events: {
        mouseenter: () => { clearTimeout(timer as any); timer = setTimeout(() => set(true), delay); },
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
