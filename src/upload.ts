// What an UploadCard says and how it comes and goes, the same in React and Respawn. An UploadCard is a TransferCard
// that goes up (src/transfer.ts): these are its own words and its names for the shared times.

import { TRANSFER_HOLD_MS, TRANSFER_SAY_MS, TRANSFER_SPEED_MS, type TransferStatus } from './transfer';

/**
 * With `animate`: how long it takes to come in (rising and fading in) and to go (fading out). DownloadCard's speed,
 * from the one copy (src/styles/motion.json, floatCard).
 */
export const UPLOAD_SPEED_MS = TRANSFER_SPEED_MS;

/**
 * How long it stays once it is `done`, full and saying "Uploaded", before it goes: long enough to see it finish,
 * short enough not to sit over the page. DownloadCard's 1.5 seconds (motion.json, floatCard.holdMs).
 */
export const UPLOAD_HOLD_MS = TRANSFER_HOLD_MS;

/** A note as the end of a line: no full stop of its own. */
const plain = (note?: string) => (note ?? '').trim().replace(/[.\s]+$/, '');

/**
 * The line under the bar: "Uploading the photo · 40% · 2 more", "Uploaded the photo" once it is done, and "Couldn't
 * upload the photo · The connection dropped" when it failed.
 */
export function uploadDetail(percent: number, kind: string, more: number, done = false, status?: TransferStatus, note?: string): string {
  const rest = more > 0 ? ` · ${more} more` : '';
  const why = plain(note);
  if (status === 'failed') return `Couldn't upload the ${kind}${why ? ` · ${why}` : ''}${rest}`;
  if (status === 'warning') return `Uploaded the ${kind}${why ? ` · ${why}` : ''}${rest}`;
  if (done) return `Uploaded the ${kind}${rest}`;
  return `Uploading the ${kind} · ${percent}%${rest}`;
}

/**
 * How long after the card appears its status gets its words. Some screen
 * readers skip a status that arrives on the page already holding words; one
 * that is there empty first and then filled is heard. 100 ms, as React Aria's
 * live announcer waits.
 */
export const UPLOAD_SAY_MS = TRANSFER_SAY_MS;

/** What screen readers hear when it starts, when the next one does, when it is done, and when it failed (with why): not every percent. */
export function uploadSaid(name: string, more: number, done = false, status?: TransferStatus, note?: string): string {
  const why = plain(note);
  if (status === 'failed') return `Couldn't upload ${name}.${why ? ` ${why}.` : ''}`;
  if (status === 'warning') return `Uploaded ${name}.${why ? ` ${why}.` : ''}`;
  if (done) return `Uploaded ${name}.`;
  return `Uploading ${name}.${more > 0 ? ` ${more} more waiting.` : ''}`;
}

export interface UploadWordsParts {
  name: string;
  percent?: number;
  kind?: string;
  what?: string;
  loaded?: number;
  total?: number;
  more?: number;
  done?: boolean;
  status?: TransferStatus;
  note?: string;
  detail?: string;
}

/**
 * What an UploadCard hands the one card (TransferCard): its share, and its line. With bytes (`loaded`, `total`) or
 * `what`, the line is the one card's own ("Uploading 3 pictures · 1.2 MB of 4.0 MB · 30%"); without, it is as it
 * always was ("Uploading the photo · 40%"), from `percent` and `kind`.
 */
export function uploadParts({ name, percent, kind = 'file', what, loaded, total, more = 0, done = false, status, note, detail }: UploadWordsParts): {
  what: string; loaded: number; total?: number; percent?: number; detail?: string; said: string; video: boolean;
} {
  const counted = loaded !== undefined || total !== undefined || what !== undefined;
  const share = percent === undefined ? undefined : (Number.isFinite(percent) ? Math.round(Math.min(100, Math.max(0, percent))) : 0);
  const value = done ? 100 : (share ?? 0);
  return {
    what: what ?? `the ${kind}`,
    loaded: loaded ?? 0,
    total,
    percent: counted ? share : value,
    detail: detail ?? (counted ? undefined : uploadDetail(value, kind, more, done, status, note)),
    said: uploadSaid(name, more, done, status, note),
    video: kind === 'video',
  };
}
