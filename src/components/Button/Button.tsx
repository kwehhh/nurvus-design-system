import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import type { IconName } from '../../icons';
import metrics from './metrics.json';
import './Button.scss';

export type ButtonSize = 'extra-large' | 'large' | 'medium' | 'small' | 'mini';
export type ButtonType = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** Size of the button. */
  size?: ButtonSize;
  /** Look: primary (filled with the accent), secondary (quiet), ghost (no fill until hovered or pressed: a link that stands alone, a toolbar, a Cancel) or danger (filled red, white words: removes or deletes something). Not the HTML type attribute. */
  type?: ButtonType;
  /** An icon before the label, from the NURVUS set. An action that adds something leads with `add` (+ Add Photo, + Create Run). */
  icon?: IconName;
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
  /** Custom class name. */
  className?: string;
}

/** How big a leading icon is at each button size (metrics.json): 16, or 20 on the two big ones. */
export const BUTTON_ICON_SIZE = Object.fromEntries(
  Object.entries(metrics.sizes).map(([size, m]) => [size, `${m.icon / 16}rem`]),
) as Record<ButtonSize, string>;

/**
 * How thick a leading icon's line is at each button size (metrics.json
 * iconStroke): 2px at 16 and 20, a third heavier than the label's own 1.5,
 * so the + reads as heavily as the words beside it. Icons elsewhere keep their own weight.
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
  ...restProps
}, ref) {
  const content = (
    <>
      { icon ? <Icon name={ icon } size={ BUTTON_ICON_SIZE[size] } strokeWidth={ BUTTON_ICON_STROKE[size] } /> : null }
      { children }
    </>
  );
  const shared = {
    className: classNames(className, 'button', CONSTANT.CLASS_PREFIX),
    'data-size': size,
    'data-type': type,
  };
  if (href !== undefined) {
    // A link drawn as a button. A link can't be disabled, so `disabled` is left off it.
    const { disabled, ...linkProps } = restProps;
    return (
      <a
        { ...shared }
        href={ href }
        ref={ ref as unknown as React.Ref<HTMLAnchorElement> }
        { ...(linkProps as React.AnchorHTMLAttributes<HTMLAnchorElement>) }
      >
        { content }
      </a>
    );
  }
  return (
    <button
      { ...shared }
      type={ htmlType }
      ref={ ref }
      { ...restProps }
    >
      { content }
    </button>
  );
});

export default Button;
