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
 * its two sides, `pad`), and never less than one, so a card is never skipped and the next one rests on the line.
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
