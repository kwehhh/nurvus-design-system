import classNames from 'classnames';
import CONSTANT from '../constants';
import { PROGRESS_STATUS, clampPercent, progressPercentText, progressStatusWord, progressValueText, ProgressStatus } from '../progress';
import { SLIDE_IN_MS, canSlideIn, whenFirstSeen } from '../components/Progress/behaviour';
import Icon from './Icon';
import { spawn, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/Progress/Progress.scss';

export type ProgressSize = 'small' | 'medium' | 'large';
export type ProgressFill = 'solid' | 'gradient';
export type { ProgressStatus };

export interface ProgressProps extends ElementProps {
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
}

/**
 * A progress bar, the same markup as the React one: a progressbar with its
 * label and value for screen readers, and the status as an icon and a word
 * when it has a label or showValue. bar.update({ percent: 60 }) moves it.
 */
export default function Progress(props: ProgressProps = {}): NurvusElement<HTMLDivElement, ProgressProps> {
  // slideIn (20 Dec 2026, behaviour.ts), kept across update(): the bar waits at 0 until it is first on screen, slides
  // in once, then is done. Only for a bar made with it, as the React one: turned on later, or off while it waits, the
  // bar is at its value. The element update() replaces stops watching; a new one that still waits watches instead.
  const slide: { waiting: boolean; stop?: () => void } = { waiting: !!props.slideIn && canSlideIn() };
  return updatable(({
    className, percent = 0, size = 'medium', status = 'active', fill = 'solid', highlight = false, slideIn = false,
    label, hideLabel = false, showValue = false, valueText, format, locale, statusLabel, ...rest
  }: ProgressProps) => {
    const value = clampPercent(percent);
    const meaning = PROGRESS_STATUS[status] || PROGRESS_STATUS.active;
    const head = (label && !hideLabel) || showValue;
    if (slide.stop) slide.stop();
    slide.stop = undefined;
    if (!slideIn) slide.waiting = false;
    const el = spawn<HTMLDivElement>({
      className: classNames(className, 'progress', CONSTANT.CLASS_PREFIX),
      'data-size': size,
      'data-status': status,
      'data-fill': fill,
      'data-highlight': highlight || undefined,
      'data-slide': slide.waiting ? 'waiting' : undefined,
      role: 'progressbar',
      'aria-label': label || 'Progress',
      'aria-valuemin': 0,
      'aria-valuemax': 100,
      'aria-valuenow': value,
      'aria-valuetext': valueText || progressValueText(value, status, { format, locale, statusLabel }),
      ...rest,
      children: [
        head ? spawn({
          className: 'progress-head',
          children: [
            label && !hideLabel ? spawn({ tag: 'span', className: 'progress-label', children: label }) : null,
            showValue ? spawn({
              tag: 'span',
              className: 'progress-value',
              children: [
                meaning.icon ? Icon({ name: meaning.icon }) : null,
                meaning.word ? spawn({ tag: 'span', className: 'progress-word', children: progressStatusWord(status, statusLabel) }) : null,
                spawn({ tag: 'span', children: progressPercentText(value, format, locale) }),
              ],
            }) : null,
          ],
        }) : null,
        spawn({ className: 'progress-track', children: spawn({ className: 'bar', style: { width: `${value}%` } }) }),
      ],
    });
    if (slide.waiting) {
      slide.stop = whenFirstSeen(el, () => {
        slide.waiting = false;
        slide.stop = undefined;
        el.setAttribute('data-slide', 'in');
        setTimeout(() => { if (el.getAttribute('data-slide') === 'in') el.removeAttribute('data-slide'); }, SLIDE_IN_MS);
      });
    }
    return el;
  }, props);
}
