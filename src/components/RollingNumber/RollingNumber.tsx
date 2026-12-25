import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import { ROLLING_MS, rollingPlaces, rollingWidths } from '../../rollingNumber';
import './RollingNumber.scss';

export interface RollingNumberProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** The number to show. */
  value: number;
  /** How long a change takes, in ms. 300 if you leave it out, the one time every count in an app should share. */
  duration?: number;
  /** The number in words: thousands marks, a unit ("1,204", "3 selected" is better written beside it). The plain number if you leave it out. */
  format?: (value: number) => string;
  /** Custom class name. */
  className?: string;
}

/**
 * A count that shows it has changed: only the digits that changed roll, as on an odometer (a higher value comes from
 * the top and the old digit leaves down; a lower one the other way), in 300 ms. Digits are tabular, so a change of
 * value never moves what is beside it; when the count gains or loses a digit (9 to 10) that place opens or closes over
 * the same time, so the neighbors slide and do not jump. It is one line tall and cut top and bottom.
 *
 * The value itself is always there as plain text: that is what screen readers read (no live region: a count that
 * changes is not announced; the thing that changed it says so), what is selected and what is copied, once and in one
 * piece. The rolling digits are drawn over it, hidden from screen readers and from selection, and the text under them
 * is not painted while they are there. First shown, a value is simply there. With less motion asked for, so is every
 * new one.
 */
export default function RollingNumber({ value, duration, format = String, className, style, ...restProps }: RollingNumberProps) {
  // The default is read here, not in the props above: the docs and @nurvus/mcp read this file's props with a parser
  // that follows a default to where it is set, and this one is set in a JSON file (motion.json), which it cannot read.
  const ms = duration ?? ROLLING_MS;
  // The value before this one, kept while it leaves. Set while rendering (React's way to follow a prop): `turn` counts
  // the changes, so each one is a new element and its animation starts again, even part way through the last.
  const [now, setNow] = React.useState(value);
  const [was, setWas] = React.useState<number | null>(null);
  const [turn, setTurn] = React.useState(0);
  if (value !== now) {
    setWas(now);
    setNow(value);
    setTurn(turn + 1);
  }
  const text = format(now);
  const old = was === null ? null : format(was);
  const up = was === null || now >= was;
  const rolled = old !== null && old !== text;
  // Digits only on both sides: each is 1ch wide, so the box can go from one width to the other smoothly.
  const widths = rollingWidths(text, old);

  return (
    <span
      className={ classNames(className, 'rolling-number', CONSTANT.CLASS_PREFIX) }
      data-direction={ up ? 'up' : 'down' }
      style={ { ...style, ['--rolling-number-duration' as string]: `${ms}ms` } }
      { ...restProps }
    >
      { /* All of it stays in the line of text (no box of its own), so a copy of "10 selected" is one line. */ }
      <span
        // A new element for each change that alters the width, so its animation starts again.
        key={ widths ? turn : 'still' }
        className="rolling-number-value"
        data-under={ rolled ? '' : undefined }
        data-resize={ widths ? '' : undefined }
        style={ widths ? { ['--rolling-number-by-ch' as string]: widths.from - widths.to } : undefined }
      >
        { text }
      </span>
      { rolled && old !== null ? (
        <span className="rolling-number-drawn" aria-hidden="true">
          <span className="rolling-number-places">
            { rollingPlaces(text, old).map(({ fromEnd, next, prev, kind }) => (kind === 'same' ? (
              <span key={ `same-${fromEnd}` } className="rolling-number-place">{ next }</span>
            ) : (
              // A place opens or closes smoothly only when the box does (digits only); else it is simply there or gone.
              <span key={ `${fromEnd}-${turn}` } className="rolling-number-place" data-moving="" data-width={ kind !== 'change' && widths ? kind : undefined }>
                { prev ? <span className="rolling-number-out">{ prev }</span> : null }
                { next ? <span className="rolling-number-in">{ next }</span> : null }
              </span>
            ))) }
          </span>
        </span>
      ) : null }
    </span>
  );
}
