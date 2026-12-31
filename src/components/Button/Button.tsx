import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import type { IconName } from '../../icons';
import metrics from './metrics.json';
import { iconAlone } from './iconAlone';
import { busyRingSize, flushPull, iconLook } from './iconLook';
import { useHold } from './useHold';
import './Button.scss';
import { linkSpaceDown, linkSpaceUp } from '../../linkSpace';

export type ButtonSize = 'extra-large' | 'large' | 'medium' | 'small' | 'mini';
export type ButtonType = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonTone = 'default' | 'accent' | 'muted' | 'danger' | 'ink';
export type ButtonShape = 'default' | 'round';

export interface ButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** Size of the button. */
  size?: ButtonSize;
  /** Look: primary (filled with the accent; `tone="ink"` fills it with the text color), secondary (quiet), outline (white with a hairline in a light theme, the raised card in a dark one: `--nv-raised`; as quiet as secondary, for equal choices side by side or a tinted page), ghost (no fill until hovered or pressed: a link that stands alone, a toolbar, a Cancel) or danger (filled red, white words: removes or deletes something). Not the HTML type attribute. */
  type?: ButtonType;
  /** An icon before the label, from the NURVUS set. An action that adds something leads with `add` (+ Add Photo, + Create Run). An icon with no label is a square button, named by its aria-label. */
  icon?: IconName;
  /**
   * With ghost: the words' color. `accent`, blue words for an action that should be found (+ Add a Licence on an empty
   * list); hovered and pressed they darken toward the text over the accent at 8% / 14%. `muted`, grey words for a quiet
   * control beside content (+ Describe It under a shot), and an icon alone in `text-subtle` (a row's remove ×: an icon
   * is not text, held to 3:1). `danger`, red words for a remove among words, where a box would not fit (in a toolbar or a
   * line; beside what it removes, a remove is `type="danger"`); hovered and pressed they darken toward the text over the red at 8% / 14%, and it still asks first.
   * Every theme checks them when it is built. Left out, the words are `text`.
   *
   * With primary: `ink`, the fill in the text color and the words in the page's: black with white words on a light
   * theme, white with dark words on a dark one. An alternative to the blue for the one primary of a view, never a
   * second primary beside it. Hovered and pressed it steps toward its words (86% / 74%); every theme checks its words
   * at 4.5:1 and its fill at 3:1 when it is built. Other tones do nothing on primary, and `ink` nothing on the other types.
   */
  tone?: ButtonTone;
  /** `round`: corners of half its height: a circle for an icon alone, a pill with words, its sides half its height too (28, 24, 20, 16, 12: wider than the square shape, as the curve takes room from them). For buttons that float over a photo or a map (a viewer's Close, Previous, Next), and an app whose look is round (beside a round TextField). */
  shape?: ButtonShape;
  /**
   * With ghost and words: its words line up with the text above and below it, as a word in that column would. The
   * padding stays, so the hover wash keeps its room, but hangs outside the line: a negative margin at each side the
   * size of that padding, as Radix Themes draws every ghost button. For a ghost under a label or in a column of text
   * (a card's Change under Owner). `start` or `end`: that side only, for the last button of a row.
   *
   * With ghost and an icon alone: its drawing lines up with the edge beside it, as the eye reads it (a window's Close
   * with the right end of the line and the rows under it). The button is pulled out by the room between its drawing
   * and its own edge (14.17px for a medium Close: metrics.json `iconInk`); its square, its reach and its neighbours
   * stay as they are, and its focus ring is drawn inside the square, so it never leaves the window. Ignored on other types.
   */
  flush?: boolean | 'start' | 'end';
  /**
   * An icon alone: whether its icon grows a little (1.15, in 0.2s) under the pointer and with the keyboard on it, and
   * while pressed on a touch screen. Only the icon moves; the button's square stays. On by default for a ghost (a tool
   * in a row), off for the other types, whose fill answers already; a close X has its own step. Nothing moves when the
   * device asks for less motion. With no `icon`, on a button whose children are its picture (your own svg or img, with
   * an `aria-label` for its name), `iconGrow` makes that picture grow the same way: off unless asked.
   */
  iconGrow?: boolean;
  /**
   * An icon alone drawn at another size than its own 20 (16 on mini), in px: for an icon that is the control's whole
   * meaning in a bar. It keeps the set's own line and its square stays its size's, so the row and the finger keep
   * their measure. Ignored with a label: words set the icon's size.
   */
  iconSize?: number;
  /** Content to render inside the button. */
  children?: React.ReactNode;
  /**
   * The HTML type attribute (`type` is the look): `button` for a button inside a form that must
   * not send it (Cancel, Show password), `submit` for the one that does. Left out, a button in a
   * form submits it, as any `<button>` does.
   */
  htmlType?: 'button' | 'submit' | 'reset';
  /** Where it goes: it becomes a link (`<a>`) that looks like this button. For a call to action
   * that opens another page (Upgrade to Pro); screen readers say "link". */
  href?: string;
  /** With href: where the link opens (`_blank` for a new tab). */
  target?: string;
  /** With href: the link's rel (`noopener noreferrer` with `_blank`). */
  rel?: string;
  /**
   * Working: for an action that waits on a server (Save, Send, Approve). The button keeps its
   * exact size, its words fade out and a ring in their color turns in their place; clicks are
   * ignored and screen readers hear that it is busy (aria-busy). With reduced motion the ring
   * only brightens and dims. Not for a link (href): a link does not wait.
   */
  loading?: boolean;
  /**
   * A second action for the same button, when it is held: held `holdTime` (1 s), onHold runs. A ring in the accent
   * starts to draw round the button after 0.3 s, so a click never shows it, and fills as the hold goes on; letting go
   * after it does not also click, and moving 10px or more lets go. A shortcut, never the only way: give the same
   * choices another way (a key, a menu, a page) and say so in the button's tooltip (Patterns › Press and Hold). Not
   * with href or loading.
   */
  onHold?: () => void;
  /** With onHold: how long to hold, in ms; 1000 (metrics.json hold.time) unless set. */
  holdTime?: number;
  /**
   * The button opens and shuts something under it: the wings (the chevron of everything that opens) after its words,
   * as a Dropdown's button: ⌄ while `false` and ⌃ while `true`, turning between them. With no words and no icon it is
   * a square button, named by its aria-label, as an icon alone is. Say the state too (`aria-expanded`).
   */
  wings?: boolean;
  /** Custom class name. */
  className?: string;
}

