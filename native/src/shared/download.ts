// COPIED by native/build.mjs from NURVUS's src/download.ts, as it is. Do not edit: change src/download.ts, then `npm run copy` in native/.
// What a DownloadCard says and how it moves, the same in React, Respawn and @nurvus/native (native/build.mjs copies it).

/**
 * How long it takes to come in (rising 16 and fading in) and to go (fading out): the toast's speed, with its
 * curve, cubic-bezier(0.2, 0.8, 0.2, 1). With less motion asked for, it fades without rising.
 */
export const DOWNLOAD_SPEED_MS = 250;

/** How far below its place it starts, in px, rising into it. */
export const DOWNLOAD_RISE = 16;

/**
 * How long it stays once it is done, full and saying "Downloaded", before it fades away: long enough to see it
 * finish, short enough not to sit over the page (John, 19 Dec 2026: "let it sit for about 1.5 seconds, then dismiss").
 */
export const DOWNLOAD_HOLD_MS = 1500;

/**
 * How long after the card appears its status gets its words: some screen readers skip a status that arrives on the
 * page already holding words. UploadCard's 100 ms.
 */
export const DOWNLOAD_SAY_MS = 100;

/** "840 KB", "240.3 MB", "1.2 GB": how a person reads a size, in thousands, as a phone's Files app counts. */
export function downloadSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 1e6) return `${Math.max(1, Math.round((Number.isFinite(bytes) ? bytes : 0) / 1e3))} KB`;
  if (bytes < 1e9) return `${(bytes / 1e6).toFixed(1)} MB`;
  return `${(bytes / 1e9).toFixed(1)} GB`;
}

/** How far, 0 to 100; 0 while the size is not known. */
export function downloadPercent(received: number, total?: number): number {
  if (!total || total <= 0 || !Number.isFinite(received)) return 0;
  return Math.round(Math.min(100, Math.max(0, (received / total) * 100)));
}

/**
 * How it ended, when not simply done. failed: it stopped; the bar stays where it got to, in the danger colour, and the
 * words say it couldn't, and why. warning: it finished, but not all of it, or not cleanly ("2 couldn't be found"). Both
 * stay until the page takes the card away (visible false): there is something to read, and maybe to do on the page.
 */
export type DownloadStatus = 'failed' | 'warning';

export interface DownloadLook {
  /** The mark's icon. */
  icon: 'download' | 'check' | 'error' | 'warning';
  /** The mark icon's colour: the accent while it comes down, then success, danger or warning. */
  tone: 'accent' | 'success' | 'danger' | 'warning';
  /** The bar: its share and its Progress status. */
  percent: number;
  bar: 'active' | 'success' | 'warning' | 'critical';
  /** It has finished (done, or done with a warning): the bar is full. */
  finished: boolean;
  /** It stays until visible is false, instead of fading 1.5 seconds after it finishes. */
  stays: boolean;
}

/** What the card shows for where it is: coming down, done, done with a warning, or failed. */
export function downloadLook({ received = 0, total, done = false, status, stay = false }: { received?: number; total?: number; done?: boolean; status?: DownloadStatus; stay?: boolean }): DownloadLook {
  if (status === 'failed') return { icon: 'error', tone: 'danger', percent: downloadPercent(received, total), bar: 'critical', finished: false, stays: true };
  if (status === 'warning') return { icon: 'warning', tone: 'warning', percent: 100, bar: 'warning', finished: true, stays: true };
  if (done) return { icon: 'check', tone: 'success', percent: 100, bar: 'success', finished: true, stays: stay };
  return { icon: 'download', tone: 'accent', percent: downloadPercent(received, total), bar: 'active', finished: false, stays: stay };
}

/** A note as the end of a line: no full stop of its own. */
const plain = (note?: string) => (note ?? '').trim().replace(/[.\s]+$/, '');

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
  const rest = more > 0 ? ` · ${more} more` : '';
  const why = plain(note);
  if (status === 'failed') {
    const where = received > 0 ? `stopped at ${downloadSize(received)}${total ? ` of ${downloadSize(total)}` : ''}` : '';
    const after = why || where;
    return `Couldn't download ${what}${after ? ` · ${after}` : ''}${rest}`;
  }
  if (status === 'warning') return `Downloaded ${what}${received > 0 || total ? ` · ${downloadSize(total || received)}` : ''}${why ? ` · ${why}` : ''}${rest}`;
  if (done) return `Downloaded ${what}${received > 0 || total ? ` · ${downloadSize(total || received)}` : ''}${rest}`;
  if (received <= 0) return `Starting the download of ${what}…${rest}`;
  if (!total || total <= 0) return `Downloading ${what} · ${downloadSize(received)}${rest}`;
  return `Downloading ${what} · ${downloadSize(received)} of ${downloadSize(total)} · ${downloadPercent(received, total)}%${rest}`;
}

/**
 * What screen readers hear when it starts ("Downloading Blade Sign, 22 photos."), when it is done, and when it failed
 * or finished with a catch, with the note: not every percent.
 */
export function downloadSaid(name: string, what: string, more: number, done: boolean, status?: DownloadStatus, note?: string): string {
  const why = plain(note);
  if (status === 'failed') return `Couldn't download ${name}, ${what}.${why ? ` ${why}.` : ''}`;
  if (status === 'warning') return `Downloaded ${name}, ${what}.${why ? ` ${why}.` : ''}`;
  if (done) return `Downloaded ${name}, ${what}.`;
  return `Downloading ${name}, ${what}.${more > 0 ? ` ${more} more waiting.` : ''}`;
}
