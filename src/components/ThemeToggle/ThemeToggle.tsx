import React from 'react';
import classNames from 'classnames';
import Button from '../Button/Button';
import type { ButtonSize } from '../Button/Button';
import Icon from '../Icon/Icon';
import { iconLook } from '../Button/iconLook';
import './ThemeToggle.scss';

export interface ThemeToggleProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'onChange' | 'children'> {
  /** Whether the dark side is showing: the moon. Off, the sun. Your app keeps it, and sets its own theme. */
  dark: boolean;
  /** Called with the side to go to (true: dark) on a click, Enter or Space. Set your theme there, and pass the new `dark` back. */
  onChange?: (dark: boolean) => void;
  /** Its name, for screen readers: with its role they hear "Dark mode, switch, off". */
  label?: string;
  /** Its size, a Button's: a square of 56, 48, 40, 32 or 24. */
  size?: ButtonSize;
  /** The sun and moon drawn at another size than their own 20 (16 on mini), in px, as a Button's `iconSize`. They keep the set's own line and the square stays its size's. */
  iconSize?: number;
  /** Whether the sun and moon grow a little (1.15, in 0.2s) under the pointer and with the keyboard on it, as an icon-alone ghost Button's icon does. On unless turned off. */
  iconGrow?: boolean;
  /**
   * A second action when it is held, as a Button's `onHold`: held `holdTime` (1 s), onHold runs, and a ring fills round
   * it from 0.3 s; letting go after it does not also switch. For a site with more than two themes: the hold opens them
   * all. A shortcut, never the only way: give the same choices on a key or a page, and say so in its tooltip.
   */
  onHold?: () => void;
  /** With onHold: how long to hold, in ms; 1000 unless set. */
  holdTime?: number;
  /** Custom class name. */
  className?: string;
}

/**
 * The light / dark switch: a ghost icon Button showing the sun by day and the
 * moon by night. When `dark` changes the two turn a quarter circle and swap,
 * one shrinking and fading out as the other grows in; at once when the system
 * asks for less motion. It is a switch
 * to screen readers ("Dark mode, switch, on"). It does not set the theme: the
 * app does, in onChange, so it works with any pair of themes. Any other prop
 * (disabled, aria-*, onKeyDown) goes on the `<button>`, and a ref reaches it.
 */
const ThemeToggle = React.forwardRef<HTMLButtonElement, ThemeToggleProps>(function ThemeToggle({
  dark,
  onChange,
  label = 'Dark mode',
  size = 'small',
  iconSize,
  iconGrow = true,
  className,
  onClick,
  ...restProps
}, ref) {
  const look = iconLook(size, true, iconSize);
  return (
    <Button
      ref={ ref }
      type="ghost"
      size={ size }
      htmlType="button"
      className={ classNames(className, 'theme-toggle') }
      iconGrow={ iconGrow }
      role="switch"
      aria-checked={ dark }
      aria-label={ label }
      { ...restProps }
      onClick={ (event) => {
        onClick?.(event);
        if (!event.defaultPrevented) onChange?.(!dark);
      } }
    >
      <Icon name="sun" className="theme-toggle-sun" { ...look } />
      <Icon name="moon" className="theme-toggle-moon" { ...look } />
    </Button>
  );
});

export default ThemeToggle;
