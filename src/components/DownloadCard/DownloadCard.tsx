import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import Progress from '../Progress/Progress';
import { DOWNLOAD_HOLD_MS, DOWNLOAD_SAY_MS, DOWNLOAD_SPEED_MS, downloadDetail, downloadLook, downloadSaid, type DownloadStatus } from '../../download';
import './DownloadCard.scss';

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
  /** How it ended, when not simply done: 'failed' (it stopped: the bar stays where it got to, in red, and the words say it couldn't) or 'warning' (it finished with a catch). Either stays until visible is false: put Try Again, or what comes next, on the page. */
  status?: DownloadStatus;
  /** Why it failed, or the catch, in a few words: "The connection dropped", "2 couldn't be found". Shown after the line's first words and said to screen readers. */
  note?: string;
  /** Keeps it up once done, until visible is false, instead of fading after 1.5 seconds: for a page that lists downloads. */
  stay?: boolean;
  /** false takes it away now, fading (it was stopped, or a failed one has been dealt with); then onGone is called. */
  visible?: boolean;
  /** Called once it has faded away, done or taken away: take it off the page then. */
  onGone?: () => void;
  /** Custom class name. */
  className?: string;
}

/**
 * A card that floats over the page while something downloads: what it is, a
 * Progress bar and how far in words. It rises a little and fades in when it
 * starts; done, it fills and says so for 1.5 seconds, then fades away. Drawn
 * over the content, not in it, so nothing on the page moves. Place it
 * (absolute or fixed, above the bar it belongs to); it takes no pointer, so
 * the page under it still answers. UploadCard's twin. From FieldRun.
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
  ...restProps
}: DownloadCardProps) {
  const look = downloadLook({ received, total, done, status, stay });
  // Leaving: fading out. Finished, it waits DOWNLOAD_HOLD_MS first; taken away, it goes now. Failed, a warning, or
  // stay: it waits for visible false.
  const [leaving, setLeaving] = React.useState(!visible);
  React.useEffect(() => {
    if (!visible) { setLeaving(true); return undefined; }
    if (!look.finished || look.stays) { setLeaving(false); return undefined; }
    const timer = setTimeout(() => setLeaving(true), DOWNLOAD_HOLD_MS);
    return () => clearTimeout(timer);
  }, [look.finished, look.stays, visible]);
  // Gone once the fade has run. The latest onGone, without restarting the fade when it is a new function.
  const goneRef = React.useRef(onGone);
  goneRef.current = onGone;
  React.useEffect(() => {
    if (!leaving) return undefined;
    const timer = setTimeout(() => goneRef.current?.(), DOWNLOAD_SPEED_MS);
    return () => clearTimeout(timer);
  }, [leaving]);
  // The status is on the page empty first and gets its words DOWNLOAD_SAY_MS later, in the same node for as long
  // as the card lives: some screen readers skip a status that arrives already holding words. It speaks when it
  // starts, when the next one does, and when it is done; the share alone changes nothing here.
  const said = downloadSaid(name, what, more, done, status, note);
  const [spoken, setSpoken] = React.useState('');
  React.useEffect(() => {
    const timer = setTimeout(() => setSpoken(said), DOWNLOAD_SAY_MS);
    return () => clearTimeout(timer);
  }, [said]);
  return (
    <div
      className={ classNames(className, 'download-card', CONSTANT.CLASS_PREFIX) }
      data-state={ leaving ? 'leaving' : (look.finished ? 'done' : (status === 'failed' ? 'failed' : undefined)) }
      { ...restProps }
    >
      <span className="download-card-mark" aria-hidden="true" data-done={ done && !status ? 'true' : undefined } data-status={ status }>
        <Icon name={ look.icon } />
      </span>
      <div className="download-card-body">
        <span className="download-card-name">{ name }</span>
        <Progress
          percent={ look.percent }
          status={ look.bar }
          size="small"
          label={ `Downloading ${name}` }
          hideLabel
        />
        <span className="download-card-detail" aria-hidden="true">{ downloadDetail({ what, received, total, more, done, status, note }) }</span>
      </div>
      <span className="download-card-said" role="status">{ spoken }</span>
    </div>
  );
}
