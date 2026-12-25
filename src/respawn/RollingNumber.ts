import classNames from 'classnames';
import CONSTANT from '../constants';
import { ROLLING_MS, rollingPlaces, rollingWidths } from '../rollingNumber';
import { spawn, Child, ElementProps, Style } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/RollingNumber/RollingNumber.scss';

export interface RollingNumberProps extends ElementProps {
  /** The number to show. */
  value: number;
  /** How long a change takes, in ms. 300 if you leave it out. */
  duration?: number;
  /** The number in words: thousands marks. The plain number if you leave it out. */
  format?: (value: number) => string;
}

/**
 * What a rolling count holds, for a value written `text` that was written `old` (null: first shown, nothing rolls):
 * the value as plain text, and over it the digits that roll. Badge's animated number is these too.
 */
export function rollingParts(text: string, old: string | null): Child[] {
  const rolled = old !== null && old !== text;
  const widths = rollingWidths(text, old);
  return [
    {
      tag: 'span',
      className: 'rolling-number-value',
      ...(rolled ? { 'data-under': '' } : {}),
      ...(widths ? { 'data-resize': '', style: { '--rolling-number-by-ch': String(widths.from - widths.to) } as Style } : {}),
      children: text,
    },
    rolled && old !== null ? {
      tag: 'span',
      className: 'rolling-number-drawn',
      'aria-hidden': 'true',
      children: {
        tag: 'span',
        className: 'rolling-number-places',
        children: rollingPlaces(text, old).map(({ next, prev, kind }) => (kind === 'same'
          ? { tag: 'span', className: 'rolling-number-place', children: next }
          : {
            tag: 'span',
            className: 'rolling-number-place',
            'data-moving': '',
            ...(kind !== 'change' && widths ? { 'data-width': kind } : {}),
            children: [
              prev ? { tag: 'span', className: 'rolling-number-out', children: prev } : null,
              next ? { tag: 'span', className: 'rolling-number-in', children: next } : null,
            ],
          })),
      },
    } : null,
  ];
}

/**
 * A count that shows it has changed, as plain DOM, the same markup as the React one: number.update({ value: 4 })
 * rolls the digits that changed (a higher value from the top, a lower one from below), in 300 ms. Keep the element it
 * returns. The value is there as plain text for screen readers, selection and copying; the rolling digits are drawn
 * over it. With less motion asked for the new value is simply there.
 */
export default function RollingNumber(props: RollingNumberProps): NurvusElement<HTMLSpanElement, RollingNumberProps> {
  // The value it showed when it was last built: what the new one rolls from. None the first time.
  let was: number | null = null;
  return updatable(({ value, duration = ROLLING_MS, format = String, className, style, ...rest }: RollingNumberProps) => {
    const old = was === null || was === value ? null : format(was);
    const up = was === null || value >= was;
    was = value;
    return spawn<HTMLSpanElement>({
      ...rest,
      tag: 'span',
      className: classNames(className, 'rolling-number', CONSTANT.CLASS_PREFIX),
      'data-direction': up ? 'up' : 'down',
      style: { ...(typeof style === 'object' ? style as Style : {}), '--rolling-number-duration': `${duration}ms` } as Style,
      children: rollingParts(format(value), old),
    });
  }, props);
}
