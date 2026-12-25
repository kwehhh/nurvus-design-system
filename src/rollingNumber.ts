// The arithmetic of RollingNumber: which places of a count move when it changes, the same for React and Respawn (no
// DOM here), and for a React Native one to come. Its time and curve are src/styles/motion.json's (rollingNumber).

import motion from './styles/motion.json';

/** How long a change takes, in ms (motion.json, rollingNumber.roll). */
export const ROLLING_MS: number = motion.rollingNumber.roll.ms;

/** One place (a character's seat, counted from the right) of a count that has changed. */
export interface RollingPlace {
  /** Its seat from the right: 0 is the last character. */
  fromEnd: number;
  /** The character now ('' when the place has gone: 10 to 9 loses its first). */
  next: string;
  /** The character before ('' when the place is new: 9 to 10 gains one). */
  prev: string;
  /** 'same': nothing moves. 'change': one character rolls out, one in. 'come': a new place opens. 'go': a place closes. */
  kind: 'same' | 'change' | 'come' | 'go';
}

/**
 * Place by place from the right, what happened between two writings of a count: 263 to 264 moves the last place only;
 * 9 to 10 changes the last place and opens one before it; 10 to 9 changes the last and closes the first. Left to right.
 */
export function rollingPlaces(text: string, old: string): RollingPlace[] {
  const places = Math.max(text.length, old.length);
  return Array.from({ length: places }, (_, i) => {
    const fromEnd = places - 1 - i;
    const next = text[text.length - 1 - fromEnd] ?? '';
    const prev = old[old.length - 1 - fromEnd] ?? '';
    const kind = next === prev ? 'same' : !prev ? 'come' : !next ? 'go' : 'change';
    return { fromEnd, next, prev, kind };
  });
}

/** A digit is one "ch" wide when digits are tabular, so a place that holds one can open and close smoothly. */
export const isDigit = (c: string): boolean => c.length === 1 && c >= '0' && c <= '9';

/**
 * How the box changes width when a count gains or loses a digit: from how many characters to how many, when both
 * writings are digits only (each 1ch wide); null when the width stays, or can't be counted in digits ("1,000").
 */
export function rollingWidths(text: string, old: string | null): { from: number; to: number } | null {
  if (old === null || old === text || old.length === text.length) return null;
  return [...old, ...text].every(isDigit) ? { from: old.length, to: text.length } : null;
}
