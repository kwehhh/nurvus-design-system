import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Kbd from '../Kbd/Kbd';
import { keyboardFocus } from '../../tooltip';
import { FLOATS, placeFloat, followFloat } from '../../float';
import './Tooltip.scss';

export interface TooltipProps {
  /** What the tooltip says. */
  content: React.ReactNode;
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
  /**
   * Which edge it lines up with: centered (default), or the control's start or end edge. Beside the control (left or
   * right) those are its top and bottom edges. Near a side of the window it moves in by itself, whichever this is.
   */
  align?: 'center' | 'start' | 'end';
  /** How long the pointer must rest on the control before it shows, in ms. Keyboard focus shows it at once. */
  delay?: number;
  /** It never shows while this is true, and one that is showing goes at once; the control and everything on it stay as they are. For a control whose menu or panel is open under it. */
  disabled?: boolean;
  /** The one control it describes. */
  children: React.ReactElement;
  /** Custom class name. */
  className?: string;
}

/**
 * A short label for a control, shown while the pointer rests on it or it has
 * keyboard focus; optionally with its keyboard shortcut as key caps. It meets
 * WCAG 1.4.13: Esc hides it without moving focus, the pointer can move onto
 * it, and it stays until the pointer or focus leaves. Screen readers get it as
 * the control's description. It stays inside the window: it shifts along a
 * side it would pass, and flips to the other side of the control where the one
 * asked for has no room. Only the window bounds it: a box that clips its
 * contents (a card with rounded corners, a scrolling pane) does not cut it.
 */
export default function Tooltip({ content, shortcut, id, placement = 'bottom', align = 'center', delay = 300, disabled = false, children, className }: TooltipProps) {
  const [open, setOpen] = React.useState(false);
  const root = React.useRef<HTMLSpanElement>(null);
  const bubble = React.useRef<HTMLSpanElement>(null);
  // Its own numbers for the one placer (src/float.ts): 8 from its control, the side and the edge asked for, never cut.
  // Fixed to the window, so only the window bounds it: a card or a pane that clips what passes its edge does not cut it.
  const rules = { ...FLOATS.tooltip, side: placement, align, fixed: true };
  // Collisions: placed for where its control is now, before it shows.
  const reveal = () => { placeFloat(root.current, bubble.current, rules); setOpen(true); };
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hide = () => { clearTimeout(timer.current as any); setOpen(false); };
  const show = (now: boolean) => {
    clearTimeout(timer.current as any);
    if (now) reveal(); else timer.current = setTimeout(reveal, delay);
  };
  React.useEffect(() => () => clearTimeout(timer.current as any), []);
  // Disabled: one that shows, or waits to, goes at once.
  React.useEffect(() => { if (disabled) hide(); }, [disabled]);
  // Esc hides it (focus stays where it is).
  React.useEffect(() => {
    if (!open) return undefined;
    const esc = (event: KeyboardEvent) => { if (event.key === 'Escape') hide(); };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [open]);

  // And again while it is open, whenever its control moves: the window changes size, the page or a box it is in scrolls.
  React.useEffect(() => {
    if (!open) return undefined;
    placeFloat(root.current, bubble.current, rules);
    return followFloat(root.current, bubble.current, rules);
  }, [open, placement, align]);

  return (
    <span
      ref={ root }
      className={ classNames(className, 'tooltip', CONSTANT.CLASS_PREFIX) }
      data-open={ open && !disabled }
      data-disabled={ disabled || undefined }
      data-fixed="true"
      data-placement={ placement }
      data-align={ align }
      onMouseEnter={ () => { if (!disabled) show(false); } }
      onMouseLeave={ hide }
      onFocus={ (event) => { if (!disabled && keyboardFocus(event.target)) show(true); } }
      onBlur={ hide }
    >
      { /* Disabled: nothing to describe it by. The same element either way, so the control keeps its state and focus. */ }
      { React.cloneElement(children, { 'aria-describedby': disabled ? undefined : id }) }
      <span className="tooltip-bubble" role="tooltip" id={ id } ref={ bubble }>
        <span className="tooltip-text">{ content }</span>
        { shortcut && shortcut.length > 0 && <Kbd keys={ shortcut } /> }
      </span>
    </span>
  );
}
