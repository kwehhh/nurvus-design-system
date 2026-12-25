import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import Progress from '../Progress/Progress';
import { clampPercent } from '../../progress';
import { UPLOAD_HOLD_MS, UPLOAD_SAY_MS, UPLOAD_SPEED_MS, uploadDetail, uploadSaid } from '../../upload';
import './UploadCard.scss';

export interface UploadCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** What is going up: the file's name, or what it is of ("Front door"). One line. */
  name: string;
  /** How far along, 0 to 100. */
  percent?: number;
  /** A picture of it (an image URL), 44 square. Leave it out when there is none. */
  thumbnail?: string;
  /** What it is, in a word: "photo", "video", "file". A video gets a play mark on its picture. */
  kind?: string;
  /** How many more are waiting behind it. */
  more?: number;
  /** A mark at its start when there is no `thumbnail`: the upload arrow, and a check once it is `done`. */
  icon?: boolean;
  /** It rises a little and fades in when it is put on the page, and fades out when it goes (`done`, or `visible` false). Without it, it is there and gone at once. */
  animate?: boolean;
  /** It has all gone up: the bar fills and the words say "Uploaded", for 1.5 seconds; then it goes and onGone is called. */
  done?: boolean;
  /** false takes it away now (fading, with `animate`); then onGone is called. */
  visible?: boolean;
  /** Called once it has gone, done or taken away: take it off the page then. */
  onGone?: () => void;
  /** Custom class name. */
  className?: string;
}

/**
 * A card that floats over the page while something uploads: its picture, its
 * name, a Progress bar and the share in words. It is drawn over the content,
 * not in it, so nothing on the page moves when an upload starts or ends.
 * Place it (absolute or fixed, above the bar it belongs to); it takes no
 * pointer, so the page under it still answers. From FieldRun.
 *
 * As it was, it is there while the page renders it. Three things are asked
 * for, each on its own: `icon` (a mark when there is no picture), `animate`
 * (it rises in and fades out, as DownloadCard does) and `done` (it says so
 * for 1.5 seconds, then goes and calls onGone).
 */
export default function UploadCard({
  className,
  name,
  percent = 0,
  thumbnail,
  kind = 'file',
  more = 0,
  icon = false,
  animate = false,
  done = false,
  visible = true,
  onGone,
  ...restProps
}: UploadCardProps) {
  const value = done ? 100 : clampPercent(percent);
  // Leaving: on its way out. Done, it waits UPLOAD_HOLD_MS first; taken away, it goes now.
  const [leaving, setLeaving] = React.useState(!visible);
  React.useEffect(() => {
    // After the frame, not in the effect's own run: the state follows the props, a step behind.
    const timer = setTimeout(() => setLeaving(!visible || done), !visible ? 0 : (done ? UPLOAD_HOLD_MS : 0));
    return () => clearTimeout(timer);
  }, [done, visible]);
  // Gone once the fade has run (at once without animate). The latest onGone, without restarting when it is a new function.
  const goneRef = React.useRef(onGone);
  goneRef.current = onGone;
  React.useEffect(() => {
    if (!leaving) return undefined;
    const timer = setTimeout(() => goneRef.current?.(), animate ? UPLOAD_SPEED_MS : 0);
    return () => clearTimeout(timer);
  }, [leaving, animate]);
  // The status is on the page empty first and gets its words UPLOAD_SAY_MS later, in
  // the same node for as long as the card lives: some screen readers skip a status
  // that arrives already holding words. A new name or count changes the words, so
  // they are said again; the percent alone changes nothing here.
  const said = uploadSaid(name, more, done);
  const [spoken, setSpoken] = React.useState('');
  React.useEffect(() => {
    const timer = setTimeout(() => setSpoken(said), UPLOAD_SAY_MS);
    return () => clearTimeout(timer);
  }, [said]);
  return (
    <div
      className={ classNames(className, 'upload-card', CONSTANT.CLASS_PREFIX) }
      data-animate={ animate || undefined }
      data-state={ leaving ? 'leaving' : (done ? 'done' : undefined) }
      { ...restProps }
    >
      { icon && !thumbnail && (
        <span className="upload-card-mark" aria-hidden="true" data-done={ done || undefined }>
          <Icon name={ done ? 'check' : 'upload' } />
        </span>
      ) }
      { thumbnail && (
        <span className="upload-card-thumb" aria-hidden="true">
          <img src={ thumbnail } alt="" />
          { kind === 'video' && <Icon name="play" className="upload-card-play" /> }
        </span>
      ) }
      <div className="upload-card-body">
        <span className="upload-card-name">{ name }</span>
        <Progress percent={ value } status={ done ? 'success' : undefined } size="small" label={ `Uploading ${name}` } hideLabel />
        <span className="upload-card-detail" aria-hidden="true">{ uploadDetail(value, kind, more, done) }</span>
      </div>
      <span className="upload-card-said" role="status">{ spoken }</span>
    </div>
  );
}
