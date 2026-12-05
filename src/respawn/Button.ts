import classNames from 'classnames';
import CONSTANT from '../constants';
import { spawn, Child, ElementProps, Listener } from './spawn';
import { updatable, NurvusElement } from './update';
import Icon from './Icon';
import type { IconName } from '../icons';
import '../components/Button/Button.scss';

export type ButtonSize = 'extra-large' | 'large' | 'medium' | 'small' | 'mini';
export type ButtonType = 'primary' | 'secondary';

export interface ButtonProps extends ElementProps {
  /** Size of the button. */
  size?: ButtonSize;
  /** Look: primary (filled with the accent) or secondary (quiet). Not the HTML type attribute. */
  type?: ButtonType;
  /** Called on a click with the event and the button. */
  onClick?: Listener<MouseEvent>;
  /** An icon before the label, from the NURVUS set. An action that adds something leads with `add`. */
  icon?: IconName;
  /** Content to render inside the button. */
  children?: Child;
}

const ICON_SIZE: Record<ButtonSize, string> = { 'extra-large': '1.25rem', large: '1.25rem', medium: '1rem', small: '1rem', mini: '0.875rem' };

/** A `<button>`. Any other prop (onClick, disabled, aria-*) goes on it. Same markup as the React Button. */
export default function Button(props: ButtonProps = {}): NurvusElement<HTMLButtonElement, ButtonProps> {
  return updatable(({ className, children, size = 'medium', type = 'primary', icon, ...rest }: ButtonProps) => spawn<HTMLButtonElement>({
    className: classNames(className, 'button', CONSTANT.CLASS_PREFIX),
    'data-size': size,
    'data-type': type,
    ...rest,
    tag: 'button',
    children: icon ? [Icon({ name: icon, size: ICON_SIZE[size] }), children] : children,
  }), props);
}
