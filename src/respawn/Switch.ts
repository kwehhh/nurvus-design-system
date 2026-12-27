import classNames from 'classnames';
import CONSTANT from '../constants';
import { fieldId } from '../fieldId';
import { spawn, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/Switch/Switch.scss';

export interface SwitchProps extends ElementProps {
  /** What it switches. Drawn beside the switch, and its name to a screen reader. */
  label: string;
  /** The switch alone, no words drawn: for a row that already says what it switches. The label is still its name. */
  hideLabel?: boolean;
  /** A quieter line under the label. Screen readers hear it once, as the description. */
  hint?: string;
  /** On or off. */
  checked?: boolean;
  /** Called with the new value, and the event. */
  onChange?: (checked: boolean, event: Event) => void;
  /** Not available now: at half strength, and it does nothing when pressed. */
  disabled?: boolean;
}

/** The on and off control, as plain DOM: the same markup as the React Switch. Other props go on the <input>. */
export default function Switch(props: SwitchProps): NurvusElement<HTMLLabelElement, SwitchProps> {
  return updatable(({ label, hideLabel = false, hint, checked, onChange, className, id, disabled, ...rest }: SwitchProps, keep) => {
    const fid = fieldId(id as string | undefined, 'switch');
    const input = spawn<HTMLInputElement>({
      // With a hint, the name is the label alone and the hint the description (as React does).
      'aria-labelledby': hint ? `${fid}-label` : undefined,
      ...rest,
      tag: 'input',
      type: 'checkbox',
      role: 'switch',
      id: fid,
      className: classNames('switch-input', CONSTANT.CLASS_PREFIX),
      'aria-describedby': hint ? `${fid}-hint` : undefined,
      disabled,
    });
    // The attribute as well as the state, as React writes it (checked=""): form.reset() and [checked] agree.
    input.defaultChecked = Boolean(checked);
    input.checked = Boolean(checked);
    input.addEventListener('change', (event) => {
      keep({ checked: input.checked });
      onChange?.(input.checked, event);
    });
    // Space is the checkbox's own key. Enter switches it too, and never sends the form it is in.
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.defaultPrevented) {
        event.preventDefault();
        input.click();
      }
    });
    return spawn<HTMLLabelElement>({
      tag: 'label',
      className: classNames(className, 'switch', CONSTANT.CLASS_PREFIX),
      'data-disabled': disabled || undefined,
      'data-hide-label': hideLabel || undefined,
      children: [
        input,
        { tag: 'span', className: classNames('switch-track', CONSTANT.CLASS_PREFIX), 'aria-hidden': 'true' },
        { tag: 'span', className: classNames('switch-text', CONSTANT.CLASS_PREFIX), children: [{ tag: 'span', className: 'switch-label', id: hint ? `${fid}-label` : undefined, children: label }, hint ? { tag: 'span', className: 'switch-hint', id: `${fid}-hint`, children: hint } : null] },
      ],
    });
  }, props);
}
