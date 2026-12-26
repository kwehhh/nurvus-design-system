import { uploadParts } from '../upload';
import type { TransferStatus } from '../transfer';
import { ElementProps } from './spawn';
import { transferCard } from './TransferCard';
import { NurvusElement } from './update';

export interface UploadCardProps extends ElementProps {
  /** What is going up, one line: the file's name, or what it is of ("Front door", "Your photo", "3 pictures"). */
  name: string;
  /** How far along, 0 to 100. Leave it out when you give `loaded` and `total`: it is worked out from them. */
  percent?: number;
  /** A picture of it (an image URL), 44 square. Leave it out when there is none. */
  thumbnail?: string;
  /** What it is, in a word: "photo", "video", "file". A video gets a play mark on its picture. */
  kind?: string;
  /** What is going up, in a few words, when one word won't do: "3 pictures", "your photo". */
  what?: string;
  /** How much has gone up, in bytes. With `total`, the line counts them. */
  loaded?: number;
  /** Its whole size, in bytes. */
  total?: number;
  /** How many more are waiting behind it. */
  more?: number;
  /** A mark at its start when there is no `thumbnail`: the upload arrow, a check once it is `done`, and an error sign when it failed. */
  icon?: boolean;
  /** It rises a little and fades in when it is put on the page, and fades out when it goes (`done`, or `visible` false). Without it, it is there and gone at once. */
  animate?: boolean;
  /** It has all gone up: the bar fills and the words say "Uploaded", for 1.5 seconds; then it goes and onGone is called. */
  done?: boolean;
  /** How it ended, when not simply done: 'failed' or 'warning'. Either stays until `visible` is false. */
  status?: TransferStatus;
  /** Why it failed, or the catch, in a few words: "The connection dropped". */
  note?: string;
  /** false takes it away now (fading, with `animate`); then onGone is called. */
  visible?: boolean;
  /** Called once it has gone, done or taken away: take it off the page then (card.remove()). */
  onGone?: () => void;
  /** A failed card gets a Dismiss button (an X at its end) that calls this: card.update({ visible: false }) there. */
  onDismiss?: () => void;
  /** A failed card gets a small text button before the Dismiss X that calls this: start it again there. */
  onRetry?: () => void;
  /** What that button says. */
  retryLabel?: string;
  /** The line under the bar in your own words, in place of the one it writes. */
  detail?: string;
}

/**
 * The floating upload card as plain DOM, the same markup as the React one: TransferCard going up.
 * card.update({ percent: 60 }) changes it in place: the card and its status stay
 * the same elements, so screen readers hear a new name or count once and never
 * every percent. Keep the element it returns.
 *
 * As it was, it is there until the page takes it off. Three things are asked
 * for, each on its own: `icon` (a mark when there is no picture), `animate`
 * (it rises in and fades out, as DownloadCard does) and `done` (it says so
 * for 1.5 seconds, then goes and calls onGone: card.remove() there). A failed
 * one (`status`) says why and stays, with a Dismiss button when given `onDismiss` and Try now before it when given `onRetry`.
 */
export default function UploadCard(props: UploadCardProps): NurvusElement<HTMLDivElement, UploadCardProps> {
  return transferCard(props, ({ name, percent, thumbnail, kind = 'file', what, loaded, total, more = 0, icon = false, animate = false, done = false, status, note, visible = true, onGone, onDismiss, onRetry, retryLabel = 'Try now', detail }) => {
    const parts = uploadParts({ name, percent, kind, what, loaded, total, more, done, status, note, detail });
    return {
      kind: 'upload', name, what: parts.what, loaded: parts.loaded, total: parts.total, percent: parts.percent, more, thumbnail, video: parts.video, icon, animate,
      done, status, note, stay: false, visible, onGone, onDismiss, onRetry, retryLabel, detail: parts.detail, said: parts.said,
    };
  }, 'upload-card');
}
