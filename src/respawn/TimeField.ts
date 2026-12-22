import classNames from 'classnames';
import CONSTANT from '../constants';
import { fieldId } from '../fieldId';
import Icon from './Icon';
import { spawn, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import { openPicker } from '../components/DateField/picker';
import '../components/TextField/TextField.scss';
import '../components/TimeField/TimeField.scss';

export interface TimeFieldProps extends ElementProps {
  /** The field's name, shown above it. */
  label: string;
  /** Keep the label for screen readers only. */
  hideLabel?: boolean;
  /** One line of help under the field. */
  hint?: string;
  /** What is wrong, under the field. */
  error?: string;
  /** Height: 32, 40 or 48. */
  size?: 'small' | 'medium' | 'large';
  /** The chosen time as HH:MM on a 24-hour clock, or '' for none yet. */
  value?: string;
  /** Called with the new time (HH:MM, or ''), and the event. */
  onChange?: (value: string, event: Event) => void;
  /** The earliest time it offers, HH:MM. */
  min?: string;
  /** The latest time it offers, HH:MM. */
  max?: string;
  /** Minutes between the times it offers: 15 if you leave it out. */
  step?: number;
}

/** A time of day, in the browser's own time field, as plain DOM: the same markup as the React TimeField. Other props go on the <input>. */
export default function TimeField(props: TimeFieldProps): NurvusElement<HTMLDivElement, TimeFieldProps> {
  return updatable(({ label, hideLabel = false, hint, error, size = 'medium', value, onChange, min, max, step = 15, className, style, id, disabled, ...rest }: TimeFieldProps, keep) => {
    const fid = fieldId(id as string | undefined, 'time');
    const input = spawn<HTMLInputElement>({
      tag: 'input',
      type: 'time',
      id: fid,
      className: classNames('text-field-input', CONSTANT.CLASS_PREFIX),
      min,
      max,
      step: String(step * 60),
      'aria-invalid': error ? 'true' : undefined,
      'aria-describedby': error ? `${fid}-error` : hint ? `${fid}-hint` : undefined,
      disabled,
      ...rest,
    });
    // The attribute as well as the value, as React (and Respawn's TextField) write it.
    if (value !== undefined) {
      input.defaultValue = value;
      input.value = value;
    }
    const field = spawn<HTMLDivElement>({
      className: classNames(className, 'text-field', 'time-field', CONSTANT.CLASS_PREFIX),
      style,
      'data-size': size,
      'data-empty': !input.value || undefined,
      'data-invalid': error ? 'true' : undefined,
      'data-disabled': disabled || undefined,
      children: [
        { tag: 'label', className: classNames('text-field-label', CONSTANT.CLASS_PREFIX), htmlFor: fid, 'data-hidden': hideLabel || undefined, children: label },
        { tag: 'div', className: classNames('text-field-box', CONSTANT.CLASS_PREFIX), onClick: (_event: Event, el: HTMLElement) => openPicker(el), children: [Icon({ name: 'clock', className: 'text-field-icon' }), input] },
        error
          ? { tag: 'p', className: classNames('text-field-error', CONSTANT.CLASS_PREFIX), id: `${fid}-error`, children: [Icon({ name: 'alert-circle' }), error] }
          : hint ? { tag: 'p', className: classNames('text-field-hint', CONSTANT.CLASS_PREFIX), id: `${fid}-hint`, children: hint } : null,
      ],
    });
    input.addEventListener('change', (event) => {
      keep({ value: input.value });
      field.toggleAttribute('data-empty', !input.value);
      onChange?.(input.value, event);
    });
    return field;
  }, props);
}
