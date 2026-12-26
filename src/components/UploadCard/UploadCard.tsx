import React from 'react';
import TransferBase from '../TransferCard/Base';
import { uploadParts } from '../../upload';
import type { TransferStatus } from '../../transfer';

export interface UploadCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** What is going up, one line: the file's name, or what it is of ("Front door", "Your photo", "3 pictures"). */
  name: string;
  /** How far along, 0 to 100. Leave it out when you give `loaded` and `total`: it is worked out from them. */
  percent?: number;
  /** A picture of it (an image URL), 44 square. Leave it out when there is none. */
  thumbnail?: string;
  /** What it is, in a word: "photo", "video", "file". A video gets a play mark on its picture. */
  kind?: string;
  /** What is going up, in a few words, when one word won't do: "3 pictures", "your photo". The line then reads "Uploading 3 pictures · 1.2 MB of 4.0 MB · 30%". */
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
  /** How it ended, when not simply done: 'failed' (it stopped: the bar stays where it got to, in red, and the words say it couldn't) or 'warning' (it finished with a catch). Either stays until `visible` is false. */
  status?: TransferStatus;
  /** Why it failed, or the catch, in a few words: "The connection dropped". Shown after the line's first words and said to screen readers. */
  note?: string;
  /** false takes it away now (fading, with `animate`); then onGone is called. */
  visible?: boolean;
  /** Called once it has gone, done or taken away: take it off the page then. */
  onGone?: () => void;
  /** A failed card gets a Dismiss button (an X at its end) that calls this: set `visible` false there. Without it a failed card has nothing to press. */
  onDismiss?: () => void;
  /**
   * A failed card gets a small text button before the Dismiss X that calls this: start it again there. For a failure the
   * person can do something about at once (the connection is back), when the page has no button of its own for it.
   */
  onRetry?: () => void;
  /** What that button says. */
  retryLabel?: string;
  /** The line under the bar in your own words, in place of the one it writes ("2 of 5", "Kept on this device. It goes up with the next sync."). */
  detail?: string;
  /** Custom class name. */
  className?: string;
}

/**
 * A card that floats over the page while something uploads: its picture, its
 * name, a Progress bar and the share in words. It is drawn over the content,
 * not in it, so nothing on the page moves when an upload starts or ends.
 * Place it (absolute or fixed, above the bar it belongs to); it takes no
 * pointer, so the page under it still answers. It is TransferCard going up:
 * the same card as DownloadCard, with an upload's words.
 *
 * As it was, it is there while the page renders it. Three things are asked
 * for, each on its own: `icon` (a mark when there is no picture), `animate`
 * (it rises in and fades out, as DownloadCard does) and `done` (it says so
 * for 1.5 seconds, then goes and calls onGone). A failed one (`status`) says
 * why and stays, with a Dismiss button when you give it `onDismiss` and a
 * Try now button before it when you give it `onRetry`.
 */
export default function UploadCard({
  className,
  name,
  percent,
  thumbnail,
  kind = 'file',
  what,
  loaded,
  total,
  more = 0,
  icon = false,
  animate = false,
  done = false,
  status,
  note,
  visible = true,
  onGone,
  onDismiss,
  onRetry,
  retryLabel = 'Try now',
  detail,
  ...restProps
}: UploadCardProps) {
  const parts = uploadParts({ name, percent, kind, what, loaded, total, more, done, status, note, detail });
  return (
    <TransferBase
      className={ className }
      legacy="upload-card"
      kind="upload"
      name={ name }
      what={ parts.what }
      loaded={ parts.loaded }
      total={ parts.total }
      percent={ parts.percent }
      more={ more }
      thumbnail={ thumbnail }
      video={ parts.video }
      icon={ icon }
      animate={ animate }
      done={ done }
      status={ status }
      note={ note }
      stay={ false }
      visible={ visible }
      onGone={ onGone }
      onDismiss={ onDismiss }
      onRetry={ onRetry }
      retryLabel={ retryLabel }
      detail={ parts.detail }
      said={ parts.said }
      { ...restProps }
    />
  );
}
