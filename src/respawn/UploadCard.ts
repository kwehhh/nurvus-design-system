import classNames from 'classnames';
import CONSTANT from '../constants';
import { clampPercent } from '../progress';
import { UPLOAD_SAY_MS, uploadDetail, uploadSaid } from '../upload';
import Icon from './Icon';
import Progress from './Progress';
import { spawn, toNode, Child, ElementProps } from './spawn';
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
 * card.update({ percent: 60 }) moves the bar. What is going up (name, percent,
 * thumbnail, kind, more) changes in place, so the card and its status stay the
 * same elements; other changes rebuild the card and carry the status across.
 * Keep the element it returns.
 */
export default function UploadCard(props: UploadCardProps): NurvusElement<HTMLDivElement, UploadCardProps> {
  // The status: on the page empty first, then its words (UPLOAD_SAY_MS later), and the same node for as
  // long as the card lives. Some screen readers skip a status that arrives already holding words. A new
  // name or count changes the words, so they are said again; the percent alone changes nothing here.
  const status = spawn<HTMLSpanElement>({ tag: 'span', className: 'upload-card-said', role: 'status' });
  let said = '';
  let timer: ReturnType<typeof setTimeout> | undefined;
  const say = ({ name, more = 0 }: UploadCardProps) => {
    const words = uploadSaid(name, more);
    if (words === said) return;
    said = words;
    clearTimeout(timer);
    timer = setTimeout(() => { status.textContent = words; }, UPLOAD_SAY_MS);
  };
  // Everything but the status: the picture and the name, bar and words.
  const inside = ({ name, percent = 0, thumbnail, kind = 'file', more = 0 }: UploadCardProps): Child[] => {
    const value = clampPercent(percent);
    return [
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
    ];
  };
  const draw = ({ name, percent, thumbnail, kind, more, className, ...rest }: UploadCardProps) => spawn<HTMLDivElement>({
    ...rest,
    className: classNames(className, 'upload-card', CONSTANT.CLASS_PREFIX),
    children: [...inside({ name, percent, thumbnail, kind, more }), status],
  });
  const CONTENT = ['name', 'percent', 'thumbnail', 'kind', 'more'];
  const { mountEl, ...first } = props as UploadCardProps & { mountEl?: Element };
  let current: UploadCardProps = first;
  let live: NurvusElement<HTMLDivElement, UploadCardProps>;
  const wire = (el: NurvusElement<HTMLDivElement, UploadCardProps>): NurvusElement<HTMLDivElement, UploadCardProps> => {
    const rebuild = el.update;
    el.update = (changes) => {
      current = { ...current, ...changes };
      say(current);
      if (!Object.keys(changes).every((k) => CONTENT.includes(k))) {
        live = wire(rebuild(current));
        return live;
      }
      // What is going up: changed in place, in front of the status, which stays where it is.
      [...live.childNodes].forEach((node) => { if (node !== status) node.remove(); });
      inside(current).forEach((part) => live.insertBefore(toNode(part), status));
      return live;
    };
    return el;
  };
  live = wire(updatable(draw, props));
  say(current);
  return live;
}
