// What an UploadCard says and how it comes and goes, the same in React and Respawn.

import motion from './styles/motion.json';

/**
 * With `animate`: how long it takes to come in (rising and fading in) and to go (fading out). DownloadCard's speed,
 * from the one copy (src/styles/motion.json, floatCard).
 */
export const UPLOAD_SPEED_MS = motion.floatCard.in.ms;

/**
 * How long it stays once it is `done`, full and saying "Uploaded", before it goes: long enough to see it finish,
 * short enough not to sit over the page. DownloadCard's 1.5 seconds (motion.json, floatCard.holdMs).
 */
export const UPLOAD_HOLD_MS = motion.floatCard.holdMs;

/** The line under the bar: "Uploading the photo · 40% · 2 more", and "Uploaded the photo" once it is done. */
export function uploadDetail(percent: number, kind: string, more: number, done = false): string {
  if (done) return `Uploaded the ${kind}${more > 0 ? ` · ${more} more` : ''}`;
  return `Uploading the ${kind} · ${percent}%${more > 0 ? ` · ${more} more` : ''}`;
}

/**
 * How long after the card appears its status gets its words. Some screen
 * readers skip a status that arrives on the page already holding words; one
 * that is there empty first and then filled is heard. 100 ms, as React Aria's
 * live announcer waits.
 */
export const UPLOAD_SAY_MS = 100;

/** What screen readers hear when it starts, when the next one does, and when it is done: not every percent. */
export function uploadSaid(name: string, more: number, done = false): string {
  if (done) return `Uploaded ${name}.`;
  return `Uploading ${name}.${more > 0 ? ` ${more} more waiting.` : ''}`;
}
