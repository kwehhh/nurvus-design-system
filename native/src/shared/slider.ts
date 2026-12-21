// COPIED by native/build.mjs from NURVUS's src/slider.ts, as it is. Do not edit: change src/slider.ts, then `npm run copy` in native/.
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

// Uneven steps, marks and a marked value (21 Dec 2026, for the Spacing Sandbox's 0 4 8 12 16 24 32 48 64; John: "YES").

/**
 * The values a Slider with `steps` can take: the finite ones, lowest first, each once. Null when there are none (or
 * `steps` is left out): then min, max and step make the range.
 */
export function sliderSteps(steps?: readonly number[] | null): number[] | null {
  if (!steps) return null;
  const list = [...new Set(steps.filter((v) => typeof v === 'number' && Number.isFinite(v)))].sort((a, b) => a - b);
  return list.length ? list : null;
}

/** The place in `list` of the value nearest `value` (the lower of two as near); NaN or nothing is the first. */
export function sliderStepIndex(value: number | undefined, list: readonly number[]): number {
  if (value === undefined || !Number.isFinite(value)) return 0;
  let best = 0;
  list.forEach((v, i) => { if (Math.abs(v - value) < Math.abs(list[best] - value)) best = i; });
  return best;
}

/** The decimals a number is written with (0.25: 2), so sums of steps come out as the steps do (0.1 + 0.2 is 0.3). */
const decimals = (n: number): number => {
  const s = String(n);
  if (/e-/i.test(s)) return Number(s.split(/e-/i)[1]) || 0;
  return (s.split('.')[1] || '').length;
};

/** `value` on the step grid from min (as a range input puts it), inside min to the last step that fits under max. */
export function sliderOnStep(value: number, min: number, max: number, step: number): number {
  const v = clampSliderValue(value, min, max);
  if (!(step > 0) || !(max > min)) return v;
  const places = Math.max(decimals(step), decimals(min));
  const round = (n: number) => Number(n.toFixed(places));
  const last = round(min + Math.floor((max - min) / step + 1e-9) * step);
  return Math.min(last, round(min + Math.round((v - min) / step) * step));
}

/** What a Slider's range is: its ends, its step, and with `steps`, the values it can take. */
export interface SliderRange {
  min: number;
  max: number;
  step: number;
  /** The values it can take, lowest first (from steps), or null: every step from min to max. */
  list: number[] | null;
}

/** A Slider's range from its props: `steps` when it has any, else min, max and step. */
export function sliderRange({ min = 0, max = 100, step = 1, steps }: { min?: number; max?: number; step?: number; steps?: readonly number[] | null }): SliderRange {
  const list = sliderSteps(steps);
  if (list) return { min: list[0], max: list[list.length - 1], step: 1, list };
  return { min, max: Math.max(min, max), step, list: null };
}

/** A value the slider can take, from any number: the nearest of its steps, or inside min to max. */
export function sliderValue(value: number | undefined, range: SliderRange): number {
  if (range.list) return range.list[sliderStepIndex(value, range.list)];
  return clampSliderValue(value, range.min, range.max);
}

/**
 * How far along the track a value sits, 0 to 1. With steps they sit evenly along it, whatever their values (a value
 * between two of them, a mark's, sits between their places); else by its value, from min to max.
 */
export function sliderPlace(value: number, range: SliderRange): number {
  const { list } = range;
  if (!list) return sliderAt(value, range.min, range.max);
  if (list.length < 2) return 0;
  if (value <= list[0]) return 0;
  if (value >= list[list.length - 1]) return 1;
  const i = list.findIndex((v) => v >= value);
  const [a, z] = [list[i - 1], list[i]];
  return (i - 1 + (value - a) / (z - a)) / (list.length - 1);
}

/** What the browser's range input holds for a value: its place in the list with steps (0, 1, 2…), else the value. */
export function sliderInputValue(value: number, range: SliderRange): number {
  return range.list ? sliderStepIndex(value, range.list) : value;
}

