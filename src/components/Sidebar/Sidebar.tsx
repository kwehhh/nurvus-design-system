import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import { sidebarBehaviour, sidebarSize } from './behaviour';
import './Sidebar.scss';

export interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
  /** Whether it shows: beside the page on a desktop, as a drawer over the page on a phone. */
  open: boolean;
  /** Called with the state the reader asked for: false on Esc or a tap behind the phone drawer; the opposite of `open` on ⌘B / Ctrl+B when `shortcut` is on. */
  onOpenChange?: (open: boolean) => void;
  /** Its name for assistive technology (aria-label): what it holds, such as "Pages". */
  label?: string;
  /** Its width beside the page. A number is pixels. */
  width?: number | string;
  /** How far down the window it starts and sticks: the height of a sticky header above it. A number is pixels. */
  top?: number | string;
  /** 'auto' (default): beside the page, a drawer below 761px. 'docked' or 'drawer' to choose one. */
  mode?: 'auto' | 'docked' | 'drawer';
  /** Slide when `open` changes (default). False for a change the reader didn't make, such as a page change, so nothing moves under them. */
  animate?: boolean;
  /** ⌘B (Ctrl+B elsewhere) shows and hides it, as in VS Code; not while typing, where it means bold. */
  shortcut?: boolean;
  /** Its id: give the NavToggle that controls it the same one (`controls`), so focus can go back to that button. */
  id?: string;
  /** What it holds: usually a Menu. */
  children?: React.ReactNode;
  /** Custom class name. */
  className?: string;
}

/**
 * The column beside a page that holds its navigation, and slides away whole.
 * On a desktop it closes to nothing and the page glides into the room while
 * its contents, kept at full width, slide a little left and fade (nothing
 * re-wraps); on a phone it is a drawer over the page with a backdrop. Shut,
 * it is inert: out of the tab order and away from screen readers. Its button
 * (a NavToggle) and the product's logo live in the header above it, so both
 * show whether it is open or shut.
 */
export default function Sidebar({
  open,
  onOpenChange,
  label = 'Sidebar',
  width = 240,
  top = 0,
  mode = 'auto',
  animate = true,
  shortcut = false,
  id,
  children,
  className,
  style,
  ...restProps
}: SidebarProps) {
  const ref = React.useRef<HTMLElement>(null);
  const change = React.useRef(onOpenChange);
  change.current = onOpenChange;
  const state = React.useRef({ open, shortcut, mode });
  state.current = { open, shortcut, mode };

  React.useEffect(() => sidebarBehaviour(ref.current, {
    get: () => state.current,
    change: (next) => { if (change.current) change.current(next); },
  }), []);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!open && el.contains(document.activeElement)) {
      const button = el.id ? document.querySelector<HTMLElement>(`[aria-controls="${el.id}"]`) : null;
      if (button) button.focus();
    }
    el.inert = !open;
  }, [open]);

  return (
    // The sizes sit on the frame so the column and its backdrop both inherit them.
    <div className={ classNames('sidebar-frame', CONSTANT.CLASS_PREFIX) } style={ { '--sidebar-width': sidebarSize(width), '--sidebar-top': sidebarSize(top) } as React.CSSProperties }>
      <aside
        ref={ ref }
        id={ id }
        className={ classNames(className, 'sidebar', CONSTANT.CLASS_PREFIX) }
        aria-label={ label }
        data-open={ open }
        data-mode={ mode }
        data-animate={ animate }
        style={ style }
        { ...restProps }
      >
        <div className="sidebar-inner">{ children }</div>
      </aside>
      <div className={ classNames('sidebar-scrim', CONSTANT.CLASS_PREFIX) } data-open={ open } data-mode={ mode } aria-hidden="true" onClick={ () => { if (onOpenChange) onOpenChange(false); } } />
    </div>
  );
}
