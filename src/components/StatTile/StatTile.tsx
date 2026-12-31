import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import { StatTileUpIs, statTileChange, statTileValue } from '../../statTile';
import './StatTile.scss';

export type { StatTileUpIs } from '../../statTile';

export type StatTileVariant = 'default' | 'gradient';

export interface StatTileProps extends React.HTMLAttributes<HTMLDivElement> {
  /** What the number is, in sentence case with no colon ("People"). */
  label: string;
  /** The number (written in the reader's language, or by `format`), or text as it is ("2m 10s", "–"). */
  value: number | string;
  /** The number written your way: (n) => `${n}%`. Used for `previous` too. */
  format?: (value: number) => string;
  /** A short line under the number: what it counts ("different visitors (address + browser)"). */
  hint?: React.ReactNode;
  /** The number for the period before: adds ▲ or ▼ and the change in percent. null: that period is not known, and the line says `noPrevious`. */
  previous?: number | null;
  /** The period before, named ("the 30 days before"): the line reads "12% vs the 30 days before". */
  compare?: string;
  /** The line when `previous` is null. "No period before to compare" if you leave it out. */
  noPrevious?: string;
  /** 'good' (more is good news: visitors), 'bad' (errors) or 'neutral' (the default): the arrow's colour. */
  upIs?: StatTileUpIs;
  /** The one number the page leads with: drawn large. One per page at the most. */
  hero?: boolean;
  /** Fill: default (the theme's surface) or gradient (fades from top to foot, from `--nv-fade-top` to `--nv-fade-foot`, as a Panel's `variant="gradient"`: for a page whose panels fade too). */
  variant?: StatTileVariant;
  /** The language of the numbers. The browser's if you leave it out. */
  locale?: string;
  /** Custom class name. */
  className?: string;
}

/**
 * One number and what it is, in a tile: people this month, visits, the time a page is read. With `previous` it says how
 * that compares with the period before: ▲ or ▼ (green or red when `upIs` says which is good news), the change in percent
 * against the period named in `compare`, and what it was then. Tiles side by side make a row of headline numbers; one may
 * be the `hero`.
 *
 * @category Visualizations
 */
export default function StatTile({
  label,
  value,
  format,
  hint,
  previous,
  compare = 'the period before',
  noPrevious = 'No period before to compare',
  upIs = 'neutral',
  hero,
  variant = 'default',
  locale,
  className,
  ...restProps
}: StatTileProps) {
  const lang = locale || (typeof navigator !== 'undefined' && navigator.language) || 'en-US';
  const change = statTileChange({ value, previous, compare, noPrevious, upIs, lang, format });
  const arrow = change && (change.direction === 'up' || change.direction === 'down');

  return (
    <div className={ classNames(className, 'stat-tile', CONSTANT.CLASS_PREFIX) } data-hero={ hero ? '' : undefined } data-variant={ variant } { ...restProps }>
      <p className="stat-tile-label">{ label }</p>
      <p className="stat-tile-value">{ statTileValue(value, lang, format) }</p>
      { hint ? <p className="stat-tile-hint">{ hint }</p> : null }
      { change ? (
        <p className="stat-tile-change" data-tone={ change.tone } data-direction={ change.direction || undefined }>
          { arrow ? <span className="stat-tile-arrow" aria-hidden="true" /> : null }
          { arrow ? (
            <>
              <span aria-hidden="true">{ change.text }</span>
              <span className="stat-tile-say">{ change.say }</span>
            </>
          ) : change.text }
          { change.then ? <span className="stat-tile-then">{ change.then }</span> : null }
        </p>
      ) : null }
    </div>
  );
}
