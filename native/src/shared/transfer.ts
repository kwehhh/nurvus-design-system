// COPIED by native/build.mjs from NURVUS's src/transfer.ts, as it is but its imports (./styles/motion.json -> ./motion.json).
// Do not edit: change src/transfer.ts, then `npm run copy` in native/.
// What a TransferCard says and how it comes and goes: one card for what goes up and what comes down, the same in
// React, Respawn and @nurvus/native (native/build.mjs copies it). UploadCard and DownloadCard are this card with
// their own defaults; src/download.ts keeps DownloadCard's names for these.

import motion from './motion.json';

/** Which way it goes: up to a server, or down from one. It picks the arrow and the words. */
export type TransferKind = 'upload' | 'download';

/**
 * How it ended, when not simply done. failed: it stopped; the bar stays where it got to, in the danger color, and the
 * words say it couldn't, and why. warning: it finished, but not all of it, or not cleanly ("2 couldn't be found"). Both
 * stay until the page takes the card away (visible false), or the person dismisses it: there is something to read.
 */
export type TransferStatus = 'failed' | 'warning';

/**
 * How long it takes to come in (rising and fading in) and to go (fading out): the toast's speed, with its curve.
 * With less motion asked for, it fades without rising. From the one copy, src/styles/motion.json (floatCard).
 */
export const TRANSFER_SPEED_MS: number = motion.floatCard.in.ms;

/** Its curve, a cubic-bezier's four numbers (motion.json, floatCard.in.easing). */
export const TRANSFER_EASING: number[] = motion.floatCard.in.easing;

/** How far below its place it starts, in px, rising into it. */
export const TRANSFER_RISE: number = motion.floatCard.in.from.translatePx;

/** How far it drops back as it fades out, in px. */
export const TRANSFER_DROP: number = motion.floatCard.out.to.translatePx;

/**
 * How long it stays once it is done, full and saying so, before it fades away: long enough to see it finish, short
 * enough not to sit over the page.
 */
export const TRANSFER_HOLD_MS: number = motion.floatCard.holdMs;

/**
 * How long after the card appears its status gets its words: some screen readers skip a status that arrives on the
 * page already holding words. 100 ms, as React Aria's live announcer waits.
 */
export const TRANSFER_SAY_MS = 100;

/** "840 KB", "240.3 MB", "1.2 GB": how a person reads a size, in thousands, as a phone's Files app counts. */
export function transferSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 1e6) return `${Math.max(1, Math.round((Number.isFinite(bytes) ? bytes : 0) / 1e3))} KB`;
  if (bytes < 1e9) return `${(bytes / 1e6).toFixed(1)} MB`;
  return `${(bytes / 1e9).toFixed(1)} GB`;
}

/** How far, 0 to 100; 0 while the size is not known. */
export function transferPercent(loaded: number, total?: number): number {
  if (!total || total <= 0 || !Number.isFinite(loaded)) return 0;
  return Math.round(Math.min(100, Math.max(0, (loaded / total) * 100)));
}

export interface TransferLook {
  /** The mark's icon. */
  icon: 'download' | 'upload' | 'check' | 'error' | 'warning';
  /** The mark icon's color: the accent while it goes, then success, danger or warning. */
  tone: 'accent' | 'success' | 'danger' | 'warning';
  /** The bar: its share and its Progress status. */
  percent: number;
  bar: 'active' | 'success' | 'warning' | 'critical';
  /** It has finished (done, or done with a warning): the bar is full. */
  finished: boolean;
  /** It stays until visible is false, instead of fading 1.5 seconds after it finishes. */
  stays: boolean;
}

export interface TransferLookParts {
  kind?: TransferKind;
  /** Bytes gone so far. */
  loaded?: number;
  /** Its whole size, in bytes. */
  total?: number;
  /** How far, 0 to 100, when there are no bytes to count; it wins over loaded / total. */
  percent?: number;
  done?: boolean;
  status?: TransferStatus;
  stay?: boolean;
}

/** What the card shows for where it is: on its way, done, done with a warning, or failed. */
export function transferLook({ kind = 'download', loaded = 0, total, percent, done = false, status, stay = false }: TransferLookParts): TransferLook {
  const share = typeof percent === 'number' && Number.isFinite(percent) ? Math.round(Math.min(100, Math.max(0, percent))) : transferPercent(loaded, total);
  if (status === 'failed') return { icon: 'error', tone: 'danger', percent: share, bar: 'critical', finished: false, stays: true };
  if (status === 'warning') return { icon: 'warning', tone: 'warning', percent: 100, bar: 'warning', finished: true, stays: true };
  if (done) return { icon: 'check', tone: 'success', percent: 100, bar: 'success', finished: true, stays: stay };
  return { icon: kind, tone: 'accent', percent: share, bar: 'active', finished: false, stays: stay };
}

