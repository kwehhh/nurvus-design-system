import classNames from 'classnames';
import CONSTANT from '../constants';
import { spawn, ElementProps, Child } from './spawn';
import { updatable, NurvusElement } from './update';
import { StatTileUpIs, statTileChange, statTileValue } from '../statTile';
import '../components/StatTile/StatTile.scss';

export type { StatTileUpIs } from '../statTile';

export type StatTileVariant = 'default' | 'gradient';

export interface StatTileProps extends ElementProps {
  /** What the number is, in sentence case with no colon ("People"). */
  label?: string;
  /** The number (written in the reader's language, or by `format`), or text as it is. */
  value?: number | string;
  /** The number written your way: (n) => `${n}%`. Used for `previous` too. */
  format?: (value: number) => string;
  /** A short line under the number: what it counts. */
  hint?: Child;
  /** The number for the period before (▲ or ▼ and the change in percent); null: not known, the line says `noPrevious`. */
  previous?: number | null;
  /** The period before, named ("the 30 days before"). */
  compare?: string;
  /** The line when `previous` is null ("No period before to compare"). */
  noPrevious?: string;
  /** 'good', 'bad' or 'neutral' (the default): the arrow's colour. */
  upIs?: StatTileUpIs;
  /** The one number the page leads with, drawn large. */
  hero?: boolean;
  /** Fill: default (the theme's surface) or gradient (fades from top to foot, as a Panel's variant="gradient"). */
  variant?: StatTileVariant;
  /** The language of the numbers. */
  locale?: string;
}

type Root = NurvusElement<HTMLDivElement, StatTileProps>;

/** One number and what it is, in a tile, with how it compares with the period before. Same markup as the React StatTile. */
export default function StatTile(props: StatTileProps = {}): Root {
  return updatable(({
    label = '', value = '', format, hint, previous, compare = 'the period before', noPrevious = 'No period before to compare',
    upIs = 'neutral', hero, variant = 'default', locale, className, ...rest
  }: StatTileProps) => {
    const lang = locale || (typeof navigator !== 'undefined' && navigator.language) || 'en-US';
    const change = statTileChange({ value, previous, compare, noPrevious, upIs, lang, format });
    const arrow = !!change && (change.direction === 'up' || change.direction === 'down');

    return spawn<HTMLDivElement>({
      className: classNames(className, 'stat-tile', CONSTANT.CLASS_PREFIX),
      'data-hero': hero ? '' : undefined,
      'data-variant': variant,
      ...rest,
      tag: 'div',
      children: [
        { tag: 'p', className: 'stat-tile-label', children: label },
        { tag: 'p', className: 'stat-tile-value', children: statTileValue(value, lang, format) },
        hint ? { tag: 'p', className: 'stat-tile-hint', children: hint } : null,
        change ? {
          tag: 'p',
          className: 'stat-tile-change',
          'data-tone': change.tone,
          'data-direction': change.direction || undefined,
          children: [
            arrow ? { tag: 'span', className: 'stat-tile-arrow', 'aria-hidden': 'true' } : null,
            ...(arrow
              ? [{ tag: 'span', 'aria-hidden': 'true', children: change.text }, { tag: 'span', className: 'stat-tile-say', children: change.say }]
              : [change.text]),
            change.then ? { tag: 'span', className: 'stat-tile-then', children: change.then } : null,
          ],
        } : null,
      ],
    }) as Root;
  }, props);
}
