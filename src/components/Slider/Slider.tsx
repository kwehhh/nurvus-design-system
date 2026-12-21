import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import { useFieldId } from '../../useFieldId';
import { SLIDER_MARKED_LABEL, SLIDER_PAGE, sliderFromInput, sliderInputValue, sliderMarks, sliderPlace, sliderRange, sliderStep, sliderText, sliderValue, sliderValueText } from '../../slider';
import type { SliderMark } from '../../slider';
import './Slider.scss';

export type SliderSize = 'small' | 'medium';
export type SliderLabelPlacement = 'above' | 'beside';
export type { SliderMark };

export interface SliderProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type' | 'value' | 'defaultValue' | 'min' | 'max' | 'step' | 'onChange'> {
  /** What it sets ("Divider", "Volume"): shown above it and tied to it, so screen readers say it too. */
  label: string;
  /** Keep the label for screen readers only (it becomes the slider's aria-label): where the words around it already say what it sets. */
  hideLabel?: boolean;
  /** The value, when you hold it (pair with onChange). Leave it out to let the slider keep its own, from `defaultValue`. */
  value?: number;
  /** The first value when the slider keeps its own. `min` (with steps, the first of them) if you leave it out. */
  defaultValue?: number;
  /** The lowest value, at the start of the track. */
  min?: number;
  /** The highest value, at the end of the track. */
  max?: number;
  /** How far one step moves it: an arrow key, and where a drag snaps to. Page Up and Page Down move ten steps, Home and End to the ends. */
  step?: number;
  /**
   * The values it can take, when they are not evenly apart ([0, 4, 8, 12, 16, 24, 32, 48, 64]): they sit evenly along
   * the track, an arrow key moves to the next, Page Up and Page Down ten along (or to the end), and a drag stops only on
   * them. A value between them is taken to the nearest. With it, min, max and step are not used.
   */
  steps?: number[];
  /** Called with the new value as it moves (every step of a drag, every key), and the event. */
  onChange?: (value: number, event: React.ChangeEvent<HTMLInputElement>) => void;
  /** Where the label sits: above the track (the default), or beside it, on one line with the track and the value, for a toolbar with no height to spare. */
  labelPlacement?: SliderLabelPlacement;
  /** Shows the value at the right, above the track (beside it, after the track). */
  showValue?: boolean;
  /** The value in words ("50%", "1.5×"): shown with showValue, and what screen readers say for it (aria-valuetext). The number itself if you leave it out. */
  format?: (value: number) => string;
  /**
   * Words under the track, at values: true puts one at every value it can take (each of `steps`, or each step from min
   * to max: for a short range); or a list of `{ value, label }`, the label the number itself if you leave it out.
   */
  marks?: boolean | SliderMark[];
  /**
   * One value marked in the accent, its words bold under the track: the default, or what it is today, to come back to.
   * Screen readers hear its name after it when the slider is on it ("16 px, the default").
   */
  marked?: number;
  /** What the marked value is, said after it when the slider is on it: "the default" if you leave it out ("today", "now"). */
  markedLabel?: string;
  /** Can't be moved now: drawn at half strength, and skipped by Tab. */
  disabled?: boolean;
  /** The row the thumb moves along: small (32 tall, the default) or medium (40), a Button's of the same size, so it lines up with the controls beside it. */
  size?: SliderSize;
  /** Custom class name, on the wrapper. */
  className?: string;
  /** Inline styles, on the wrapper (to size it in a row: `{ flex: 1 }`). */
  style?: React.CSSProperties;
}

