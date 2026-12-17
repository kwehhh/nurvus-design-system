import classNames from 'classnames';
import CONSTANT from '../constants';
import type { IconName } from '../icons';
import Icon from './Icon';
import { spawn, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/OptionCard/OptionCard.scss';

export interface OptionCardProps extends ElementProps {
  /** The choice, in words. */
  title: string;
  /** A quieter line under it. */
  description?: string;
  /** An icon before the title. */
  icon?: IconName;
  /** A small picture before the words (above them when compact): a ThemeSwatch, an Avatar. */
  media?: Node;
  /** Chosen or not. */
  checked?: boolean;
  /** Called with its value when it is chosen, and the event. */
  onChange?: (value: string, event: Event) => void;
  /** The group: the same name on each card makes them one choice. */
  name?: string;
  /** What choosing it gives onChange. */
  value?: string;
  /** A tile, two or three across: centred, no disc. */
  compact?: boolean;
  /** Filled when chosen, or an accent edge (a choice inside another choice). */
  emphasis?: 'fill' | 'outline';
}

/** One choice of a few, as plain DOM: the same radio-in-a-card as the React OptionCard. Other props go on the <input>. */
export default function OptionCard(props: OptionCardProps): NurvusElement<HTMLLabelElement, OptionCardProps> {
  return updatable(({ title, description, icon, media, checked, onChange, compact = false, emphasis = 'fill', className, ...rest }: OptionCardProps, keep) => {
    const input = spawn<HTMLInputElement>({ ...rest, tag: 'input', type: 'radio', className: classNames('option-card-input', CONSTANT.CLASS_PREFIX) });
    // The attribute as well as the state, as React writes it (checked=""): form.reset() and [checked] agree.
    input.defaultChecked = Boolean(checked);
    input.checked = Boolean(checked);
    input.addEventListener('change', (event) => {
      keep({ checked: input.checked });
      onChange?.(input.value, event);
    });
    const glyph = icon ? Icon({ name: icon, className: 'option-card-icon' }) : null;
    return spawn<HTMLLabelElement>({
      tag: 'label',
      className: classNames(className, 'option-card', CONSTANT.CLASS_PREFIX),
      'data-compact': compact || undefined,
      'data-emphasis': emphasis,
      children: [
        input,
        media ? { tag: 'span', className: 'option-card-media', children: media } : null,
        compact ? null : glyph,
        { tag: 'span', className: 'option-card-text', children: [
          { tag: 'span', className: 'option-card-title', children: [compact ? glyph : null, title] },
          description ? { tag: 'span', className: 'option-card-description', children: description } : null,
        ] },
        compact ? null : { tag: 'span', className: 'option-card-disc', 'aria-hidden': 'true', children: Icon({ name: 'check', strokeWidth: 3 }) },
      ],
    });
  }, props);
}
