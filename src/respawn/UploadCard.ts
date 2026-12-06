import classNames from 'classnames';
import CONSTANT from '../constants';
import { clampPercent } from '../progress';
import { uploadDetail, uploadSaid } from '../upload';
import Icon from './Icon';
import Progress from './Progress';
import { spawn, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/UploadCard/UploadCard.scss';

export interface UploadCardProps extends ElementProps {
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
}

/**
 * The floating upload card as plain DOM, the same markup as the React one.
 * card.update({ percent: 60 }) moves the bar; keep the element it returns.
 */
export default function UploadCard(props: UploadCardProps): NurvusElement<HTMLDivElement, UploadCardProps> {
  return updatable(({ name, percent = 0, thumbnail, kind = 'file', more = 0, className, ...rest }: UploadCardProps) => {
    const value = clampPercent(percent);
    return spawn<HTMLDivElement>({
      ...rest,
      className: classNames(className, 'upload-card', CONSTANT.CLASS_PREFIX),
      children: [
        thumbnail ? {
          tag: 'span',
          className: 'upload-card-thumb',
          'aria-hidden': 'true',
          children: [
            { tag: 'img', src: thumbnail, alt: '' },
            kind === 'video' ? Icon({ name: 'play', className: 'upload-card-play' }) : null,
          ],
        } : null,
        {
          tag: 'div',
          className: 'upload-card-body',
          children: [
            { tag: 'span', className: 'upload-card-name', children: name },
            Progress({ percent: value, size: 'small', label: `Uploading ${name}`, hideLabel: true }),
            { tag: 'span', className: 'upload-card-detail', 'aria-hidden': 'true', children: uploadDetail(value, kind, more) },
          ],
        },
        { tag: 'span', className: 'upload-card-said', role: 'status', children: uploadSaid(name, more) },
      ],
    });
  }, props);
}
