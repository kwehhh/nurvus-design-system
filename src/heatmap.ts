// Heatmap's rules, shared by the React and the Respawn Heatmap (no React here): which months and days it draws, how
// dark each day is, what each day is called, where a key moves the focus, and what the pointer does (the tooltip, a
// press, a slide). The date math is Calendar's (month.ts), so the two read a day the same way.
//
// John, 15 Dec 2026, of FieldRun's "How busy the next three months are": "this is really helpful.. document on NURVUS
// also.. reminds me on GITHUB and it was really helpful as well.." (GitHub's contribution graph).
import {
  Day, dayForKey, daysIn, formatDay, parseDay, plusMonths, sameDay, toYmd, todayOf, weekdays, weeksOf,
} from './components/Calendar/month';
import { keyboardFocus } from './tooltip';

/** What falls on a day, as Calendar's marks: a count, its tone, and its words. */
export interface HeatmapMark {
  /** How many things fall on the day: it picks the day's shade. */
  count: number;
  /** danger: one of them is overdue (a red ring). neutral, or left out: no ring. Red means overdue, and only that. */
  tone?: 'neutral' | 'danger';
  /** What the count means, read after the day's name and shown in its tooltip ("3 runs due, 1 overdue"). The bare number without it. */
  label?: string;
}

/** The words of the key under the months, in the page's words; it shows each mark as the months draw it. */
export interface HeatmapLegend {
  /** A word for each shade, from none up: one more than `steps` ("None", "1", "2", "3–4", "5 or more", the default). */
  steps?: string[];
  /** The red ring: one of the day's is overdue ("Has one overdue"). Leave it out where nothing is ever overdue. */
  danger?: string;
  /** Today's ring. "Today" if you leave it out. */
  today?: string;
  /** The chosen day's dot. Not in the key unless you give its words. */
  selected?: string;
}

/** How many things a day needs for each shade, lightest first: none, 1, 2, 3–4, 5 or more (GitHub's four, and FieldRun's). */
export const HEATMAP_STEPS = [1, 2, 3, 5];

/** The months on show: `count` months from the one `month` is in (today's if left out). */
export function heatmapMonths(month: string | null | undefined, count: number, now: Day): Day[] {
  const start = parseDay(month) ?? now;
  const first: Day = { y: start.y, m: start.m, d: 1 };
  return Array.from({ length: Math.max(1, Math.floor(count) || 1) }, (_, i) => plusMonths(first, i));
}

/** The first and last day on show. */
export const heatmapRange = (months: Day[]): [Day, Day] => {
  const last = months[months.length - 1] as Day;
  return [months[0] as Day, { ...last, d: daysIn(last.y, last.m) }];
};

const inRange = (day: Day | null, [first, last]: [Day, Day]) => !!day && toYmd(day) >= toYmd(first) && toYmd(day) <= toYmd(last);

/** The day that holds the one tab stop: the one moved to, else the chosen one, else today, else the first day on show. */
export function heatmapFocus(moved: string | null | undefined, chosen: string | null | undefined, now: Day, range: [Day, Day]): Day {
  const pick = [parseDay(moved), parseDay(chosen), now].find((d) => inRange(d, range));
  return pick ?? range[0];
}

/** Up to four thresholds, lowest first (anything else is put in order and cut to four). */
export const heatmapSteps = (steps: number[] | undefined): number[] => {
  const list = (steps && steps.length ? steps : HEATMAP_STEPS).filter((n) => Number.isFinite(n) && n > 0);
  return [...new Set(list)].sort((a, b) => a - b).slice(0, 4);
};

/**
 * A day's shade, 0 (none) to 4 (the darkest in a light theme, the brightest in a dark one). With four steps, one
 * each; with fewer, spread over the four so the darkest is always the most: two are 1 and 4, three 1, 3 and 4, one 3.
 */
export function heatmapShade(count: number, steps: number[]): number {
  let i = 0;
  steps.forEach((min, k) => { if (count >= min) i = k + 1; });
  return heatmapStepShade(i, steps.length);
}

/** The shade of the i-th of n steps (1 up; 0 is none): what the key draws beside each step's words. */
export const heatmapStepShade = (i: number, n: number): number => {
  if (i <= 0) return 0;
  return n === 1 ? 3 : Math.round(1 + ((i - 1) * 3) / (n - 1));
};

/** The key's words for each shade, from none up: "None", "1", "2", "3–4", "5 or more". */
export function heatmapStepWords(steps: number[]): string[] {
  return ['None', ...steps.map((min, i) => {
    const next = steps[i + 1];
    if (next === undefined) return `${min} or more`;
    return next - 1 === min ? String(min) : `${min}–${next - 1}`;
  })];
}

/** One drawn day: its date, shade, marks and words. */
export interface HeatmapCell {
  ymd: string;
  shade: number;
  danger: boolean;
  today: boolean;
  selected: boolean;
  focus: boolean;
  /** Its name for a screen reader: "Wednesday, December 17, 2026: 3 runs due, 1 overdue". */
  label: string;
  /** Its tooltip, the count first: "3 runs due, 1 overdue · Wed, Dec 17". */
  tip: string;
}

