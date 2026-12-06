import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import Progress from '../Progress/Progress';
import { clampPercent } from '../../progress';
import { uploadDetail, uploadSaid } from '../../upload';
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
  /** Custom class name. */
  className?: string;
}

/**
 * A card that floats over the page while something uploads: its picture, its
 * name, a Progress bar and the share in words. It is drawn over the content,
 * not in it, so nothing on the page moves when an upload starts or ends.
 * Place it (absolute or fixed, above the bar it belongs to); it takes no
 * pointer, so the page under it still answers. From FieldRun.
 */
export default function UploadCard({
  className,
  name,
  percent = 0,
  thumbnail,
  kind = 'file',
  more = 0,
  ...restProps
}: UploadCardProps) {
  const value = clampPercent(percent);
  return (
    <div className={ classNames(className, 'upload-card', CONSTANT.CLASS_PREFIX) } { ...restProps }>
      { thumbnail && (
        <span className="upload-card-thumb" aria-hidden="true">
          <img src={ thumbnail } alt="" />
          { kind === 'video' && <Icon name="play" className="upload-card-play" /> }
        </span>
      ) }
      <div className="upload-card-body">
        <span className="upload-card-name">{ name }</span>
        <Progress percent={ value } size="small" label={ `Uploading ${name}` } hideLabel />
        <span className="upload-card-detail" aria-hidden="true">{ uploadDetail(value, kind, more) }</span>
      </div>
      <span className="upload-card-said" role="status">{ uploadSaid(name, more) }</span>
    </div>
  );
}
