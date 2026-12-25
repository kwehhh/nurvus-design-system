import classNames from 'classnames';
import CONSTANT from '../constants';
import Icon from './Icon';
import { spawn, Child, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import { colorSwatchHex, colorSwatchInk, colorSwatchRecent, colorSwatchStep } from '../colorSwatch';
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
  /** A dashed + after the named colors that opens the browser's color chooser, for a color of the person's own. */
  custom?: boolean;
  /** The +'s name, for screen readers and its tooltip. "Custom color" if you leave it out. */
  customLabel?: string;
  /** Colors of the person's own to draw after the +, newest first, as codes ('#00A3A3'). */
  recent?: string[];
  /** Called with the code of a color the person made, once, when the browser's chooser closes. Keep it: swatch.update({ recent: addRecentColor(recent, color) }). onChange gets it too. */
  onCustom?: (color: string) => void;
}

type Root = NurvusElement<HTMLDivElement, ColorSwatchProps>;

/**
 * One colour from a few, the chosen one marked by a tick and a ring: a radio group, as plain DOM, the same markup as the
 * React ColorSwatch. A choice rebuilds it in place with the new `value` (update()), and the focus stays on the colour.
 */
export default function ColorSwatch(props: ColorSwatchProps = {}): Root {
  return updatable(({ options = [], label = '', value, defaultValue, onChange, custom = false, customLabel = 'Custom color', recent, onCustom, className, ...rest }: ColorSwatchProps) => {
    const current = value ?? defaultValue ?? options[0]?.value;
    // The named colors, then the person's own: one radio group, one run of arrow keys.
    const made = colorSwatchRecent(options, recent, current);
    const all: ColorSwatchOption[] = [...options, ...made];
    const chosenAt = all.findIndex((o) => o.value === current);
    const choose = (root: Root, at: number, focus: boolean) => {
      const rebuilt = root.update({ value: all[at].value });
      if (focus) rebuilt.querySelectorAll<HTMLElement>('.color-swatch-option[role="radio"]')[at]?.focus();
      onChange?.(all[at].value);
    };
    const dot = (o: ColorSwatchOption, i: number): Child => {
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
    };
    return spawn<HTMLDivElement>({
      role: 'radiogroup',
      'aria-label': label,
      className: classNames(className, 'color-swatch', CONSTANT.CLASS_PREFIX),
      ...rest,
      tag: 'div',
      onKeyDown: (event: KeyboardEvent, el: HTMLElement) => {
        const buttons = [...el.querySelectorAll<HTMLElement>('.color-swatch-option[role="radio"]')];
        const to = colorSwatchStep(event.key, buttons.indexOf(event.target as HTMLElement), buttons.length);
        if (to === null) return;
        event.preventDefault();
        choose(el as Root, to, true);
      },
      children: [
        ...options.map((o, i) => dot(o, i)),
        // Not a radio: a color still to be made. The browser's own chooser, unseen, over a dashed dot; its own Tab stop.
        // The color is taken when the chooser closes (change), not at every shade passed on the way (input).
        custom ? {
          tag: 'span',
          className: 'color-swatch-option color-swatch-custom',
          title: customLabel,
          children: [
            { tag: 'span', className: 'color-swatch-ring' },
            { tag: 'span', className: 'color-swatch-dot', children: Icon({ name: 'add', size: '1rem' }) },
            {
              tag: 'input',
              type: 'color',
              'aria-label': customLabel,
              value: colorSwatchHex(current) ?? '#00A3A3',
              onChange: (event: Event) => {
                const input = event.currentTarget as HTMLInputElement;
                const hex = colorSwatchHex(input.value);
                if (!hex) return;
                const root = input.closest('.color-swatch') as Root;
                onCustom?.(hex);
                // update() replaces the group that is in the page, even when the app rebuilt it in onCustom (a new `recent`).
                root.update({ value: hex });
                onChange?.(hex);
              },
            },
          ],
        } : null,
        ...made.map((o, i) => dot(o, options.length + i)),
      ],
    });
  }, props);
}
