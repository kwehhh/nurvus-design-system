import classNames from 'classnames';
import CONSTANT from '../constants';
import { clampPercent } from '../progress';
import { UPLOAD_HOLD_MS, UPLOAD_SAY_MS, UPLOAD_SPEED_MS, uploadDetail, uploadSaid } from '../upload';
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
  /** A mark at its start when there is no `thumbnail`: the upload arrow, and a check once it is `done`. */
  icon?: boolean;
  /** It rises a little and fades in when it is put on the page, and fades out when it goes (`done`, or `visible` false). Without it, it is there and gone at once. */
  animate?: boolean;
  /** It has all gone up: the bar fills and the words say "Uploaded", for 1.5 seconds; then it goes and onGone is called. */
  done?: boolean;
  /** false takes it away now (fading, with `animate`); then onGone is called. */
  visible?: boolean;
  /** Called once it has gone, done or taken away: take it off the page then (card.remove()). */
  onGone?: () => void;
}

/**
 * The floating upload card as plain DOM, the same markup as the React one.
 * card.update({ percent: 60 }) moves the bar. What is going up (name, percent,
 * thumbnail, kind, more) changes in place, so the card and its status stay the
 * same elements; other changes rebuild the card and carry the status across.
 * card.update({ done: true }) fills it, says so for 1.5 seconds and takes it away
 * (fading, with animate), then onGone. Keep the element it returns.
 */
export default function UploadCard(props: UploadCardProps): NurvusElement<HTMLDivElement, UploadCardProps> {
  // The status: on the page empty first, then its words (UPLOAD_SAY_MS later), and the same node for as
  // long as the card lives. Some screen readers skip a status that arrives already holding words. A new
  // name or count changes the words, so they are said again; the percent alone changes nothing here.
  const status = spawn<HTMLSpanElement>({ tag: 'span', className: 'upload-card-said', role: 'status' });
  let said = '';
  let timer: ReturnType<typeof setTimeout> | undefined;
  const say = ({ name, more = 0, done = false }: UploadCardProps) => {
    const words = uploadSaid(name, more, done);
    if (words === said) return;
    said = words;
    clearTimeout(timer);
    timer = setTimeout(() => { status.textContent = words; }, UPLOAD_SAY_MS);
  };
  // Everything but the status: the picture and the name, bar and words.
  const inside = ({ name, percent = 0, thumbnail, kind = 'file', more = 0, icon = false, done = false }: UploadCardProps): Child[] => {
    const value = done ? 100 : clampPercent(percent);
    return [
      icon && !thumbnail ? { tag: 'span', className: 'upload-card-mark', 'aria-hidden': 'true', ...(done ? { 'data-done': 'true' } : {}), children: Icon({ name: done ? 'check' : 'upload' }) } : null,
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
          Progress({ percent: value, ...(done ? { status: 'success' as const } : {}), size: 'small', label: `Uploading ${name}`, hideLabel: true }),
          { tag: 'span', className: 'upload-card-detail', 'aria-hidden': 'true', children: uploadDetail(value, kind, more, done) },
        ],
      },
    ];
  };
  const draw = ({ name, percent, thumbnail, kind, more, icon, done, animate, visible: _v, onGone: _g, className, ...rest }: UploadCardProps) => spawn<HTMLDivElement>({
    ...rest,
    ...(animate ? { 'data-animate': 'true' } : {}),
    className: classNames(className, 'upload-card', CONSTANT.CLASS_PREFIX),
    children: [...inside({ name, percent, thumbnail, kind, more, icon, done }), status],
  });
  // What changes in place: what is going up, and whether it is done or taken away (the card is the same element, so
  // it does not rise in a second time).
  const CONTENT = ['name', 'percent', 'thumbnail', 'kind', 'more', 'icon', 'done', 'visible', 'onGone'];
  // Leaving: on its way out, then onGone. Done, it waits UPLOAD_HOLD_MS first; taken away, it goes now.
  let holdTimer: ReturnType<typeof setTimeout> | undefined;
  let goneTimer: ReturnType<typeof setTimeout> | undefined;
  const leave = () => {
    clearTimeout(holdTimer);
    holdTimer = undefined;
    if (live.dataset.state === 'leaving') return;
    live.dataset.state = 'leaving';
    goneTimer = setTimeout(() => current.onGone?.(), current.animate ? UPLOAD_SPEED_MS : 0);
  };
  const settle = ({ done = false, visible = true }: UploadCardProps) => {
    if (!visible) { leave(); return; }
    if (done) {
      if (live.dataset.state !== 'leaving') live.dataset.state = 'done';
      if (!holdTimer && live.dataset.state !== 'leaving') holdTimer = setTimeout(leave, UPLOAD_HOLD_MS);
      return;
    }
    // Back: not done and shown again.
    clearTimeout(holdTimer);
    clearTimeout(goneTimer);
    holdTimer = undefined;
    delete live.dataset.state;
  };
  const { mountEl, ...first } = props as UploadCardProps & { mountEl?: Element };
  let current: UploadCardProps = first;
  let live: NurvusElement<HTMLDivElement, UploadCardProps>;
  const wire = (el: NurvusElement<HTMLDivElement, UploadCardProps>): NurvusElement<HTMLDivElement, UploadCardProps> => {
    const rebuild = el.update;
    el.update = (changes) => {
      current = { ...current, ...changes };
      say(current);
      if (!Object.keys(changes).every((k) => CONTENT.includes(k))) {
        const state = live.dataset.state;
        live = wire(rebuild(current));
        if (state) live.dataset.state = state;
        settle(current);
        return live;
      }
      // What is going up: changed in place, in front of the status, which stays where it is.
      [...live.childNodes].forEach((node) => { if (node !== status) node.remove(); });
      inside(current).forEach((part) => live.insertBefore(toNode(part), status));
      settle(current);
      return live;
    };
    return el;
  };
  live = wire(updatable(draw, props));
  say(current);
  settle(current);
  return live;
}