/** The words for each way: going, gone, couldn't, and how it starts. */
const WORDS = {
  download: { going: 'Downloading', gone: 'Downloaded', could: "Couldn't download", start: 'Starting the download of' },
  upload: { going: 'Uploading', gone: 'Uploaded', could: "Couldn't upload", start: 'Starting the upload of' },
};

/** A note as the end of a line: no full stop of its own. */
const plain = (note?: string) => (note ?? '').trim().replace(/[.\s]+$/, '');

export interface TransferDetailParts {
  kind?: TransferKind;
  /** What is going, in a few words: "22 photos", "the video". */
  what: string;
  /** Bytes gone so far. */
  loaded: number;
  total?: number;
  /** How far, 0 to 100, when there are no bytes to count. */
  percent?: number;
  more: number;
  done: boolean;
  /** How it ended, when not simply done. */
  status?: TransferStatus;
  /** Why it failed, or the catch: "The connection dropped", "2 couldn't be found". */
  note?: string;
}

/**
 * The line under the bar: "Starting the download of 22 photos…" before the first part, "Downloading 22 photos ·
 * 240.3 MB of 734.0 MB · 33%", "Downloading the video · 240.3 MB" when the size is not known, and "Downloaded 22
 * photos · 734.0 MB" at the end; "Uploading…" and "Uploaded…" the other way. With a percent and no bytes: "Uploading
 * 3 pictures · 40%". " · 2 more" when others wait. Failed: "Couldn't download 22 photos · The connection dropped" (or
 * where it stopped). A warning: "Downloaded 20 of 22 photos · 680.2 MB · 2 couldn't be found".
 */
export function transferDetail({ kind = 'download', what, loaded, total, percent, more, done, status, note }: TransferDetailParts): string {
  const w = WORDS[kind];
  const rest = more > 0 ? ` · ${more} more` : '';
  const why = plain(note);
  const size = loaded > 0 || total ? ` · ${transferSize(total || loaded)}` : '';
  if (status === 'failed') {
    const where = loaded > 0 ? `stopped at ${transferSize(loaded)}${total ? ` of ${transferSize(total)}` : ''}` : '';
    const after = why || where;
    return `${w.could} ${what}${after ? ` · ${after}` : ''}${rest}`;
  }
  if (status === 'warning') return `${w.gone} ${what}${size}${why ? ` · ${why}` : ''}${rest}`;
  if (done) return `${w.gone} ${what}${size}${rest}`;
  const share = typeof percent === 'number' && Number.isFinite(percent) ? Math.round(Math.min(100, Math.max(0, percent))) : null;
  if (loaded <= 0) return share !== null && share > 0 ? `${w.going} ${what} · ${share}%${rest}` : `${w.start} ${what}…${rest}`;
  if (!total || total <= 0) return `${w.going} ${what} · ${transferSize(loaded)}${rest}`;
  return `${w.going} ${what} · ${transferSize(loaded)} of ${transferSize(total)} · ${share ?? transferPercent(loaded, total)}%${rest}`;
}

/**
 * What screen readers hear when it starts ("Downloading Blade Sign, 22 photos."), when it is done, and when it failed
 * or finished with a catch, with the note: not every percent.
 */
export function transferSaid(kind: TransferKind, name: string, what: string, more: number, done: boolean, status?: TransferStatus, note?: string): string {
  const w = WORDS[kind];
  const why = plain(note);
  const of = what ? `${name}, ${what}` : name;
  if (status === 'failed') return `${w.could} ${of}.${why ? ` ${why}.` : ''}`;
  if (status === 'warning') return `${w.gone} ${of}.${why ? ` ${why}.` : ''}`;
  if (done) return `${w.gone} ${of}.`;
  return `${w.going} ${of}.${more > 0 ? ` ${more} more waiting.` : ''}`;
}

/** What the Try now button says unless the page names it (`retryLabel`). */
export const TRANSFER_RETRY_LABEL = 'Try now';

/**
 * What a card offers to press, in the order it is drawn and Tab reaches it: Try now first, then Dismiss. Only a failed
 * card offers anything, and only what the page gave it something to call: a card that is going, done, or done with a
 * warning reports and takes no pointer.
 */
export function transferActions(status: TransferStatus | undefined, canRetry: boolean, canDismiss: boolean): { retry: boolean; dismiss: boolean } {
  const failed = status === 'failed';
  return { retry: failed && canRetry, dismiss: failed && canDismiss };
}

/**
 * The mark's icon: the card's own (the arrow while it goes, then a check or a sign), or while it goes the icon asked
 * for by name. `icon` true or false leaves the card's own.
 */
export function transferMark<Name extends string>(own: TransferLook['icon'], icon: boolean | Name): TransferLook['icon'] | Name {
  return typeof icon === 'string' && (own === 'download' || own === 'upload') ? icon : own;
}

/** The bar's name: "Downloading Blade Sign", "Uploading Front door". */
export function transferBarLabel(kind: TransferKind, name: string): string {
  return `${WORDS[kind].going} ${name}`;
}
