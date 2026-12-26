import { type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import TransferCard from './TransferCard';
import { type DownloadStatus } from './shared/download';

export interface DownloadCardProps extends Omit<ViewProps, 'children' | 'style'> {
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
  /** React Native styles for the card, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

/**
 * A card that floats over the page while something downloads: what it is, a
 * Progress bar and how far in words. It rises 16 and fades in when it starts;
 * done, it fills and says so for 1.5 seconds, then fades away and onGone is
 * called. With Reduce Motion on it fades without moving. Place it (absolute,
 * above the bar it belongs to); it takes no touch but a failed card's buttons, so the page under
 * it still answers. It is TransferCard coming down; its speed, hold and words are
 * NURVUS's src/transfer.ts.
 */
export default function DownloadCard({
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
  style,
  ...restProps
}: DownloadCardProps) {
  return (
    <TransferCard
      testID="nurvus-download-card"
      kind="download"
      name={ name }
      what={ what }
      loaded={ received }
      total={ total }
      more={ more }
      done={ done }
      status={ status }
      note={ note }
      stay={ stay }
      visible={ visible }
      onGone={ onGone }
      onDismiss={ onDismiss }
      onRetry={ onRetry }
      retryLabel={ retryLabel }
      style={ style }
      { ...restProps }
    />
  );
}