/** Sets the input's value as the browser would and tells React, so onChange hears a real change (Page Up and Down). */
function moveInput(input: HTMLInputElement, to: string) {
  const own = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  if (own && own.set) own.set.call(input, to);
  else input.value = to;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

/**
 * One value from a range, by dragging a thumb along a track: a divider across two pictures, an amount to fade. A real
 * `<input type="range">`, drawn: the input is unseen on top of the track and as big as its row, so the keyboard
 * (← → ↑ ↓ a step, Page Up and Page Down ten, Home and End the ends), a screen reader and a press anywhere on the row
 * all reach it. The track is the accent up to the thumb. With `steps` it takes only those values, evenly along the
 * track (the input moves through their places; screen readers hear the values); `marks` write values under the track,
 * and `marked` picks one out in the accent. The label is tied to it; any other prop (name, aria-*) goes on the
 * `<input>`, and className and style on the wrapper.
 */
export default function Slider({
  label,
  hideLabel = false,
  labelPlacement = 'above',
  value,
  defaultValue,
  min = 0,
  max = 100,
  step = 1,
  steps,
  onChange,
  showValue = false,
  format,
  marks = false,
  marked,
  markedLabel = SLIDER_MARKED_LABEL,
  disabled,
  size = 'small',
  className,
  style,
  id,
  onKeyDown,
  ...restProps
}: SliderProps) {
  const fieldId = useFieldId(id, 'slider');
  const range = sliderRange({ min, max, step, steps });
  const [own, setOwn] = React.useState(() => sliderValue(defaultValue ?? range.min, range));
  const current = sliderValue(value === undefined ? own : value, range);
  const text = sliderText(current, format);
  const head = !hideLabel || showValue;
  const drawn = sliderMarks(marks, range, marked);
  // Words for screen readers: format's, and with steps or a marked value always (the input itself holds places, 0 1 2…).
  const said = format || range.list || marked !== undefined ? sliderValueText(current, format, marked, markedLabel) : undefined;
  return (
    <div
      className={ classNames(className, 'slider', CONSTANT.CLASS_PREFIX) }
      style={ style }
      data-size={ size }
      data-label={ labelPlacement === 'beside' ? 'beside' : undefined }
      data-disabled={ disabled || undefined }
      data-marks={ drawn.length ? '' : undefined }
    >
      { head ? (
        <div className="slider-head">
          { hideLabel ? null : <label className="slider-label" htmlFor={ fieldId }>{ label }</label> }
          { showValue ? <span className="slider-value" aria-hidden="true">{ text }</span> : null }
        </div>
      ) : null }
      <div className="slider-control" style={ { '--nurvus-slider-at': sliderPlace(current, range) } as React.CSSProperties }>
        <input
          type="range"
          id={ fieldId }
          className={ classNames('slider-input', CONSTANT.CLASS_PREFIX) }
          min={ range.list ? 0 : min }
          max={ range.list ? range.list.length - 1 : max }
          step={ range.list ? 1 : step }
          value={ sliderInputValue(current, range) }
          aria-label={ hideLabel ? label : undefined }
          // With steps the input holds their places (0 1 2…): the value and its ends for screen readers are the steps'
          // own. Without the ends, Chrome keeps aria-valuenow inside the places (16 read as 8).
          aria-valuenow={ range.list ? current : undefined }
          aria-valuemin={ range.list ? range.min : undefined }
          aria-valuemax={ range.list ? range.max : undefined }
          aria-valuetext={ said }
          disabled={ disabled }
          onChange={ (e) => {
            const next = sliderFromInput(Number(e.target.value), range);
            if (value === undefined) setOwn(next);
            onChange?.(next, e);
          } }
          onKeyDown={ (e) => {
            onKeyDown?.(e);
            if (e.defaultPrevented || disabled || (e.key !== 'PageUp' && e.key !== 'PageDown')) return;
            // Page Up and Page Down: ten steps, as the docs say (a browser moves a tenth of the range: one step of 0 to 8).
            e.preventDefault();
            const next = sliderStep(current, e.key === 'PageUp' ? SLIDER_PAGE : -SLIDER_PAGE, range);
            if (next !== current) moveInput(e.currentTarget, String(sliderInputValue(next, range)));
          } }
          { ...restProps }
        />
        <span className="slider-track" aria-hidden="true"><span className="slider-fill" /></span>
        <span className="slider-thumb" aria-hidden="true" />
        { drawn.length ? (
          <span className="slider-marks" aria-hidden="true">
            { /* A space between them, so their words read apart when copied or read as text (0 4 8, not 048). */ }
            { drawn.map((m, i) => (
              <React.Fragment key={ `${m.value}-${m.label}` }>
                { i ? ' ' : null }
                <span
                  className="slider-mark"
                  data-marked={ m.marked || undefined }
                  data-edge={ m.edge }
                  style={ { '--nurvus-slider-mark-at': m.at } as React.CSSProperties }
                >
                  { m.label }
                </span>
              </React.Fragment>
            )) }
          </span>
        ) : null }
      </div>
    </div>
  );
}
