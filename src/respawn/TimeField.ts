import classNames from 'classnames';
import CONSTANT from '../constants';
import { fieldId } from '../fieldId';
import Icon from './Icon';
import Sheet from './Sheet';
import { spawn, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import { SHEET_MOVE_MS } from '../components/Sheet/behaviour';
import { openTimes, timesKeyDown, type TimeSheet } from '../components/TimeField/list';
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

/**
 * How the list shows under 640 wide: in a Respawn Sheet of actions on the page's body, named by the field, made when it
 * opens (shut, then up a frame later, so it slides) and taken off once it has dropped away. As the React TimeField's.
 */
const inSheet: TimeSheet = (list, label, closed) => {
  const holder = spawn({ className: 'time-field-sheet', children: list });
  const sheet = Sheet({ visible: false, variant: 'action', label, onClose: closed, children: holder, mountEl: document.body });
  const frame = requestAnimationFrame(() => sheet.update({ visible: true }));
  return () => {
    cancelAnimationFrame(frame);
    sheet.update({ visible: false });
    setTimeout(() => sheet.remove(), SHEET_MOVE_MS + 50);
  };
};

/**
 * A time of day, in the browser's own time field, as plain DOM: the same markup as the React TimeField, and the same
 * list of times (list.ts) from the clock at its start, or Alt+↓. Other props go on the <input>.
 */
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
    const open = spawn<HTMLButtonElement>({
      tag: 'button',
      type: 'button',
      className: classNames('time-field-open', CONSTANT.CLASS_PREFIX),
      tabindex: -1,
      'aria-label': 'Choose a time',
      'aria-haspopup': 'listbox',
      'aria-expanded': 'false',
      disabled,
      // mousedown would move the focus to the button and out of an open list before the click lands
      onMouseDown: (event: Event) => event.preventDefault(),
      children: Icon({ name: 'clock', className: 'text-field-icon' }),
    });
    const box = spawn<HTMLDivElement>({ className: classNames('text-field-box', CONSTANT.CLASS_PREFIX), children: [open, input] });
    // A click with no pointer behind it (detail 0) came from the keyboard or a screen reader.
    open.addEventListener('click', (event) => openTimes(box, inSheet, event.detail === 0));
    input.addEventListener('keydown', (event) => timesKeyDown(event, box, inSheet));
    const field = spawn<HTMLDivElement>({
      className: classNames(className, 'text-field', 'time-field', CONSTANT.CLASS_PREFIX),
      style,
      'data-size': size,
      'data-empty': !input.value || undefined,
      'data-invalid': error ? 'true' : undefined,
      'data-disabled': disabled || undefined,
      children: [
        { tag: 'label', className: classNames('text-field-label', CONSTANT.CLASS_PREFIX), htmlFor: fid, 'data-hidden': hideLabel || undefined, children: label },
        box,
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
