import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import { PROGRESS_STATUS, clampPercent, progressPercentText, progressStatusWord, progressValueText, ProgressStatus } from '../../progress';
import { SLIDE_IN_MS, ProgressSlide, canSlideIn, whenFirstSeen } from './behaviour';
import './Progress.scss';

export type ProgressSize = 'small' | 'medium' | 'large';
export type ProgressFill = 'solid' | 'gradient';
export type { ProgressStatus };

// Before the first paint in a browser, so a bar that slides in is never drawn at its value first; useEffect on a server.
const useLayout = typeof window === 'undefined' ? React.useEffect : React.useLayoutEffect;

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  /** How far along, 0 to 100. */
  percent?: number;
  /** Bar height. */
  size?: ProgressSize;
  /** The bar color: active (accent), success, warning or critical (danger). With a label or showValue, a status also shows as an icon and a word. */
  status?: ProgressStatus;
  /** The bar in one colour (solid) or in two, fading along it (gradient: the theme's progress-from to progress-to, and the value in the accent). Active bars only: a status keeps its one colour. */
  fill?: ProgressFill;
  /** Picks this bar out from the others (the top one of a list): its own two colours (progress-highlight-from to -to) and the value in the warning colour. Active bars only. */
  highlight?: boolean;
  /** The bar starts at 0 and slides to its value the first time it is on screen, once, in 1.1s; then it glides as usual. Screen readers hear the real value from the start; with less motion asked for, it is simply at its value. */
  slideIn?: boolean;
  /** What is in progress ("Uploading"): shown above the bar, and its name for screen readers. */
  label?: string;
  /** Keeps the label for screen readers only. */
  hideLabel?: boolean;
  /** Shows the percent (and the status, as an icon and a word) at the right, above the bar. */
  showValue?: boolean;
  /** What screen readers say for the value, instead of "40%" (e.g. "3 of 8 files"). */
  valueText?: string;
  /**
   * The percent written your way, beside the bar and for screen readers: (n) => `${n} percent`. "40%" if you leave it
   * out (and `locale`).
   */
  format?: (percent: number) => string;
  /**
   * The language the percent is written in, its own way: 'tr' writes "%40", 'fr' "40 %", 'ja' "40%". "40%" if you leave
   * it out (and `format`), whatever the reader's language.
   */
  locale?: string;
  /**
   * The status's word in the page's language, beside its icon and heard after the value ('Tamamlandı'). Done, Needs
   * attention or Failed (by `status`) if you leave it out. An active bar has none.
   */
  statusLabel?: string;
  /** Custom class name. */
  className?: string;
}

/**
 * A progress bar: how far along something is. Screen readers hear it as a
 * progress bar with its label and value ("Uploading, progress bar, 40%").
 * Its status is never color alone: with a label or showValue it shows as an
 * icon and a word too, and screen readers hear the word.
 */
export default function Progress({
  className,
  percent = 0,
  size = 'medium',
  status = 'active',
  fill = 'solid',
  highlight = false,
  slideIn = false,
  label,
  hideLabel = false,
  showValue = false,
  valueText,
  format,
  locale,
  statusLabel,
  ...restProps
}: ProgressProps) {
  const value = clampPercent(percent);
  const meaning = PROGRESS_STATUS[status] || PROGRESS_STATUS.active;
  const head = (label && !hideLabel) || showValue;
  // slideIn (20 Dec 2026): held at 0 until the bar is first on screen, then it slides in, once (behaviour.ts). Only for
  // a bar that has it as it mounts: turned on later, or off while it waits, the bar is at its value. The width written
  // is always the value (aria-valuenow's), the CSS holds it at 0 while it waits.
  const root = React.useRef<HTMLDivElement>(null);
  const [slide, setSlide] = React.useState<ProgressSlide | null>(null);
  const done = React.useRef(false);
  useLayout(() => {
    const el = root.current;
    if (done.current || !slideIn || !el || !canSlideIn()) {
      done.current = true;
      setSlide(null);
      return undefined;
    }
    setSlide('waiting');
    let timer: ReturnType<typeof setTimeout> | undefined;
    const stop = whenFirstSeen(el, () => {
      done.current = true;
      setSlide('in');
      timer = setTimeout(() => setSlide(null), SLIDE_IN_MS);
    });
    return () => {
      stop();
      if (timer !== undefined) clearTimeout(timer);
    };
  }, [slideIn]);
  return (
    <div
      ref={ root }
      className={ classNames(className, 'progress', CONSTANT.CLASS_PREFIX) }
      data-size={ size }
      data-status={ status }
      data-fill={ fill }
      data-highlight={ highlight || undefined }
      data-slide={ (slideIn && slide) || undefined }
      role="progressbar"
      aria-label={ label || 'Progress' }
      aria-valuemin={ 0 }
      aria-valuemax={ 100 }
      aria-valuenow={ value }
      aria-valuetext={ valueText || progressValueText(value, status, { format, locale, statusLabel }) }
      { ...restProps }
    >
      { head && (
        <div className="progress-head">
          { label && !hideLabel && <span className="progress-label">{ label }</span> }
          { showValue && (
            <span className="progress-value">
              { meaning.icon && <Icon name={ meaning.icon } /> }
              { meaning.word && <span className="progress-word">{ progressStatusWord(status, statusLabel) }</span> }
              <span>{ progressPercentText(value, format, locale) }</span>
            </span>
          ) }
        </div>
      ) }
      <div className="progress-track">
        <div className="bar" style={ { width: `${value}%` } } />
      </div>
    </div>
  );
}
