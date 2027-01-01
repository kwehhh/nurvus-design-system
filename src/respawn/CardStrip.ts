import classNames from 'classnames';
import CONSTANT from '../constants';
import Button from './Button';
import Tag from './Tag';
import type { TagTone } from './Tag';
import Tooltip from './Tooltip';
import Menu from './Menu';
import type { MenuItem } from './Menu';
import type { IconName } from '../icons';
import { spawn, Child, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import { newFieldId } from '../fieldId';
import { focusItem, triggerKey } from '../dropdown';
import { FLOATS, placeFloat, followFloat } from '../float';
import { CARD_STRIP, cardStripAfterAction, cardStripAfterRemove, cardStripEdges, cardStripControl, cardStripMove, cardStripPad, cardStripSlide, cardStripPinned, cardStripPosition, cardStripRemoves, cardStripReveal, cardStripStopAt, cardStripStops } from '../cardStrip';
import '../components/Dropdown/Dropdown.scss';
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
  /** What can be done to the card: one action is its own small button at the card's end, two or more a menu behind a "more" button there. */
  actions?: CardStripAction[];
  /** What a screen reader calls this card's "more" button, in place of the strip's menuLabel and the title. */
  menuLabel?: string;
}

/** One thing that can be done to a card. As the React CardStrip's. */
export interface CardStripAction {
  /** What it does ("Remove"): the menu row's words, or the lone button's tooltip and, with the card's title, its name. */
  label: string;
  /** Called when it is chosen. Change the cards as it asks: strip.update({ items }). */
  onSelect?: (event: MouseEvent) => void;
  /** Its icon: the lone button's drawing (a cross if you leave it out), or the menu row's. */
  icon?: IconName;
  /** Shown, but it can't be chosen now. */
  disabled?: boolean;
  /** In a menu: a hairline above it. */
  divider?: boolean;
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
  /** The app's own controls after the last card. They slide with the cards. */
  after?: Child;
  /** The app's own control that stays in view while the cards slide: beside the cards at the strip's end, or under them where it would leave them too little room. */
  pinned?: Child;
  /** What a card's "more" button (two or more actions) is called, before the card's title ("More, Packing list"). "More" if you leave it out. */
  menuLabel?: string;
  /** The name of the arrow that slides back. "Previous" if you leave it out. */
  previousLabel?: string;
  /** The name of the arrow that slides on. "Next" if you leave it out. */
  nextLabel?: string;
  /** Says where the person is among the cards, in a short caption under them, at their end edge ("3 of 8"): the card that holds the keyboard's focus, else the one the row is slid to. Not read by a screen reader, which is told the same by the list. */
  position?: boolean;
  /** The caption's words, from the card's place in items (0 for the first) and how many there are. "3 of 8" if you leave it out. */
  positionLabel?: (index: number, count: number) => string;
  /** Called with the card the person is at (its place in items, 0 for the first) and how many there are: once it is known, and each time either changes. With or without position. Never called with no cards. */
  onPosition?: (index: number, count: number) => void;
}

type Root = NurvusElement<HTMLDivElement, CardStripProps>;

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
const CARD = '.card-strip-card';
const PLACES = '.card-strip-card, .card-strip-more button';
const FOCUSABLE = ':is(a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"]))';

/**
 * A row of small cards that slides sideways, as plain DOM: the same markup as the React CardStrip. The Tab stop, the
 * arrow keys, the two arrows, each card's menu and where the control that stays goes work in place, with no rebuild.
 * update() rebuilds it: what was slid to and the Tab stop are kept, and after onRemove, or after a card's menu moved
 * or removed its card, the focus goes where the React strip's goes.
 */
