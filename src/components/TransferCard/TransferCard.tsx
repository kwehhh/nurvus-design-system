import React from 'react';
import TransferBase from './Base';
import type { IconName } from '../../icons';
import type { TransferBarMotion, TransferKind, TransferStatus } from '../../transfer';

export type TransferCardKind = TransferKind;
export type TransferCardStatus = TransferStatus;
export type TransferCardBarMotion = TransferBarMotion;

export interface TransferCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Which way it goes: 'upload' or 'download'. It picks the arrow and the words ("Uploading", "Downloaded"). */
  kind?: TransferCardKind;
  /** Its title, one line: a file's name, or what it is of ("Front door", "Your photo", "Blade Sign, Garland Ave"). */
  name: string;
  /** What is going, in a few words, for the line under the bar: "22 photos", "the video", "3 pictures". */
  what?: string;
  /** How much has gone, in bytes. With `total`, the line counts them: "1.2 MB of 4.0 MB · 30%". */
  loaded?: number;
  /** Its whole size, in bytes. Leave it out when it isn't known: the words count what has gone. */
  total?: number;
  /** How far, 0 to 100, when there are no bytes to count (or to say it yourself): it wins over `loaded` / `total`. */
  percent?: number;
  /** How many more are waiting behind it. */
  more?: number;
  /** A picture of it (an image URL), 44 square, in place of the mark. */
  thumbnail?: string;
  /** With a `thumbnail`: a play mark on it, for a video. */
  video?: boolean;
  /**
   * The mark at its start when there is no `thumbnail`: the arrow in the accent, then a check, an error sign or a warning
   * sign. An icon's name ("image") draws that icon in place of the arrow while it goes, for work that is not a transfer
   * up or down; the check and the signs still follow. false: the words and the bar alone.
   */
  icon?: boolean | IconName;
  /** It rises a little and fades in when it is put on the page, and fades out when it goes. false: it is there and gone at once. */
  animate?: boolean;
  /** It has all gone: the bar fills and the words say so, for 1.5 seconds; then it fades away and onGone is called. */
  done?: boolean;
  /** How it ended, when not simply done: 'failed' (it stopped: the bar stays where it got to, in red, and the words say it couldn't) or 'warning' (it finished with a catch). Either stays until `visible` is false. */
  status?: TransferCardStatus;
  /** Why it failed, or the catch, in a few words: "The connection dropped", "2 couldn't be found". Shown after the line's first words and said to screen readers. */
  note?: string;
  /** Keeps it up once done, until `visible` is false, instead of fading after 1.5 seconds: for a page that lists transfers. */
  stay?: boolean;
  /** false takes it away now, fading; then onGone is called. */
  visible?: boolean;
  /** Called once it has gone, done or taken away: take it off the page then. */
  onGone?: () => void;
  /** A failed card gets a Dismiss button (an X at its end) that calls this: set `visible` false there. Without it, a failed card has nothing to press, and the page takes it away. */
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
  /** The bar's name for screen readers, in your own words, in place of the one it writes ("Uploading Front door"). */
  barLabel?: string;
  /** What screen readers hear, in your own words, in place of what it writes. Said when it changes, so keep the percent out of it. */
  said?: string;
  /**
   * How the bar shows it is alive while it goes: 'sweep' (a soft light crosses the filled part, then rests: it shows
   * life without pulling the eye from the page), 'pulse' (it fades a little and back) or 'none' (a plain bar). Still
   * once it is done or failed, and when the device asks for less motion.
   */
  barMotion?: TransferCardBarMotion;
  /**
   * Nothing is moving yet, or it has stalled: a piece slides along the track, the fill dims where it got to, and the
   * words say Waiting. Only while it goes: a card that is done or failed says how it ended.
   */
  waiting?: boolean;
  /** Custom class name. */
  className?: string;
}

/**
 * A card that floats over the page while something goes up or comes down: a mark (or a picture), what it is, a
 * Progress bar and how far in words. It rises a little and fades in when it starts; done, it fills and says so for
 * 1.5 seconds, then fades away; failed, it says why and stays, with a Dismiss button when you give it `onDismiss`
 * and a Try now button before it when you give it `onRetry`.
 * Drawn over the content, not in it, so nothing on the page moves. Place it (absolute or fixed, above the bar it
 * belongs to); it takes no pointer but those buttons, so the page under it still answers.
 *
 * UploadCard and DownloadCard are this card with their own defaults and words.
 */
export default function TransferCard({
  kind = 'download',
  name,
  what = 'the file',
  loaded = 0,
  total,
  percent,
  more = 0,
  thumbnail,
  video = false,
  icon = true,
  animate = true,
  done = false,
  status,
  note,
  stay = false,
  visible = true,
  onGone,
  onDismiss,
  onRetry,
  retryLabel = 'Try now',
  detail,
  barLabel,
  said,
  barMotion = 'sweep',
  waiting = false,
  className,
  ...restProps
}: TransferCardProps) {
  return (
    <TransferBase
      className={ className }
      kind={ kind }
      name={ name }
      what={ what }
      loaded={ loaded }
      total={ total }
      percent={ percent }
      more={ more }
      thumbnail={ thumbnail }
      video={ video }
      icon={ icon }
      animate={ animate }
      done={ done }
      status={ status }
      note={ note }
      stay={ stay }
      visible={ visible }
      onGone={ onGone }
      onDismiss={ onDismiss }
      onRetry={ onRetry }
      retryLabel={ retryLabel }
      detail={ detail }
      barLabel={ barLabel }
      said={ said }
      barMotion={ barMotion }
      waiting={ waiting }
      { ...restProps }
    />
  );
}
