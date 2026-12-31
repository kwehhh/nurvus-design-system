import classNames from 'classnames';
import CONSTANT from '../constants';
import { spawn, Child, ElementProps, Listener } from './spawn';
import { updatable, NurvusElement } from './update';
import Icon from './Icon';
import type { IconName } from '../icons';
import metrics from '../components/Button/metrics.json';
import { iconAlone } from '../components/Button/iconAlone';
import { iconLook, busyRingSize, flushPull } from '../components/Button/iconLook';
import { watchHold } from '../components/Button/holdDom';
import '../components/Button/Button.scss';
import { linkSpaceDown, linkSpaceUp } from '../linkSpace';

export type ButtonSize = 'extra-large' | 'large' | 'medium' | 'small' | 'mini';
export type ButtonType = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonTone = 'default' | 'accent' | 'muted' | 'danger' | 'ink';
export type ButtonShape = 'default' | 'round';

export interface ButtonProps extends ElementProps {
  /** Size of the button. */
  size?: ButtonSize;
  /** Look: primary (filled with the accent; `tone: 'ink'` fills it with the text color), secondary (quiet), outline (white with a hairline in a light theme, the raised card in a dark one: `--nv-raised`; as quiet as secondary, for equal choices side by side or a tinted page), ghost (no fill until hovered or pressed: a link that stands alone, a toolbar, a Cancel) or danger (filled red, white words: removes or deletes something). Not the HTML type attribute. */
  type?: ButtonType;
  /** Called on a click with the event and the button. */
  onClick?: Listener<MouseEvent>;
  /** An icon before the label, from the NURVUS set. An action that adds something leads with `add`. */
  icon?: IconName;
  /** The HTML type attribute (`type` is the look): `button` inside a form for one that must not send it, `submit` for the one that does. */
  htmlType?: 'button' | 'submit' | 'reset';
  /** Where it goes: it becomes a link (`<a>`) that looks like this button. */
  href?: string;
  /** With ghost: `accent` (blue words), `muted` (grey words; an icon alone in text-subtle) or `danger` (red words: a remove among words; beside what it removes, a remove is `type: 'danger'`). With primary: `ink`, filled in the text color with the page's color for its words (black on a light theme, white on a dark one), an alternative to the blue. As the React Button. */
  tone?: ButtonTone;
  /** `round`: a circle for an icon alone, a pill with words, its sides half its height. As the React Button. */
  shape?: ButtonShape;
  /** An icon alone drawn at another size than its own 20 (16 on mini), in px; it keeps the set's own line, its square its size's. As the React Button. */
  iconSize?: number;
  /** With ghost and words: its words line up with the text around it; the padding hangs outside the line. As the React Button. */
  flush?: boolean | 'start' | 'end';
  /** An icon alone: whether its icon grows a little (1.15, in 0.2s) under the pointer and with the keyboard on it. On by default for a ghost, off for the other types. As the React Button. */
  iconGrow?: boolean;
  /** Working: the button keeps its size, its words fade and a ring turns in their place; clicks are ignored; aria-busy. Not for a link. As the React Button. */
  loading?: boolean;
  /** A second action, when the button is held `holdTime` (1 s): a ring fills round it from 0.3 s, and letting go does not also click. A shortcut, never the only way. Not with href or loading. As the React Button. */
  onHold?: () => void;
  /** With onHold: how long to hold, in ms; 1000 (metrics.json hold.time) unless set. */
  holdTime?: number;
  /** The button opens and shuts something under it: the wings after its words, ⌄ while `false`, ⌃ while `true`; alone, a square button. As the React Button. */
  wings?: boolean;
  /** Content to render inside the button. */
  children?: Child;
}

const flushStyle = (px: number, style: ElementProps['style']): ElementProps['style'] => {
  const pull = `${+(px / 16).toFixed(4)}rem`;
  return typeof style === 'string' ? `--nurvus-button-flush: ${pull}; ${style}` : { '--nurvus-button-flush': pull, ...style };
};

/** A `<button>`, or an `<a>` with href. Any other prop (onClick, disabled, aria-*) goes on it. Same markup as the React Button. */
export default function Button(props: ButtonProps = {}): NurvusElement<HTMLButtonElement, ButtonProps> {
  return updatable(({ className, children, size = 'medium', type = 'primary', icon, htmlType, href, loading = false, tone = 'default', shape = 'default', iconSize, flush = false, wings, iconGrow, onHold, holdTime, ...rest }: ButtonProps) => {
    const link = href !== undefined;
    if (link) delete (rest as { disabled?: unknown }).disabled;
    // A link does not wait; a busy button stays focusable but a click does nothing.
    const busy = loading && !link;
    const busyRing = busy ? { tag: 'span', className: 'button-busy', 'aria-hidden': 'true', style: { width: busyRingSize(size), height: busyRingSize(size) } } : null;
    const wingsEl = wings !== undefined ? { tag: 'span', className: 'button-wings', 'data-open': wings ? 'true' : undefined, 'aria-hidden': 'true' } : null;
    const iconEl = icon ? Icon({ name: icon, ...iconLook(size, iconAlone(children), iconSize) }) : null;
    const el = spawn<HTMLButtonElement>({
      className: classNames(className, 'button', CONSTANT.CLASS_PREFIX),
      'data-size': size,
      'data-type': type,
      ...(tone !== 'default' ? { 'data-tone': tone } : null),
      ...(shape !== 'default' ? { 'data-shape': shape } : null),
      ...((icon || wings !== undefined) && iconAlone(children) && !(icon && wings !== undefined) ? { 'data-icon-only': '' } : null),
      ...(iconGrow !== undefined && icon && iconAlone(children) && iconGrow !== (type === 'ghost') ? { 'data-icon-grow': iconGrow ? '' : 'false' } : null),
      ...(iconGrow && !icon && children !== undefined && children !== null ? { 'data-icon-grow': 'own' } : null),
      ...(flush && type === 'ghost' ? { 'data-flush': flush === true ? '' : flush } : null),
      ...(link ? { href } : { type: htmlType }),
      ...rest,
      // A flush icon alone says how far it hangs out, in rem (iconLook.ts, flushPull), as the React Button.
      ...(flush && type === 'ghost' && icon && iconAlone(children) ? { style: flushStyle(flushPull(size, icon, iconSize), rest.style) } : null),
      // A link drawn as a button takes Space as a button does (linkSpace.ts): no page scroll, followed on release.
      ...(link ? {
        onKeyDown: (event: KeyboardEvent, el: HTMLElement) => { (rest as { onKeyDown?: (e: KeyboardEvent, el: HTMLElement) => void }).onKeyDown?.(event, el); linkSpaceDown(event, el); },
        onKeyUp: (event: KeyboardEvent, el: HTMLElement) => { (rest as { onKeyUp?: (e: KeyboardEvent, el: HTMLElement) => void }).onKeyUp?.(event, el); linkSpaceUp(event, el); },
      } : null),
      ...(busy ? { 'data-loading': 'true', 'aria-busy': true, 'aria-disabled': true, onClick: (event: MouseEvent) => event.preventDefault() } : null),
      tag: link ? 'a' : 'button',
      children: icon || busy || wingsEl ? [iconEl, children, wingsEl, busyRing] : children,
    });
    // A link, a busy or a disabled button is not held (as the React Button).
    if (onHold && !link && !busy && !(rest as { disabled?: boolean }).disabled) watchHold(el, onHold, holdTime ?? metrics.hold.time);
    return el;
  }, props);
}
