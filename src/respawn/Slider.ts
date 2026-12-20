import classNames from 'classnames';
import CONSTANT from '../constants';
import { fieldId } from '../fieldId';
import { clampSliderValue, sliderAt, sliderText } from '../slider';
import { spawn, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/Slider/Slider.scss';

export type SliderSize = 'small' | 'medium';
export type SliderLabelPlacement = 'above' | 'beside';

export interface SliderProps extends ElementProps {
  /** What it sets: shown above it and tied to it. */
  label: string;
  /** Keep the label for screen readers only (it becomes the slider's aria-label). */
  hideLabel?: boolean;
  /** The value (min if you leave it out and give no defaultValue). A move keeps it, so a later update() starts from there. */
  value?: number;
  /** The starting value when `value` is left out (as in React). */
  defaultValue?: number;
  /** The lowest value, at the start of the track. */
  min?: number;
  /** The highest value, at the end of the track. */
  max?: number;
  /** How far one step moves it. */
  step?: number;
  /** Called with the new value as it moves (every step of a drag, every key), and the event. */
  onChange?: (value: number, event: Event) => void;
  /** Shows the value at the right, above the track. */
  showValue?: boolean;
  /** The value in words ("50%"): shown with showValue, and what screen readers say for it. */
  format?: (value: number) => string;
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
    label, hideLabel = false, labelPlacement = 'above', value, defaultValue, min = 0, max = 100, step = 1, onChange, showValue = false, format, disabled, size = 'small', className, style, id, ...rest
  }: SliderProps, keep) => {
    const fid = fieldId(id as string | undefined, 'slider');
    let current = clampSliderValue(value ?? defaultValue ?? min, min, max);
    const valueEl = showValue ? spawn({ tag: 'span', className: 'slider-value', 'aria-hidden': 'true', children: sliderText(current, format) }) : null;
    const control = spawn<HTMLDivElement>({ className: 'slider-control', style: { '--nurvus-slider-at': sliderAt(current, min, max) } });
    const input = spawn<HTMLInputElement>({
      ...rest,
      tag: 'input',
      type: 'range',
      id: fid,
      className: classNames('slider-input', CONSTANT.CLASS_PREFIX),
      min,
      max,
      step,
      value: current,
      'aria-label': hideLabel ? label : undefined,
      'aria-valuetext': format ? sliderText(current, format) : undefined,
      disabled,
    });
    // Where the browser put the value (on a step, inside the range): the thumb, the fill and the words follow it.
    input.addEventListener('input', (event) => {
      current = Number(input.value);
      control.style.setProperty('--nurvus-slider-at', String(sliderAt(current, min, max)));
      if (valueEl) valueEl.textContent = sliderText(current, format);
      if (format) input.setAttribute('aria-valuetext', sliderText(current, format));
      keep({ value: current });
      onChange?.(current, event);
    });
    control.append(
      input,
      spawn({ tag: 'span', className: 'slider-track', 'aria-hidden': 'true', children: { tag: 'span', className: 'slider-fill' } }),
      spawn({ tag: 'span', className: 'slider-thumb', 'aria-hidden': 'true' }),
    );
    const head = !hideLabel || showValue;
    return spawn<HTMLDivElement>({
      className: classNames(className, 'slider', CONSTANT.CLASS_PREFIX),
      style,
      'data-size': size,
      'data-label': labelPlacement === 'beside' ? 'beside' : undefined,
      'data-disabled': disabled || undefined,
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
