import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import type { TextFieldSize } from '../TextField/TextField';
import { useFieldId } from '../../useFieldId';
import { openDatePicker } from './picker';
import '../TextField/TextField.scss';
import './DateField.scss';

export interface DateFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type' | 'value' | 'onChange'> {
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
  /** The chosen day as YYYY-MM-DD, or '' for none yet. A day, not a moment: no time, no time zone. */
  value?: string;
  /** Called with the new day (YYYY-MM-DD, or '' when it is cleared), and the event. */
  onChange?: (value: string, event: React.ChangeEvent<HTMLInputElement>) => void;
  /** The earliest day it takes, YYYY-MM-DD. For a deadline, today: a picker that offers a day in the past is a picker that lies. */
  min?: string;
  /** The latest day it takes, YYYY-MM-DD. */
  max?: string;
  /** Custom class name, on the wrapper. */
  className?: string;
  /** Inline styles, on the wrapper. */
  style?: React.CSSProperties;
}

/**
 * A day, in the calendar the browser already has: an <input type="date">
 * in TextField's box, so it opens the system's picker, takes typing in the
 * reader's own order (12/05 or 05/12), and screen readers know it. A click
 * anywhere on the field opens the calendar. Any other prop goes on the <input>.
 */
export default function DateField({
  label,
  hideLabel = false,
  hint,
  error,
  size = 'medium',
  value,
  onChange,
  className,
  style,
  id,
  disabled,
  ...restProps
}: DateFieldProps) {
  const fieldId = useFieldId(id, 'date');
  const described = error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined;
  return (
    <div
      className={ classNames(className, 'text-field', 'date-field', CONSTANT.CLASS_PREFIX) }
      style={ style }
      data-size={ size }
      data-empty={ value === '' || undefined }
      data-invalid={ error ? true : undefined }
      data-disabled={ disabled || undefined }
    >
      <label className={ classNames('text-field-label', CONSTANT.CLASS_PREFIX) } htmlFor={ fieldId } data-hidden={ hideLabel || undefined }>{ label }</label>
      <div className={ classNames('text-field-box', CONSTANT.CLASS_PREFIX) } onClick={ (e) => openDatePicker(e.currentTarget) }>
        <Icon name="calendar" className="text-field-icon" />
        <input
          type="date"
          id={ fieldId }
          className={ classNames('text-field-input', CONSTANT.CLASS_PREFIX) }
          value={ value }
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
