import classNames from 'classnames';
import CONSTANT from '../constants';
import { fieldId } from '../fieldId';
import Icon from './Icon';
import { spawn, Child, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/Checkbox/Checkbox.scss';

export type CheckboxSize = 'medium' | 'large';

export interface CheckboxProps extends ElementProps {
  /** The words beside the box. */
  label: Child;
  /** A quieter line under the label. Screen readers hear it once, as the description: the label alone is the name. Clicking it ticks the box too. */
  hint?: string;
  /** What follows the label on its line, 8 from the words: a small Tag that says something about the row ("Linked"). Screen readers hear it after the name, before the hint. */
  trailing?: Child;
  /** Ticked or not. */
  checked?: boolean;
  /** Neither: some of what it stands for is ticked. */
  indeterminate?: boolean;
  /** No fill of its own while off, so the card it sits on shows through (a coloured note). Its edge takes a tenth of the text colour (it meets the ground directly), so it clears 3:1 on the page and a Panel in every theme; the tick and the fill once ticked stay as they are. */
  seeThrough?: boolean;
  /** The box: 16 unless asked (`medium`), which sits with the label's 14 words on their 20 line; `large` is 20, for a checkbox that stands alone or must be easier to hit. The words, the gap and the row's height are the same in both. */
  size?: CheckboxSize;
  /** Called with the new value, and the event. */
  onChange?: (checked: boolean, event: Event) => void;
}

/** A real checkbox, drawn, as plain DOM: the same markup as the React Checkbox. Other props go on the <input>. */
export default function Checkbox(props: CheckboxProps): NurvusElement<HTMLLabelElement, CheckboxProps> {
  return updatable(({ label, hint, trailing, checked, indeterminate = false, seeThrough = false, size = 'medium', onChange, className, id, disabled, ...rest }: CheckboxProps, keep) => {
    const fid = fieldId(id as string | undefined, 'checkbox');
    const input = spawn<HTMLInputElement>({
      // With a hint, the name is the label alone and the hint the description (as React does).
      'aria-labelledby': hint || trailing ? `${fid}-label` : undefined,
      ...rest,
      tag: 'input',
      type: 'checkbox',
      id: fid,
      className: classNames('checkbox-input', CONSTANT.CLASS_PREFIX),
      'aria-describedby': [trailing ? `${fid}-trailing` : '', hint ? `${fid}-hint` : ''].filter(Boolean).join(' ') || undefined,
      disabled,
    });
    // The attribute as well as the state, as React writes it (checked=""): form.reset() and [checked] agree.
    input.defaultChecked = Boolean(checked);
    input.checked = Boolean(checked);
    input.indeterminate = indeterminate;
    input.addEventListener('change', (event) => {
      keep({ checked: input.checked, indeterminate: false });
      onChange?.(input.checked, event);
    });
    return spawn<HTMLLabelElement>({
      tag: 'label',
      className: classNames(className, 'checkbox', CONSTANT.CLASS_PREFIX),
      'data-disabled': disabled || undefined,
      'data-see-through': seeThrough || undefined,
      'data-size': size === 'large' ? 'large' : undefined,
      'data-hint': hint ? '' : undefined,
      children: [
        input,
        { tag: 'span', className: classNames('checkbox-box', CONSTANT.CLASS_PREFIX), 'aria-hidden': 'true', children: [Icon({ name: 'check', className: 'checkbox-check', strokeWidth: 3 }), Icon({ name: 'remove', className: 'checkbox-dash', strokeWidth: 3 })] },
        { tag: 'span', className: classNames('checkbox-text', CONSTANT.CLASS_PREFIX), children: [trailing ? { tag: 'span', className: 'checkbox-line', children: [{ tag: 'span', className: 'checkbox-label', id: `${fid}-label`, children: label }, { tag: 'span', className: 'checkbox-trailing', id: `${fid}-trailing`, children: trailing }] } : { tag: 'span', className: 'checkbox-label', id: hint ? `${fid}-label` : undefined, children: label }, hint ? { tag: 'span', className: 'checkbox-hint', id: `${fid}-hint`, children: hint } : null] },
      ],
    });
  }, props);
}
