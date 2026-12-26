// COPIED by native/build.mjs from NURVUS's src/timeline.ts, as it is. Do not edit: change src/timeline.ts, then `npm run copy` in native/.
// Timeline's dates, shared by the React and the Respawn Timeline (no React here): when an entry
// happened in words ("2 days ago"), and the exact date for its <time>.

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
const MONTH = 30 * DAY;
const YEAR = 365 * DAY;

/** A Date, a timestamp in ms, or a date string. */
export type TimelineDate = Date | number | string;

/** The moment, or null when it is words that are not a date ("Last week"): those are shown as they are. */
export function toDate(date: TimelineDate): Date | null {
  const d = date instanceof Date ? date : new Date(date);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** "just now", "5 minutes ago", "yesterday", "2 days ago", "3 weeks ago", "last month", "2 years ago". */
export function relativeDate(date: Date, now: number = Date.now()): string {
  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
  const ago = now - date.getTime();
  const past = ago >= 0;
  const span = Math.abs(ago);
  const sign = past ? -1 : 1;
  if (span < MINUTE) return past ? 'just now' : rtf.format(0, 'second');
  if (span < HOUR) return rtf.format(sign * Math.floor(span / MINUTE), 'minute');
  if (span < DAY) return rtf.format(sign * Math.floor(span / HOUR), 'hour');
  if (span < WEEK) return rtf.format(sign * Math.floor(span / DAY), 'day');
  if (span < MONTH) return rtf.format(sign * Math.floor(span / WEEK), 'week');
  if (span < YEAR) return rtf.format(sign * Math.floor(span / MONTH), 'month');
  return rtf.format(sign * Math.floor(span / YEAR), 'year');
}

/** The exact date, for the <time>'s title: "December 4, 2026". */
export function longDate(date: Date): string {
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
}

/** The time of day, for an entry in a thread: "1:03 PM". */
export function timeOfDay(date: Date): string {
  return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

/** A thread's day, named once above its first entry: "Saturday, December 5" (the year too, when it is not this one). */
export function dayLabel(date: Date, now: number = Date.now()): string {
  const thisYear = date.getFullYear() === new Date(now).getFullYear();
  return date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', ...(thisYear ? {} : { year: 'numeric' }) });
}

/** The reader's own calendar day a moment falls on ("2026-12-05"), so two entries can share a day's label. */
export function dayKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/**
 * Where each entry of a thread sits in its day: the first names the day, and the last (its only one too) ends the
 * day's line at its own last words. Words that are not a date share the day before them.
 */
export function threadDays(dates: TimelineDate[]): { starts: boolean; ends: boolean }[] {
  const keys: (string | null)[] = [];
  dates.forEach((date, i) => {
    const d = toDate(date);
    keys.push(d ? dayKey(d) : (i > 0 ? keys[i - 1] : null));
  });
  return keys.map((key, i) => {
    const starts = i === 0 || key !== keys[i - 1];
    const ends = i === keys.length - 1 || key !== keys[i + 1];
    return { starts, ends };
  });
}
