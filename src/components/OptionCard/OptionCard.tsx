import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import type { IconName } from '../../icons';
import './OptionCard.scss';

export type OptionCardEmphasis = 'fill' | 'outline';

export interface OptionCardProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange' | 'title'> {
  /** The choice, in words: "I need work documented". */
  title: string;
  /** A quieter line under it: what choosing it means. */
  description?: string;
  /** An icon before the title (above the words when compact). */
  icon?: IconName;
  /** A small picture before the words (above them when compact): a ThemeSwatch for a theme, an Avatar for a person. It says nothing to screen readers by itself: the title does. */
  media?: React.ReactNode;
  /** Chosen or not, when you hold the value (pair with onChange). */
  checked?: boolean;
  /** Called with its value when it is chosen, and the event. */
  onChange?: (value: string, event: React.ChangeEvent<HTMLInputElement>) => void;
  /** The group it belongs to: the same name on each card makes them one choice. */
  name?: string;
  /** What choosing it gives onChange. */
  value?: string;
  /** Two or three across: centred, the icon and title on a line, no disc. Only for a title of about three words. */
  compact?: boolean;
  /** How loudly it shows it is chosen: filled (on its own), or an accent edge (a choice inside another choice). */
  emphasis?: OptionCardEmphasis;
  /** Shown but not choosable. */
  disabled?: boolean;
  /** Custom class name, on the `<label>` that wraps it. */
  className?: string;
}

/**
 * One choice of a few, when each reads as a sentence: a real radio button,
 * drawn as a card. The whole card is its `<label>`, so a click anywhere chooses
 * it; cards with the same name are one group, so Tab enters the group once and
 * the arrow keys move the choice. Chosen is never color alone: the radio's own
 * state, the ticked disc, and the fill (or the edge). A compact card has no
 * disc: chosen, it turns solid accent-fill (3:1 or more against an unchosen
 * card, as roles.json checks accent-fill on bg), with a ring inside its edge.
 * Any other prop goes on the `<input>`.
 */
export default function OptionCard({
  title,
  description,
  icon,
  media,
  compact = false,
  emphasis = 'fill',
  onChange,
  className,
  ...restProps
}: OptionCardProps) {
  const glyph = icon ? <Icon name={ icon } className="option-card-icon" /> : null;
  return (
    <label className={ classNames(className, 'option-card', CONSTANT.CLASS_PREFIX) } data-compact={ compact || undefined } data-emphasis={ emphasis }>
      <input
        type="radio"
        className={ classNames('option-card-input', CONSTANT.CLASS_PREFIX) }
        onChange={ (e) => onChange?.(e.target.value, e) }
        { ...restProps }
      />
      { media ? <span className="option-card-media">{ media }</span> : null }
      { compact ? null : glyph }
      <span className="option-card-text">
        <span className="option-card-title">{ compact ? glyph : null }{ title }</span>
        { description ? <span className="option-card-description">{ description }</span> : null }
      </span>
      { compact ? null : (
        <span className="option-card-disc" aria-hidden="true"><Icon name="check" strokeWidth={ 3 } /></span>
      ) }
    </label>
  );
}
