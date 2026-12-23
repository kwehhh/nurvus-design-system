import classNames from 'classnames';
import CONSTANT from '../constants';
import { fieldId } from '../fieldId';
import Icon from './Icon';
import { spawn, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import { openDatePicker } from '../components/DateField/picker';
import { calendarKeyDown, openCalendar } from '../components/DateField/calendar';
import '../components/TextField/TextField.scss';
import '../components/DateField/DateField.scss';

export interface DateFieldProps extends ElementProps {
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
  /** The chosen day as YYYY-MM-DD, or '' for none yet. */
  value?: string;
  /** Called with the new day (YYYY-MM-DD, or ''), and the event. */
  onChange?: (value: string, event: Event) => void;
  /** The earliest day it takes, YYYY-MM-DD. */
  min?: string;
  /** The latest day it takes, YYYY-MM-DD. */
  max?: string;
  /** NURVUS's own month grid, in the theme's colours: the default. `false`: the browser's own calendar. A touch screen keeps the system's picker. */
  calendar?: boolean;
}

/**
 * A day, as plain DOM: the same markup as the React DateField, and the same month grid (calendar.ts) from a click on the
 * field, or Alt+↓; `calendar: false` opens the browser's own calendar instead. Other props go on the <input>.
 */
export default function DateField(props: DateFieldProps): NurvusElement<HTMLDivElement, DateFieldProps> {
  return updatable(({ label, hideLabel = false, hint, error, size = 'medium', value, onChange, className, style, id, disabled, calendar = true, ...rest }: DateFieldProps, keep) => {
    const fid = fieldId(id as string | undefined, 'date');
    const input = spawn<HTMLInputElement>({
      ...rest,
      tag: 'input',
      type: 'date',
      id: fid,
      className: classNames('text-field-input', CONSTANT.CLASS_PREFIX),
      'aria-invalid': error ? 'true' : undefined,
      'aria-describedby': error ? `${fid}-error` : hint ? `${fid}-hint` : undefined,
      disabled,
    });
    // The attribute as well as the value, as React (and Respawn's TextField) write it.
    if (value !== undefined) {
      input.defaultValue = value;
      input.value = value;
    }
    // The calendar icon as a button, as the React DateField: it says the field opens a dialog (calendar.ts keeps its
    // aria-expanded and aria-controls). The box takes its click.
    const icon = Icon({ name: 'calendar', className: 'text-field-icon' });
    const opener = calendar ? spawn<HTMLButtonElement>({
      tag: 'button',
      type: 'button',
      className: classNames('date-field-open', CONSTANT.CLASS_PREFIX),
      tabindex: -1,
      'aria-label': 'Choose a date',
      'aria-haspopup': 'dialog',
      'aria-expanded': 'false',
      disabled,
      // mousedown would move the focus out of an open calendar before the click lands
      onMouseDown: (event: Event) => event.preventDefault(),
      children: icon,
    }) : icon;
    const field = spawn<HTMLDivElement>({
      className: classNames(className, 'text-field', 'date-field', CONSTANT.CLASS_PREFIX),
      style,
      'data-size': size,
      'data-empty': !input.value || undefined,
      'data-invalid': error ? 'true' : undefined,
      'data-disabled': disabled || undefined,
      'data-calendar': calendar || undefined,
      children: [
        { tag: 'label', className: classNames('text-field-label', CONSTANT.CLASS_PREFIX), htmlFor: fid, 'data-hidden': hideLabel || undefined, children: label },
        { tag: 'div', className: classNames('text-field-box', CONSTANT.CLASS_PREFIX), onClick: (_event: Event, el: HTMLElement) => { if (!calendar || !openCalendar(el)) openDatePicker(el); }, children: [opener, input] },
        error
          ? { tag: 'p', className: classNames('text-field-error', CONSTANT.CLASS_PREFIX), id: `${fid}-error`, children: [Icon({ name: 'alert-circle' }), error] }
          : hint ? { tag: 'p', className: classNames('text-field-hint', CONSTANT.CLASS_PREFIX), id: `${fid}-hint`, children: hint } : null,
      ],
    });
    if (calendar) input.addEventListener('keydown', (event) => calendarKeyDown(event, input.parentElement as HTMLElement));
    input.addEventListener('change', (event) => {
      keep({ value: input.value });
      field.toggleAttribute('data-empty', !input.value);
      onChange?.(input.value, event);
    });
    return field;
  }, props);
}
