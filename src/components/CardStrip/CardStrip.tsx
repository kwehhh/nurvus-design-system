import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Button from '../Button/Button';
import Tag from '../Tag/Tag';
import type { TagTone } from '../Tag/Tag';
import Tooltip from '../Tooltip/Tooltip';
import Menu from '../Menu/Menu';
import type { MenuItem } from '../Menu/Menu';
import type { IconName } from '../../icons';
import { newFieldId } from '../../fieldId';
import { focusItem, triggerKey } from '../../dropdown';
import { FLOATS, placeFloat, followFloat } from '../../float';
import { CARD_STRIP, cardStripAfterAction, cardStripAfterRemove, cardStripEdges, cardStripControl, cardStripMove, cardStripPad, cardStripSlide, cardStripPinned, cardStripPosition, cardStripRemoves, cardStripReveal, cardStripStopAt, cardStripStops } from '../../cardStrip';
import '../Dropdown/Dropdown.scss';
import './CardStrip.scss';

const useLayout = typeof window === 'undefined' ? React.useEffect : React.useLayoutEffect;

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
  /**
   * What can be done to the card, where it is: Remove, Move Earlier, Move Later. One action is its own small button
   * at the card's end (its `icon`, or a cross), done in one press. Two or more are a menu behind a "more" button
   * there. The button is beside the card's own, never inside it, and the card's words are cut before it. With a mouse
   * it shows on the card under the pointer or with the keyboard's focus; under a finger it always shows.
   */
  actions?: CardStripAction[];
  /** What a screen reader calls this card's "more" button, in place of the strip's `menuLabel` and the title ("More for Packing list"). */
  menuLabel?: string;
}

/** One thing that can be done to a card. The shape of a Menu's action, with words for a name. */
export interface CardStripAction {
  /** What it does, in a word or two ("Remove"): the menu row's words, or the lone button's tooltip and, with the card's title, its name. */
  label: string;
  /** Called when it is chosen. Change `items` as it asks: the focus follows the card, or goes to the one that takes its place. */
  onSelect?: (event: React.MouseEvent<HTMLElement>) => void;
  /** Its icon: the lone button's drawing (a cross if you leave it out), or the menu row's. */
  icon?: IconName;
  /** Shown, but it can't be chosen now (Move Earlier on the first card). */
  disabled?: boolean;
  /** In a menu: a hairline above it, to set it apart (Remove under the moves). */
  divider?: boolean;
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
  /**
   * The app's own control that stays in view while the cards slide (a button that adds a card): beside the cards, at
   * the strip's end, and never over them. Where it would leave the cards less than one whole card and 32 of the next,
   * it goes under them instead. Its own Tab stop, after the cards. Keep it short: a small Button.
   */
  pinned?: React.ReactNode;
  /** What a card's "more" button (two or more `actions`) is called, before the card's title ("More, Packing list"), and its tooltip. "More" if you leave it out. */
  menuLabel?: string;
  /** The name of the arrow that slides back, for screen readers and its tooltip. "Previous" if you leave it out. */
  previousLabel?: string;
  /** The name of the arrow that slides on. "Next" if you leave it out. */
  nextLabel?: string;
  /**
   * Says where the person is among the cards, in a short caption under them, at their end edge ("3 of 8"): the card
   * that holds the keyboard's focus, else the one the row is slid to. For a long row, where how many more there are
   * matters. Not read by a screen reader, which is told the same by the list.
   */
  position?: boolean;
  /** The caption's words, from the card's place in `items` (0 for the first) and how many there are. "3 of 8" if you leave it out. */
  positionLabel?: (index: number, count: number) => string;
  /**
   * Called with the card the person is at (its place in `items`, 0 for the first) and how many there are: once it is
   * known, and each time either changes. With or without `position`, so an app can say it somewhere of its own.
   * Never called with no cards.
   */
  onPosition?: (index: number, count: number) => void;
  /** Custom class name. */
  className?: string;
}

