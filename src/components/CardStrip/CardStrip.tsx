import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Button from '../Button/Button';
import Tag from '../Tag/Tag';
import type { TagTone } from '../Tag/Tag';
import Tooltip from '../Tooltip/Tooltip';
import { newFieldId } from '../../fieldId';
import { cardStripAfterRemove, cardStripEdges, cardStripPad, cardStripPage, cardStripRemoves, cardStripStep, cardStripStop } from '../../cardStrip';
import './CardStrip.scss';

/** One small card: its id, its title, and what else it says. */
export interface CardStripItem {
  /** What onOpen and onRemove get. Each card's own. */
  id: string;
  /** Its title, on one line. One too long for the card is cut short by the card, with the whole of it as the card's tooltip. */
  title: string;
  /** A line under the title, in muted type, on one line. */
  text?: string;
  /** A short word before that line, as a small Tag ("Draft", "In Trash"). */
  tag?: string;
  /** The tag's tone: neutral if you leave it out. */
  tagTone?: TagTone;
  /** The card's colour instead of the theme's surface: any colour CSS takes, from the app. Pick one the theme's text reads on, as for a Panel's `fill`. */
  fill?: string;
  /** Drawn faded: its words in the muted colour and its fill thinned by half. It still opens. For something that is on its way out (in the trash), with a tag that says why. */
  faded?: boolean;
  /** The one that is open or shown now (aria-current): edged in the text colour. */
  current?: boolean;
  /** It can't be opened or removed now. It keeps its place and the arrow keys still reach it, so a screen reader can say what it is. */
  disabled?: boolean;
  /** What a screen reader calls the card, in place of its words ("Packing list, linked note 2 of 3"). */
  label?: string;
}

export interface CardStripProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The cards, in order. */
  items: CardStripItem[];
  /** What the cards are, read with the list ("Linked notes"). */
  label: string;
  /** Called with a card's id when it is pressed, or Enter or Space is pressed on it. */
  onOpen?: (id: string, event: React.MouseEvent<HTMLButtonElement>) => void;
  /**
   * Called with a card's id when Delete or Backspace is pressed on it. Take the card out of `items`: the focus moves to
   * the card that takes its place. A shortcut only: give a way to remove that needs no keyboard too (where the card opens).
   */
  onRemove?: (id: string) => void;
  /**
   * How far the strip reaches past its own box at each side, in px: the padding of what it is in (16 in a Modal or a
   * Sheet, and at a phone's edge). The cards then slide under that padding, to the window's edge, while the first one
   * rests on the content's line. 0 if you leave it out.
   */
  bleed?: number;
  /** The app's own controls after the last card (a button that adds one). They slide with the cards, and each is its own Tab stop. */
  after?: React.ReactNode;
  /** The name of the arrow that slides back, for screen readers and its tooltip. "Previous" if you leave it out. */
  previousLabel?: string;
  /** The name of the arrow that slides on. "Next" if you leave it out. */
  nextLabel?: string;
  /** Custom class name. */
  className?: string;
}

const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const rtlOf = (el: Element) => getComputedStyle(el).direction === 'rtl';

/**
 * A row of small cards that slides sideways when they do not fit: each card 160 wide with a title, an optional line
 * and tag, 8 apart. A list to screen readers, and one Tab stop: the arrow keys move from card to card, Home and End go
 * to the ends, Enter opens, and Delete asks the app to remove. A finger slides it; with a mouse, a round arrow shows at
 * an end that has more. Nothing it holds makes the page wider. `bleed` lets the cards run under the padding of the
 * window they are in.
 */
