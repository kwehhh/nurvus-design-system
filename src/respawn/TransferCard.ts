import classNames from 'classnames';
import CONSTANT from '../constants';
import {
  TRANSFER_HOLD_MS, TRANSFER_RETRY_LABEL, TRANSFER_SAY_MS, TRANSFER_SPEED_MS, TRANSFER_BAR, transferActions, transferBarLabel, transferBarMotion, transferBarValueText, transferDetail, transferLook, transferMark, transferSaid, transferWaits,
  type TransferBarMotion, type TransferKind, type TransferStatus,
} from '../transfer';
import type { IconName } from '../icons';
import Button from './Button';
import Icon from './Icon';
import Progress from './Progress';
import { spawn, toNode, Child, ElementProps } from './spawn';
import { NurvusElement } from './update';
import '../components/TransferCard/TransferCard.scss';

export type TransferCardKind = TransferKind;
export type TransferCardStatus = TransferStatus;
export type TransferCardBarMotion = TransferBarMotion;

export interface TransferCardProps extends ElementProps {
  /** Which way it goes: 'upload' or 'download'. It picks the arrow and the words ("Uploading", "Downloaded"). */
  kind?: TransferCardKind;
  /** Its title, one line: a file's name, or what it is of ("Front door", "Your photo", "Blade Sign, Garland Ave"). */
  name: string;
  /** What is going, in a few words, for the line under the bar: "22 photos", "the video", "3 pictures". */
  what?: string;
  /** How much has gone, in bytes. With `total`, the line counts them: "1.2 MB of 4.0 MB · 30%". */
  loaded?: number;
  /** Its whole size, in bytes. Leave it out when it isn't known: the words count what has gone. */
  total?: number;
  /** How far, 0 to 100, when there are no bytes to count (or to say it yourself): it wins over `loaded` / `total`. */
  percent?: number;
  /** How many more are waiting behind it. */
  more?: number;
  /** A picture of it (an image URL), 44 square, in place of the mark. */
  thumbnail?: string;
  /** With a `thumbnail`: a play mark on it, for a video. */
  video?: boolean;
  /** The mark at its start when there is no `thumbnail`; an icon's name draws that icon in place of the arrow while it goes; false: the words and the bar alone (as the React one's). */
  icon?: boolean | IconName;
  /** It rises a little and fades in when it is put on the page, and fades out when it goes. false: it is there and gone at once. */
  animate?: boolean;
  /** It has all gone: the bar fills and the words say so, for 1.5 seconds; then it fades away and onGone is called. */
  done?: boolean;
  /** How it ended, when not simply done: 'failed' or 'warning'. Either stays until `visible` is false. */
  status?: TransferCardStatus;
  /** Why it failed, or the catch, in a few words. Shown after the line's first words and said to screen readers. */
  note?: string;
  /** Keeps it up once done, until `visible` is false, instead of fading after 1.5 seconds. */
  stay?: boolean;
  /** false takes it away now, fading; then onGone is called. */
  visible?: boolean;
  /** Called once it has gone, done or taken away: take it off the page then (card.remove()). */
  onGone?: () => void;
  /** A failed card gets a Dismiss button (an X at its end) that calls this: card.update({ visible: false }) there. */
  onDismiss?: () => void;
  /** A failed card gets a small text button before the Dismiss X that calls this: start it again there (as the React one's). */
  onRetry?: () => void;
  /** What that button says. */
  retryLabel?: string;
  /** The line under the bar in your own words, in place of the one it writes. */
  detail?: string;
  /** The bar's name for screen readers, in your own words, in place of the one it writes (as the React one's). */
  barLabel?: string;
  /** What screen readers hear, in your own words, in place of what it writes. */
  said?: string;
  /** How the bar shows it is alive while it goes: 'sweep' (the default) or 'pulse'; 'none', a plain bar (as the React one's). */
  barMotion?: TransferCardBarMotion;
  /** Nothing is moving yet, or it has stalled: a piece slides along the track and the words say Waiting (as the React one's). */
  waiting?: boolean;
}

/** What the one card draws from, whoever asks: every choice made (the wrappers fill in their own defaults). */
export interface TransferParts {
  kind: TransferKind; name: string; what: string; loaded: number; total?: number; percent?: number; more: number; thumbnail?: string;
  video: boolean; icon: boolean | IconName; animate: boolean; done: boolean; status?: TransferStatus; note?: string; stay: boolean; visible: boolean;
  onGone?: () => void; onDismiss?: () => void; onRetry?: () => void; retryLabel?: string; detail?: string; barLabel?: string; said?: string; barMotion?: TransferBarMotion; waiting?: boolean;
}