const AFTER = ':is(a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"]))';
const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const rtlOf = (el: Element) => getComputedStyle(el).direction === 'rtl';
// From the keyboard (a browser too old to say counts as the keyboard).
const byKeys = (el: Element) => { try { return el.matches(':focus-visible'); } catch (_) { return true; } };
/** Puts what scrolls back where it was as a press began (`was`), now and once the browser has drawn: a press never slides the row. */
const keepStill = (track: HTMLElement, was: number | null) => {
  if (was === null) return;
  const back = () => { if (track.scrollLeft !== was) track.scrollLeft = was; };
  back();
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(back);
};
/** Slides what scrolls so `el` (a card's list item, or a control after the cards) is whole in view, clear of the arrows' room. */
const reveal = (track: HTMLElement, el: Element) => {
  const box = track.getBoundingClientRect();
  const at = el.getBoundingClientRect();
  const style = getComputedStyle(track);
  const rtl = style.direction === 'rtl';
  const by = cardStripReveal(rtl ? box.right - at.right : at.left - box.left, rtl ? box.right - at.left : at.right - box.left, box.width, parseFloat(style.scrollPaddingInlineStart) || 0, parseFloat(style.scrollPaddingInlineEnd) || 0);
  if (by) track.scrollBy({ left: rtl ? -by : by });
};
/** What is kept of the cards (the list items, and cardStripPosition's `starts` and `ends`) for one size of the row. An empty `key` has them read again. */
interface Edges { key: string; items: Element[]; starts: number[]; ends: number[] }
/**
 * Which card the person is at (cardStripPosition), -1 with none. The cards and their edges are read once for a size
 * of the row and kept in `kept`, so sliding reads only how far it is slid. `held` is a card whose menu is open (-1 for
 * none): the focus is in that menu, and the person is still at that card.
 */
/**
 * The caption that says where the person is. It keeps the card it is at itself (`say` is how it is told of another),
 * so a new place draws these words again and not the strip with every card in it. Hidden from a screen reader: the
 * list has told it the card's place and how many there are already.
 */
function Position({ from, count, label, say }: { from: number; count: number; label: (index: number, count: number) => string; say: React.MutableRefObject<(index: number) => void> }) {
  const [at, setAt] = React.useState(from);
  useLayout(() => { say.current = setAt; return () => { say.current = () => {}; }; }, [say]);
  return <div className="card-strip-position" aria-hidden="true">{ label(Math.min(at, count - 1), count) }</div>;
}
const whereIn = (track: HTMLElement, kept: Edges, held: number): number => {
  const slid = Math.abs(track.scrollLeft);
  const view = track.clientWidth;
  const rtl = rtlOf(track);
  const key = `${track.children.length} ${track.scrollWidth} ${view} ${rtl}`;
  if (kept.key !== key) {
    const box = track.getBoundingClientRect();
    kept.key = key;
    kept.items = [...track.children].filter((each) => each.classList.contains('card-strip-item'));
    const edges = kept.items.map((each) => { const at = each.getBoundingClientRect(); return rtl ? [box.right - at.right + slid, box.right - at.left + slid] : [at.left - box.left + slid, at.right - box.left + slid]; });
    kept.starts = edges.map((each) => each[0]);
    kept.ends = edges.map((each) => each[1]);
  }
  const has = (track.getRootNode() as Document | ShadowRoot).activeElement;
  const focused = has && track.contains(has) ? has.closest('.card-strip-item') : null;
  return cardStripPosition(slid, view, track.scrollWidth - view, kept.starts, kept.ends, held >= 0 ? held : focused ? kept.items.indexOf(focused) : -1);
};

/**
 * A row of small cards that slides sideways when they do not fit: each card 160 wide with a title, an optional line
 * and tag, 8 apart. A list to screen readers, and one Tab stop: the arrow keys move from card to card, Home and End go
 * to the ends, Enter opens, and Delete asks the app to remove. A finger slides it; with a mouse, a round arrow shows at
 * an end that has more, in room of its own. Nothing it holds makes the page wider. `bleed` lets the cards run under
 * the padding of the window they are in. A card can have its own actions (`actions`: one is a button on the card, more
 * are a menu), and one control can stay in view while the cards slide (`pinned`). `position` says where the person
 * is among the cards ("3 of 8").
 */
