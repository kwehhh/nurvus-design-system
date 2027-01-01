// COPIED by native/build.mjs from NURVUS's src/cardStrip.ts, as it is but its imports (./components/CardStrip/metrics.json -> ./cardStripMetrics.json).
// Do not edit: change src/cardStrip.ts, then `npm run copy` in native/.
// CardStrip's rules, shared by the React and the Respawn CardStrip, and copied as they are into @nurvus/native
// (native/build.mjs). No React and no DOM here.
import metrics from './cardStripMetrics.json';

/** CardStrip's sizes, in px (src/components/CardStrip/metrics.json, the one copy). */
export const CARD_STRIP = {
  cardWidth: metrics.cardWidth,
  gap: metrics.gap,
  padding: metrics.padding,
  paddingWide: metrics.paddingWide,
  wideFrom: metrics.wideFrom,
  line: metrics.line,
  borderWidth: metrics.borderWidth,
  minHeight: metrics.minHeight,
  radius: metrics.radius,
  tagGap: metrics.tagGap,
  ringRoom: metrics.ringRoom,
  arrow: metrics.arrow,
  arrowInset: metrics.arrowInset,
  arrowGap: metrics.arrowGap,
  pinnedGap: metrics.pinnedGap,
  pinnedKeep: metrics.pinnedKeep,
  actionButton: metrics.actionButton,
  actionInset: metrics.actionInset,
  actionGap: metrics.actionGap,
  positionGap: metrics.positionGap,
} as const;

/**
 * Where a key moves the focus in a CardStrip: → the next card and ← the one before (the other way round where the
 * page reads right to left, `rtl`), Home the first, End the last. It stops at the ends: a strip has two, and going
 * round would fling what scrolls from one to the other. `at` is the card that has the focus (-1 for none). null for
 * any other key, which is then the page's.
 */
export function cardStripStep(key: string, at: number, count: number, rtl: boolean = false): number | null {
  if (count < 1) return null;
  const on = rtl ? 'ArrowLeft' : 'ArrowRight';
  const back = rtl ? 'ArrowRight' : 'ArrowLeft';
  if (key === on) return at < 0 ? 0 : Math.min(count - 1, at + 1);
  if (key === back) return at < 0 ? 0 : Math.max(0, at - 1);
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return null;
}

/** True for the keys that ask to take a card away: Delete and Backspace (a Mac's keyboard has no other). */
export const cardStripRemoves = (key: string): boolean => key === 'Delete' || key === 'Backspace';

/**
 * Which card takes the focus once the card at `at` has gone, among the `count` that are left: the one that moved into
 * its place, or the new last one when the last went. null when none is left (the focus then goes to what follows the
 * cards).
 */
export function cardStripAfterRemove(at: number, count: number): number | null {
  if (count < 1) return null;
  return Math.max(0, Math.min(at, count - 1));
}

/**
 * Whether there are cards out of sight before and after what shows: `scrollLeft`, `clientWidth` and `scrollWidth` as
 * the element that scrolls gives them. Where the page reads right to left a browser counts scrollLeft down from 0, so
 * its size is what is read. Within 1px of an end counts as at it (a browser rounds).
 */
export function cardStripEdges(scrollLeft: number, clientWidth: number, scrollWidth: number): { back: boolean; on: boolean } {
  const gone = Math.abs(scrollLeft);
  const most = Math.max(0, scrollWidth - clientWidth);
  return { back: gone > 1, on: most - gone > 1 };
}

/**
 * How far an arrow slides the strip, in px: the whole cards that fit in what shows (`clientWidth`, less the room at
 * its two sides, `pad`: the bleed or the ring's room, and with a mouse the arrows' own room, cardStripArrowRoom), and
 * never less than one, so a card is never skipped and the next one rests on the line.
 */
export function cardStripPage(clientWidth: number, pad: number = 0): number {
  const each = CARD_STRIP.cardWidth + CARD_STRIP.gap;
  const fit = Math.floor((clientWidth - 2 * pad + CARD_STRIP.gap) / each);
  return Math.max(1, Number.isFinite(fit) ? fit : 1) * each;
}

/**
 * The card that is the strip's Tab stop: the one last focused (`active`, an id) while it is still there, else the
 * current one, else the first. -1 with no cards.
 */