/** The value for what the range input holds: the step at that place, or the number itself. */
export function sliderFromInput(input: number, range: SliderRange): number {
  if (!range.list) return input;
  return range.list[Math.min(range.list.length - 1, Math.max(0, Math.round(input)))];
}

/** How far Page Up and Page Down move: ten steps (ten values of a list), as the docs say, inside the ends. */
export const SLIDER_PAGE = 10;

/** The value `by` steps from `value` (an arrow: 1 or -1; Page Up and Down: 10 or -10), inside the ends. */
export function sliderStep(value: number, by: number, range: SliderRange): number {
  const { list } = range;
  if (list) return list[Math.min(list.length - 1, Math.max(0, sliderStepIndex(value, list) + by))];
  return sliderOnStep(value + by * range.step, range.min, range.max, range.step);
}

/** The value at a place along the track, 0 to 1 (a press, a drag): the nearest step there. */
export function sliderAtPlace(place: number, range: SliderRange): number {
  const p = Math.min(1, Math.max(0, Number.isFinite(place) ? place : 0));
  if (range.list) return range.list[Math.round(p * (range.list.length - 1))];
  return sliderOnStep(range.min + p * (range.max - range.min), range.min, range.max, range.step);
}

/** A word under the track at a value: a mark. */
export interface SliderMark {
  /** Where it sits: a value on the slider (one of its steps, or between them). */
  value: number;
  /** Its words under the track: the number itself if you leave it out. */
  label?: string;
}

/** A mark as drawn: its value, words, place along the track (0 to 1), and whether it is the marked value. */
export interface SliderMarkDrawn {
  value: number;
  label: string;
  at: number;
  marked: boolean;
  /** At an end of the track: its words stay inside the slider's width there. */
  edge?: 'start' | 'end';
}

/**
 * The marks to draw under the track, in order along it: `marks` true is one at every value it can take (each of
 * steps, or each step from min to max); a list, those inside the range. The marked value is always one of them, drawn
 * in the accent (with its number for words when no mark has it).
 */
export function sliderMarks(marks: boolean | readonly SliderMark[] | undefined, range: SliderRange, marked?: number): SliderMarkDrawn[] {
  const given: SliderMark[] = marks === true
    ? (range.list ?? (() => {
      const out: number[] = [];
      // At most 1001 (0 to 100 in ones): past a few dozen, give a list.
      if (range.step > 0) for (let v = range.min; v <= range.max + 1e-9 && out.length <= 1000; v = sliderOnStep(v + range.step, range.min, Infinity, range.step)) out.push(v);
      return out;
    })()).map((value) => ({ value }))
    : Array.isArray(marks) ? marks.filter((m) => m && Number.isFinite(m.value)) : [];
  const inside = (v: number) => v >= range.min && v <= range.max;
  const drawn: SliderMarkDrawn[] = given.filter((m) => inside(m.value)).map((m) => ({ value: m.value, label: m.label ?? String(m.value), at: sliderPlace(m.value, range), marked: false }));
  if (marked !== undefined && Number.isFinite(marked) && inside(marked)) {
    const own = drawn.find((m) => m.value === marked);
    if (own) own.marked = true;
    else drawn.push({ value: marked, label: String(marked), at: sliderPlace(marked, range), marked: true });
  }
  return drawn
    .sort((a, b) => a.at - b.at)
    .map((m) => ({ ...m, ...(m.at <= 0 ? { edge: 'start' as const } : m.at >= 1 ? { edge: 'end' as const } : null) }));
}

/** What the marked value is called, read after it when the slider is on it, if you give it no name. */
export const SLIDER_MARKED_LABEL = 'the default';

/**
 * The value in words for screen readers: format's or the number, and on the marked value its name after it ("16 px,
 * the default").
 */
export function sliderValueText(value: number, format?: (value: number) => string, marked?: number, markedLabel: string = SLIDER_MARKED_LABEL): string {
  const words = sliderText(value, format);
  return marked !== undefined && value === marked && markedLabel ? `${words}, ${markedLabel}` : words;
}
