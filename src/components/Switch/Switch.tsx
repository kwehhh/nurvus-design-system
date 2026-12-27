import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import { useFieldId } from '../../useFieldId';
import './Switch.scss';

export interface SwitchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange' | 'role'> {
  /** What it switches: "Available for runs". Drawn beside the switch, and its name to a screen reader. Clicking the words switches it too. */
  label: string;
  /** The switch alone, no words drawn: for a row that already says what it switches. The label is still its name to a screen reader. */
  hideLabel?: boolean;
  /** A quieter line under the label. Screen readers hear it once, as the description. */
  hint?: string;
  /** On or off, when you hold the value (pair with onChange). */
  checked?: boolean;
  /** Called with the new value, and the event. */
  onChange?: (checked: boolean, event: React.ChangeEvent<HTMLInputElement>) => void;
  /** Not available now: it keeps its place, at half strength, and does nothing when pressed. */
  disabled?: boolean;
  /** Custom class name, on the `<label>` that wraps it. */
  className?: string;
}

/**
 * The one on and off control, for something that takes effect at once (a
 * Checkbox is for a yes or no sent with a form). Built as a Checkbox is: the
 * whole row (switch and words) is one `<label>` over a real checkbox that
 * says it is a switch, so a click anywhere on it switches it, and on a touch
 * screen the row is 44 tall. Space and Enter switch it from the keyboard. Any
 * other prop goes on the `<input>`.
 */
export default function Switch({
  label,
  hideLabel = false,
  hint,
  onChange,
  onKeyDown,
  className,
  id,
  disabled,
  ...restProps
}: SwitchProps) {
  const fieldId = useFieldId(id, 'switch');
  return (
    <label className={ classNames(className, 'switch', CONSTANT.CLASS_PREFIX) } data-disabled={ disabled || undefined } data-hide-label={ hideLabel || undefined }>
      <input
        type="checkbox"
        role="switch"
        id={ fieldId }
        className={ classNames('switch-input', CONSTANT.CLASS_PREFIX) }
        // With a hint, the name is the label alone and the hint the description: inside the
        // <label>, the hint would be read twice (in the name, then again as the description).
        aria-labelledby={ hint ? `${fieldId}-label` : undefined }
        aria-describedby={ hint ? `${fieldId}-hint` : undefined }
        disabled={ disabled }
        onChange={ (e) => onChange?.(e.target.checked, e) }
        onKeyDown={ (e) => {
          onKeyDown?.(e);
          // Space is the checkbox's own key. Enter switches it too, and never sends the form it is in.
          if (e.key === 'Enter' && !e.defaultPrevented) {
            e.preventDefault();
            e.currentTarget.click();
          }
        } }
        { ...restProps }
      />
      <span className={ classNames('switch-track', CONSTANT.CLASS_PREFIX) } aria-hidden="true" />
      <span className={ classNames('switch-text', CONSTANT.CLASS_PREFIX) }>
        <span className="switch-label" id={ hint ? `${fieldId}-label` : undefined }>{ label }</span>
        { hint ? <span className="switch-hint" id={ `${fieldId}-hint` }>{ hint }</span> : null }
      </span>
    </label>
  );
}
