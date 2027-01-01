// COPIED by native/build.mjs from NURVUS's src/components/Calendar/month.ts, as it is. Do not edit: change src/components/Calendar/month.ts, then `npm run copy` in native/.
// Calendar's days: the date math of DateField's calendar (calendar.ts), for a month laid out in a page
// instead of one that pops up from a field. Plain functions: no DOM, no React and no imports, so the React and the
// Respawn Calendar share it, and FieldRun copies it by machine (it type-checks under noUncheckedIndexedAccess).
//
// A day is a date, not a moment: { y, m, d } with m from 1, written YYYY-MM-DD and formatted in UTC, where it was
// made, so it is the same day wherever it is read.

export type Day = { y: number; m: number; d: number };
export type CalendarView = 'month' | 'week';

const pad = (n: number) => String(n).padStart(2, '0');
export const toYmd = ({ y, m, d }: Day) => `${String(y).padStart(4, '0')}-${pad(m)}-${pad(d)}`;
const utc = ({ y, m, d }: Day) => new Date(Date.UTC(y, m - 1, d));
const ofUtc = (t: Date): Day => ({ y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() });
export const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();
export const plusDays = (x: Day, n: number): Day => { const t = utc(x); t.setUTCDate(t.getUTCDate() + n); return ofUtc(t); };
/** The same day in another month, or that month's last if it is shorter (31 January, a month on: 28 February). */
export const plusMonths = (x: Day, n: number): Day => {
  const k = x.y * 12 + x.m - 1 + n;
  const y = Math.floor(k / 12);
  const m = k - y * 12 + 1;
  return { y, m, d: Math.min(x.d, daysIn(y, m)) };
};
export const sameDay = (a: Day | null, b: Day | null) => !!a && !!b && a.y === b.y && a.m === b.m && a.d === b.d;
export const sameMonth = (a: Day, b: Day) => a.y === b.y && a.m === b.m;

/** A day from YYYY-MM-DD (or the first of the month from YYYY-MM), or null for anything else. */
export function parseDay(text: string | null | undefined): Day | null {
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(text ?? '');
  if (!m) return null;
  const day = { y: Number(m[1]), m: Number(m[2]), d: m[3] ? Number(m[3]) : 1 };
  return day.m >= 1 && day.m <= 12 && day.d >= 1 && day.d <= daysIn(day.y, day.m) ? day : null;
}

/** Today where the reader is: the local date, not UTC's. */
export const todayOf = (now: Date = new Date()): Day => ({ y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() });

/** The reader's first day of the week (0 Sunday … 6 Saturday): Sunday in the US, Monday in most of Europe. */
export function weekStart(locale: string): number {
  try {
    const l = new Intl.Locale(locale) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } };
    const info = typeof l.getWeekInfo === 'function' ? l.getWeekInfo() : l.weekInfo;
    if (info) return info.firstDay % 7;
  } catch {
    // An older browser or engine: Sunday.
  }
  return 0;
}

export const formatDay = (locale: string, options: Intl.DateTimeFormatOptions, day: Day) => new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(utc(day));

/** The days of the week from the reader's first, as the head of the grid: a short name shown, the long one read. */
export function weekdays(locale: string, firstDay: number): { short: string; long: string }[] {
  // 4 January 1970 was a Sunday.
  return Array.from({ length: 7 }, (_, i) => {
    const day: Day = { y: 1970, m: 1, d: 4 + ((firstDay + i) % 7) };
    return { short: formatDay(locale, { weekday: 'short' }, day), long: formatDay(locale, { weekday: 'long' }, day) };
  });
}

const startOfWeek = (x: Day, firstDay: number) => plusDays(x, -((utc(x).getUTCDay() - firstDay + 7) % 7));

/**
 * The weeks to draw, each seven days or null for a blank. month: the weeks the day's month touches, blank outside
 * it: four, five or six, so no row is empty (always six would keep its height but leave blank rows). week: the one
 * week that holds the day, whichever months its days
 * are in.
 */
export function weeksOf(focus: Day, view: CalendarView, firstDay: number): (Day | null)[][] {
  if (view === 'week') {
    const start = startOfWeek(focus, firstDay);
    return [Array.from({ length: 7 }, (_, i) => plusDays(start, i))];
  }
  const first: Day = { y: focus.y, m: focus.m, d: 1 };
  const lead = (utc(first).getUTCDay() - firstDay + 7) % 7;
  const count = daysIn(first.y, first.m);
  return Array.from({ length: Math.ceil((lead + count) / 7) }, (_, week) => Array.from({ length: 7 }, (_, i) => {
    const d = week * 7 + i - lead + 1;
    return d < 1 || d > count ? null : { ...first, d };
  }));
}

/**
 * Where a key moves the focused day (the grid keys of the WAI-ARIA date picker): the arrows by a day or a week,
 * Home and End to the week's ends, Page Up and Down by a month (with Shift, a year). Null for any other key.
 */