/** One drawn month: its names, its total, and its weeks (null for a day outside it). */
export interface HeatmapMonth {
  ymd: string;
  long: string;
  short: string;
  /** Its grid's name: "December 2026". */
  name: string;
  count: number;
  weeks: (HeatmapCell | null)[][];
}

export interface HeatmapModelInput {
  months: Day[];
  marks: Record<string, HeatmapMark>;
  steps: number[];
  now: Day;
  chosen: Day | null;
  focus: Day;
  lang: string;
  firstDay: number;
  emptyLabel?: string;
}

/** Everything both versions draw, worked out once. */
export function heatmapModel({ months, marks, steps, now, chosen, focus, lang, firstDay, emptyLabel }: HeatmapModelInput): HeatmapMonth[] {
  return months.map((first) => {
    let count = 0;
    const weeks = weeksOf(first, 'month', firstDay).map((week) => week.map((day) => {
      if (!day) return null;
      const ymd = toYmd(day);
      const mark = marks[ymd];
      const n = mark && mark.count > 0 ? mark.count : 0;
      count += n;
      const words = n ? (mark && mark.label) || String(n) : emptyLabel;
      const name = formatDay(lang, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }, day);
      const short = formatDay(lang, { weekday: 'short', month: 'short', day: 'numeric' }, day);
      return {
        ymd,
        shade: heatmapShade(n, steps),
        danger: n > 0 && !!mark && mark.tone === 'danger',
        today: sameDay(day, now),
        selected: sameDay(day, chosen),
        focus: sameDay(day, focus),
        label: words ? `${name}: ${words}` : name,
        tip: words ? `${words} · ${short}` : short,
      };
    }));
    return {
      ymd: toYmd(first).slice(0, 7),
      long: formatDay(lang, { month: 'long' }, first),
      short: formatDay(lang, { month: 'short' }, first),
      name: formatDay(lang, { month: 'long', year: 'numeric' }, first),
      count,
      weeks,
    };
  });
}

/** The column heads: the narrow name shown ("W"), the long one read ("Wednesday"). */
export const heatmapWeekdays = (lang: string, firstDay: number) => {
  const narrow = weekdays(lang, firstDay);
  return narrow.map((w, i) => ({ long: w.long, narrow: formatDay(lang, { weekday: 'narrow' }, { y: 1970, m: 1, d: 4 + ((firstDay + i) % 7) }) }));
};

/**
 * Where a key moves the focused day: Calendar's keys (the arrows by a day or a week, Home and End to the week's ends,
 * Page Up and Down by a month, with Shift a year), kept to the months on show. 'choose' for Enter and Space; 'stay'
 * for a move past the first or last day (the key is still the heatmap's: the page does not scroll); null for any other key.
 */
export function heatmapKey(key: string, shift: boolean, focus: Day, firstDay: number, range: [Day, Day]): Day | 'choose' | 'stay' | null {
  if (key === 'Enter' || key === ' ') return 'choose';
  const next = dayForKey(key, shift, focus, firstDay);
  if (!next) return null;
  return inRange(next, range) ? next : 'stay';
}

export { parseDay, todayOf, toYmd };

/** What a heatmap's pointer does, once it is on the page: what the controller is told, and what it can be asked. */
export interface HeatmapPointer {
  /** Show the tooltip over this day (YYYY-MM-DD), as a press leaves it. */
  show: (day: string) => void;
  hide: () => void;
  /** Stops listening. */
  detach: () => void;
}

const live = new WeakMap<HTMLElement, HeatmapPointer>();

/** The pointer of a heatmap on the page (Respawn asks it to show the tooltip again after a rebuild). */
export const heatmapPointerOf = (root: Element | null): HeatmapPointer | undefined => (root ? live.get(root as HTMLElement) : undefined);

/**
 * The tooltip and the pointer, on a heatmap's element (the same for React and Respawn). The tooltip is NURVUS's
 * Tooltip bubble, one for the whole heatmap: it says the day under the pointer, or the focused day when the focus came
 * from the keyboard, above it and kept inside the window. It meets 1.4.13: Esc hides it without moving the focus, the
 * pointer can move onto it, and it stays until the pointer or the focus leaves.
 *
 * A press shows the day under it; sliding along the days (left or right: up and down still scroll the page) moves to
 * the one under the finger; letting go chooses it, and the tooltip stays over it. A click (or a screen reader's)
 * chooses the day it is on. `choose` gets the day, YYYY-MM-DD.
 */
