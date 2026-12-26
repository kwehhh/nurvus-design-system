import { type DownloadStatus } from '../download';
import { ElementProps } from './spawn';
import { transferCard } from './TransferCard';
import { NurvusElement } from './update';

export interface DownloadCardProps extends ElementProps {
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
  /** How it ended, when not simply done: 'failed' (it stopped: the bar stays where it got to, in red, and the words say it couldn't) or 'warning' (it finished with a catch). Either stays until visible is false: put Try Again, or what comes next, on the page. */
  status?: DownloadStatus;
  /** Why it failed, or the catch, in a few words: "The connection dropped", "2 couldn't be found". Shown after the line's first words and said to screen readers. */
  note?: string;
  /** Keeps it up once done, until visible is false, instead of fading after 1.5 seconds: for a page that lists downloads. */
  stay?: boolean;
  /** false takes it away now, fading (it was stopped, or a failed one has been dealt with); then onGone is called. */
  visible?: boolean;
  /** Called once it has faded away, done or taken away: take it off the page then (card.remove()). */
  onGone?: () => void;
  /** A failed card gets a Dismiss button (an X at its end) that calls this: card.update({ visible: false }) there. */
  onDismiss?: () => void;
  /** A failed card gets a small text button before the Dismiss X that calls this: start it again there. */
  onRetry?: () => void;
  /** What that button says. */
  retryLabel?: string;
}

/**
 * The floating download card as plain DOM, the same markup as the React one: TransferCard coming down.
 * card.update({ received: 240e6, total: 734e6 }) moves the bar; card.update({ done: true })
 * fills it, says so for 1.5 seconds and fades it away, then onGone. Everything changes
 * in place: the card, which rose in when it was put on the page, and its status stay
 * the same elements. Keep the element it returns.
 */
export default function DownloadCard(props: DownloadCardProps): NurvusElement<HTMLDivElement, DownloadCardProps> {
  return transferCard(props, ({ name, what = 'the file', received = 0, total, more = 0, done = false, status, note, stay = false, visible = true, onGone, onDismiss, onRetry, retryLabel = 'Try now' }) => ({
    kind: 'download', name, what, loaded: received, total, more, video: false, icon: true, animate: true, done, status, note, stay, visible, onGone, onDismiss, onRetry, retryLabel,
  }), 'download-card');
}