export function dayForKey(key: string, shift: boolean, focus: Day, firstDay: number): Day | null {
  switch (key) {
    case 'ArrowLeft': return plusDays(focus, -1);
    case 'ArrowRight': return plusDays(focus, 1);
    case 'ArrowUp': return plusDays(focus, -7);
    case 'ArrowDown': return plusDays(focus, 7);
    case 'Home': return startOfWeek(focus, firstDay);
    case 'End': return plusDays(startOfWeek(focus, firstDay), 6);
    case 'PageUp': return plusMonths(focus, shift ? -12 : -1);
    case 'PageDown': return plusMonths(focus, shift ? 12 : 1);
    default: return null;
  }
}

/**
 * The narrowest calendar a month fits in: seven days of a finger's 44 (Button's fingerTarget) and the grid's left line,
 * 309, so a phone that fits it shows the whole month, not a week. The docs'
 * calendar on a 393 phone is 311 wide, days of 44.3; on a 375 one 293 and on a 360 one 278, where a month's days would
 * be under 44, so those draw the week, as a phone did before. A week's days are a seventh of the width too (39.6 at
 * 278): fewer rows, not wider days.
 */
export const MONTH_MIN = 7 * 44 + 1;

/**
 * The view that fits a calendar `width` wide: the month wherever seven days of 44 fit (MONTH_MIN), else the week. A width
 * not known yet (none, or 0: not on the page, or on a server) is the month.
 */
export const viewFits = (width: number | null | undefined): CalendarView => (!width || width >= MONTH_MIN ? 'month' : 'week');

/** Where the month (or week) buttons go: a month, or in the week view a week. */
export const stepFrom = (focus: Day, view: CalendarView, n: -1 | 1): Day => (view === 'week' ? plusDays(focus, 7 * n) : plusMonths(focus, n));

/** A day's name for a screen reader, with what is marked on it: "Tuesday, December 8, 2026, 2 runs due". */
export const dayLabel = (locale: string, day: Day, mark?: string) => {
  const name = formatDay(locale, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }, day);
  return mark ? `${name}, ${mark}` : name;
};

// Several months side by side (`months`: 2 or 3). The view is its first month; the focused day is always in one of
// the months on show.

/** How many months the calendar draws side by side. */
export type CalendarMonths = 1 | 2 | 3;

/** `months` as it is drawn: 2 or 3, and 1 for anything else. */
export const monthsOf = (months: number | null | undefined): CalendarMonths => (months === 2 || months === 3 ? months : 1);

/** Between two months side by side, and between two rows of them once they wrap: 24, a spacing step. */
export const MONTHS_GAP = 24;

/** The first of a day's month. */
export const firstOf = (x: Day): Day => ({ y: x.y, m: x.m, d: 1 });

/** How many months on from `a`'s month `b`'s is: 0 in the same month, negative before it. */
export const monthsBetween = (a: Day, b: Day) => (b.y - a.y) * 12 + b.m - a.m;

/** The months on show, as the first of each: `start`'s month, then the next one or two. */
export const monthsFrom = (start: Day, months: number): Day[] => Array.from({ length: months }, (_, i) => plusMonths(firstOf(start), i));

/** Whether a day is in one of the months on show. */
export const monthShown = (start: Day, months: number, day: Day) => {
  const k = monthsBetween(start, day);
  return k >= 0 && k < months;
};

/**
 * The first month to show once the focused day is `day`: the same one while the day is in a month on show; else the
 * view moves only as far as it must, so the day's month is the first (a day before them) or the last (a day after).
 * An arrow past the last day on show so moves the view one month, as it does with one month.
 */
export const viewStartFor = (start: Day, months: number, day: Day): Day => {
  const k = monthsBetween(start, day);
  if (k < 0) return firstOf(day);
  return k >= months ? plusMonths(firstOf(day), 1 - months) : firstOf(start);
};

/**
 * The first month to show after the focused day went from `from` to `to`. `turn` (the two buttons, Page Up and Down):
 * the months turn with the day, as many as it moved, so it stays in the column it was in. Otherwise (an arrow, Home,
 * End, a click) the view stays wherever the day is still on show: viewStartFor.
 */
export const viewAfter = (start: Day, months: number, from: Day, to: Day, turn: boolean): Day => (
  viewStartFor(turn ? plusMonths(firstOf(start), monthsBetween(from, to)) : start, months, to)
);

/** The keys that turn the months (with the two buttons): Page Up and Page Down. */
export const turnsMonths = (key: string) => key === 'PageUp' || key === 'PageDown';

/**
 * The months on show, named in the reader's language: "December 2026" for one; for several the range as the language
 * writes it ("January – March 2027", "December 2026 – February 2027"), from Intl's own formatRange. An engine without
 * it gets the first and the last name with a dash between.
 */
export function monthsLabel(locale: string, start: Day, months: number): string {
  const format = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }) as Intl.DateTimeFormat & { formatRange?: (from: Date, to: Date) => string };
  const first = utc(firstOf(start));
  if (months <= 1) return format.format(first);
  const last = utc(plusMonths(firstOf(start), months - 1));
  return typeof format.formatRange === 'function' ? format.formatRange(first, last) : `${format.format(first)} – ${format.format(last)}`;
}