export default function CardStrip(props: CardStripProps = {}): Root {
  const made = newFieldId('card-strip');
  // Kept from one build to the next: the Tab stop (a card's id and which part), how far it was slid, a card just
  // removed by a key, the card whose menu just did something, the card the person was last at (`position`) and what
  // onPosition was last called with.
  let active: { id: string; part: 'card' | 'actions' } | null = null;
  let slid = 0;
  let removed: number | null = null;
  let acted: { id: string; at: number } | null = null;
  let stopWatch = () => {};
  let at = 0;
  let told: { index: number; count: number } | null = null;
  return updatable(({ items = [], label = '', onOpen, onRemove, bleed = 0, after, pinned, menuLabel = 'More', previousLabel = 'Previous', nextLabel = 'Next', position = false, positionLabel = (index: number, count: number) => `${index + 1} of ${count}`, onPosition, className, style, ...rest }: CardStripProps) => {
    stopWatch();
    // Where the person is among the cards: read only when it is asked for.
    const tracks = position || !!onPosition;
    let reread = () => {};
    if (!items.length) told = null;
    const stop = cardStripStopAt(items, active);
    const stops = cardStripStops(items);
    const anyMenu = items.some((item) => cardStripControl(item) === 'menu');
    const hasPinned = pinned !== undefined && pinned !== null && pinned !== false;
    const rules = { ...FLOATS.dropdown, align: 'end' as const, fixed: true };
    let root: HTMLDivElement;
    let track: HTMLUListElement;
    let home: HTMLDivElement | null = null;
    let popup: HTMLDivElement | null = null;
    let slot: HTMLDivElement | null = null;
    let place: 'beside' | 'under' = 'beside';
    // The cards' one menu: whose it is while it shows.
    let open: string | null = null;
    let unfollow = () => {};
    let openAtPress: boolean | null = null;
    let pressedAt: number | null = null;
    const cards = () => [...track.querySelectorAll<HTMLButtonElement>(CARD)];
    const places = () => [...track.querySelectorAll<HTMLButtonElement>(PLACES)];
    const more = (id: string): HTMLButtonElement | null => {
      const at = items.findIndex((item) => item.id === id);
      return at < 0 ? null : track.children[at]?.querySelector<HTMLButtonElement>('.card-strip-more button') ?? null;
    };
    // The Tab stop moves in place: this one, and no other.
    const stopHere = (el: HTMLElement) => places().forEach((each) => each.setAttribute('tabindex', each === el ? '0' : '-1'));
    const slide = (way: 1 | -1) => {
      const pad = (cardStripPad(bleed) + (hasPinned && place === 'beside' ? CARD_STRIP.ringRoom : cardStripPad(bleed))) / 2;
      const to = cardStripSlide(Math.abs(track.scrollLeft), way, track.clientWidth, pad, track.scrollWidth - track.clientWidth);
      track.scrollTo({ left: rtlOf(track) ? -to : to, behavior: reduced() ? 'auto' : 'smooth' });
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

    // The menu: filled with the card's actions, placed for where its button is now, then shown, the focus in it.
    // Choosing an action runs it and closes the menu with the focus back on its button; the card is noted, so the
    // focus can follow it if the action moves or removes it.
    const away = (event: Event) => {
      const on = event.target as Element;
      if (popup?.contains(on) || (track.contains(on) && on.closest?.('.card-strip-more'))) return;
      close(false);
    };
    function close(refocus: boolean) {
      if (open === null || !home) return;
      const button = more(open);
      button?.closest('.card-strip-item')?.removeAttribute('data-open');
      unfollow();
      unfollow = () => {};
      open = null;
      home.setAttribute('data-open', 'false');
      button?.setAttribute('aria-expanded', 'false');
      document.removeEventListener('pointerdown', away);
      if (refocus) button?.focus();
      reread();
    }
    function show(id: string, which: 'first' | 'last') {
      const at = items.findIndex((item) => item.id === id);
      const button = more(id);
      if (at < 0 || !button || !home || !popup) return;
      if (open !== null) close(false);
      const held: MenuItem[] = (items[at].actions || []).map((action) => ({
        ...action,
        onSelect: (event: MouseEvent) => {
          acted = { id, at };
          if (action.onSelect) action.onSelect(event);
          close(true);
        },
      }));
      popup.replaceChildren(Menu({ kind: 'actions', id: `${made}-menu`, 'aria-labelledby': `${made}-more-${at + 1}`, sections: [{ items: held }] }));
      placeFloat(button, popup, rules);
      unfollow = followFloat(button, popup, rules, () => close(false));
      open = id;
      home.setAttribute('data-open', 'true');
      button.setAttribute('aria-expanded', 'true');
      button.closest('.card-strip-item')?.setAttribute('data-open', 'true');
      // pointerdown: a finger on a part of the page that takes no press sends no mousedown.
      document.addEventListener('pointerdown', away);
      focusItem(home, which);
      reread();
    }

    track = spawn<HTMLUListElement>({
      tag: 'ul',
      role: 'list',
      'aria-label': label,
      className: 'card-strip-track',
      // The keyboard's focus on a card, its menu button or a control after the cards: slid whole into view. A press
      // is left alone: what is pressed is in view already, and must not move from under the pointer.
      events: {
        focusin: (event: FocusEvent) => {
          const part = (event.target as Element).closest('.card-strip-item, .card-strip-after');
          if (part && byKeys(event.target as Element)) reveal(track, part);
          else keepStill(track, pressedAt);
          reread();
        },
        focusout: () => reread(),
        // Where the row is as a press begins: a browser slides a pressed control that is cut by the edge into view
        // as it takes the focus, which moved the cards from under the pointer. The row stays where it was pressed.
        pointerdown: () => { pressedAt = track.scrollLeft; },
      },
      onKeyDown: (event: KeyboardEvent) => {
        const list = places();
        const at = list.indexOf(event.target as HTMLButtonElement);
        if (at < 0 || list.length !== stops.length) return;
        const to = cardStripMove(event.key, at, stops, rtlOf(track));
        const item = items[stops[at].card];
        if (to !== null) {
          event.preventDefault();
          list[to].focus();
        } else if (onRemove && cardStripRemoves(event.key) && item && !item.disabled) {
          event.preventDefault();
          removed = stops[at].card;
          onRemove(item.id);
        }
      },
      children: [
        ...items.map((item, i): Child => {
          const control = cardStripControl(item);
          const one = control === 'action' && item.actions ? item.actions[0] : null;
          const here = !!stop && stop.card === i;
          const focused = (event: FocusEvent) => {
            removed = null;
            active = { id: item.id, part: 'actions' };
            stopHere(event.currentTarget as HTMLButtonElement);
          };
          return {
            tag: 'li',
            className: 'card-strip-item',
            'data-actions': control === 'none' ? undefined : control === 'action' ? 'one' : 'menu',
            children: [
              {
                tag: 'button',
                type: 'button',
                className: 'card-strip-card',
                tabindex: here && stop.part === 'card' ? '0' : '-1',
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
                  active = { id: item.id, part: 'card' };
                  stopHere(card);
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
              one ? {
                tag: 'span',
                className: 'card-strip-more',
                children: Tooltip({
                  id: `${made}-more-${i + 1}-tip`,
                  content: one.label,
                  placement: 'top',
                  children: Button({
                    htmlType: 'button',
                    type: 'ghost',
                    shape: 'round',
                    size: 'small',
                    icon: one.icon ?? 'close',
                    id: `${made}-more-${i + 1}`,
                    'aria-label': `${one.label}, ${item.title}`,
                    'aria-disabled': one.disabled ? 'true' : undefined,
                    tabindex: here && stop.part === 'actions' ? '0' : '-1',
                    events: {
                      focus: focused,
                      click: (event: MouseEvent) => {
                        if (one.disabled) return;
                        acted = { id: item.id, at: i };
                        one.onSelect?.(event);
                      },
                    },
                  }),
                }),
              } : control === 'menu' ? {
                tag: 'span',
                className: 'card-strip-more',
                children: Button({
                  htmlType: 'button',
                  type: 'ghost',
                  shape: 'round',
                  size: 'small',
                  icon: 'more-horizontal',
                  id: `${made}-more-${i + 1}`,
                  'aria-label': item.menuLabel ?? `${menuLabel}, ${item.title}`,
                  title: menuLabel,
                  'aria-haspopup': 'menu',
                  'aria-expanded': false,
                  'aria-controls': `${made}-menu`,
                  tabindex: here && stop.part === 'actions' ? '0' : '-1',
                  events: {
                    focus: focused,
                    pointerdown: () => { openAtPress = open === item.id; },
                    click: () => {
                      const was = openAtPress ?? open === item.id;
                      openAtPress = null;
                      if (was) close(false); else show(item.id, 'first');
                    },
                    keydown: (event: KeyboardEvent) => { const which = triggerKey(event); if (which) { event.preventDefault(); show(item.id, which); } },
                  },
                }),
              } : null,
            ],
          };
        }),
        after ? { tag: 'li', className: 'card-strip-after', children: after } : null,
      ],
    });
    if (hasPinned) slot = spawn<HTMLDivElement>({ className: 'card-strip-pinned', children: pinned });
    // The caption: the card the person was last at until the row is read (the first, in a new strip: where a row at
    // rest is). Hidden from a screen reader: the list has told it the card's place and how many there are already.
    const said = position && items.length ? spawn<HTMLDivElement>({ className: 'card-strip-position', 'aria-hidden': 'true', children: positionLabel(Math.min(at, items.length - 1), items.length) }) : null;
    if (anyMenu) {
      popup = spawn<HTMLDivElement>({ className: 'dropdown-popup', children: Menu({ kind: 'actions', id: `${made}-menu`, sections: [{ items: [] }] }) });
      home = spawn<HTMLDivElement>({
        className: classNames('card-strip-menu', 'dropdown', CONSTANT.CLASS_PREFIX),
        'data-open': false,
        'data-align': 'end',
        'data-fixed': 'true',
        events: {
          keydown: (event: KeyboardEvent) => { if (event.key === 'Escape' && open !== null) { event.preventDefault(); close(true); } },
          focusout: (event: FocusEvent) => {
            const to = event.relatedTarget as Node | null;
            if (open !== null && !popup?.contains(to) && to !== more(open)) close(false);
          },
        },
        children: popup,
      });
    }
    // Which ends have more: read when it is slid and when its box changes size, and the arrows shown or not in place
    // (with each one's room, which the stylesheet cuts from the cards). An open menu whose button has slid out of
    // sight closes.
    let frame = 0;
    const kept: Edges = { key: '', items: [], starts: [], ends: [] };
    const view = spawn<HTMLDivElement>({ className: 'card-strip-view' });
    const flag = (name: string, on: boolean) => { if (on) view.setAttribute(name, 'true'); else view.removeAttribute(name); };
    const read = () => {
      slid = track.scrollLeft;
      const edges = cardStripEdges(track.scrollLeft, track.clientWidth, track.scrollWidth);
      previous.hidden = !edges.back;
      next.hidden = !edges.on;
      flag('data-back', edges.back);
      flag('data-on', edges.on);
      if (!tracks || !track.isConnected) return;
      // Where the person is: read here, with the ends, a frame after a slide, a new size or the focus moving.
      const index = whereIn(track, kept, open === null ? -1 : items.findIndex((item) => item.id === open));
      if (index < 0) { told = null; return; }
      at = index;
      if (said) { const words = positionLabel(index, items.length); if (said.textContent !== words) said.textContent = words; }
      if (told && told.index === index && told.count === items.length) return;
      told = { index, count: items.length };
      onPosition?.(index, items.length);
    };
    const soon = () => { if (typeof requestAnimationFrame === 'undefined') return; cancelAnimationFrame(frame); frame = requestAnimationFrame(read); };
    if (tracks) reread = soon;
    track.addEventListener('scroll', () => {
      // Slid since it was pressed (by a finger, a wheel, an arrow): where it was pressed is no longer where it stays.
      if (pressedAt !== null && track.scrollLeft !== pressedAt) pressedAt = null;
      soon();
      if (open === null) return;
      const button = more(open)?.getBoundingClientRect();
      const box = track.getBoundingClientRect();
      if (!button || button.right < box.left || button.left > box.right) close(false);
    }, { passive: true });
    const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(soon);
    watch?.observe(track);
    // What the cards are seen through: it cuts and never scrolls (a browser too old to say so is put back).
    const pane = spawn<HTMLDivElement>({ className: 'card-strip-window', events: { scroll: (event: Event) => { if (event.target === pane) pane.scrollLeft = 0; } }, children: track });
    view.append(pane, previous, next);
    root = spawn<HTMLDivElement>({
      className: classNames(className, 'card-strip', CONSTANT.CLASS_PREFIX),
      'data-pinned': hasPinned ? place : undefined,
      'data-position': said ? 'true' : undefined,
      style: bleed > 0 ? (typeof style === 'string' ? `--card-strip-bleed: ${bleed}px; ${style}` : { '--card-strip-bleed': `${bleed}px`, ...style }) : style,
      ...rest,
      tag: 'div',
      children: [view, slot, said, home],
    });
    // The control that stays: beside the cards while they keep their room, else under them. Read as soon as the strip
    // is in the page (a size watcher tells before the first drawing), and whenever the strip or the control changes width.
    const held = slot;
    // Told of a new size, it is read on the next frame: moving the control as it is told would be told again at once.
    let seatFrame = 0;
    const sit = () => {
      if (!held || !root.isConnected) return;
      const to = cardStripPinned(root.clientWidth, held.offsetWidth);
      if (to !== place) { place = to; root.setAttribute('data-pinned', place); }
    };
    const seat = held && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { cancelAnimationFrame(seatFrame); seatFrame = requestAnimationFrame(sit); }) : null;
    if (held) { seat?.observe(root); seat?.observe(held); Promise.resolve().then(sit); }
    stopWatch = () => { if (typeof cancelAnimationFrame !== 'undefined') { cancelAnimationFrame(frame); cancelAnimationFrame(seatFrame); } watch?.disconnect(); seat?.disconnect(); unfollow(); document.removeEventListener('pointerdown', away); };
    // A rebuild (update()): once the new strip is in the page, it is slid to where the old one was; after a card was
    // removed with a key the focus goes to the one in its place (with none left, to what follows the cards); after a
    // card's menu changed the cards, to that card's menu button where it is now, or as after a removal. Only when the
    // focus was lost with the card or is still in the strip: never taken from somewhere else.
    const was = slid;
    const gone = removed;
    const did = acted;
    removed = null;
    acted = null;
    if (was || gone !== null || did) {
      Promise.resolve().then(() => {
        if (!track.isConnected) return;
        if (was) track.scrollLeft = was;
        if (gone === null && !did) return;
        const has = document.activeElement;
        if (has && has !== document.body && !root.contains(has)) return;
        const card = gone === null ? null : cardStripAfterRemove(gone, items.length);
        const to = did ? cardStripAfterAction(did.at, items.findIndex((item) => item.id === did.id), items.length) : card === null ? null : { card, part: 'card' as const };
        const goes = !to ? null : to.part === 'actions' ? more(items[to.card].id) : cards()[to.card];
        if (goes) { goes.focus(); const part = goes.closest('.card-strip-item'); if (part) reveal(track, part); }
        else (track.querySelector<HTMLElement>(`.card-strip-after ${FOCUSABLE}`) ?? slot?.querySelector<HTMLElement>(FOCUSABLE))?.focus();
      });
    }
    return root;
  }, props);
}
