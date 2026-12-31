import classNames from 'classnames';
import { ElementProps, Listener } from './spawn';
import { updatable, NurvusElement } from './update';
import Button from './Button';
import type { ButtonSize } from './Button';
import Icon from './Icon';
import { iconLook } from '../components/Button/iconLook';
import '../components/ThemeToggle/ThemeToggle.scss';

export interface ThemeToggleProps extends ElementProps {
  /** Whether the dark side is showing: the moon. Off, the sun. Your app keeps it, and sets its own theme. */
  dark: boolean;
  /** Called with the side to go to (true: dark) on a click, Enter or Space. Set your theme there, then update({ dark }). */
  onChange?: (dark: boolean) => void;
  /** Its name, for screen readers: with its role they hear "Dark mode, switch, off". */
  label?: string;
  /** Its size, a Button's: a square of 56, 48, 40, 32 or 24. */
  size?: ButtonSize;
  /** The sun and moon drawn at another size than their own 20 (16 on mini), in px. As the React ThemeToggle. */
  iconSize?: number;
  /** Whether the sun and moon grow a little under the pointer and with the keyboard on it, as an icon-alone ghost Button's icon. On unless turned off. */
  iconGrow?: boolean;
  /** A second action when it is held (1 s): a ring fills round it from 0.3 s, and letting go does not also switch. A shortcut, never the only way. As the React ThemeToggle. */
  onHold?: () => void;
  /** With onHold: how long to hold, in ms; 1000 unless set. */
  holdTime?: number;
  /** Called on a click with the event and the button, before onChange; event.preventDefault() there keeps it from switching. */
  onClick?: Listener<MouseEvent>;
}

/**
 * The light / dark switch, the same markup as the React ThemeToggle: a ghost Button with the sun and the moon.
 * toggle.update({ dark }) changes it in place, so the two turn and swap. It does not set the theme: the app does.
 */
export default function ThemeToggle(props: ThemeToggleProps): NurvusElement<HTMLButtonElement, ThemeToggleProps> {
  let current = props;
  const draw = ({ dark, onChange, label = 'Dark mode', size = 'small', iconSize, iconGrow = true, className, onClick, ...rest }: ThemeToggleProps) => {
    const look = iconLook(size, true, iconSize);
    return Button({
      type: 'ghost',
      size,
      htmlType: 'button',
      iconGrow,
      className: classNames(className, 'theme-toggle'),
      role: 'switch',
      'aria-checked': !!dark,
      'aria-label': label,
      ...rest,
      onClick: (event: MouseEvent, el: HTMLElement) => {
        onClick?.(event, el);
        // The side it is on now (update({ dark }) changes it in place), and the app's latest onChange.
        if (!event.defaultPrevented) current.onChange?.(!current.dark);
      },
      children: [
        Icon({ name: 'sun', className: 'theme-toggle-sun', ...look }),
        Icon({ name: 'moon', className: 'theme-toggle-moon', ...look }),
      ],
    }) as HTMLButtonElement;
  };
  // A change of side changes the element in place (so the sun and moon turn); other changes rebuild it, on the same side.
  const wire = (el: NurvusElement<HTMLButtonElement, ThemeToggleProps>): NurvusElement<HTMLButtonElement, ThemeToggleProps> => {
    const rebuild = el.update;
    el.update = (changes) => {
      current = { ...current, ...changes };
      if (!Object.keys(changes).every((k) => k === 'dark' || k === 'onChange')) return wire(rebuild({ ...changes, dark: current.dark }));
      el.setAttribute('aria-checked', String(!!current.dark));
      return el;
    };
    return el;
  };
  return wire(updatable(draw, props));
}