export default function CardStrip({
  items = [],
  label,
  onOpen,
  onRemove,
  bleed = 0,
  after,
  pinned,
  menuLabel = 'More',
  previousLabel = 'Previous',
  nextLabel = 'Next',
  position = false,
  positionLabel = (index, count) => `${index + 1} of ${count}`,
  onPosition,
  className,
  style,
  ...restProps
}: CardStripProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const track = React.useRef<HTMLUListElement>(null);
  const home = React.useRef<HTMLDivElement>(null);
  const popup = React.useRef<HTMLDivElement>(null);
  const slot = React.useRef<HTMLDivElement>(null);
  const made = React.useRef('');
  if (!made.current) made.current = newFieldId('card-strip');
  const pressedAt = React.useRef<number | null>(null);
  const [active, setActive] = React.useState<{ id: string; part: 'card' | 'actions' } | null>(null);
  const [edges, setEdges] = React.useState({ back: false, on: false });
  const [place, setPlace] = React.useState<'beside' | 'under'>('beside');
  // The cards' one menu: whose items it holds (kept while it leaves), and whether it shows.
  const [menu, setMenu] = React.useState<{ id: string; which: 'first' | 'last' } | null>(null);
  const [open, setOpen] = React.useState(false);
  const stop = cardStripStopAt(items, active);
  const stops = cardStripStops(items);
  // Every place the arrow keys stop at, in order: each card, then its menu button.
  const places = () => [...(track.current?.querySelectorAll<HTMLButtonElement>('.card-strip-card, .card-strip-more button') ?? [])];
  const cards = () => [...(track.current?.querySelectorAll<HTMLButtonElement>('.card-strip-card') ?? [])];
  const more = (id: string): HTMLButtonElement | null => {
    const at = items.findIndex((item) => item.id === id);
    return at < 0 ? null : track.current?.children[at]?.querySelector<HTMLButtonElement>('.card-strip-more button') ?? null;
  };
  const anyMenu = items.some((item) => cardStripControl(item) === 'menu');
  const openAt = menu ? items.findIndex((item) => item.id === menu.id) : -1;
  const hasPinned = pinned !== undefined && pinned !== null && pinned !== false;
  const rules = { ...FLOATS.dropdown, align: 'end' as const, fixed: true };
  // Where the person is among the cards: read only when it is asked for (`position` or `onPosition`). The first card
  // until the row is read, which is where a row at rest is. `told` is what onPosition was last called with.
  const tracks = position || !!onPosition;
  const at = React.useRef(0);
  const say = React.useRef<(index: number) => void>(() => {});
  const kept = React.useRef<Edges>({ key: '', items: [], starts: [], ends: [] });
  const told = React.useRef<{ index: number; count: number } | null>(null);
  const tell = React.useRef(onPosition);
  tell.current = onPosition;
  const heldAt = React.useRef(-1);
  heldAt.current = open ? openAt : -1;
  const reread = React.useRef(() => {});
  const frame = React.useRef(0);

  // Which ends have more: read when it is slid, when its box or what it holds changes size, never while it is drawn.
  React.useEffect(() => {
    const el = track.current;
    if (!el) return undefined;
    const count = items.length;
    kept.current.key = '';
    const read = () => {
      const next = cardStripEdges(el.scrollLeft, el.clientWidth, el.scrollWidth);
      setEdges((was) => (was.back === next.back && was.on === next.on ? was : next));
      if (!tracks) return;
      // Where the person is: read here, with the ends, a frame after a slide, a new size or the focus moving.
      const index = whereIn(el, kept.current, heldAt.current);
      if (index < 0) { told.current = null; return; }
      at.current = index;
      say.current(index);
      if (told.current && told.current.index === index && told.current.count === count) return;
      told.current = { index, count };
      tell.current?.(index, count);
    };
    // Slid since it was pressed (by a finger, a wheel, an arrow): where it was pressed is no longer where it stays.
    const soon = () => { if (pressedAt.current !== null && el.scrollLeft !== pressedAt.current) pressedAt.current = null; cancelAnimationFrame(frame.current); frame.current = requestAnimationFrame(read); };
    el.addEventListener('scroll', soon, { passive: true });
    const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(soon);
    watch?.observe(el);
    soon();
    reread.current = tracks ? soon : () => {};
    return () => { reread.current = () => {}; cancelAnimationFrame(frame.current); el.removeEventListener('scroll', soon); watch?.disconnect(); };
  }, [items.length, bleed, place, tracks]);

  // The control that stays: beside the cards while they keep their room, else under them. Read before it is drawn,
  // and whenever the strip or the control changes width.
  useLayout(() => {
    const el = root.current;
    const held = slot.current;
    if (!el || !held) { setPlace('beside'); return undefined; }
    const read = () => setPlace(cardStripPinned(el.clientWidth, held.offsetWidth));
    read();
    // Told of a new size, it is read on the next frame: moving the control as it is told would be told again at once.
    let frame = 0;
    const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => { cancelAnimationFrame(frame); frame = requestAnimationFrame(read); });
    watch?.observe(el);
    watch?.observe(held);
    return () => { cancelAnimationFrame(frame); watch?.disconnect(); };
  }, [hasPinned]);

  // After a card is removed with a key, the focus goes to the one in its place; with none left, to what follows.
  // After a card's menu changed the cards: to that card's menu button where it is now, or as after a removal.
  const removed = React.useRef<number | null>(null);
  const acted = React.useRef<{ id: string; at: number } | null>(null);
  const ids = items.map((item) => item.id).join('\u0000');
  // Other cards are drawn: a reading that was waiting is dropped before it can run, since it would be of the cards as
  // they were, and with the focus not yet handed to the card that takes a removed one's place. It is read again once
  // the focus is where it goes (below).
  useLayout(() => { kept.current.key = ''; if (tracks) cancelAnimationFrame(frame.current); }, [ids]);
  React.useEffect(() => {
    const at = removed.current;
    const did = acted.current;
    removed.current = null;
    acted.current = null;
    if (at === null && !did) return;
    // Only when the focus was lost with the card, or is still in the strip: never taken from somewhere else.
    const has = document.activeElement;
    if (has && has !== document.body && !root.current?.contains(has)) return;
    const to = did ? cardStripAfterAction(did.at, items.findIndex((item) => item.id === did.id), items.length) : at === null ? null : (() => { const card = cardStripAfterRemove(at, items.length); return card === null ? null : { card, part: 'card' as const }; })();
    const next = !to ? null : to.part === 'actions' ? more(items[to.card].id) : cards()[to.card];
    if (next) { next.focus(); const part = next.closest('.card-strip-item'); if (track.current && part) reveal(track.current, part); }
    else (track.current?.querySelector<HTMLElement>(`.card-strip-after ${AFTER}`) ?? slot.current?.querySelector<HTMLElement>(AFTER))?.focus();
  }, [ids]);

  // The menu: its items are drawn first, it is placed for where its button is now, and only then shown.
  useLayout(() => {
    if (!menu) return;
    placeFloat(more(menu.id), popup.current, rules);
    setOpen(true);
  }, [menu]);
  // Focus goes into the menu once it shows; while it is open it follows its button, and goes with it.
  React.useEffect(() => {
    if (!open || !menu) return undefined;
    if (home.current) focusItem(home.current, menu.which);
    return followFloat(more(menu.id), popup.current, rules, () => setOpen(false));
  }, [open, menu]);
  // A press anywhere else closes it (its own button opens and closes it itself); so does sliding its button out of sight.
  React.useEffect(() => {
    if (!open || !menu) return undefined;
    const away = (event: Event) => {
      const on = event.target as Element;
      if (popup.current?.contains(on) || (track.current?.contains(on) && on.closest?.('.card-strip-more'))) return;
      setOpen(false);
    };
    const slid = () => {
      const button = more(menu.id)?.getBoundingClientRect();
      const box = track.current?.getBoundingClientRect();
      if (!button || !box || button.right < box.left || button.left > box.right) setOpen(false);
    };
    const el = track.current;
    // pointerdown: a finger on a part of the page that takes no press sends no mousedown.
    document.addEventListener('pointerdown', away);
    el?.addEventListener('scroll', slid, { passive: true });
    return () => { document.removeEventListener('pointerdown', away); el?.removeEventListener('scroll', slid); };
  }, [open, menu]);
  // A card that has gone, or lost its menu, takes its open menu with it.
  const shown = menu ? items.find((item) => item.id === menu.id) : undefined;
  React.useEffect(() => { if (open && !(shown && cardStripControl(shown) === 'menu')) setOpen(false); }, [open, shown]);
  // The cards in another order, or a card's menu opening or closing: where the person is may have changed.
  React.useEffect(() => { reread.current(); }, [ids, open]);

  const show = (id: string, which: 'first' | 'last') => setMenu({ id, which });
  const close = (refocus: boolean) => { setOpen(false); if (refocus && menu) more(menu.id)?.focus(); };
  const isOpen = (id: string) => open && !!menu && menu.id === id;
  // Whether a card's menu was open when its button was pressed: the press itself may take the focus from the menu
  // and close it, and the click that follows must not open it again.
  const openAtPress = React.useRef<boolean | null>(null);
  // What the menu holds: the open card's actions, each closing the menu with the focus back on its button, and the
  // card noted so the focus can follow it if the action moves or removes it.
  const held: MenuItem[] = (shown && shown.actions && cardStripControl(shown) === 'menu' ? shown.actions : []).map((action) => ({
    ...action,
    onSelect: (event) => {
      if (menu) acted.current = { id: menu.id, at: items.findIndex((item) => item.id === menu.id) };
      if (action.onSelect) action.onSelect(event);
      close(true);
    },
  }));

  const slide = (way: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const pad = (cardStripPad(bleed) + (hasPinned && place === 'beside' ? CARD_STRIP.ringRoom : cardStripPad(bleed))) / 2;
    const to = cardStripSlide(Math.abs(el.scrollLeft), way, el.clientWidth, pad, el.scrollWidth - el.clientWidth);
    el.scrollTo({ left: rtlOf(el) ? -to : to, behavior: reduced() ? 'auto' : 'smooth' });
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
      ref={ root }
      className={ classNames(className, 'card-strip', CONSTANT.CLASS_PREFIX) }
      data-pinned={ hasPinned ? place : undefined }
      data-position={ position && items.length ? 'true' : undefined }
      style={ bleed > 0 ? { '--card-strip-bleed': `${bleed}px`, ...style } as React.CSSProperties : style }
      { ...restProps }
    >
      <div className="card-strip-view" data-back={ edges.back ? 'true' : undefined } data-on={ edges.on ? 'true' : undefined }>
        <div className="card-strip-window" onScroll={ (event) => { if (event.target === event.currentTarget) event.currentTarget.scrollLeft = 0; } }>
        <ul
          ref={ track }
          role="list"
          aria-label={ label }
          className="card-strip-track"
          // The keyboard's focus on a card, its menu button or a control after the cards: slid whole into view. A
          // press is left alone: what is pressed is in view already, and must not move from under the pointer.
          onFocus={ (event) => {
            const part = (event.target as Element).closest('.card-strip-item, .card-strip-after');
            if (part && byKeys(event.target as Element)) reveal(event.currentTarget, part);
            else keepStill(event.currentTarget, pressedAt.current);
            reread.current();
          } }
          onBlur={ () => reread.current() }
          // Where the row is as a press begins: a browser slides a pressed control that is cut by the edge into view
          // as it takes the focus, which moved the cards from under the pointer. The row stays where it was pressed.
          onPointerDown={ (event) => { pressedAt.current = event.currentTarget.scrollLeft; } }
          onKeyDown={ (event) => {
            const list = places();
            const at = list.indexOf(event.target as HTMLButtonElement);
            if (at < 0 || list.length !== stops.length) return;
            const to = cardStripMove(event.key, at, stops, rtlOf(event.currentTarget));
            const item = items[stops[at].card];
            if (to !== null) {
              event.preventDefault();
              list[to].focus();
            } else if (onRemove && cardStripRemoves(event.key) && item && !item.disabled) {
              event.preventDefault();
              removed.current = stops[at].card;
              onRemove(item.id);
            }
          } }
        >
          { items.map((item, i) => {
            const control = cardStripControl(item);
            const one = control === 'action' && item.actions ? item.actions[0] : null;
            const focused = () => { removed.current = null; setActive({ id: item.id, part: 'actions' }); };
            const here = !!stop && stop.card === i;
            return (
              <li key={ item.id } className="card-strip-item" data-actions={ control === 'none' ? undefined : control === 'action' ? 'one' : 'menu' } data-open={ isOpen(item.id) ? 'true' : undefined }>
                <button
                  type="button"
                  className="card-strip-card"
                  tabIndex={ here && stop.part === 'card' ? 0 : -1 }
                  title={ item.title }
                  aria-label={ item.label }
                  aria-current={ item.current ? 'true' : undefined }
                  aria-disabled={ item.disabled ? 'true' : undefined }
                  aria-keyshortcuts={ onRemove && !item.disabled ? 'Delete' : undefined }
                  data-faded={ item.faded ? 'true' : undefined }
                  style={ item.fill ? { '--card-strip-fill': item.fill } as React.CSSProperties : undefined }
                  onFocus={ () => {
                    removed.current = null;
                    setActive({ id: item.id, part: 'card' });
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
                { one ? (
                  <span className="card-strip-more">
                    <Tooltip id={ `${made.current}-more-${i + 1}-tip` } content={ one.label } placement="top">
                      <Button
                        htmlType="button"
                        type="ghost"
                        shape="round"
                        size="small"
                        icon={ one.icon ?? 'close' }
                        id={ `${made.current}-more-${i + 1}` }
                        aria-label={ `${one.label}, ${item.title}` }
                        aria-disabled={ one.disabled ? 'true' : undefined }
                        tabIndex={ here && stop.part === 'actions' ? 0 : -1 }
                        onFocus={ focused }
                        onClick={ (event) => {
                          if (one.disabled) return;
                          acted.current = { id: item.id, at: i };
                          one.onSelect?.(event);
                        } }
                      />
                    </Tooltip>
                  </span>
                ) : control === 'menu' ? (
                  <span className="card-strip-more">
                    <Button
                      htmlType="button"
                      type="ghost"
                      shape="round"
                      size="small"
                      icon="more-horizontal"
                      id={ `${made.current}-more-${i + 1}` }
                      aria-label={ item.menuLabel ?? `${menuLabel}, ${item.title}` }
                      title={ menuLabel }
                      aria-haspopup="menu"
                      aria-expanded={ isOpen(item.id) }
                      aria-controls={ `${made.current}-menu` }
                      tabIndex={ here && stop.part === 'actions' ? 0 : -1 }
                      onFocus={ focused }
                      onPointerDown={ () => { openAtPress.current = isOpen(item.id); } }
                      onClick={ () => {
                        const was = openAtPress.current ?? isOpen(item.id);
                        openAtPress.current = null;
                        if (was) close(false); else show(item.id, 'first');
                      } }
                      onKeyDown={ (event) => { const which = triggerKey(event.nativeEvent); if (which) { event.preventDefault(); show(item.id, which); } } }
                    />
                  </span>
                ) : null }
              </li>
            );
          }) }
          { after ? <li className="card-strip-after">{ after }</li> : null }
        </ul>
        </div>
        { arrow('previous', previousLabel, edges.back) }
        { arrow('next', nextLabel, edges.on) }
      </div>
      { hasPinned ? <div ref={ slot } className="card-strip-pinned">{ pinned }</div> : null }
      { position && items.length ? <Position from={ at.current } count={ items.length } label={ positionLabel } say={ say } /> : null }
      { anyMenu ? (
      <div
        ref={ home }
        className={ classNames('card-strip-menu', 'dropdown', CONSTANT.CLASS_PREFIX) }
        data-open={ open }
        data-align="end"
        data-fixed="true"
        onKeyDown={ (event) => { if (event.key === 'Escape' && open) { event.preventDefault(); close(true); } } }
        onBlur={ (event) => {
          const to = event.relatedTarget as Node | null;
          if (open && !popup.current?.contains(to) && !(menu && to === more(menu.id))) setOpen(false);
        } }
      >
        <div className="dropdown-popup" ref={ popup }>
          <Menu kind="actions" id={ `${made.current}-menu` } aria-labelledby={ openAt >= 0 ? `${made.current}-more-${openAt + 1}` : undefined } sections={ [{ items: held }] } />
        </div>
      </div>
      ) : null }
    </div>
  );
}
