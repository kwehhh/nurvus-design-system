import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import './SegmentedControl.scss';

export type SegmentedControlSize = 'small' | 'medium';
export type SegmentedControlVariant = 'track' | 'sunken' | 'pills';

/** One choice: its value, its words and whether it can be chosen now. */
export interface SegmentedControlOption {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** The choices, in order: two to five short words ("Day", "Week", "Month"). */
  options: SegmentedControlOption[];
  /** What is being chosen, read with the group ("Group by"). */
  label: string;
  /** The chosen value. Leave it out to let the control keep its own (from `defaultValue`). */
  value?: string;
  /** The first choice when the control keeps its own. The first option's if you leave it out. */
  defaultValue?: string;
  /** Called with a choice's value when it is pressed. */
  onChange?: (value: string) => void;
  /** small (each choice 24px tall) or medium (32px; the default). */
  size?: SegmentedControlSize;
  /**
   * track (the default): the choices in one rounded track, the chosen one raised. sunken: the track a step under the
   * page (the theme's shade) and the chosen one the brightest thing in it. pills: each choice its own pill, the chosen
   * one filled with the accent (a page's period or filter row).
   */
  variant?: SegmentedControlVariant;
  /** Custom class name. */
  className?: string;
}

/**
 * One choice from a few, side by side in a track: the chosen one raised, with a ring and the text colour, and
 * `aria-pressed` on it (Day / Week / Month). The choices are
 * buttons in a group named by `label`, each its own tab stop; Space or Enter chooses. It changes what is shown, at
 * once: for a choice that is saved or sent, use radio buttons in a form. `variant="pills"` sets each choice apart as its
 * own pill, the chosen one filled with the accent (the same page's period chips).
 */
export default function SegmentedControl({
  options = [],
  label,
  value,
  defaultValue,
  onChange,
  size = 'medium',
  variant = 'track',
  className,
  ...restProps
}: SegmentedControlProps) {
  const [own, setOwn] = React.useState(defaultValue ?? options[0]?.value);
  const current = value === undefined ? own : value;
  return (
    <div
      role="group"
      aria-label={ label }
      className={ classNames(className, 'segmented-control', CONSTANT.CLASS_PREFIX) }
      data-size={ size }
      data-variant={ variant }
      { ...restProps }
    >
      { options.map((o) => (
        <button
          key={ o.value }
          type="button"
          className="segmented-control-option"
          aria-pressed={ o.value === current }
          disabled={ o.disabled }
          onClick={ () => { if (value === undefined) setOwn(o.value); onChange?.(o.value); } }
        >
          { o.label }
        </button>
      )) }
    </div>
  );
}