export function heatmapPointer(root: HTMLElement, choose: (day: string) => void): HeatmapPointer {
  const tip = root.querySelector<HTMLElement>('.heatmap-tip');
  const bubble = tip && tip.querySelector<HTMLElement>('.tooltip-bubble');
  const cellAt = (target: EventTarget | null) => {
    const el = target instanceof Element ? target.closest<HTMLElement>('td[data-day]') : null;
    return el && root.contains(el) ? el : null;
  };
  let shown: HTMLElement | null = null;
  let pressed: HTMLElement | null = null;
  // When a press last chose a day: the click that follows it (if one does) is the same press.
  let pressedAt = 0;
  // Where the pointer was (a mouse or a pen), and where it was when Esc hid the tooltip: the day the hidden bubble
  // uncovers is not shown again until the pointer moves (1.4.13: dismissed stays dismissed).
  let at = { x: -1, y: -1 };
  let quiet: { x: number; y: number } | null = null;

  const esc = (event: KeyboardEvent) => {
    if (!root.isConnected) { document.removeEventListener('keydown', esc); return; }
    if (event.key === 'Escape') { quiet = at; hide(); }
  };
  function hide() {
    shown = null;
    if (tip) tip.dataset.open = 'false';
    document.removeEventListener('keydown', esc);
  }
  function showCell(cell: HTMLElement) {
    if (!tip || !bubble) return;
    shown = cell;
    bubble.textContent = cell.dataset.tip || cell.getAttribute('aria-label') || '';
    const box = root.getBoundingClientRect();
    const at = cell.getBoundingClientRect();
    // Centred over the day, then kept 8 inside the window: the bubble starts where the tooltip is put (data-align="start").
    const width = bubble.offsetWidth;
    const view = document.documentElement.clientWidth || window.innerWidth;
    const left = Math.max(8, Math.min(at.left + at.width / 2 - width / 2, view - 8 - width));
    tip.style.left = `${Math.round(left - box.left)}px`;
    tip.style.top = `${Math.round(at.top - box.top)}px`;
    tip.dataset.open = 'true';
    document.addEventListener('keydown', esc);
  }

  const over = (event: PointerEvent) => {
    if (event.pointerType === 'touch' || pressed) return;
    if (quiet && Math.abs(event.clientX - quiet.x) < 2 && Math.abs(event.clientY - quiet.y) < 2) return;
    quiet = null;
    const cell = cellAt(event.target);
    if (cell) { if (cell !== shown) showCell(cell); return; }
    // On the tooltip itself it stays (1.4.13: the pointer can move onto it); anywhere else in the heatmap it goes.
    if (tip && tip.contains(event.target as Node)) return;
    if (!root.contains(document.activeElement) || !keyboardFocus(document.activeElement)) hide();
  };
  // A finger lifting leaves the tooltip over the day it chose; only a mouse or a pen leaving hides it.
  const leave = (event: PointerEvent) => {
    if (pressed || event.pointerType === 'touch') return;
    const focused = cellAt(document.activeElement);
    if (focused && keyboardFocus(focused)) showCell(focused); else hide();
  };
  const down = (event: PointerEvent) => {
    if (event.button !== 0) return;
    const cell = cellAt(event.target);
    if (!cell) return;
    pressed = cell;
    // The rest of the press comes here, wherever it goes (and the finger's sideways slide is the heatmap's).
    try { root.setPointerCapture(event.pointerId); } catch (e) { /* an engine without capture: the cell's own events */ }
    showCell(cell);
  };
  const move = (event: PointerEvent) => {
    if (event.pointerType !== 'touch') at = { x: event.clientX, y: event.clientY };
    if (!pressed) return;
    const cell = cellAt(document.elementFromPoint(event.clientX, event.clientY));
    if (cell && cell !== shown) showCell(cell);
  };
  // Letting go chooses the day under the pointer (the one pressed, or the one slid to).
  const up = () => {
    if (!pressed) return;
    const end = shown || pressed;
    pressed = null;
    pressedAt = Date.now();
    choose(end.dataset.day as string);
  };
  const cancel = () => { pressed = null; hide(); };
  // A click with no press before it (the keyboard's, a screen reader's) chooses the day it is on.
  const click = (event: MouseEvent) => {
    if (Date.now() - pressedAt < 600) return;
    const cell = cellAt(event.target);
    if (cell) choose(cell.dataset.day as string);
  };
  const focusin = (event: FocusEvent) => {
    const cell = cellAt(event.target);
    if (cell && keyboardFocus(cell)) showCell(cell);
  };
  const focusout = (event: FocusEvent) => {
    if (!root.contains(event.relatedTarget as Node)) hide();
  };

  root.addEventListener('pointerover', over);
  root.addEventListener('pointerleave', leave);
  root.addEventListener('pointerdown', down);
  root.addEventListener('pointermove', move);
  root.addEventListener('pointerup', up);
  root.addEventListener('pointercancel', cancel);
  root.addEventListener('click', click);
  root.addEventListener('focusin', focusin);
  root.addEventListener('focusout', focusout);

  const api: HeatmapPointer = {
    show: (day) => { const cell = root.querySelector<HTMLElement>(`td[data-day="${day}"]`); if (cell) showCell(cell); },
    hide,
    detach: () => {
      hide();
      root.removeEventListener('pointerover', over);
      root.removeEventListener('pointerleave', leave);
      root.removeEventListener('pointerdown', down);
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerup', up);
      root.removeEventListener('pointercancel', cancel);
      root.removeEventListener('click', click);
      root.removeEventListener('focusin', focusin);
      root.removeEventListener('focusout', focusout);
      live.delete(root);
    },
  };
  live.set(root, api);
  return api;
}
