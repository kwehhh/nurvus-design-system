// COPIED by native/build.mjs from NURVUS's src/download.ts, as it is. Do not edit: change src/download.ts, then `npm run copy` in native/.
// What a DownloadCard says and how it moves, the same in React, Respawn and @nurvus/native (native/build.mjs copies it).
// A DownloadCard is a TransferCard that comes down: these are its names for src/transfer.ts's rules, kept so what was
// written against them still works. The times are src/styles/motion.json's (floatCard), read there once.

import {
  TRANSFER_HOLD_MS, TRANSFER_RISE, TRANSFER_SAY_MS, TRANSFER_SPEED_MS, transferDetail, transferLook, transferPercent, transferSaid, transferSize,
  type TransferLook, type TransferStatus,
} from './transfer';

/**
 * How long it takes to come in (rising 16 and fading in) and to go (fading out): the toast's speed, with its
 * curve, cubic-bezier(0.2, 0.8, 0.2, 1). With less motion asked for, it fades without rising.
 */
export const DOWNLOAD_SPEED_MS = TRANSFER_SPEED_MS;

/** How far below its place it starts, in px, rising into it. */
export const DOWNLOAD_RISE = TRANSFER_RISE;

/**
 * How long it stays once it is done, full and saying "Downloaded", before it fades away: long enough to see it
 * finish, short enough not to sit over the page.
 */
export const DOWNLOAD_HOLD_MS = TRANSFER_HOLD_MS;

/**
 * How long after the card appears its status gets its words: some screen readers skip a status that arrives on the
 * page already holding words. UploadCard's 100 ms.
 */
export const DOWNLOAD_SAY_MS = TRANSFER_SAY_MS;

/** "840 KB", "240.3 MB", "1.2 GB": how a person reads a size, in thousands, as a phone's Files app counts. */
export const downloadSize = transferSize;

/** How far, 0 to 100; 0 while the size is not known. */
export const downloadPercent = transferPercent;

/**
 * How it ended, when not simply done. failed: it stopped; the bar stays where it got to, in the danger colour, and the
 * words say it couldn't, and why. warning: it finished, but not all of it, or not cleanly ("2 couldn't be found"). Both
 * stay until the page takes the card away (visible false): there is something to read, and maybe to do on the page.
 */
export type DownloadStatus = TransferStatus;

export type DownloadLook = TransferLook;

/** What the card shows for where it is: coming down, done, done with a warning, or failed. */
export function downloadLook({ received = 0, total, done = false, status, stay = false }: { received?: number; total?: number; done?: boolean; status?: DownloadStatus; stay?: boolean }): DownloadLook {
  return transferLook({ kind: 'download', loaded: received, total, done, status, stay });
}

export interface DownloadDetailParts {
  /** What is coming down, in a few words: "22 photos", "the video". */
  what: string;
  received: number;
  total?: number;
  more: number;
  done: boolean;
  /** How it ended, when not simply done. */
  status?: DownloadStatus;
  /** Why it failed, or the catch: "The connection dropped", "2 couldn't be found". */
  note?: string;
}

/**
 * The line under the bar: "Starting the download of 22 photos…" before the first part, "Downloading 22 photos ·
 * 240.3 MB of 734.0 MB · 33%", "Downloading the video · 240.3 MB" when the size is not known, and "Downloaded 22
 * photos · 734.0 MB" at the end. " · 2 more" when others wait. Failed: "Couldn't download 22 photos · The connection
 * dropped" (or where it stopped). A warning: "Downloaded 20 of 22 photos · 680.2 MB · 2 couldn't be found".
 */
export function downloadDetail({ what, received, total, more, done, status, note }: DownloadDetailParts): string {
  return transferDetail({ kind: 'download', what, loaded: received, total, more, done, status, note });
}

/**
 * What screen readers hear when it starts ("Downloading Blade Sign, 22 photos."), when it is done, and when it failed
 * or finished with a catch, with the note: not every percent.
 */
export function downloadSaid(name: string, what: string, more: number, done: boolean, status?: DownloadStatus, note?: string): string {
  return transferSaid('download', name, what, more, done, status, note);
}
