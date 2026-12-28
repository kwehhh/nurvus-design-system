import classNames from 'classnames';
import CONSTANT from '../constants';
import type { IconName } from '../icons';
import { fieldId } from '../fieldId';
import Icon from './Icon';
import { spawn, ElementProps, Child } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/TextField/TextField.scss';

export type TextFieldSize = 'small' | 'medium' | 'large';
/** 'round': corners of half the height and a round button inside, as Button's round shape. */
export type TextFieldShape = 'default' | 'round';
/** 'quiet': no box until it is pointed at or typed in (a note's title, a checklist's rows). */
export type TextFieldVariant = 'default' | 'quiet';

export interface TextFieldAction {
  /** The icon on the button. */
  icon: IconName;
  /** What it does, for screen readers and the tooltip. */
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

export interface TextFieldProps extends ElementProps {
  /** The field's name, shown above it and tied to it. */
  label: string;
  /** A small text button at the end of the label's line ("Forgot password?"). Not drawn with hideLabel. As the React TextField. */
  labelAction?: TextFieldLabelAction;
  /** Something of the app's inside the box at its end, before `action`: a unit, a count, a send button; at the foot in a multiline field. As the React TextField. */
  trailing?: Child;
  /** Keep the label for screen readers only. */
  hideLabel?: boolean;
  /** One line of help under the field. Hidden while an error shows. */
  hint?: string;
  /** What is wrong, under the field. Marks the field invalid. */
  error?: string;
  /** An icon at the start of the field. */
  icon?: IconName;
  /** Height: 32, 40 or 48. */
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
  /** Several lines: a <textarea>. */
  multiline?: boolean;
  /** A button inside the end of the field. A password field gets Show and Hide on its own. */
  action?: TextFieldAction;
}

/**
 * A text box with its label, a hint and an error, as plain DOM: the same
 * markup as the React TextField. Other props go on the <input>; className and
 * style on the wrapper. Read the value from el.querySelector('input').
 */
export default function TextField(props: TextFieldProps): NurvusElement<HTMLDivElement, TextFieldProps> {
  let revealed = false;
  return updatable(({ label, hideLabel = false, hint, error, icon, size = 'medium', shape = 'default', variant = 'default', multiline = false, action, labelAction, trailing, className, style, id, type = 'text', disabled, readOnly, ...rest }: TextFieldProps) => {
    const fid = fieldId(id as string | undefined, 'field');
    const password = type === 'password';
    const input = spawn<HTMLInputElement>({
      ...rest,
      tag: multiline ? 'textarea' : 'input',
      id: fid,
      className: classNames('text-field-input', CONSTANT.CLASS_PREFIX),
      type: multiline ? undefined : type,
      'aria-invalid': error ? 'true' : undefined,
      'aria-describedby': error ? `${fid}-error` : hint ? `${fid}-hint` : undefined,
      disabled,
      readOnly,
    });
    const actionButton = (a: TextFieldAction) => spawn({
      tag: 'button',
      type: 'button',
      className: classNames('text-field-action', CONSTANT.CLASS_PREFIX),
      'aria-label': a.label,
      title: a.label,
      disabled,
      onClick: a.onClick,
      children: Icon({ name: a.icon }),
    });
    // Show / Hide swaps the input's type in place, so what was typed stays.
    const reveal = (): HTMLElement => {
      const button = actionButton({
        icon: revealed ? 'eye-off' : 'eye',
        label: revealed ? 'Hide password' : 'Show password',
        onClick: () => {
          revealed = !revealed;
          input.type = revealed ? 'text' : 'password';
          button.replaceWith(reveal());
        },
      });
      return button;
    };
    if (password && revealed) input.type = 'text';
    return spawn<HTMLDivElement>({
      className: classNames(className, 'text-field', CONSTANT.CLASS_PREFIX),
      style,
      'data-size': size,
      'data-shape': shape !== 'default' ? shape : undefined,
      'data-variant': variant !== 'default' ? variant : undefined,
      'data-multiline': multiline || undefined,
      'data-invalid': error ? true : undefined,
      'data-disabled': disabled || undefined,
      'data-readonly': readOnly || undefined,
      children: [
        labelAction && !hideLabel
          ? {
            className: classNames('text-field-label-row', CONSTANT.CLASS_PREFIX),
            children: [
              { tag: 'label', className: classNames('text-field-label', CONSTANT.CLASS_PREFIX), htmlFor: fid, children: label },
              { tag: 'button', type: 'button', className: classNames('text-field-label-action', CONSTANT.CLASS_PREFIX), onClick: labelAction.onClick, children: labelAction.label },
            ],
          }
          : { tag: 'label', className: classNames('text-field-label', CONSTANT.CLASS_PREFIX), htmlFor: fid, 'data-hidden': hideLabel || undefined, children: label },
        {
          className: classNames('text-field-box', CONSTANT.CLASS_PREFIX),
          children: [
            icon ? Icon({ name: icon, className: 'text-field-icon' }) : null,
            input,
            trailing ? { tag: 'span', className: classNames('text-field-trailing', CONSTANT.CLASS_PREFIX), children: trailing } : null,
            action ? actionButton(action) : password ? reveal() : null,
          ],
        },
        error
          ? { tag: 'p', className: classNames('text-field-error', CONSTANT.CLASS_PREFIX), id: `${fid}-error`, children: [Icon({ name: 'alert-circle' }), error] }
          : hint ? { tag: 'p', className: classNames('text-field-hint', CONSTANT.CLASS_PREFIX), id: `${fid}-hint`, children: hint } : null,
      ],
    });
  }, props);
}
