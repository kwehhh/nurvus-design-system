import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import { colorSwatchHex, colorSwatchInk, colorSwatchRecent, colorSwatchStep } from '../../colorSwatch';
import './ColorSwatch.scss';

/** One colour to choose: its value, its name (what screen readers say) and the colour itself. */
export interface ColorSwatchOption {
  /** What onChange gets ("sun"). */
  value: string;
  /** Its name, said by screen readers and shown as a tooltip ("Sun"). */
  name: string;
  /** The colour of its dot, as CSS takes it: '#FFEFBA', 'rgb(…)', or a variable of the app's ('var(--note-sun)'). */
  color: string;
  /** The tick's colour on this dot. Left out: black or white, whichever stands out more from a colour NURVUS can read (#hex, rgb()); the theme's text colour for a variable. */
  ink?: string;
}

export interface ColorSwatchProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** The colours, in order (WordMe.sh's notes: paper, sun, mint, sky, rose, slate). */
  options: ColorSwatchOption[];
  /** What is being chosen, read with the group ("Note colour"). */
  label: string;
  /** The chosen value. Leave it out to let the group keep its own (from `defaultValue`). */
  value?: string;
  /** The first choice when the group keeps its own. The first option's if you leave it out. */
  defaultValue?: string;
  /** Called with a colour's value when it is chosen: a press, or an arrow key. A color of the person's own comes as its code ('#00A3A3'). */
  onChange?: (value: string) => void;
  /** A dashed + after the named colors that opens the browser's color chooser, for a color of the person's own. */
  custom?: boolean;
  /** The +'s name, for screen readers and its tooltip. "Custom color" if you leave it out. */
  customLabel?: string;
  /** Colors of the person's own to draw after the +, newest first, as codes ('#00A3A3'): the ones the app remembers. Each is chosen like a named one. */
  recent?: string[];
  /** Called with the code of a color the person made, once, when the browser's chooser closes (not at every shade passed on the way). Keep it in `recent` (addRecentColor). onChange gets it too. */
  onCustom?: (color: string) => void;
  /** Custom class name. */
  className?: string;
}

/**
 * One colour from a few: round dots of 24, each 32 to press, the chosen one marked by a tick and a ring in the accent,
 * so it is never told by its colour alone. A radio group to screen readers (each dot a radio named by its colour's
 * name); one Tab stop, the arrow keys move the choice, Space chooses. The app passes the colours (WordMe.sh's six note
 * colours, 21 Dec 2026).
 */
export default function ColorSwatch({
  options = [],
  label,
  value,
  defaultValue,
  onChange,
  custom = false,
  customLabel = 'Custom color',
  recent,
  onCustom,
  className,
  onKeyDown,
  ...restProps
}: ColorSwatchProps) {
  const [own, setOwn] = React.useState(defaultValue ?? options[0]?.value);
  const current = value === undefined ? own : value;
  // The named colors, then the person's own: one radio group, one run of arrow keys.
  const made = colorSwatchRecent(options, recent, current);
  const all: ColorSwatchOption[] = [...options, ...made];
  const chosenAt = all.findIndex((o) => o.value === current);
  const choose = (choice: string) => { if (value === undefined) setOwn(choice); onChange?.(choice); };

  // The color is taken when the browser's chooser closes (its `change`), not at every shade passed on the way (its
  // `input`, which is what React calls onChange): each would be a save in the app, and a place in the list.
  const chooser = React.useRef<HTMLInputElement | null>(null);
  const taken = React.useRef<(color: string) => void>(() => {});
  taken.current = (color) => { const hex = colorSwatchHex(color); if (!hex) return; onCustom?.(hex); choose(hex); };
  React.useEffect(() => {
    const el = chooser.current;
    if (!el) return undefined;
    const keep = () => taken.current(el.value);
    el.addEventListener('change', keep);
    return () => el.removeEventListener('change', keep);
  }, [custom]);

  const dot = (o: ColorSwatchOption, i: number) => {
    const chosen = i === chosenAt;
    const ink = o.ink ?? colorSwatchInk(o.color) ?? undefined;
    return (
      <button
        key={ o.value }
        type="button"
        role="radio"
        aria-checked={ chosen }
        aria-label={ o.name }
        title={ o.name }
        tabIndex={ chosen || (chosenAt < 0 && i === 0) ? 0 : -1 }
        className="color-swatch-option"
        style={ { '--color-swatch': o.color, ...(ink ? { '--color-swatch-ink': ink } : null) } as React.CSSProperties }
        onClick={ () => choose(o.value) }
      >
        <span className="color-swatch-ring" />
        <span className="color-swatch-dot">{ chosen ? <Icon name="check" size="1rem" /> : null }</span>
      </button>
    );
  };
  return (
    <div
      role="radiogroup"
      aria-label={ label }
      className={ classNames(className, 'color-swatch', CONSTANT.CLASS_PREFIX) }
      { ...restProps }
      onKeyDown={ (event) => {
        const buttons = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('.color-swatch-option[role="radio"]')];
        const to = colorSwatchStep(event.key, buttons.indexOf(event.target as HTMLButtonElement), buttons.length);
        if (to !== null) {
          event.preventDefault();
          buttons[to].focus();
          choose(all[to].value);
        }
        onKeyDown?.(event);
      } }
    >
      { options.map((o, i) => dot(o, i)) }
      { custom ? (
        // Not a radio: a color still to be made. The browser's own chooser, unseen, over a dashed dot; its own Tab stop.
        <span className="color-swatch-option color-swatch-custom" title={ customLabel }>
          <span className="color-swatch-ring" />
          <span className="color-swatch-dot"><Icon name="add" size="1rem" /></span>
          <input ref={ chooser } type="color" aria-label={ customLabel } defaultValue={ colorSwatchHex(current) ?? '#00A3A3' } />
        </span>
      ) : null }
      { made.map((o, i) => dot(o, options.length + i)) }
    </div>
  );
}
