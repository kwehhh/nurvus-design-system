import classNames from 'classnames';
import CONSTANT from '../constants';
import { sidebarBehaviour, sidebarSize } from '../components/Sidebar/behaviour';
import { spawn, Child, ElementProps } from './spawn';
import { NurvusElement } from './update';
import '../components/Sidebar/Sidebar.scss';

export interface SidebarProps extends ElementProps {
  /** Whether it shows: beside the page on a desktop, a drawer on a phone. */
  open: boolean;
  /** Called with the state the reader asked for (Esc, a tap behind the drawer, ⌘B with `shortcut`). */
  onOpenChange?: (open: boolean) => void;
  /** Its name for assistive technology (aria-label). */
  label?: string;
  /** Its width beside the page. A number is pixels. */
  width?: number | string;
  /** How far down the window it starts and sticks (a sticky header's height). */
  top?: number | string;
  /** 'auto' (default), 'docked' or 'drawer'. */
  mode?: 'auto' | 'docked' | 'drawer';
  /** Slide when open changes (default). */
  animate?: boolean;
  /** ⌘B / Ctrl+B shows and hides it. */
  shortcut?: boolean;
  /** Its id: the NavToggle that controls it takes the same one (`controls`). */
  id?: string;
  /** What it holds: usually a Menu. */
  children?: Child;
}

/**
 * The column beside a page that slides away whole: the same markup as the
 * React Sidebar. sidebar.update({ open }) changes it in place, so it slides;
 * other changes rebuild what is inside it.
 */
export default function Sidebar(props: SidebarProps): NurvusElement<HTMLDivElement, SidebarProps> {
  let current = { ...props };
  const { mountEl } = props as SidebarProps & { mountEl?: Element };
  let aside: HTMLElement;
  let scrim: HTMLElement;

  const build = (p: SidebarProps) => {
    const { open, onOpenChange, label = 'Sidebar', width = 240, top = 0, mode = 'auto', animate = true, shortcut, id, children, className, mountEl: _m, ...rest } = p as SidebarProps & { mountEl?: Element };
    aside = spawn<HTMLElement>({
      tag: 'aside',
      id,
      className: classNames(className, 'sidebar', CONSTANT.CLASS_PREFIX),
      'aria-label': label,
      'data-open': open,
      'data-mode': mode,
      'data-animate': animate,
      ...rest,
      children: { className: 'sidebar-inner', children },
    });
    aside.inert = !open;
    scrim = spawn<HTMLElement>({
      className: classNames('sidebar-scrim', CONSTANT.CLASS_PREFIX),
      'data-open': open,
      'data-mode': mode,
      'aria-hidden': true,
      onClick: () => { if (current.onOpenChange) current.onOpenChange(false); },
    });
    return spawn<HTMLDivElement>({
      className: classNames('sidebar-frame', CONSTANT.CLASS_PREFIX),
      style: { '--sidebar-width': sidebarSize(width), '--sidebar-top': sidebarSize(top) },
      children: [aside, scrim],
    });
  };

  const frame = build(current) as NurvusElement<HTMLDivElement, SidebarProps>;
  let seen = false;
  const stop = sidebarBehaviour(frame, {
    get: () => ({ open: !!current.open, shortcut: !!current.shortcut, mode: current.mode || 'auto' }),
    change: (next) => {
      // Keys count only while it is on the page; once taken off, it stops listening.
      if (!frame.isConnected) { if (seen) stop(); return; }
      seen = true;
      if (current.onOpenChange) current.onOpenChange(next);
    },
  });

  frame.update = (changes) => {
    current = { ...current, ...changes };
    const keys = Object.keys(changes);
    if (keys.every((k) => k === 'open' || k === 'onOpenChange' || k === 'animate')) {
      const open = !!current.open;
      if (!open && aside.contains(document.activeElement) && aside.id) {
        const button = document.querySelector<HTMLElement>(`[aria-controls="${aside.id}"]`);
        if (button) button.focus();
      }
      aside.setAttribute('data-open', String(open));
      aside.setAttribute('data-animate', String(current.animate !== false));
      scrim.setAttribute('data-open', String(open));
      aside.inert = !open;
      return frame;
    }
    const next = build(current);
    frame.replaceChildren(...Array.from(next.childNodes));
    frame.setAttribute('style', next.getAttribute('style') || '');
    return frame;
  };
  if (mountEl) mountEl.append(frame);
  return frame;
}
