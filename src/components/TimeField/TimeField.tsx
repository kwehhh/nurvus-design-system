import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import type { TextFieldSize } from '../TextField/TextField';
import { useFieldId } from '../../useFieldId';
import { openPicker } from '../DateField/picker';
import '../TextField/TextField.scss';
import './TimeField.scss';

export interface TimeFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type' | 'value' | 'onChange' | 'step'> {
  /** The field's name, shown above it and tied to it. */
  label: string;
  /** Keep the label for screen readers only. */
  hideLabel?: boolean;
  /** One line of help under the field. Hidden while an error shows. */
  hint?: string;
  /** What is wrong, under the field in the danger color with an icon. */
  error?: string;
  /** Height: 32, 40 or 48, as TextField. */
  size?: TextFieldSize;
  /** The chosen time as HH:MM on a 24-hour clock ('09:00', '21:30'), or '' for none yet. A time of day, not a moment: no date, no time zone. */
  value?: string;
  /** Called with the new time (HH:MM, or '' when it is cleared), and the event. */
  onChange?: (value: string, event: React.ChangeEvent<HTMLInputElement>) => void;
  /** The earliest time it offers, HH:MM (a shop's opening, a visit's first slot). */
  min?: string;
  /** The latest time it offers, HH:MM. */
  max?: string;
  /** Minutes between the times it offers: 15 if you leave it out (9:00, 9:15, 9:30), as a calendar's time list. Minutes, not the `<input>`'s seconds. */
  step?: number;
  /** Custom class name, on the wrapper. */
  className?: string;
  /** Inline styles, on the wrapper. */
  style?: React.CSSProperties;
}

/**
 * A time of day, in the picker the browser already has: an `<input type="time">` in TextField's box, so it takes
 * typing in the reader's own clock (9:00 AM, or 09:00), opens the system's picker where there is one, and screen
 * readers know it. A click anywhere on the field opens the picker. Beside a DateField it makes a day and a time, each
 * changed without the other. Any other prop goes on the `<input>`.
 */
export default function TimeField({
  label,
  hideLabel = false,
  hint,
  error,
  size = 'medium',
  value,
  onChange,
  min,
  max,
  step = 15,
  className,
  style,
  id,
  disabled,
  ...restProps
}: TimeFieldProps) {
  const fieldId = useFieldId(id, 'time');
  const described = error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined;
  return (
    <div
      className={ classNames(className, 'text-field', 'time-field', CONSTANT.CLASS_PREFIX) }
      style={ style }
      data-size={ size }
      data-empty={ value === '' || undefined }
      data-invalid={ error ? true : undefined }
      data-disabled={ disabled || undefined }
    >
      <label className={ classNames('text-field-label', CONSTANT.CLASS_PREFIX) } htmlFor={ fieldId } data-hidden={ hideLabel || undefined }>{ label }</label>
      <div className={ classNames('text-field-box', CONSTANT.CLASS_PREFIX) } onClick={ (e) => openPicker(e.currentTarget) }>
        <Icon name="clock" className="text-field-icon" />
        <input
          type="time"
          id={ fieldId }
          className={ classNames('text-field-input', CONSTANT.CLASS_PREFIX) }
          value={ value }
          min={ min }
          max={ max }
          step={ step * 60 }
          aria-invalid={ error ? true : undefined }
          aria-describedby={ described }
          disabled={ disabled }
          onChange={ (e) => onChange?.(e.target.value, e) }
          { ...restProps }
        />
      </div>
      { error ? (
        <p className={ classNames('text-field-error', CONSTANT.CLASS_PREFIX) } id={ `${fieldId}-error` }><Icon name="alert-circle" />{ error }</p>
      ) : hint ? (
        <p className={ classNames('text-field-hint', CONSTANT.CLASS_PREFIX) } id={ `${fieldId}-hint` }>{ hint }</p>
      ) : null }
    </div>
  );
}
