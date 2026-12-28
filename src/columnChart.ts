// ColumnChart's rules, shared by the React and the Respawn ColumnChart (no React here): the scale and its whole-number
// lines, the words for each column, which labels go under the columns, where a key moves the focus, and the pointer
// (the tooltip over a column, a finger's slide along them).
//
// For charts like "People per day". The chart rules it keeps: one series in one colour (the accent), so no
// legend; columns no wider than 24 with 4 round at the top and square on the baseline, 2 apart at the least; hairline
// lines at whole numbers; a few labels under the columns, never one on each; the number in words for every column (a
// screen reader, the tooltip) and every number in a table, so the tooltip only adds and never gates.
import { keyboardFocus } from './tooltip';
import { floatStart, floatShift } from './floatFit';

/** One column: its key (a day as YYYY-MM-DD, or any name) and its value (0 or more). */
export interface ColumnChartDatum {
  key: string;
  value: number;
}

/** How a key is written: under a column (axis), in the tooltip and the table (short), to a screen reader (full). */
export type ColumnChartKeyForm = 'axis' | 'short' | 'full';

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** True when every key is a day, YYYY-MM-DD. */
export const columnChartDays = (data: ColumnChartDatum[]): boolean => data.length > 0 && data.every((d) => DAY.test(d.key));

