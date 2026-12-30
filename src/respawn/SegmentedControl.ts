import classNames from 'classnames';
import CONSTANT from '../constants';
import { spawn, ElementProps, Child } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/SegmentedControl/SegmentedControl.scss';

export type SegmentedControlSize = 'small' | 'medium';
export type SegmentedControlVariant = 'track' | 'sunken' | 'pills';

/** One choice: its value, its words and whether it can be chosen now. */
export interface SegmentedControlOption {
  value: string;
  label: Child;
  disabled?: boolean;
}

export interface SegmentedControlProps extends ElementProps {
  /** The choices, in order: two to five short words. */
  options?: SegmentedControlOption[];
  /** What is being chosen, read with the group ("Group by"). */
  label?: string;
  /** The chosen value (the first option's if you leave it out). A press rebuilds the control with the new one. */
  value?: string;
  /** The starting choice when `value` is left out (as in React). */
  defaultValue?: string;
  /** Called with a choice's value when it is pressed. */
  onChange?: (value: string) => void;
  /** small (each choice 24px tall) or medium (32px; the default). */
  size?: SegmentedControlSize;
  /** track (the default): one rounded track, the chosen one raised. sunken: the track a step under the page, the chosen one the brightest thing in it. pills: each choice its own pill, the chosen one filled. */
  variant?: SegmentedControlVariant;
}

type Root = NurvusElement<HTMLDivElement, SegmentedControlProps>;

/**
 * One choice from a few, side by side in a track, the chosen one raised and `aria-pressed`. The same markup as the
 * React SegmentedControl. A press rebuilds it in place with the new `value` (update()), and the focus stays on the choice.
 */
export default function SegmentedControl(props: SegmentedControlProps = {}): Root {
  return updatable(({ options = [], label = '', value, defaultValue, onChange, size = 'medium', variant = 'track', className, ...rest }: SegmentedControlProps) => {
    // value, else defaultValue (the starting choice, as in React), else the first option's. A press rebuilds it with
    // the new value, so a defaultValue only starts it.
    const current = value ?? defaultValue ?? options[0]?.value;
    const press = (event: Event, choice: string, at: number) => {
      const button = event.currentTarget as HTMLElement;
      const held = document.activeElement === button;
      const root = button.closest('.segmented-control') as Root;
      const rebuilt = root.update({ value: choice });
      if (held) rebuilt.querySelectorAll<HTMLElement>('.segmented-control-option')[at]?.focus();
      onChange?.(choice);
    };
    return spawn<HTMLDivElement>({
      role: 'group',
      'aria-label': label,
      className: classNames(className, 'segmented-control', CONSTANT.CLASS_PREFIX),
      'data-size': size,
      'data-variant': variant,
      ...rest,
      tag: 'div',
      children: options.map((o, i) => ({
        tag: 'button',
        type: 'button',
        className: 'segmented-control-option',
        'aria-pressed': String(o.value === current),
        disabled: o.disabled || undefined,
        onClick: (event: Event) => press(event, o.value, i),
        children: o.label,
      })),
    });
  }, props);
}
