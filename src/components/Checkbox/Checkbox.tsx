import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import { useFieldId } from '../../useFieldId';
import './Checkbox.scss';

export type CheckboxSize = 'medium' | 'large';

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange' | 'size'> {
  /** The words beside the box. Clicking them ticks it too. May hold a link ("I agree to the terms"). */
  label: React.ReactNode;
  /** A quieter line under the label. Screen readers hear it once, as the description: the label alone is the name. Clicking it ticks the box too. */
  hint?: string;
  /**
   * What follows the label on its line, 8 from the words: a small Tag that says something about the row ("Linked",
   * "In Trash"). It keeps its place at the line's start when the label wraps. Screen readers hear it after the name,
   * as the description, before the hint. Clicking it ticks the box too, so put nothing to press in it.
   */
  trailing?: React.ReactNode;
  /** Ticked or not, when you hold the value (pair with onChange). */
  checked?: boolean;
  /** Neither: some of the things it stands for are ticked ("Select all" when some are). */
  indeterminate?: boolean;
  /** No fill of its own while off, so the card it sits on shows through (a coloured note). Its edge takes a tenth of the text colour (it meets the ground directly), so it clears 3:1 on the page and a Panel in every theme; the tick and the fill once ticked stay as they are. */
  seeThrough?: boolean;
  /** The box: 16 unless asked (`medium`), which sits with the label's 14 words on their 20 line; `large` is 20, for a checkbox that stands alone or must be easier to hit. The words, the gap and the row's height are the same in both. */
  size?: CheckboxSize;
  /** Called with the new value, and the event. */
  onChange?: (checked: boolean, event: React.ChangeEvent<HTMLInputElement>) => void;
  /** Custom class name, on the `<label>` that wraps it. */
  className?: string;
}

/**
 * A real checkbox, drawn: the whole row (box and words) is one `<label>`, so a
 * click anywhere on it ticks the box, and on a touch screen the row is 44
 * tall. The box is 16, or 20 with `size="large"`. Space ticks it from the keyboard. Any other prop goes on the `<input>`.
 */
export default function Checkbox({
  label,
  hint,
  trailing,
  indeterminate = false,
  seeThrough = false,
  size = 'medium',
  onChange,
  className,
  id,
  disabled,
  ...restProps
}: CheckboxProps) {
  const fieldId = useFieldId(id, 'checkbox');
  const input = React.useRef<HTMLInputElement>(null);
  // indeterminate is a property, not an attribute: it can only be set from code.
  React.useEffect(() => {
    if (input.current) input.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <label className={ classNames(className, 'checkbox', CONSTANT.CLASS_PREFIX) } data-disabled={ disabled || undefined } data-see-through={ seeThrough || undefined } data-size={ size === 'large' ? 'large' : undefined } data-hint={ hint ? '' : undefined }>
      <input
        ref={ input }
        type="checkbox"
        id={ fieldId }
        className={ classNames('checkbox-input', CONSTANT.CLASS_PREFIX) }
        // With a hint, the name is the label alone and the hint the description: inside the
        // <label>, the hint would be read twice (in the name, then again as the description).
        // What follows the label (trailing) is described too, first.
        aria-labelledby={ hint || trailing ? `${fieldId}-label` : undefined }
        aria-describedby={ [trailing ? `${fieldId}-trailing` : '', hint ? `${fieldId}-hint` : ''].filter(Boolean).join(' ') || undefined }
        disabled={ disabled }
        onChange={ (e) => onChange?.(e.target.checked, e) }
        { ...restProps }
      />
      <span className={ classNames('checkbox-box', CONSTANT.CLASS_PREFIX) } aria-hidden="true">
        <Icon name="check" className="checkbox-check" strokeWidth={ 3 } />
        <Icon name="remove" className="checkbox-dash" strokeWidth={ 3 } />
      </span>
      <span className={ classNames('checkbox-text', CONSTANT.CLASS_PREFIX) }>
        { trailing ? (
          <span className="checkbox-line">
            <span className="checkbox-label" id={ `${fieldId}-label` }>{ label }</span>
            <span className="checkbox-trailing" id={ `${fieldId}-trailing` }>{ trailing }</span>
          </span>
        ) : <span className="checkbox-label" id={ hint ? `${fieldId}-label` : undefined }>{ label }</span> }
        { hint ? <span className="checkbox-hint" id={ `${fieldId}-hint` }>{ hint }</span> : null }
      </span>
    </label>
  );
}