export function cardStripStop(items: { id: string; current?: boolean }[], active?: string | null): number {
  if (!items.length) return -1;
  const kept = active == null ? -1 : items.findIndex((item) => item.id === active);
  if (kept >= 0) return kept;
  const current = items.findIndex((item) => item.current);
  return current >= 0 ? current : 0;
}

/** The room at each side of the cards inside what scrolls: `bleed`, and never less than the focus ring needs. */
export const cardStripPad = (bleed: number = 0): number => Math.max(CARD_STRIP.ringRoom, Number.isFinite(bleed) && bleed > 0 ? bleed : 0);

/**
 * The room an arrow keeps for itself at the end it is shown at, in px: the arrow and the gap to the card that rests
 * beside it (32 + 8). The cards are cut before it, so no card's words are ever under an arrow; and where a mouse has
 * the arrows a card comes to rest that far in (all but the first, which rests on the content's line with no arrow).
 */
export const cardStripArrowRoom = (): number => CARD_STRIP.arrow + CARD_STRIP.arrowGap;

/** A place the keyboard's focus can be in a strip: a card (its index), or that card's own control (its one action's button, or its menu's). */
export interface CardStripAt { card: number; part: 'card' | 'actions' }

/**
 * What a card's `actions` are drawn as: nothing with none, the one action's own small button with one ('action': it
 * is done in one press, with nothing to open), a "more" button that opens a menu of them with two or more ('menu').
 */
export function cardStripControl(item: { actions?: readonly unknown[] | null }): 'none' | 'action' | 'menu' {
  const count = item.actions ? item.actions.length : 0;
  return count < 1 ? 'none' : count === 1 ? 'action' : 'menu';
}

/**
 * Every place the arrow keys stop at, in the order they are drawn: each card, then that card's own control where it
 * has one. A card and its control are side by side in the list item, never one inside the other.
 */
export function cardStripStops(items: readonly { actions?: readonly unknown[] | null }[]): CardStripAt[] {
  const stops: CardStripAt[] = [];
  items.forEach((item, card) => {
    stops.push({ card, part: 'card' });
    if (cardStripControl(item) !== 'none') stops.push({ card, part: 'actions' });
  });
  return stops;
}

/**
 * Where a key moves the focus among a strip's stops (cardStripStops): → the next stop and ← the one before (the
 * other way round right to left), so from a card → is its own control and then the next card; Home the first card,
 * End the last card (a card is what the strip holds; its control is one → from it). It stops at the ends. `at` is
 * the stop that has the focus (-1 for none). null for any other key. With no actions it is cardStripStep.
 */
export function cardStripMove(key: string, at: number, stops: readonly CardStripAt[], rtl: boolean = false): number | null {
  const count = stops.length;
  if (count < 1) return null;
  if (key === 'End') {
    for (let i = count - 1; i >= 0; i -= 1) if (stops[i].part === 'card') return i;
    return count - 1;
  }
  return cardStripStep(key, at, count, rtl);
}

/**
 * The strip's Tab stop as a place: the card or card's control last focused (`active`: a card's id and which part)
 * while that card is still there (its control only while it still has actions), else the current card, else the
 * first. null with no cards.
 */
export function cardStripStopAt(items: readonly { id: string; current?: boolean; actions?: readonly unknown[] | null }[], active?: { id: string; part: 'card' | 'actions' } | null): CardStripAt | null {
  const card = cardStripStop(items as { id: string; current?: boolean }[], active ? active.id : null);
  if (card < 0) return null;
  const control = !!active && items[card].id === active.id && active.part === 'actions' && cardStripControl(items[card]) !== 'none';
  return { card, part: control ? 'actions' : 'card' };
}

/**
 * Where the focus goes after one of a card's actions did something to the cards: `now` is where that card is among
 * the `count` cards there are now (-1 if it has gone), `was` where it was. Still there (moved earlier or later): its
 * own control again, so the same action can be chosen again. Gone: the card that took its place, as after Delete.
 * null when no card is left (the focus then goes to what follows the cards).
 */
export function cardStripAfterAction(was: number, now: number, count: number): CardStripAt | null {
  if (now >= 0 && now < count) return { card: now, part: 'actions' };
  const to = cardStripAfterRemove(was, count);
  return to === null ? null : { card: to, part: 'card' };
}