/** A key in words: days as dates in the reader's language ("Dec 3", "Wed, Dec 3", "Wednesday, December 3, 2026"), anything else as it is. */
export function columnChartKeyWords(key: string, form: ColumnChartKeyForm, lang: string): string {
  const m = key.match(DAY);
  if (!m) return key;
  const date = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  const opts: Intl.DateTimeFormatOptions = form === 'axis' ? { month: 'short', day: 'numeric' }
    : form === 'short' ? { weekday: 'short', month: 'short', day: 'numeric' }
      : { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' };
  return date.toLocaleDateString(lang, { ...opts, timeZone: 'UTC' });
}

/**
 * The scale: the top line and the lines under it, at whole steps of 1, 2 or 5 times a power of ten, four at most
 * above zero ([0, 1, 2] for a top of 2; [0, 5, 10, 15] for 14). Nothing but zeros: [0, 1].
 */
export function columnChartTicks(max: number): number[] {
  if (!(max > 0)) return [0, 1];
  const rough = max / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = Math.max(1, [1, 2, 5, 10].map((k) => k * power).find((s) => s >= rough) as number);
  const top = Math.ceil(max / step) * step;
  const out: number[] = [];
  for (let v = 0; v <= top + step / 2; v += step) out.push(Math.round(v));
  return out;
}

/** One column as both versions draw it. */
export interface ColumnChartColumn {
  key: string;
  value: number;
  /** Its height, a percentage of the plot ("40%"); a value above zero is never drawn under 2 (the CSS's min-height). */
  height: string;
  /** What a screen reader reads for it: "Wednesday, December 3, 2026: 2 people". */
  say: string;
  /** Its tooltip, the number first: "2 people · Wed, Dec 3". */
  tip: string;
  /** Its words in the table: "Wed, Dec 3". */
  short: string;
  /** Its value as a number in the reader's language, for the table: "1,204". */
  figure: string;
  /** The tab stop (one for the chart). */
  focus: boolean;
}

/** A label under the columns: which column it is under, its words, and how it is lined up (the ends stay inside). */
export interface ColumnChartAxisLabel {
  index: number;
  text: string;
  align: 'start' | 'center' | 'end';
}

export interface ColumnChartModel {
  columns: ColumnChartColumn[];
  ticks: { value: number; text: string; at: string }[];
  axis: ColumnChartAxisLabel[];
  /** How wide the numbers on the left need to be, in ch (the longest one). */
  gutter: number;
}

export interface ColumnChartModelInput {
  data: ColumnChartDatum[];
  lang: string;
  focus: number;
  valueLabel?: (value: number) => string;
  keyLabel?: (key: string, form: ColumnChartKeyForm) => string;
}

/** Up to 7 columns each gets its label; more, the first, the middle and the last. */
export const columnChartAxisIndexes = (n: number): number[] => {
  if (n <= 0) return [];
  if (n <= 7) return Array.from({ length: n }, (_, i) => i);
  return [0, Math.floor((n - 1) / 2), n - 1];
};

const pct = (v: number) => `${Math.round(v * 10000) / 100}%`;

export function columnChartModel({ data, lang, focus, valueLabel, keyLabel }: ColumnChartModelInput): ColumnChartModel {
  const number = (v: number) => v.toLocaleString(lang);
  const words = valueLabel || number;
  const key = (k: string, form: ColumnChartKeyForm) => (keyLabel ? keyLabel(k, form) : columnChartKeyWords(k, form, lang));
  const values = data.map((d) => (Number.isFinite(d.value) && d.value > 0 ? d.value : 0));
  const ticks = columnChartTicks(Math.max(0, ...values));
  const top = ticks[ticks.length - 1];
  const stop = Math.min(Math.max(0, Math.round(focus) || 0), data.length - 1);
  const n = data.length;
  return {
    columns: data.map((d, i) => ({
      key: d.key,
      value: values[i],
      height: pct(values[i] / top),
      say: `${key(d.key, 'full')}: ${words(values[i])}`,
      tip: `${words(values[i])} · ${key(d.key, 'short')}`,
      short: key(d.key, 'short'),
      figure: number(values[i]),
      focus: i === stop,
    })),
    ticks: ticks.map((v) => ({ value: v, text: number(v), at: pct(v / top) })),
    axis: columnChartAxisIndexes(n).map((i) => ({
      index: i,
      text: key(data[i].key, 'axis'),
      align: n > 7 ? (i === 0 ? 'start' : i === n - 1 ? 'end' : 'center') : 'center',
    })),
    gutter: Math.max(...ticks.map((v) => number(v).length)),
  };
}

/** Where a key moves the focus from column `at` of `n`: ← → by one, Home and End to the ends; null for any other key. */
export function columnChartKey(key: string, at: number, n: number): number | null {
  if (key === 'ArrowLeft') return Math.max(0, at - 1);
  if (key === 'ArrowRight') return Math.min(n - 1, at + 1);
  if (key === 'Home') return 0;
  if (key === 'End') return n - 1;
  return null;
}

export interface ColumnChartPointer {
  /** Show the tooltip over the column with this key. */
  show: (key: string) => void;
  hide: () => void;
  detach: () => void;
}

const live = new WeakMap<HTMLElement, ColumnChartPointer>();

/** The pointer code on a chart's root, once it is on the page (Respawn's update() looks it up on the new element). */
export const columnChartPointerOf = (root: Element | null): ColumnChartPointer | undefined => (root ? live.get(root as HTMLElement) : undefined);

/**
 * The tooltip, one for the chart, over the column under a mouse or a pen, or the column with keyboard focus; a finger
 * pressing shows it over the column under it and a sideways slide moves it along the columns. Esc hides it, and it
 * stays hidden until the pointer moves (1.4.13); the pointer can move onto it. Each column's box is the whole height
 * of the plot, so the target is bigger than what is drawn.
 */
export function columnChartPointer(root: HTMLElement, parts: { cls?: string; mark?: string } = {}): ColumnChartPointer {
  // LineChart is a ColumnChart drawn as a line: its own class, and its dot where the column's bar is.
  const { cls = 'column-chart', mark = `${cls}-bar` } = parts;
  const old = live.get(root);
  if (old) old.detach();
  const tip = root.querySelector<HTMLElement>(`.${cls}-tip`);
  const bubble = tip && tip.querySelector<HTMLElement>('.tooltip-bubble');
  const colAt = (target: EventTarget | null) => {
    const el = target instanceof Element ? target.closest<HTMLElement>(`.${cls}-col`) : null;
    return el && root.contains(el) ? el : null;
  };
  let shown: HTMLElement | null = null;
  let pressing = false;
  let at = { x: -1, y: -1 };
  let quiet: { x: number; y: number } | null = null;

  const esc = (event: KeyboardEvent) => {
    if (!root.isConnected) { document.removeEventListener('keydown', esc); return; }
    if (event.key === 'Escape' && shown) { quiet = at; hide(); }
  };
  function hide() {
    shown = null;
    root.querySelectorAll(`.${cls}-col[data-active]`).forEach((c) => c.removeAttribute('data-active'));
    if (tip) tip.dataset.open = 'false';
    document.removeEventListener('keydown', esc);
  }
  // tooltip="pointer" (data-tooltip on the root): under a mouse or a pen the tooltip goes with the pointer, beside
  // it, and its number is on a line of its own. With the keyboard, and under a finger, it is over the column as before.
  const follows = () => root.dataset.tooltip === 'pointer';
  function place(x: number, y: number) {
    if (!tip || !bubble) return;
    const box = root.getBoundingClientRect();
    const width = bubble.offsetWidth;
    const view = document.documentElement.clientWidth || window.innerWidth;
    const left = Math.max(8, Math.min(x + 14, view - width - 8));
    tip.style.left = `${Math.round(left - box.left)}px`;
    tip.style.top = `${Math.round(Math.max(bubble.offsetHeight + 16, y - 4) - box.top)}px`;
  }
  function showCol(col: HTMLElement, point?: { x: number; y: number }) {
    if (!tip || !bubble) return;
    if (shown && shown !== col) shown.removeAttribute('data-active');
    shown = col;
    col.setAttribute('data-active', 'true');
    const words = col.dataset.tip || '';
    if (follows()) {
      // "7 visits · 4 PM – 5 PM": the first part on its own line, the rest under it.
      const cut = words.indexOf(' · ');
      const first = document.createElement('strong');
      first.textContent = cut < 0 ? words : words.slice(0, cut);
      const rest = document.createElement('span');
      rest.textContent = cut < 0 ? '' : words.slice(cut + 3);
      bubble.replaceChildren(first, ...(cut < 0 ? [] : [rest]));
    } else {
      bubble.textContent = words;
    }
    if (point && follows()) {
      place(point.x, point.y);
      tip.dataset.open = 'true';
      document.addEventListener('keydown', esc);
      return;
    }
    const box = root.getBoundingClientRect();
    const bar = (col.querySelector(`.${mark}`) || col).getBoundingClientRect();
    const plot = col.getBoundingClientRect();
    // Centred over the column, kept 8 inside the window (every floating part's shift, src/floatFit.ts); its foot at the top of the bar (or the baseline for a zero).
    const width = bubble.offsetWidth;
    const view = document.documentElement.clientWidth || window.innerWidth;
    const start = floatStart(plot.left, plot.right, width, 'center');
    const left = start + floatShift(start, width, view);
    tip.style.left = `${Math.round(left - box.left)}px`;
    tip.style.top = `${Math.round((bar.height > 0 ? bar.top : plot.bottom) - box.top)}px`;
    tip.dataset.open = 'true';
    document.addEventListener('keydown', esc);
  }

  const over = (event: PointerEvent) => {
    if (event.pointerType === 'touch' || pressing) return;
    if (quiet && Math.abs(event.clientX - quiet.x) < 2 && Math.abs(event.clientY - quiet.y) < 2) return;
    quiet = null;
    const col = colAt(event.target);
    if (col) { if (col !== shown) showCol(col, { x: event.clientX, y: event.clientY }); return; }
    if (tip && tip.contains(event.target as Node)) return;
    if (!root.contains(document.activeElement) || !keyboardFocus(document.activeElement)) hide();
  };
  const leave = (event: PointerEvent) => {
    if (pressing || event.pointerType === 'touch') return;
    const focused = colAt(document.activeElement);
    if (focused && keyboardFocus(focused)) showCol(focused); else hide();
  };
  const down = (event: PointerEvent) => {
    if (event.pointerType !== 'touch') return;
    const col = colAt(event.target);
    if (!col) return;
    pressing = true;
    try { root.setPointerCapture(event.pointerId); } catch (e) { /* no capture: the column's own events */ }
    showCol(col);
  };
  const move = (event: PointerEvent) => {
    if (event.pointerType !== 'touch') at = { x: event.clientX, y: event.clientY };
    if (!pressing) {
      if (event.pointerType !== 'touch' && shown && follows() && !quiet && colAt(event.target) === shown) place(event.clientX, event.clientY);
      return;
    }
    const col = colAt(document.elementFromPoint(event.clientX, event.clientY));
    if (col && col !== shown) showCol(col);
  };
  // A finger lifting leaves the tooltip over its column; a press anywhere else on the page hides it.
  const up = () => { pressing = false; };
  const away = (event: PointerEvent) => {
    if (!root.isConnected) { document.removeEventListener('pointerdown', away); return; }
    if (shown && !root.contains(event.target as Node)) hide();
  };
  const focusin = (event: FocusEvent) => {
    const col = colAt(event.target);
    if (col && keyboardFocus(col)) showCol(col);
  };
  // The focus leaving the columns (out of the chart, or on to the table's summary) takes the tooltip with it.
  const focusout = (event: FocusEvent) => {
    if (!colAt(event.relatedTarget)) hide();
  };

  root.addEventListener('pointerover', over);
  root.addEventListener('pointerleave', leave);
  root.addEventListener('pointerdown', down);
  root.addEventListener('pointermove', move);
  root.addEventListener('pointerup', up);
  root.addEventListener('pointercancel', up);
  root.addEventListener('focusin', focusin);
  root.addEventListener('focusout', focusout);
  document.addEventListener('pointerdown', away);

  const api: ColumnChartPointer = {
    show: (key) => {
      const col = [...root.querySelectorAll<HTMLElement>(`.${cls}-col`)].find((c) => c.dataset.key === key);
      if (col) showCol(col);
    },
    hide,
    detach: () => {
      hide();
      root.removeEventListener('pointerover', over);
      root.removeEventListener('pointerleave', leave);
      root.removeEventListener('pointerdown', down);
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerup', up);
      root.removeEventListener('pointercancel', up);
      root.removeEventListener('focusin', focusin);
      root.removeEventListener('focusout', focusout);
      document.removeEventListener('pointerdown', away);
      live.delete(root);
    },
  };
  live.set(root, api);
  return api;
}
