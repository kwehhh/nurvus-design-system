import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import type { IconName } from '../../icons';
import metrics from './metrics.json';
import './Button.scss';

export type ButtonSize = 'extra-large' | 'large' | 'medium' | 'small' | 'mini';
export type ButtonType = 'primary' | 'secondary';

export interface ButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** Size of the button. */
  size?: ButtonSize;
  /** Look: primary (filled with the accent) or secondary (quiet). Not the HTML type attribute. */
  type?: ButtonType;
  /** An icon before the label, from the NURVUS set. An action that adds something leads with `add` (+ Add photo, + Create run). */
  icon?: IconName;
  /** Content to render inside the button. */
  children?: React.ReactNode;
  /** Custom class name. */
  className?: string;
}

/** How big a leading icon is at each button size (metrics.json): 16, or 20 on the two big ones. */
export const BUTTON_ICON_SIZE = Object.fromEntries(
  Object.entries(metrics.sizes).map(([size, m]) => [size, `${m.icon / 16}rem`]),
) as Record<ButtonSize, string>;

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
  ...restProps
}, ref) {
  return (
    <button
      className={ classNames(className, 'button', CONSTANT.CLASS_PREFIX) }
      data-size={ size }
      data-type={ type }
      ref={ ref }
      { ...restProps }
    >
      { icon ? <Icon name={ icon } size={ BUTTON_ICON_SIZE[size] } /> : null }
      { children }
    </button>
  );
});

export default Button;