/**
 * Where the control that stays (`pinned`) goes: beside the cards, at the strip's end, while the cards keep
 * pinnedKeep beside it (one whole card and 32 of the next), else under them. `room` is the strip's own width and
 * `pinnedWidth` the control's, both in px. A width that is not known yet (0) is beside.
 */
export function cardStripPinned(room: number, pinnedWidth: number): 'beside' | 'under' {
  if (!(room > 0) || !(pinnedWidth > 0)) return 'beside';
  return room - pinnedWidth - CARD_STRIP.pinnedGap >= CARD_STRIP.pinnedKeep ? 'beside' : 'under';
}

/**
 * How far to slide the cards so that the one the keyboard has just reached is whole in view, in px along the way the
 * page reads (0: it already is). `start` and `end` are the card's edges from the start edge of what scrolls, `view`
 * that box's width, `padStart` and `padEnd` the room kept at its two sides (the bleed or the ring's room, and the
 * arrows' room with a mouse). A card that is not whole goes to where it rests: its start on the line the cards rest
 * on. So the browser's own coming to rest agrees, and never pulls a focused card back under an edge or an arrow.
 * Past an end the browser stops at the end, where no arrow shows and the card is whole.
 */
export function cardStripReveal(start: number, end: number, view: number, padStart: number = 0, padEnd: number = 0): number {
  if (start >= padStart - 0.5 && end <= view - padEnd + 0.5) return 0;
  return start - padStart;
}

/**
 * Where an arrow slides the strip to, in px from its start (0 to `most`, the furthest it slides): `way` 1 on, -1
 * back, from `slid`, where it is now. It goes on by the whole cards that fit between the two arrows' rooms
 * (cardStripPage) and lands where a card rests: its start one arrow's room in from the line the cards start on, clear
 * of the Previous arrow; or the very start, where the first card rests on the line and no arrow shows; or the end.
 * Worked out here and not left to the browser's own coming to rest, which one engine skips after a slide by script.
 * `pad` is the room at each side of what scrolls without the arrows' (the bleed or the ring's).
 */
export function cardStripSlide(slid: number, way: 1 | -1, clientWidth: number, pad: number, most: number): number {
  const each = CARD_STRIP.cardWidth + CARD_STRIP.gap;
  const room = cardStripArrowRoom();
  const cards = cardStripPage(clientWidth, pad + room) / each;
  const first = slid <= 0 ? 0 : Math.round((slid + room) / each);
  const next = first + way * cards;
  const to = next <= 0 ? 0 : next * each - room;
  return Math.max(0, Math.min(Math.max(0, most), to));
}

/**
 * Which card the person is at, for "3 of 8" (0 for the first; -1 with no cards). `slid` is how far the row is slid
 * from its start (0 to `most`, the furthest it slides), `view` the width of what shows, `starts` and `ends` each
 * card's two edges from the start of what slides, in px along the way the page reads. One point is watched, and it
 * crosses the view as the row is slid: at the row's start it is the view's start, at the row's end the view's end, and
 * in between it is as far across the view as the row is slid of its way. The card under that point is the one (in a
 * gap, the nearer; the earlier when as near). So the first card is the one at rest and the last at the end, whatever
 * fits in the view; every card is passed on the way, and sliding on never goes back a card. A row that fits whole
 * does not slide, and is at its first card. `focus` is the card that holds the keyboard's focus (its own button too),
 * -1 for none: it is the one while any of it shows, since that is where the person is; slid out of sight, the row says
 * where it is slid to.
 */
export function cardStripPosition(slid: number, view: number, most: number, starts: readonly number[], ends: readonly number[], focus: number = -1): number {
  const count = Math.min(starts.length, ends.length);
  if (count < 1) return -1;
  const far = Number.isFinite(most) && most > 0 ? most : 0;
  const gone = Math.max(0, Math.min(far, Number.isFinite(slid) ? slid : 0));
  const wide = Number.isFinite(view) && view > 0 ? view : 0;
  if (focus >= 0 && focus < count && (!wide || (ends[focus] > gone && starts[focus] < gone + wide))) return focus;
  const point = gone + (far ? gone / far : 0) * wide;
  for (let i = 0; i < count; i += 1) {
    if (point < starts[i]) return i > 0 && point - ends[i - 1] <= starts[i] - point ? i - 1 : i;
    if (point <= ends[i]) return i;
  }
  return count - 1;
}
