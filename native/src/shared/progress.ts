// COPIED by native/build.mjs from NURVUS's src/progress.ts, as it is. Do not edit: change src/progress.ts, then `npm run copy` in native/.
// Progress rules shared by the React and the Respawn Progress (no React here).
import type { IconName } from './icons';

export type ProgressStatus = 'active' | 'success' | 'warning' | 'critical';

/** What each status means, in words and as an icon, so it never rests on color alone (WCAG 1.4.1). */
export const PROGRESS_STATUS: Record<ProgressStatus, { word: string; icon?: IconName }> = {
  active: { word: '' },
  success: { word: 'Done', icon: 'check' },
  warning: { word: 'Needs attention', icon: 'warning' },
  critical: { word: 'Failed', icon: 'error' },
};

/** The words a page in another language gives a Progress (its props of the same names). */
export interface ProgressWords {
  /** The percent written your way: (n) => `${n} percent`. */
  format?: (percent: number) => string;
  /** The language the percent is written in, its own way ('tr': "%40"). */
  locale?: string;
  /** The status's word ("Tamamlandı" for Done). An active bar has none. */
  statusLabel?: string;
}

/** 0 to 100, whole numbers; anything else (NaN, -5, 140) is pulled into range. */
export const clampPercent = (percent: number): number => (Number.isFinite(percent) ? Math.round(Math.min(100, Math.max(0, percent))) : 0);

/**
 * The percent as it is written beside the bar and heard: "40%" if neither `format` nor `locale` is given (as always);
 * `format`'s words if it is; else the language's own way, as the browser (or the phone) writes a percent in it: Turkish
 * "%40", French "40 %", Japanese "40%". A locale the browser doesn't know writes "40%".
 */
export const progressPercentText = (percent: number, format?: (percent: number) => string, locale?: string): string => {
  const value = clampPercent(percent);
  if (format) return format(value);
  if (locale) {
    try {
      return new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 }).format(value / 100);
    } catch {
      // Intl throws a RangeError for a locale it can't read: the percent as always.
    }
  }
  return `${value}%`;
};

/** The status's word: `statusLabel` when it is given, else Done, Needs attention or Failed; '' for an active bar. */
export const progressStatusWord = (status: ProgressStatus, statusLabel?: string): string => {
  const word = (PROGRESS_STATUS[status] || PROGRESS_STATUS.active).word;
  return word && statusLabel ? statusLabel : word;
};

/** What screen readers say for the value: "40%", or "100%, Done"; `words` writes the number and the status's word another way. */
export const progressValueText = (percent: number, status: ProgressStatus, words: ProgressWords = {}): string => {
  const word = progressStatusWord(status, words.statusLabel);
  const text = progressPercentText(percent, words.format, words.locale);
  return word ? `${text}, ${word}` : text;
};
