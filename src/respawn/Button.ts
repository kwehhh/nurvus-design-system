import classNames from 'classnames';
import CONSTANT from '../constants';
import { spawn, Child, ElementProps, Listener } from './spawn';
import { updatable, NurvusElement } from './update';
import Icon from './Icon';
import type { IconName } from '../icons';
import metrics from '../components/Button/metrics.json';
import '../components/Button/Button.scss';

export type ButtonSize = 'extra-large' | 'large' | 'medium' | 'small' | 'mini';
export type ButtonType = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ButtonProps extends ElementProps {
  /** Size of the button. */
  size?: ButtonSize;
  /** Look: primary (filled with the accent), secondary (quiet), ghost (no fill until hovered or pressed: a link that stands alone, a toolbar, a Cancel) or danger (filled red, white words: removes or deletes something). Not the HTML type attribute. */
  type?: ButtonType;
  /** Called on a click with the event and the button. */
  onClick?: Listener<MouseEvent>;
  /** An icon before the label, from the NURVUS set. An action that adds something leads with `add`. */
  icon?: IconName;
  /** Content to render inside the button. */
  children?: Child;
}

// A leading icon's size and line at each size, from metrics.json (the one copy), as the React Button.
const sizes = metrics.sizes as Record<ButtonSize, { icon: number; iconStroke: number }>;
const ICON_SIZE = (size: ButtonSize) => `${sizes[size].icon / 16}rem`;

/** A `<button>`. Any other prop (onClick, disabled, aria-*) goes on it. Same markup as the React Button. */
export default function Button(props: ButtonProps = {}): NurvusElement<HTMLButtonElement, ButtonProps> {
  return updatable(({ className, children, size = 'medium', type = 'primary', icon, ...rest }: ButtonProps) => spawn<HTMLButtonElement>({
    className: classNames(className, 'button', CONSTANT.CLASS_PREFIX),
    'data-size': size,
    'data-type': type,
    ...rest,
    tag: 'button',
    children: icon ? [Icon({ name: icon, size: ICON_SIZE(size), strokeWidth: sizes[size].iconStroke }), children] : children,
  }), props);
}