export default function CardStrip({
  items = [],
  label,
  onOpen,
  onRemove,
  bleed = 0,
  after,
  previousLabel = 'Previous',
  nextLabel = 'Next',
  className,
  style,
  ...restProps
}: CardStripProps) {
  const track = React.useRef<HTMLUListElement>(null);
  const made = React.useRef('');
  if (!made.current) made.current = newFieldId('card-strip');
  const [active, setActive] = React.useState<string | null>(null);
  const [edges, setEdges] = React.useState({ back: false, on: false });
  const stop = cardStripStop(items, active);
  const cards = () => [...(track.current?.querySelectorAll<HTMLButtonElement>('.card-strip-card') ?? [])];

  // Which ends have more: read when it is slid, when its box or what it holds changes size, never while it is drawn.
  React.useEffect(() => {
    const el = track.current;
    if (!el) return undefined;
    let frame = 0;
    const read = () => {
      const next = cardStripEdges(el.scrollLeft, el.clientWidth, el.scrollWidth);
      setEdges((was) => (was.back === next.back && was.on === next.on ? was : next));
    };
    const soon = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(read); };
    el.addEventListener('scroll', soon, { passive: true });
    const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(soon);
    watch?.observe(el);
    soon();
    return () => { cancelAnimationFrame(frame); el.removeEventListener('scroll', soon); watch?.disconnect(); };
  }, [items.length, bleed]);

  // After a card is removed with a key, the focus goes to the one in its place; with none left, to what follows.
  const removed = React.useRef<number | null>(null);
  const ids = items.map((item) => item.id).join('\u0000');
  React.useEffect(() => {
    const at = removed.current;
    removed.current = null;
    if (at === null) return;
    // Only when the focus was lost with the card, or is still in the strip: never taken from somewhere else.
    const has = document.activeElement;
    if (has && has !== document.body && !track.current?.contains(has)) return;
    const to = cardStripAfterRemove(at, items.length);
    if (to !== null) cards()[to]?.focus();
    else track.current?.querySelector<HTMLElement>('.card-strip-after :is(a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"]))')?.focus();
  }, [ids]);

  const slide = (way: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const far = cardStripPage(el.clientWidth, cardStripPad(bleed)) * way * (rtlOf(el) ? -1 : 1);
    el.scrollBy({ left: far, behavior: reduced() ? 'auto' : 'smooth' });
  };

  const arrow = (side: 'previous' | 'next', name: string, shown: boolean) => (
    <span className="card-strip-arrow" data-side={ side } hidden={ !shown }>
      <Tooltip id={ `${made.current}-${side}` } content={ name } placement="top">
        <Button htmlType="button" type="outline" shape="round" size="small" icon={ side === 'previous' ? 'chevron-left' : 'chevron-right' } aria-label={ name } tabIndex={ -1 } onClick={ () => slide(side === 'previous' ? -1 : 1) } />
      </Tooltip>
    </span>
  );

  return (
    <div
      className={ classNames(className, 'card-strip', CONSTANT.CLASS_PREFIX) }
      style={ bleed > 0 ? { '--card-strip-bleed': `${bleed}px`, ...style } as React.CSSProperties : style }
      { ...restProps }
    >
      <ul
        ref={ track }
        role="list"
        aria-label={ label }
        className="card-strip-track"
        onKeyDown={ (event) => {
          const list = cards();
          const at = list.indexOf(event.target as HTMLButtonElement);
          if (at < 0) return;
          const to = cardStripStep(event.key, at, list.length, rtlOf(event.currentTarget));
          if (to !== null) {
            event.preventDefault();
            list[to].focus();
          } else if (onRemove && cardStripRemoves(event.key) && items[at] && !items[at].disabled) {
            event.preventDefault();
            removed.current = at;
            onRemove(items[at].id);
          }
        } }
      >
        { items.map((item, i) => (
          <li key={ item.id } className="card-strip-item">
            <button
              type="button"
              className="card-strip-card"
              tabIndex={ i === stop ? 0 : -1 }
              title={ item.title }
              aria-label={ item.label }
              aria-current={ item.current ? 'true' : undefined }
              aria-disabled={ item.disabled ? 'true' : undefined }
              aria-keyshortcuts={ onRemove && !item.disabled ? 'Delete' : undefined }
              data-faded={ item.faded ? 'true' : undefined }
              style={ item.fill ? { '--card-strip-fill': item.fill } as React.CSSProperties : undefined }
              onFocus={ (event) => {
                removed.current = null;
                setActive(item.id);
                event.currentTarget.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
              } }
              onClick={ (event) => { if (!item.disabled) onOpen?.(item.id, event); } }
            >
              <span className="card-strip-title">{ item.title }</span>
              { item.text || item.tag ? (
                <span className="card-strip-line">
                  { item.tag ? <Tag size="small" tone={ item.tagTone }>{ item.tag }</Tag> : null }
                  { item.text ? <span className="card-strip-text">{ item.text }</span> : null }
                </span>
              ) : null }
            </button>
          </li>
        )) }
        { after ? <li className="card-strip-after">{ after }</li> : null }
      </ul>
      { arrow('previous', previousLabel, edges.back) }
      { arrow('next', nextLabel, edges.on) }
    </div>
  );
}
