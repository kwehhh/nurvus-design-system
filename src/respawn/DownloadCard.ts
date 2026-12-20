import classNames from 'classnames';
import CONSTANT from '../constants';
import { DOWNLOAD_HOLD_MS, DOWNLOAD_SAY_MS, DOWNLOAD_SPEED_MS, downloadDetail, downloadLook, downloadSaid, type DownloadStatus } from '../download';
import Icon from './Icon';
import Progress from './Progress';
import { spawn, toNode, Child, ElementProps } from './spawn';
import { NurvusElement } from './update';
import '../components/DownloadCard/DownloadCard.scss';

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
}

/**
 * The floating download card as plain DOM, the same markup as the React one.
 * card.update({ received: 240e6, total: 734e6 }) moves the bar; card.update({ done: true })
 * fills it, says so for 1.5 seconds and fades it away, then onGone. Everything changes
 * in place: the card, which rose in when it was put on the page, and its status stay
 * the same elements. Keep the element it returns.
 */
export default function DownloadCard(props: DownloadCardProps): NurvusElement<HTMLDivElement, DownloadCardProps> {
  const { mountEl, ...first } = props as DownloadCardProps & { mountEl?: Element };
  let current: DownloadCardProps = first;
  // The status: on the page empty first, then its words (DOWNLOAD_SAY_MS later), the same node for as long as the
  // card lives. It speaks when it starts, when the next one does, and when it is done; the share alone says nothing.
  const status = spawn<HTMLSpanElement>({ tag: 'span', className: 'download-card-said', role: 'status' });
  let said = '';
  let sayTimer: ReturnType<typeof setTimeout> | undefined;
  const say = ({ name, what = 'the file', more = 0, done = false, status: ended, note }: DownloadCardProps) => {
    const words = downloadSaid(name, what, more, done, ended, note);
    if (words === said) return;
    said = words;
    clearTimeout(sayTimer);
    sayTimer = setTimeout(() => { status.textContent = words; }, DOWNLOAD_SAY_MS);
  };
  const inside = ({ name, what = 'the file', received = 0, total, more = 0, done = false, status, note, stay = false }: DownloadCardProps): Child[] => {
    const look = downloadLook({ received, total, done, status, stay });
    return [
    { tag: 'span', className: 'download-card-mark', 'aria-hidden': 'true', ...(done && !status ? { 'data-done': 'true' } : {}), ...(status ? { 'data-status': status } : {}), children: Icon({ name: look.icon }) },
    {
      tag: 'div',
      className: 'download-card-body',
      children: [
        { tag: 'span', className: 'download-card-name', children: name },
        Progress({ percent: look.percent, status: look.bar, size: 'small', label: `Downloading ${name}`, hideLabel: true }),
        { tag: 'span', className: 'download-card-detail', 'aria-hidden': 'true', children: downloadDetail({ what, received, total, more, done, status, note }) },
      ],
    },
    ];
  };
  const { name: _n, what: _w, received: _r, total: _t, more: _m, done: _d, status: _s, note: _o, stay: _y, visible: _v, onGone: _g, className, ...rest } = first;
  const card = spawn<HTMLDivElement>({
    ...rest,
    className: classNames(className, 'download-card', CONSTANT.CLASS_PREFIX),
    children: [...inside(first), status],
  }) as NurvusElement<HTMLDivElement, DownloadCardProps>;

  // Leaving: fading out, then onGone. Done, it waits DOWNLOAD_HOLD_MS first; taken away, it goes now.
  let holdTimer: ReturnType<typeof setTimeout> | undefined;
  let goneTimer: ReturnType<typeof setTimeout> | undefined;
  const leave = (now: boolean) => {
    if (now) {
      clearTimeout(holdTimer);
      holdTimer = undefined;
      if (card.dataset.state === 'leaving') return;
      card.dataset.state = 'leaving';
      goneTimer = setTimeout(() => current.onGone?.(), DOWNLOAD_SPEED_MS);
      return;
    }
    if (holdTimer || card.dataset.state === 'leaving') return;
    holdTimer = setTimeout(() => leave(true), DOWNLOAD_HOLD_MS);
  };
  const settle = ({ received = 0, total, done = false, status, stay = false, visible = true }: DownloadCardProps) => {
    if (!visible) { leave(true); return; }
    const look = downloadLook({ received, total, done, status, stay });
    if (look.finished || status === 'failed') {
      if (card.dataset.state !== 'leaving') card.dataset.state = look.finished ? 'done' : 'failed';
      // Failed, a warning, or stay: it waits for visible false.
      if (look.stays) { clearTimeout(holdTimer); holdTimer = undefined; return; }
      leave(false);
      return;
    }
    // Back: not done and shown again.
    clearTimeout(holdTimer);
    clearTimeout(goneTimer);
    holdTimer = undefined;
    delete card.dataset.state;
  };

  card.update = (changes) => {
    current = { ...current, ...changes };
    if ('className' in changes) card.className = classNames(current.className, 'download-card', CONSTANT.CLASS_PREFIX);
    [...card.childNodes].forEach((node) => { if (node !== status) node.remove(); });
    inside(current).forEach((part) => card.insertBefore(toNode(part), status));
    say(current);
    settle(current);
    return card;
  };
  say(current);
  settle(current);
  if (mountEl) mountEl.append(card);
  return card;
}
