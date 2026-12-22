import classNames from 'classnames';
import CONSTANT from '../constants';
import Icon from './Icon';
import { spawn, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import { colorSwatchInk, colorSwatchStep } from '../colorSwatch';
import '../components/ColorSwatch/ColorSwatch.scss';

/** One colour to choose: its value, its name (what screen readers say) and the colour itself. */
export interface ColorSwatchOption {
  value: string;
  name: string;
  color: string;
  /** The tick's colour on this dot; left out, black or white for a colour NURVUS can read, else the theme's text colour. */
  ink?: string;
}

export interface ColorSwatchProps extends ElementProps {
  /** The colours, in order. */
  options?: ColorSwatchOption[];
  /** What is being chosen, read with the group ("Note colour"). */
  label?: string;
  /** The chosen value (the first option's if you leave it out). A choice rebuilds the group with the new one. */
  value?: string;
  /** The starting choice when `value` is left out (as in React). */
  defaultValue?: string;
  /** Called with a colour's value when it is chosen: a press, or an arrow key. */
  onChange?: (value: string) => void;
}

type Root = NurvusElement<HTMLDivElement, ColorSwatchProps>;

/**
 * One colour from a few, the chosen one marked by a tick and a ring: a radio group, as plain DOM, the same markup as the
 * React ColorSwatch. A choice rebuilds it in place with the new `value` (update()), and the focus stays on the colour.
 */
export default function ColorSwatch(props: ColorSwatchProps = {}): Root {
  return updatable(({ options = [], label = '', value, defaultValue, onChange, className, ...rest }: ColorSwatchProps) => {
    const current = value ?? defaultValue ?? options[0]?.value;
    const chosenAt = options.findIndex((o) => o.value === current);
    const choose = (root: Root, at: number, focus: boolean) => {
      const rebuilt = root.update({ value: options[at].value });
      if (focus) rebuilt.querySelectorAll<HTMLElement>('.color-swatch-option')[at]?.focus();
      onChange?.(options[at].value);
    };
    return spawn<HTMLDivElement>({
      role: 'radiogroup',
      'aria-label': label,
      className: classNames(className, 'color-swatch', CONSTANT.CLASS_PREFIX),
      ...rest,
      tag: 'div',
      onKeyDown: (event: KeyboardEvent, el: HTMLElement) => {
        const buttons = [...el.querySelectorAll<HTMLElement>('.color-swatch-option')];
        const to = colorSwatchStep(event.key, buttons.indexOf(event.target as HTMLElement), buttons.length);
        if (to === null) return;
        event.preventDefault();
        choose(el as Root, to, true);
      },
      children: options.map((o, i) => {
        const chosen = i === chosenAt;
        const ink = o.ink ?? colorSwatchInk(o.color);
        return {
          tag: 'button',
          type: 'button',
          role: 'radio',
          'aria-checked': String(chosen),
          'aria-label': o.name,
          title: o.name,
          tabindex: chosen || (chosenAt < 0 && i === 0) ? '0' : '-1',
          className: 'color-swatch-option',
          style: { '--color-swatch': o.color, ...(ink ? { '--color-swatch-ink': ink } : null) },
          onClick: (event: Event) => {
            const button = event.currentTarget as HTMLElement;
            choose(button.closest('.color-swatch') as Root, i, document.activeElement === button);
          },
          children: [
            { tag: 'span', className: 'color-swatch-ring' },
            { tag: 'span', className: 'color-swatch-dot', children: chosen ? Icon({ name: 'check', size: '1rem' }) : null },
          ],
        };
      }),
    });
  }, props);
}
