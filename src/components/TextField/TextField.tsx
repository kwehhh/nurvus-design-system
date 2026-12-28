import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import type { IconName } from '../../icons';
import { useFieldId } from '../../useFieldId';
import './TextField.scss';

export type TextFieldSize = 'small' | 'medium' | 'large';
/** 'round': corners of half the height and a round button inside, as Button's round shape. */
export type TextFieldShape = 'default' | 'round';
/** 'quiet': no box until it is pointed at or typed in (a note's title, a checklist's rows). */
export type TextFieldVariant = 'default' | 'quiet';

export interface TextFieldAction {
  /** The icon on the button. */
  icon: IconName;
  /** What it does, for screen readers and the tooltip ("Clear the search"). */
  label: string;
  /** Called on a click. */
  onClick: () => void;
}

export interface TextFieldLabelAction {
  /** Its words ("Forgot password?"). */
  label: string;
  /** Called on a click. */
  onClick: () => void;
}

export interface TextFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** The field's name, shown above it and tied to it, so screen readers say it too. */
  label: string;
  /**
   * A small text button at the end of the label's line, for the one thing a person may need instead of filling the
   * field ("Forgot password?" beside Password). On the label's line, so it is found where the field is named and the
   * field's own row keeps its width. Not drawn with `hideLabel`: there is no line for it.
   */
  labelAction?: TextFieldLabelAction;
  /** Keep the label for screen readers only: a search box whose icon and placeholder already say what it is. */
  hideLabel?: boolean;
  /** One line of help under the field. Hidden while an error shows. */
  hint?: string;
  /** What is wrong, under the field in the danger color with an icon. Marks the field invalid. */
  error?: string;
  /** An icon at the start of the field, in the muted color: search, mail, map-pin. */
  icon?: IconName;
  /** Height: 32, 40 or 48. Match the button beside it (Button: "Fields match the button beside them"). */
  size?: TextFieldSize;
  /**
   * `round`: corners of half its height (16, 20, 24) and a round button inside it, its sides half its height too (16,
   * 20, 24): as Button's round shape, for an app whose look is round (a search box beside round buttons). One line only:
   * a multiline field keeps its corners and sides. Sizes: metrics.json.
   */
  shape?: TextFieldShape;
  /**
   * `quiet`: no box until it is pointed at or typed in, then the field's edge and its focus ring, as always: for words
   * that are the page's own, edited where they are read (a note's title, a checklist's rows). The words sit where they
   * would in a box, so nothing moves when it shows. An error always shows its box.
   */
  variant?: TextFieldVariant;
  /** Several lines: a `<textarea>`, 96px tall to start. */
  multiline?: boolean;
  /**
   * Something of the app's inside the box at its end, after the words and before `action`: a unit ("mi"), a count, a
   * send button in a message box. In a field of several lines it sits at the foot, where the last line ends. The field
   * does not name it: give a control in it its own name.
   */
  trailing?: React.ReactNode;
  /** A button inside the end of the field that acts on it: clear it, look up an address. A password field gets Show and Hide on its own. */
  action?: TextFieldAction;
  /** A value to read and copy, not to change: a link to send, an id. The box takes the surface fill; the text keeps its full color and can be selected (a disabled field's is dimmed and can't). */
  readOnly?: boolean;
  /** Custom class name, on the wrapper. */
  className?: string;
  /** Inline styles, on the wrapper (to size the field in a row: `{ flex: 1 }`). */
  style?: React.CSSProperties;
}

/**
 * A text box with its label, a hint, and an error when there is one. The label
 * is tied to the field (and the hint and error to it through
 * aria-describedby), so a screen reader says all three. Any other prop (value,
 * onChange, placeholder, type, autoComplete) goes on the `<input>`; className and
 * style go on the wrapper, so a field sizes like any other box in a row.
 */
export default function TextField({
  label,
  hideLabel = false,
  hint,
  error,
  icon,
  size = 'medium',
  shape = 'default',
  variant = 'default',
  multiline = false,
  action,
  labelAction,
  trailing,
  className,
  style,
  id,
  type = 'text',
  disabled,
  readOnly,
  ...restProps
}: TextFieldProps) {
  const fieldId = useFieldId(id, 'field');
  const [revealed, setRevealed] = React.useState(false);
  const password = type === 'password';
  const described = [error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : null].filter(Boolean).join(' ') || undefined;
  const control = {
    id: fieldId,
    className: classNames('text-field-input', CONSTANT.CLASS_PREFIX),
    'aria-invalid': error ? true : undefined,
    'aria-describedby': described,
    disabled,
    readOnly,
  };
  const end = action ?? (password ? {
    icon: (revealed ? 'eye-off' : 'eye') as IconName,
    label: revealed ? 'Hide password' : 'Show password',
    onClick: () => setRevealed((r) => !r),
  } : null);

  return (
    <div
      className={ classNames(className, 'text-field', CONSTANT.CLASS_PREFIX) }
      style={ style }
      data-size={ size }
      data-shape={ shape !== 'default' ? shape : undefined }
      data-variant={ variant !== 'default' ? variant : undefined }
      data-multiline={ multiline || undefined }
      data-invalid={ error ? true : undefined }
      data-disabled={ disabled || undefined }
      data-readonly={ readOnly || undefined }
    >
      { labelAction && !hideLabel ? (
        <div className={ classNames('text-field-label-row', CONSTANT.CLASS_PREFIX) }>
          <label className={ classNames('text-field-label', CONSTANT.CLASS_PREFIX) } htmlFor={ fieldId }>{ label }</label>
          <button type="button" className={ classNames('text-field-label-action', CONSTANT.CLASS_PREFIX) } onClick={ labelAction.onClick }>{ labelAction.label }</button>
        </div>
      ) : (
        <label className={ classNames('text-field-label', CONSTANT.CLASS_PREFIX) } htmlFor={ fieldId } data-hidden={ hideLabel || undefined }>{ label }</label>
      ) }
      <div className={ classNames('text-field-box', CONSTANT.CLASS_PREFIX) }>
        { icon ? <Icon name={ icon } className="text-field-icon" /> : null }
        { multiline
          ? <textarea { ...control } { ...(restProps as React.TextareaHTMLAttributes<HTMLTextAreaElement>) } />
          : <input { ...control } type={ password && revealed ? 'text' : type } { ...restProps } /> }
        { trailing ? <span className={ classNames('text-field-trailing', CONSTANT.CLASS_PREFIX) }>{ trailing }</span> : null }
        { end ? (
          <button type="button" className={ classNames('text-field-action', CONSTANT.CLASS_PREFIX) } aria-label={ end.label } title={ end.label } onClick={ end.onClick } disabled={ disabled }>
            <Icon name={ end.icon } />
          </button>
        ) : null }
      </div>
      { error ? (
        <p className={ classNames('text-field-error', CONSTANT.CLASS_PREFIX) } id={ `${fieldId}-error` }><Icon name="alert-circle" />{ error }</p>
      ) : hint ? (
        <p className={ classNames('text-field-hint', CONSTANT.CLASS_PREFIX) } id={ `${fieldId}-hint` }>{ hint }</p>
      ) : null }
    </div>
  );
}
