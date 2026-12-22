// COPIED by native/build.mjs from NURVUS's src/components/TimeField/time.ts, as it is. Do not edit: change src/components/TimeField/time.ts, then `npm run copy` in native/.
// TimeField's times (21 Dec 2026, for WordMe.sh's reminder row): a time of day as minutes after midnight, written
// HH:MM on a 24-hour clock, as <input type="time"> writes it. Plain functions: no DOM, no React and no imports, so the
// React and the Respawn TimeField share it, and @nurvus/native copies it by machine (native/build.mjs) for its list of
// times. A time of day, not a moment: no date, no time zone, so 09:00 is nine in the morning wherever it is read.

/** Minutes after midnight: 0 (00:00) to 1439 (23:59). */
export type Minutes = number;

const DAY = 24 * 60;
const pad = (n: number) => String(n).padStart(2, '0');

/** A time from HH:MM (or HH:MM:SS, seconds dropped), or null for anything else. */
export function parseTime(text: string | null | undefined): Minutes | null {
  const m = /^(\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/.exec(text ?? '');
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  return h < 24 && min < 60 ? h * 60 + min : null;
}

/** HH:MM on a 24-hour clock, as the browser's time field writes its value. */
export const toHm = (t: Minutes): string => `${pad(Math.floor(t / 60) % 24)}:${pad(t % 60)}`;

/**
 * The times a list offers: every `step` minutes from `min` (or midnight) up to `max` (or 23:59), counted from `min`
 * as the browser's time field counts its step. The chosen time stays in the list even when it falls between two steps
 * (09:07 every 15 minutes), so it can be seen and kept.
 */
export function timeSteps({ step = 15, min, max, value }: { step?: number; min?: string; max?: string; value?: string }): Minutes[] {
  const from = parseTime(min) ?? 0;
  const to = parseTime(max) ?? DAY - 1;
  const every = Math.max(1, Math.round(step));
  const out: Minutes[] = [];
  for (let t = from; t <= to; t += every) out.push(t);
  const chosen = parseTime(value);
  if (chosen !== null && !out.includes(chosen)) {
    out.push(chosen);
    out.sort((a, b) => a - b);
  }
  return out;
}

/** The time in `list` nearest to `t` (the first of two as near): where a list opens when nothing is chosen. */
export function nearestTime(list: Minutes[], t: Minutes): Minutes | null {
  let best: Minutes | null = null;
  for (const x of list) if (best === null || Math.abs(x - t) < Math.abs(best - t)) best = x;
  return best;
}

/** Now, where the reader is, in minutes after midnight. */
export const nowOf = (now: Date = new Date()): Minutes => now.getHours() * 60 + now.getMinutes();

/** A time in the reader's own form: "9:00 AM", "09:00", "21 h 00". Formatted in UTC, where it is made, so it never moves. */
export function formatTime(locale: string, options: Intl.DateTimeFormatOptions, t: Minutes): string {
  const at = new Date(Date.UTC(2000, 0, 1, Math.floor(t / 60), t % 60));
  try {
    return new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(at);
  } catch {
    return toHm(t);
  }
}

/**
 * How NURVUS writes a time, in a field and in its list of times alike: the reader's own clock, and the hour as that
 * clock writes it, with no zero in front where it puts none ("9:00 AM" in the US, "9:00" in Germany). One form for the
 * box and the list, so the two never differ (until 21 Dec 2026 the phone's box said "09:00 AM" over its list's
 * "9:00 AM"). `hourCycle` is for a web list beside a browser's field that keeps the other clock (a Mac set to 24-hour
 * time draws "14:30" in an American page): 'h23' writes "14:30", 'h12' "2:30 PM".
 */
export function timeLabel(locale: string, t: Minutes, hourCycle?: 'h12' | 'h23'): string {
  return formatTime(locale, hourCycle ? { hour: 'numeric', minute: '2-digit', hourCycle } : { hour: 'numeric', minute: '2-digit' }, t);
}

/**
 * A time as a field shows it (timeLabel: "9:00 AM"), or the browser's pattern while there is none (--:-- --, or --:--),
 * drawn muted.
 */
export function shownTime(locale: string, t: Minutes | null): string {
  if (t !== null) return timeLabel(locale, t);
  const at = new Date(Date.UTC(2000, 0, 1, 9, 0));
  try {
    const parts = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }).formatToParts(at);
    return parts.map((p) => (p.type === 'hour' || p.type === 'minute' || p.type === 'dayPeriod' ? '--' : p.value)).join('');
  } catch {
    return '--:--';
  }
}
