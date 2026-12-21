import classNames from 'classnames';
import CONSTANT from '../constants';
import { fieldId } from '../fieldId';
import { SLIDER_MARKED_LABEL, SLIDER_PAGE, sliderFromInput, sliderInputValue, sliderMarks, sliderPlace, sliderRange, sliderStep, sliderText, sliderValue, sliderValueText } from '../slider';
import type { SliderMark } from '../slider';
import { spawn, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/Slider/Slider.scss';

export type SliderSize = 'small' | 'medium';
export type SliderLabelPlacement = 'above' | 'beside';
export type { SliderMark };

export interface SliderProps extends ElementProps {
  /** What it sets: shown above it and tied to it. */
  label: string;
  /** Keep the label for screen readers only (it becomes the slider's aria-label). */
  hideLabel?: boolean;
  /** The value (min, or the first of steps, if you leave it out and give no defaultValue). A move keeps it, so a later update() starts from there. */
  value?: number;
  /** The starting value when `value` is left out (as in React). */
  defaultValue?: number;
  /** The lowest value, at the start of the track. */
  min?: number;
  /** The highest value, at the end of the track. */
  max?: number;
  /** How far one step moves it. Page Up and Page Down move ten. */
  step?: number;
  /** The values it can take, when they are not evenly apart ([0, 4, 8, 16, 32]): evenly along the track, a key or a drag stops only on them. With it, min, max and step are not used. */
  steps?: number[];
  /** Called with the new value as it moves (every step of a drag, every key), and the event. */
  onChange?: (value: number, event: Event) => void;
  /** Shows the value at the right, above the track. */
  showValue?: boolean;
  /** The value in words ("50%"): shown with showValue, and what screen readers say for it. */
  format?: (value: number) => string;
  /** Words under the track: true, one at every value it can take; or a list of `{ value, label }`. */
  marks?: boolean | SliderMark[];
  /** One value marked in the accent under the track (the default, or today's); screen readers hear its name after it. */
  marked?: number;
  /** What the marked value is, said after it: "the default" if you leave it out. */
  markedLabel?: string;
  /** Can't be moved now. */
  disabled?: boolean;
  /** small (32 tall, the default) or medium (40). */
  size?: SliderSize;
  /** Where the label sits: above the track (the default), or beside it, on one line with the track and the value. */
  labelPlacement?: SliderLabelPlacement;
}

type Root = NurvusElement<HTMLDivElement, SliderProps>;

/**
 * One value from a range, by dragging a thumb along a track: the same markup as the React Slider. A move changes it in
 * place (the thumb, the fill, the value's words), not by rebuilding it, so a drag is never broken; the new value is kept,
 * so an update() later starts from it. Other props go on the `<input>`; className and style on the wrapper.
 */
export default function Slider(props: SliderProps): Root {
  return updatable(({
    label, hideLabel = false, labelPlacement = 'above', value, defaultValue, min = 0, max = 100, step = 1, steps, onChange, showValue = false, format,
    marks = false, marked, markedLabel = SLIDER_MARKED_LABEL, disabled, size = 'small', className, style, id, ...rest
  }: SliderProps, keep) => {
    const fid = fieldId(id as string | undefined, 'slider');
    const range = sliderRange({ min, max, step, steps });
    let current = sliderValue(value ?? defaultValue ?? range.min, range);
    // Words for screen readers: format's, and with steps or a marked value always (the input holds places, 0 1 2…).
    const speaks = !!(format || range.list || marked !== undefined);
    const said = () => (speaks ? sliderValueText(current, format, marked, markedLabel) : undefined);
    const drawn = sliderMarks(marks, range, marked);
    const valueEl = showValue ? spawn({ tag: 'span', className: 'slider-value', 'aria-hidden': 'true', children: sliderText(current, format) }) : null;
    const control = spawn<HTMLDivElement>({ className: 'slider-control', style: { '--nurvus-slider-at': sliderPlace(current, range) } });
    const input = spawn<HTMLInputElement>({
      ...rest,
      tag: 'input',
      type: 'range',
      id: fid,
      className: classNames('slider-input', CONSTANT.CLASS_PREFIX),
      min: range.list ? 0 : min,
      max: range.list ? range.list.length - 1 : max,
      step: range.list ? 1 : step,
      value: sliderInputValue(current, range),
      'aria-label': hideLabel ? label : undefined,
      // With steps the input holds their places: the value and its ends for screen readers are the steps' own.
      'aria-valuenow': range.list ? current : undefined,
      'aria-valuemin': range.list ? range.min : undefined,
      'aria-valuemax': range.list ? range.max : undefined,
      'aria-valuetext': said(),
      disabled,
    });
    // Where the browser put the value (on a step, inside the range): the thumb, the fill and the words follow it.
    input.addEventListener('input', (event) => {
      current = sliderFromInput(Number(input.value), range);
      control.style.setProperty('--nurvus-slider-at', String(sliderPlace(current, range)));
      if (valueEl) valueEl.textContent = sliderText(current, format);
      if (range.list) input.setAttribute('aria-valuenow', String(current));
      if (speaks) input.setAttribute('aria-valuetext', said() as string);
      keep({ value: current });
      onChange?.(current, event);
    });
    // Page Up and Page Down: ten steps, as the docs say (a browser moves a tenth of the range: one step of 0 to 8).
    input.addEventListener('keydown', (event) => {
      if (event.defaultPrevented || input.disabled || (event.key !== 'PageUp' && event.key !== 'PageDown')) return;
      event.preventDefault();
      const next = sliderStep(current, event.key === 'PageUp' ? SLIDER_PAGE : -SLIDER_PAGE, range);
      if (next === current) return;
      input.value = String(sliderInputValue(next, range));
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    control.append(
      input,
      spawn({ tag: 'span', className: 'slider-track', 'aria-hidden': 'true', children: { tag: 'span', className: 'slider-fill' } }),
      spawn({ tag: 'span', className: 'slider-thumb', 'aria-hidden': 'true' }),
    );
    if (drawn.length) {
      control.append(spawn({
        tag: 'span',
        className: 'slider-marks',
        'aria-hidden': 'true',
        // A space between them, so their words read apart when copied or read as text (0 4 8, not 048).
        children: drawn.map((m, i) => [i ? ' ' : null, {
          tag: 'span',
          className: 'slider-mark',
          'data-marked': m.marked ? 'true' : undefined,
          'data-edge': m.edge,
          style: { '--nurvus-slider-mark-at': m.at },
          children: m.label,
        }]),
      }));
    }
    const head = !hideLabel || showValue;
    return spawn<HTMLDivElement>({
      className: classNames(className, 'slider', CONSTANT.CLASS_PREFIX),
      style,
      'data-size': size,
      'data-label': labelPlacement === 'beside' ? 'beside' : undefined,
      'data-disabled': disabled || undefined,
      'data-marks': drawn.length ? '' : undefined,
      children: [
        head ? {
          className: 'slider-head',
          children: [
            hideLabel ? null : { tag: 'label', className: 'slider-label', htmlFor: fid, children: label },
            valueEl,
          ],
        } : null,
        control,
      ],
    });
  }, props);
}