const OWN = ['kind', 'name', 'what', 'loaded', 'total', 'percent', 'more', 'thumbnail', 'video', 'icon', 'animate', 'done', 'status', 'note', 'stay', 'visible', 'onGone', 'onDismiss', 'onRetry', 'retryLabel', 'detail', 'barLabel', 'said', 'barMotion', 'waiting'];

/**
 * The one card behind TransferCard, UploadCard and DownloadCard, as plain DOM. `read` turns a wrapper's props into the
 * card's parts (its defaults, its words); `legacy` is the name a card had before it was one card ("upload-card"),
 * kept on each part. Everything changes in place: the card, which rose in when it was put on the page, and its
 * status stay the same elements.
 */
export function transferCard<P extends ElementProps>(props: P, read: (props: P) => TransferParts, legacy?: string): NurvusElement<HTMLDivElement, P> {
  const { mountEl, ...first } = props as P & { mountEl?: Element };
  let current = first as unknown as P;
  const part = (name: string) => classNames(`transfer-card-${name}`, legacy ? `${legacy}-${name}` : undefined);
  // The status: on the page empty first, then its words (TRANSFER_SAY_MS later), the same node for as long as the
  // card lives. It speaks when it starts, when the next one does, and when it ends; the share alone says nothing.
  const status = spawn<HTMLSpanElement>({ tag: 'span', className: part('said'), role: 'status' });
  let said = '';
  let sayTimer: ReturnType<typeof setTimeout> | undefined;
  const say = (p: TransferParts) => {
    const words = p.said ?? transferSaid(p.kind, p.name, p.what, p.more, p.done, p.status, p.note, transferWaits(p.waiting, transferLook(p)));
    if (words === said) return;
    said = words;
    clearTimeout(sayTimer);
    sayTimer = setTimeout(() => { status.textContent = words; }, TRANSFER_SAY_MS);
  };
  const inside = (p: TransferParts): Child[] => {
    const look = transferLook(p);
    const offers = transferActions(p.status, !!p.onRetry, !!p.onDismiss);
    const dismiss = () => Button({ className: part('dismiss'), type: 'ghost', tone: 'muted', size: 'small', icon: 'close', 'aria-label': 'Dismiss', onClick: () => read(current).onDismiss?.() });
    return [
      p.icon && !p.thumbnail ? { tag: 'span', className: part('mark'), 'aria-hidden': 'true', ...(p.done && !p.status ? { 'data-done': 'true' } : {}), ...(p.status ? { 'data-status': p.status } : {}), children: Icon({ name: transferMark(look.icon, p.icon) }) } : null,
      p.thumbnail ? {
        tag: 'span',
        className: part('thumb'),
        'aria-hidden': 'true',
        children: [{ tag: 'img', src: p.thumbnail, alt: '' }, p.video ? Icon({ name: 'play', className: part('play') }) : null],
      } : null,
      {
        tag: 'div',
        className: part('body'),
        children: [
          { tag: 'span', className: part('name'), children: p.name },
          Progress({ percent: look.percent, status: look.bar, size: 'small', label: p.barLabel ?? transferBarLabel(p.kind, p.name), valueText: transferBarValueText(look, p.waiting), hideLabel: true }),
          { tag: 'span', className: part('detail'), 'aria-hidden': 'true', ...(p.status ? { 'data-note': 'true' } : {}), children: p.detail ?? transferDetail({ ...p, waiting: transferWaits(p.waiting, look) }) },
        ],
      },
      offers.retry ? {
        tag: 'span',
        className: part('actions'),
        children: [
          Button({ className: part('retry'), type: 'ghost', size: 'small', children: p.retryLabel ?? TRANSFER_RETRY_LABEL, onClick: () => read(current).onRetry?.() }),
          offers.dismiss ? dismiss() : null,
        ],
      } : null,
      offers.dismiss && !offers.retry ? dismiss() : null,
    ];
  };
  // The bar's motion and the wait (TransferCard.scss draws them from these two names), only while it goes. The bar is
  // made again at every update: its motion carries on from where the clock is (--nurvus-transfer-phase, a negative
  // delay), so a share that changes often never starts the sweep over.
  const bar = (p: TransferParts) => {
    const look = transferLook(p);
    const waits = transferWaits(p.waiting, look);
    const moves = transferBarMotion(p.barMotion, look, p.waiting);
    const ms = waits ? TRANSFER_BAR.waiting.ms : moves === 'none' ? 0 : TRANSFER_BAR[moves].ms;
    const now = typeof performance !== 'undefined' ? performance.now() : 0;
    return { waits, moves, phase: ms > 0 ? `-${Math.round(now % ms)}ms` : '' };
  };
  // `carry`: at an update only. As it is first made the motion starts from its beginning, and the card carries no style of its own.
  const setBar = (el: HTMLElement, p: TransferParts, carry: boolean) => {
    const { waits, moves, phase } = bar(p);
    if (moves === 'none') delete el.dataset.barMotion; else el.dataset.barMotion = moves;
    if (waits) el.dataset.waiting = 'true'; else delete el.dataset.waiting;
    if (phase && carry) el.style.setProperty('--nurvus-transfer-phase', phase); else el.style.removeProperty('--nurvus-transfer-phase');
  };
  const rest: Record<string, unknown> = {};
  Object.keys(first).forEach((key) => { if (!OWN.includes(key) && key !== 'className' && key !== 'received') rest[key] = (first as Record<string, unknown>)[key]; });
  const start = read(current);
  const names = () => classNames((current as { className?: string }).className, 'transfer-card', legacy, CONSTANT.CLASS_PREFIX);
  const card = spawn<HTMLDivElement>({
    ...rest,
    'data-kind': start.kind,
    ...(start.animate ? { 'data-animate': 'true' } : {}),
    ...(transferActions(start.status, !!start.onRetry, !!start.onDismiss).retry ? { 'data-retry': 'true' } : {}),
    className: names(),
    children: [...inside(start), status],
  }) as NurvusElement<HTMLDivElement, P>;
  setBar(card, start, false);

  // Leaving: on its way out, then onGone. Finished, it waits TRANSFER_HOLD_MS first; taken away, it goes now.
  let holdTimer: ReturnType<typeof setTimeout> | undefined;
  let goneTimer: ReturnType<typeof setTimeout> | undefined;
  const leave = (now: boolean) => {
    if (now) {
      clearTimeout(holdTimer);
      holdTimer = undefined;
      if (card.dataset.state === 'leaving') return;
      card.dataset.state = 'leaving';
      goneTimer = setTimeout(() => read(current).onGone?.(), read(current).animate ? TRANSFER_SPEED_MS : 0);
      return;
    }
    if (holdTimer || card.dataset.state === 'leaving') return;
    holdTimer = setTimeout(() => leave(true), TRANSFER_HOLD_MS);
  };
  const settle = (p: TransferParts) => {
    if (!p.visible) { leave(true); return; }
    const look = transferLook(p);
    if (look.finished || p.status === 'failed') {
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
    const p = read(current);
    if ('className' in changes) card.className = names();
    if ('style' in changes) {
      const style = (changes as { style?: unknown }).style;
      if (typeof style === 'string') card.setAttribute('style', style);
      else if (style && typeof style === 'object') Object.assign(card.style, style);
    }
    card.dataset.kind = p.kind;
    if (p.animate) card.dataset.animate = 'true'; else delete card.dataset.animate;
    if (transferActions(p.status, !!p.onRetry, !!p.onDismiss).retry) card.dataset.retry = 'true'; else delete card.dataset.retry;
    setBar(card, p, true);
    [...card.childNodes].forEach((node) => { if (node !== status) node.remove(); });
    inside(p).forEach((each) => { if (each !== null) card.insertBefore(toNode(each), status); });
    say(p);
    settle(p);
    return card;
  };
  say(start);
  settle(start);
  if (mountEl) mountEl.append(card);
  return card;
}

/**
 * The floating card for what goes up or comes down, as plain DOM, the same markup as the React one.
 * card.update({ loaded: 240e6, total: 734e6 }) moves the bar; card.update({ done: true }) fills it, says so for 1.5
 * seconds and fades it away, then onGone; card.update({ status: 'failed', note }) says why and stays, with Try now (onRetry) and Dismiss (onDismiss) to press. Keep the element
 * it returns.
 */
export default function TransferCard(props: TransferCardProps): NurvusElement<HTMLDivElement, TransferCardProps> {
  return transferCard(props, ({
    kind = 'download', name, what = 'the file', loaded = 0, total, percent, more = 0, thumbnail, video = false, icon = true, animate = true,
    done = false, status, note, stay = false, visible = true, onGone, onDismiss, onRetry, retryLabel = 'Try now', detail, barLabel, said, barMotion = 'sweep', waiting = false,
  }) => ({ kind, name, what, loaded, total, percent, more, thumbnail, video, icon, animate, done, status, note, stay, visible, onGone, onDismiss, onRetry, retryLabel, detail, barLabel, said, barMotion, waiting }));
}
