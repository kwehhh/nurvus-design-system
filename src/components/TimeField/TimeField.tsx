import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import Sheet from '../Sheet/Sheet';
import { SHEET_MOVE_MS } from '../Sheet/behaviour';
import type { TextFieldSize } from '../TextField/TextField';
import { useFieldId } from '../../useFieldId';
import { closeTimes, openTimes, timesKeyDown, type TimeSheet } from './list';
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

/** The list in the field's Sheet: put in, then up a frame later (so it slides), then gone once it has dropped away. */
interface SheetState { list: HTMLElement; closed: () => void; phase: 'in' | 'up' | 'down' }

/**
 * A time of day: TextField's box with the browser's own `<input type="time">` in it, so it takes typing in the
 * reader's own clock (9:00 AM, or 09:00) and screen readers know it. The clock at its start opens NURVUS's own list of
 * times, in the theme's colours: under the field from 640 wide, in a Sheet under that; Alt+↓ opens it from the
 * keyboard. Beside a DateField it makes a day and a time, each changed without the other. Any other prop goes on
 * the `<input>`.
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
  onKeyDown,
  ...restProps
}: TimeFieldProps) {
  const fieldId = useFieldId(id, 'time');
  const described = error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined;
  const box = React.useRef<HTMLDivElement>(null);
  const holder = React.useRef<HTMLDivElement>(null);
  const alive = React.useRef(true);
  const [sheet, setSheet] = React.useState<SheetState | null>(null);

  // How the list shows under 640 wide: in this field's own Sheet.
  const inSheet = React.useCallback<TimeSheet>((list, _label, closed) => {
    setSheet({ list, closed, phase: 'in' });
    return () => { if (alive.current) setSheet((s) => (s && s.list === list ? { ...s, phase: 'down' } : s)); };
  }, []);

  React.useEffect(() => {
    if (!sheet) return undefined;
    if (sheet.phase === 'in') {
      holder.current?.replaceChildren(sheet.list);
      const frame = requestAnimationFrame(() => setSheet((s) => (s === sheet ? { ...s, phase: 'up' } : s)));
      return () => cancelAnimationFrame(frame);
    }
    if (sheet.phase === 'down') {
      const timer = setTimeout(() => setSheet((s) => (s === sheet ? null : s)), SHEET_MOVE_MS + 50);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [sheet]);

  // Taken off the page while its list is open: the list goes too.
  React.useEffect(() => () => {
    alive.current = false;
    if (box.current) closeTimes(false, box.current);
  }, []);

  // A click with no pointer behind it (detail 0) came from the keyboard or a screen reader.
  const open = (e: React.MouseEvent) => { if (box.current) openTimes(box.current, inSheet, e.detail === 0); };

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
      <div className={ classNames('text-field-box', CONSTANT.CLASS_PREFIX) } ref={ box }>
        { /* mousedown would move the focus to the button and out of an open list before the click lands */ }
        <button
          type="button"
          className={ classNames('time-field-open', CONSTANT.CLASS_PREFIX) }
          tabIndex={ -1 }
          aria-label="Choose a time"
          aria-haspopup="listbox"
          aria-expanded="false"
          disabled={ disabled }
          onMouseDown={ (e) => e.preventDefault() }
          onClick={ open }
        >
          <Icon name="clock" className="text-field-icon" />
        </button>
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
          onKeyDown={ (e) => { if (box.current) timesKeyDown(e.nativeEvent, box.current, inSheet); onKeyDown?.(e); } }
          { ...restProps }
        />
      </div>
      { error ? (
        <p className={ classNames('text-field-error', CONSTANT.CLASS_PREFIX) } id={ `${fieldId}-error` }><Icon name="alert-circle" />{ error }</p>
      ) : hint ? (
        <p className={ classNames('text-field-hint', CONSTANT.CLASS_PREFIX) } id={ `${fieldId}-hint` }>{ hint }</p>
      ) : null }
      { sheet ? (
        <Sheet visible={ sheet.phase === 'up' } onClose={ sheet.closed } variant="action" label={ label }>
          <div className="time-field-sheet" ref={ holder } />
        </Sheet>
      ) : null }
    </div>
  );
}
