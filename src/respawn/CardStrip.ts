import classNames from 'classnames';
import CONSTANT from '../constants';
import Button from './Button';
import Tag from './Tag';
import type { TagTone } from './Tag';
import Tooltip from './Tooltip';
import { spawn, Child, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import { newFieldId } from '../fieldId';
import { cardStripAfterRemove, cardStripEdges, cardStripPad, cardStripPage, cardStripRemoves, cardStripStep, cardStripStop } from '../cardStrip';
import '../components/CardStrip/CardStrip.scss';

/** One small card: its id, its title, and what else it says. As the React CardStrip's. */
export interface CardStripItem {
  id: string;
  title: string;
  /** A line under the title, in muted type, on one line. */
  text?: string;
  /** A short word before that line, as a small Tag. */
  tag?: string;
  tagTone?: TagTone;
  /** The card's colour instead of the theme's surface. */
  fill?: string;
  /** Drawn faded; it still opens. */
  faded?: boolean;
  /** The one that is open or shown now (aria-current). */
  current?: boolean;
  /** It can't be opened or removed now; the arrow keys still reach it. */
  disabled?: boolean;
  /** What a screen reader calls the card, in place of its words. */
  label?: string;
}

export interface CardStripProps extends ElementProps {
  /** The cards, in order. */
  items?: CardStripItem[];
  /** What the cards are, read with the list ("Linked notes"). */
  label?: string;
  /** Called with a card's id when it is pressed, or Enter or Space is pressed on it. */
  onOpen?: (id: string, event: MouseEvent) => void;
  /** Called with a card's id when Delete or Backspace is pressed on it. Take it out: strip.update({ items }); the focus moves to the card in its place. */
  onRemove?: (id: string) => void;
  /** How far the strip reaches past its own box at each side, in px: the padding of what it is in (16 in a Modal or a Sheet). 0 if you leave it out. */
  bleed?: number;
  /** The app's own controls after the last card. */
  after?: Child;
  /** The name of the arrow that slides back. "Previous" if you leave it out. */
  previousLabel?: string;
  /** The name of the arrow that slides on. "Next" if you leave it out. */
  nextLabel?: string;
}

type Root = NurvusElement<HTMLDivElement, CardStripProps>;

const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const rtlOf = (el: Element) => getComputedStyle(el).direction === 'rtl';
const CARD = '.card-strip-card';
const AFTER = '.card-strip-after :is(a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"]))';

/**
 * A row of small cards that slides sideways, as plain DOM: the same markup as the React CardStrip. The Tab stop, the
 * arrow keys and the two arrows work in place, with no rebuild. update() rebuilds it: what was slid to and the Tab stop
 * are kept, and after onRemove the focus goes to the card that took the removed one's place.
 */
export default function CardStrip(props: CardStripProps = {}): Root {
  const made = newFieldId('card-strip');
  // Kept from one build to the next: the Tab stop (a card's id), how far it was slid, and a card just removed by a key.
  let active: string | null = null;
  let slid = 0;
  let removed: number | null = null;
  let stopWatch = () => {};
  return updatable(({ items = [], label = '', onOpen, onRemove, bleed = 0, after, previousLabel = 'Previous', nextLabel = 'Next', className, style, ...rest }: CardStripProps) => {
    stopWatch();
    const stop = cardStripStop(items, active);
    let track: HTMLUListElement;
    const cards = () => [...track.querySelectorAll<HTMLButtonElement>(CARD)];
    const slide = (way: 1 | -1) => {
      const far = cardStripPage(track.clientWidth, cardStripPad(bleed)) * way * (rtlOf(track) ? -1 : 1);
      track.scrollBy({ left: far, behavior: reduced() ? 'auto' : 'smooth' });
    };
    const arrow = (side: 'previous' | 'next', name: string) => spawn<HTMLSpanElement>({
      tag: 'span',
      className: 'card-strip-arrow',
      'data-side': side,
      hidden: true,
      children: Tooltip({
        id: `${made}-${side}`,
        content: name,
        placement: 'top',
        children: Button({ htmlType: 'button', type: 'outline', shape: 'round', size: 'small', icon: side === 'previous' ? 'chevron-left' : 'chevron-right', 'aria-label': name, tabindex: '-1', onClick: () => slide(side === 'previous' ? -1 : 1) }),
      }),
    });
    const previous = arrow('previous', previousLabel);
    const next = arrow('next', nextLabel);
    track = spawn<HTMLUListElement>({
      tag: 'ul',
      role: 'list',
      'aria-label': label,
      className: 'card-strip-track',
      onKeyDown: (event: KeyboardEvent) => {
        const list = cards();
        const at = list.indexOf(event.target as HTMLButtonElement);
        if (at < 0) return;
        const to = cardStripStep(event.key, at, list.length, rtlOf(track));
        if (to !== null) {
          event.preventDefault();
          list[to].focus();
        } else if (onRemove && cardStripRemoves(event.key) && items[at] && !items[at].disabled) {
          event.preventDefault();
          removed = at;
          onRemove(items[at].id);
        }
      },
      children: [
        ...items.map((item, i): Child => ({
          tag: 'li',
          className: 'card-strip-item',
          children: {
            tag: 'button',
            type: 'button',
            className: 'card-strip-card',
            tabindex: i === stop ? '0' : '-1',
            title: item.title,
            'aria-label': item.label,
            'aria-current': item.current ? 'true' : undefined,
            'aria-disabled': item.disabled ? 'true' : undefined,
            'aria-keyshortcuts': onRemove && !item.disabled ? 'Delete' : undefined,
            'data-faded': item.faded ? 'true' : undefined,
            style: item.fill ? { '--card-strip-fill': item.fill } : undefined,
            onFocus: (event: FocusEvent) => {
              const card = event.currentTarget as HTMLButtonElement;
              removed = null;
              active = item.id;
              // The Tab stop moves in place: this card, and no other.
              cards().forEach((each) => each.setAttribute('tabindex', each === card ? '0' : '-1'));
              card.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
            },
            onClick: (event: MouseEvent) => { if (!item.disabled) onOpen?.(item.id, event); },
            children: [
              { tag: 'span', className: 'card-strip-title', children: item.title },
              item.text || item.tag ? {
                tag: 'span',
                className: 'card-strip-line',
                children: [
                  item.tag ? Tag({ size: 'small', tone: item.tagTone, children: item.tag }) : null,
                  item.text ? { tag: 'span', className: 'card-strip-text', children: item.text } : null,
                ],
              } : null,
            ],
          },
        })),
        after ? { tag: 'li', className: 'card-strip-after', children: after } : null,
      ],
    });
    // Which ends have more: read when it is slid and when its box changes size, and the arrows shown or not in place.
    let frame = 0;
    const read = () => {
      slid = track.scrollLeft;
      const edges = cardStripEdges(track.scrollLeft, track.clientWidth, track.scrollWidth);
      previous.hidden = !edges.back;
      next.hidden = !edges.on;
    };
    const soon = () => { if (typeof requestAnimationFrame === 'undefined') return; cancelAnimationFrame(frame); frame = requestAnimationFrame(read); };
    track.addEventListener('scroll', soon, { passive: true });
    const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(soon);
    watch?.observe(track);
    stopWatch = () => { if (typeof cancelAnimationFrame !== 'undefined') cancelAnimationFrame(frame); watch?.disconnect(); };
    // A rebuild (update()): once the new strip is in the page, it is slid to where the old one was, and after a card
    // was removed with a key the focus goes to the one in its place (with none left, to what follows the cards). Only
    // when the focus was lost with the card or is still in the strip: never taken from somewhere else.
    const was = slid;
    const gone = removed;
    removed = null;
    if (was || gone !== null) {
      Promise.resolve().then(() => {
        if (!track.isConnected) return;
        if (was) track.scrollLeft = was;
        if (gone === null) return;
        const has = document.activeElement;
        if (has && has !== document.body && !track.contains(has)) return;
        const to = cardStripAfterRemove(gone, items.length);
        if (to !== null) cards()[to]?.focus();
        else track.querySelector<HTMLElement>(AFTER)?.focus();
      });
    }
    return spawn<HTMLDivElement>({
      className: classNames(className, 'card-strip', CONSTANT.CLASS_PREFIX),
      style: bleed > 0 ? (typeof style === 'string' ? `--card-strip-bleed: ${bleed}px; ${style}` : { '--card-strip-bleed': `${bleed}px`, ...style }) : style,
      ...rest,
      tag: 'div',
      children: [track, previous, next],
    });
  }, props);
}