/**
 * How big an icon beside a label is at each button size (metrics.json `icon`): its drawing as tall as the label's
 * capital letters, so a 13.97px box beside 16px words, 12.22px beside 14px, 10.48px beside 12px.
 */
export const BUTTON_ICON_SIZE = Object.fromEntries(
  Object.entries(metrics.sizes).map(([size]) => [size, iconLook(size as ButtonSize).size]),
) as Record<ButtonSize, string>;

/**
 * How thick that icon's line is, on its 24 grid (metrics.json `iconStroke`): drawn 1.5px at every size, the width of
 * the label's own strokes. An icon with no words keeps the set's own line (iconLook.ts).
 */
export const BUTTON_ICON_STROKE = Object.fromEntries(
  Object.entries(metrics.sizes).map(([size, m]) => [size, m.iconStroke]),
) as Record<ButtonSize, number>;

/**
 * A button. Any other prop (onClick, disabled, aria-*) goes on the `<button>`,
 * and a ref reaches it too. Its content is a row, 8 apart: a leading icon,
 * the label, and a Badge if it counts something ("In progress 4").
 */
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button({
  className,
  children,
  size = 'medium',
  type = 'primary',
  icon,
  htmlType,
  href,
  loading = false,
  tone = 'default',
  shape = 'default',
  iconSize,
  flush = false,
  wings,
  iconGrow,
  onHold,
  holdTime,
  ...restProps
}, ref) {
  // A link does not wait (see `loading`).
  const busy = loading && href === undefined;
  // A link, a busy or a disabled button is not held (see `onHold`).
  const hold = useHold(href === undefined && !busy && !restProps.disabled ? onHold : undefined, holdTime ?? metrics.hold.time, restProps);
  const content = (
    <>
      { icon ? <Icon name={ icon } { ...iconLook(size, iconAlone(children), iconSize) } /> : null }
      { children }
      { wings !== undefined ? <span className="button-wings" data-open={ wings ? 'true' : undefined } aria-hidden="true" /> : null }
      { busy ? <span className="button-busy" aria-hidden="true" style={ { width: busyRingSize(size), height: busyRingSize(size) } } /> : null }
    </>
  );
  const shared = {
    className: classNames(className, 'button', CONSTANT.CLASS_PREFIX),
    'data-size': size,
    'data-type': type,
    // Only what differs from the plain button is written, so an untouched button's markup is as it was.
    ...(tone !== 'default' ? { 'data-tone': tone } : null),
    ...(shape !== 'default' ? { 'data-shape': shape } : null),
    // The wings alone make a square, as an icon alone does.
    ...((icon || wings !== undefined) && iconAlone(children) && !(icon && wings !== undefined) ? { 'data-icon-only': '' } : null),
    // iconGrow: a ghost's icon alone grows unless told not to; another type's only when asked (see `iconGrow`).
    ...(iconGrow !== undefined && icon && iconAlone(children) && iconGrow !== (type === 'ghost') ? { 'data-icon-grow': iconGrow ? '' : 'false' } : null),
    // iconGrow with no `icon`: the pictures given as children grow (an app's own svg, ThemeToggle's sun and moon).
    ...(iconGrow && !icon && children !== undefined && children !== null ? { 'data-icon-grow': 'own' } : null),
    // Flush is a ghost's (see `flush`): both sides (''), or the one named. An icon alone says how far, in rem.
    ...(flush && type === 'ghost' ? { 'data-flush': flush === true ? '' : flush } : null),
  };
  const flushStyle = flush && type === 'ghost' && icon && iconAlone(children)
    ? { style: { '--nurvus-button-flush': `${+(flushPull(size, icon, iconSize) / 16).toFixed(4)}rem`, ...restProps.style } as React.CSSProperties }
    : null;
  if (href !== undefined) {
    // A link drawn as a button. A link can't be disabled, so `disabled` is left off it. It takes Space as a button
    // does (linkSpace.ts): no page scroll, followed on release.
    const { disabled, onKeyDown, onKeyUp, ...linkProps } = restProps;
    return (
      <a
        { ...shared }
        href={ href }
        ref={ ref as unknown as React.Ref<HTMLAnchorElement> }
        { ...(linkProps as React.AnchorHTMLAttributes<HTMLAnchorElement>) }
        { ...flushStyle }
        onKeyDown={ (event: React.KeyboardEvent<HTMLAnchorElement>) => {
          onKeyDown?.(event as unknown as React.KeyboardEvent<HTMLButtonElement>);
          linkSpaceDown(event.nativeEvent, event.currentTarget);
        } }
        onKeyUp={ (event: React.KeyboardEvent<HTMLAnchorElement>) => {
          onKeyUp?.(event as unknown as React.KeyboardEvent<HTMLButtonElement>);
          linkSpaceUp(event.nativeEvent, event.currentTarget);
        } }
      >
        { content }
      </a>
    );
  }
  // Busy: still focusable (not `disabled`, so focus does not jump away mid-save), but a click,
  // Enter or Space does nothing until the work is done.
  const { onClick } = restProps;
  const busyProps = busy
    ? {
      'data-loading': 'true',
      'aria-busy': true,
      'aria-disabled': true,
      onClick: (event: React.MouseEvent<HTMLButtonElement>) => event.preventDefault(),
    }
    : { onClick };
  return (
    <button
      { ...shared }
      type={ htmlType }
      ref={ ref }
      { ...restProps }
      { ...flushStyle }
      { ...busyProps }
      { ...hold }
    >
      { content }
    </button>
  );
});

export default Button;
