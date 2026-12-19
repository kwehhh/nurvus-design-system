// Slider rules shared by the React and the Respawn Slider (no React here, so a native Slider can copy it as it is).

/** The number a Slider holds, inside min to max; NaN (or nothing) is min. A max under min is taken as min. */
export function clampSliderValue(value: number | undefined, min: number, max: number): number {
  const top = Math.max(min, max);
  if (value === undefined || !Number.isFinite(value)) return min;
  return Math.min(top, Math.max(min, value));
}

/**
 * How far along the track a value sits, 0 (min) to 1 (max): where the thumb is drawn and how much of the track is
 * filled. A range of nothing (max at min) is 0.
 */
export function sliderAt(value: number, min: number, max: number): number {
  if (!(max > min)) return 0;
  return (clampSliderValue(value, min, max) - min) / (max - min);
}

/** The value in words: format's ("50%") or the number itself ("50"). Shown with showValue, and read by screen readers. */
export function sliderText(value: number, format?: (value: number) => string): string {
  return format ? format(value) : String(value);
}
