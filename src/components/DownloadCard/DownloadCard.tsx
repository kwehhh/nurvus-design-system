import React from 'react';
import TransferBase from '../TransferCard/Base';
import { type DownloadStatus } from '../../download';

export interface DownloadCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** What it is of: the run's title, the photo's shot ("Blade Sign, Garland Ave"). One line. */
  name: string;
  /** What is coming down, in a few words: "22 photos", "the video". */
  what?: string;
  /** How much has come down, in bytes. */
  received?: number;
  /** Its whole size, in bytes, when the server says it (Content-Length). Leave it out when it doesn't: the words count what has come. */
  total?: number;
  /** How many more are waiting behind it. */
  more?: number;
  /** It has all come down: the bar fills and the words say "Downloaded", for 1.5 seconds; then it fades away and onGone is called. */
  done?: boolean;
  /** How it ended, when not simply done: 'failed' (it stopped: the bar stays where it got to, in red, and the words say it couldn't) or 'warning' (it finished with a catch). Either stays until visible is false: give it onRetry for a Try now button on the card, or put what comes next on the page. */
  status?: DownloadStatus;
  /** Why it failed, or the catch, in a few words: "The connection dropped", "2 couldn't be found". Shown after the line's first words and said to screen readers. */
  note?: string;
  /** Keeps it up once done, until visible is false, instead of fading after 1.5 seconds: for a page that lists downloads. */
  stay?: boolean;
  /** false takes it away now, fading (it was stopped, or a failed one has been dealt with); then onGone is called. */
  visible?: boolean;
  /** Called once it has faded away, done or taken away: take it off the page then. */
  onGone?: () => void;
  /** A failed card gets a Dismiss button (an X at its end) that calls this: set visible false there. Without it a failed card has nothing to press. */
  onDismiss?: () => void;
  /**
   * A failed card gets a small text button before the Dismiss X that calls this: start it again there. For a failure the
   * person can do something about at once (the connection is back), when the page has no button of its own for it.
   */
  onRetry?: () => void;
  /** What that button says. */
  retryLabel?: string;
  /** Custom class name. */
  className?: string;
}

/**
 * A card that floats over the page while something downloads: what it is, a
 * Progress bar and how far in words. It rises a little and fades in when it
 * starts; done, it fills and says so for 1.5 seconds, then fades away. Drawn
 * over the content, not in it, so nothing on the page moves. Place it
 * (absolute or fixed, above the bar it belongs to); it takes no pointer, so
 * the page under it still answers. It is TransferCard coming down: the same
 * card as UploadCard, with a download's words.
 */
export default function DownloadCard({
  className,
  name,
  what = 'the file',
  received = 0,
  total,
  more = 0,
  done = false,
  status,
  note,
  stay = false,
  visible = true,
  onGone,
  onDismiss,
  onRetry,
  retryLabel = 'Try now',
  ...restProps
}: DownloadCardProps) {
  return (
    <TransferBase
      className={ className }
      legacy="download-card"
      kind="download"
      name={ name }
      what={ what }
      loaded={ received }
      total={ total }
      more={ more }
      video={ false }
      icon
      animate
      done={ done }
      status={ status }
      note={ note }
      stay={ stay }
      visible={ visible }
      onGone={ onGone }
      onDismiss={ onDismiss }
      onRetry={ onRetry }
      retryLabel={ retryLabel }
      { ...restProps }
    />
  );
}
