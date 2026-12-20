import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import { useFieldId } from '../../useFieldId';
import { clampSliderValue, sliderAt, sliderText } from '../../slider';
import './Slider.scss';

export type SliderSize = 'small' | 'medium';
export type SliderLabelPlacement = 'above' | 'beside';

export interface SliderProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type' | 'value' | 'defaultValue' | 'min' | 'max' | 'step' | 'onChange'> {
  /** What it sets ("Divider", "Volume"): shown above it and tied to it, so screen readers say it too. */
  label: string;
  /** Keep the label for screen readers only (it becomes the slider's aria-label): where the words around it already say what it sets. */
  hideLabel?: boolean;
  /** The value, when you hold it (pair with onChange). Leave it out to let the slider keep its own, from `defaultValue`. */
  value?: number;
  /** The first value when the slider keeps its own. `min` if you leave it out. */
  defaultValue?: number;
  /** The lowest value, at the start of the track. */
  min?: number;
  /** The highest value, at the end of the track. */
  max?: number;
  /** How far one step moves it: an arrow key, and where a drag snaps to. Page Up and Page Down move ten steps, Home and End to the ends. */
  step?: number;
  /** Called with the new value as it moves (every step of a drag, every key), and the event. */
  onChange?: (value: number, event: React.ChangeEvent<HTMLInputElement>) => void;
  /** Where the label sits: above the track (the default), or beside it, on one line with the track and the value, for a toolbar with no height to spare. */
  labelPlacement?: SliderLabelPlacement;
  /** Shows the value at the right, above the track (beside it, after the track). */
  showValue?: boolean;
  /** The value in words ("50%", "1.5×"): shown with showValue, and what screen readers say for it (aria-valuetext). The number itself if you leave it out. */
  format?: (value: number) => string;
  /** Can't be moved now: drawn at half strength, and skipped by Tab. */
  disabled?: boolean;
  /** The row the thumb moves along: small (32 tall, the default) or medium (40), a Button's of the same size, so it lines up with the controls beside it. */
  size?: SliderSize;
  /** Custom class name, on the wrapper. */
  className?: string;
  /** Inline styles, on the wrapper (to size it in a row: `{ flex: 1 }`). */
  style?: React.CSSProperties;
}

/**
 * One value from a range, by dragging a thumb along a track: a divider across two pictures, an amount to fade. A real
 * `<input type="range">`, drawn: the input is unseen on top of the track and as big as its row, so the keyboard
 * (← → ↑ ↓ a step, Page Up and Page Down ten, Home and End the ends), a screen reader and a press anywhere on the row
 * all reach it. The track is the accent up to the thumb. The label is tied to it; any other prop (name, aria-*) goes on
 * the `<input>`, and className and style on the wrapper.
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
  onChange,
  showValue = false,
  format,
  disabled,
  size = 'small',
  className,
  style,
  id,
  ...restProps
}: SliderProps) {
  const fieldId = useFieldId(id, 'slider');
  const [own, setOwn] = React.useState(() => clampSliderValue(defaultValue ?? min, min, max));
  const current = clampSliderValue(value === undefined ? own : value, min, max);
  const text = sliderText(current, format);
  const head = !hideLabel || showValue;
  return (
    <div
      className={ classNames(className, 'slider', CONSTANT.CLASS_PREFIX) }
      style={ style }
      data-size={ size }
      data-label={ labelPlacement === 'beside' ? 'beside' : undefined }
      data-disabled={ disabled || undefined }
    >
      { head ? (
        <div className="slider-head">
          { hideLabel ? null : <label className="slider-label" htmlFor={ fieldId }>{ label }</label> }
          { showValue ? <span className="slider-value" aria-hidden="true">{ text }</span> : null }
        </div>
      ) : null }
      <div className="slider-control" style={ { '--nurvus-slider-at': sliderAt(current, min, max) } as React.CSSProperties }>
        <input
          type="range"
          id={ fieldId }
          className={ classNames('slider-input', CONSTANT.CLASS_PREFIX) }
          min={ min }
          max={ max }
          step={ step }
          value={ current }
          aria-label={ hideLabel ? label : undefined }
          aria-valuetext={ format ? text : undefined }
          disabled={ disabled }
          onChange={ (e) => {
            const next = Number(e.target.value);
            if (value === undefined) setOwn(next);
            onChange?.(next, e);
          } }
          { ...restProps }
        />
        <span className="slider-track" aria-hidden="true"><span className="slider-fill" /></span>
        <span className="slider-thumb" aria-hidden="true" />
      </div>
    </div>
  );
}
