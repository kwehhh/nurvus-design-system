// COPIED by native/build.mjs from NURVUS's src/cardGrid.ts, as it is. Do not edit: change src/cardGrid.ts, then `npm run copy` in native/.
// A grid of cards, from its width alone: how many columns, how wide each card is, and where every card goes when the
// cards are of different heights (each into the shortest column, in order). Numbers only: no DOM and no React here, so
// the web, Respawn and React Native (@nurvus/native copies this file) lay cards out by the same rule.
import { PHONE } from './phone';
//
// The rule: a card is never narrower than `min`; there are as many columns as fit with `gap` between them; the cards
// share the row equally, so nothing is left over. A card's widest is then a leftover of `min`, not a number of its own:
// one px before another column fits. With 260 and 16: 535 in one column (2 × 260 + 16 − 1), 398 in two, 352 in three.
// On a phone the gap is 8, the page's own sides there (src/phone.ts): two small columns are `compactGap` apart, and so
// is one column in a grid under 640 wide (a phone's, or a column as narrow). One column in a wider grid (a list on a
// desk) keeps `gap`.

/** The golden ratio: a card's widest as its narrowest × 1.618 (cardGridGoldenMax). */
export const GOLDEN_RATIO = (1 + Math.sqrt(5)) / 2;

/** The sizes a grid of cards takes when none are given. */
export const CARD_GRID = {
  /** A card is at least this wide: about 35 letters of 14px text a line, inside 16 of padding each side. */
  min: 260,
  /** Cards are this far apart, across and down. */
  gap: 16,
  /** Two small columns, where two full ones don't fit: a small card is at least this wide. */
  compactMin: 136,
  /**
   * On a phone, cards are this far apart, across and down: 8, the step a phone's page keeps at its two sides, so two
   * small columns sit as far from each other as from the screen's edges, and the cards keep the width. One column in a
   * grid under 640 wide is 8 apart too.
   */
  compactGap: 8,
} as const;

export interface CardGridOptions {
  /** The grid's own width in px: the room the cards have, without the page's padding. */
  width: number;
  /** A card is at least this wide. 260 when not given. */
  min?: number;
  /** Space between two cards, across and down. 16 when not given. */
  gap?: number;
  /** A card is never wider than this; the room left over goes to the grid's two sides. Not given: cards fill the row. */
  max?: number;
  /**
   * Two small columns where two cards of `min` don't fit (a phone), as long as each is this wide or more. Not given:
   * one column there.
   */
  compactMin?: number;
  /**
   * Space between cards on a phone: the two small columns, or one column in a grid under 640 wide. 8 when not given,
   * or the grid's `gap` when that is smaller.
   */
  compactGap?: number;
}

export interface CardGridColumns {
  /** How many columns. */
  columns: number;
  /** How wide a card is, in whole px (the first `leftover` columns are 1 wider when no `max` holds them). */
  cardWidth: number;
  /** Space between two cards, across and down: `gap`, or `compactGap` on a phone (two small columns, or one column under 640 wide). */
  gap: number;
  /** True for the two small columns: the cards take smaller paddings. */
  compact: boolean;
  /** Px of the width no card takes: under one per column when the cards fill the row; the empty room when `max` holds them. */
  leftover: number;
  /** Each column's width: the px left over go one each to the first columns, so the last card ends on the grid's edge. */
  widths: number[];
  /** Each column's left edge. With `max` holding the cards, the columns sit in the middle. */
  lefts: number[];
}

const whole = (n: number | undefined, fallback: number): number => (typeof n === 'number' && Number.isFinite(n) && n >= 0 ? n : fallback);

/**
 * The columns of a grid of cards `width` wide. As many `min` columns as fit, `gap` apart; where not even two fit and
 * `compactMin` is given, two small columns `compactGap` apart; else one, `compactGap` apart in a grid under 640 wide (a
 * phone) and `gap` apart in a wider one. The cards share the row equally, up to `max`.
 */
export function cardGridColumns(options: CardGridOptions): CardGridColumns {
  const width = Math.max(0, Math.floor(whole(options.width, 0)));
  const min = Math.max(1, whole(options.min, CARD_GRID.min));
  const fullGap = whole(options.gap, CARD_GRID.gap);
  const compactGap = whole(options.compactGap, Math.min(fullGap, CARD_GRID.compactGap));
  const fit = Math.floor((width + fullGap) / (min + fullGap));
  const compact = fit < 2 && options.compactMin !== undefined && width >= 2 * whole(options.compactMin, CARD_GRID.compactMin) + compactGap;
  const columns = compact ? 2 : Math.max(1, fit);
  const gap = compact || (fit < 2 && width < PHONE.below) ? compactGap : fullGap;
  const room = Math.max(0, width - gap * (columns - 1));
  const shared = Math.floor(room / columns);
  const max = options.max !== undefined && Number.isFinite(options.max) && options.max > 0 ? Math.floor(options.max) : Infinity;
  const capped = shared > max;
  const cardWidth = capped ? max : shared;
  const leftover = room - cardWidth * columns;
  // Filling the row: the few px left over (fewer than there are columns) go one each to the first columns. Held by
  // `max`: every card is `max`, and the room left over is split between the two sides.
  const widths = Array.from({ length: columns }, (_, i) => cardWidth + (!capped && i < leftover ? 1 : 0));
  const start = capped ? Math.floor(leftover / 2) : 0;
  const lefts: number[] = [];
  widths.reduce((x, w) => { lefts.push(x); return x + w + gap; }, start);
  return { columns, cardWidth, gap, compact, leftover, widths, lefts };
}

/**
 * The narrowest and widest a card gets while the grid has `columns` columns and the cards fill the row: `min`, and one
 * px before another column fits. 260 and 16: 260 to 535 in one column, 398 in two, 352 in three, 329 in four.
 */
export function cardGridRange(columns: number, min: number = CARD_GRID.min, gap: number = CARD_GRID.gap): { from: number; to: number } {
  const n = Math.max(1, Math.floor(columns));
  const widest = (n + 1) * min + n * gap - 1;
  return { from: min, to: Math.ceil((widest - gap * (n - 1)) / n) };
}

/** A card's widest by the golden ratio: `min` × 1.618, to the nearest px. 260 gives 421. */
export function cardGridGoldenMax(min: number = CARD_GRID.min): number {
  return Math.round(min * GOLDEN_RATIO);
}

export interface CardPlace {
  /** Which column, from 0. */
  column: number;
  /** Its left edge in the grid. */
  x: number;
  /** Its top edge in the grid. */
  y: number;
  /** Its width: its column's. */
  width: number;
}

/**
 * Where every card goes: in order, each into the shortest column (the first of them when several are as short), so
 * they read across, and a card added at the end moves no other. `heights` are the cards' heights at their column's
 * width, in the cards' order; a fraction is rounded up, so the card under it is never less than the gap away.
 * Returns each card's place and the grid's height.
 */
export function cardGridPlaces(heights: readonly number[], grid: Pick<CardGridColumns, 'columns' | 'gap' | 'widths' | 'lefts'>): { places: CardPlace[]; height: number } {
  const feet = new Array<number>(Math.max(1, grid.columns)).fill(0);
  const places = heights.map((height) => {
    let column = 0;
    for (let i = 1; i < feet.length; i += 1) if (feet[i] < feet[column] - 0.5) column = i;
    const place = { column, x: grid.lefts[column] ?? 0, y: feet[column], width: grid.widths[column] ?? 0 };
    feet[column] += Math.ceil(Math.max(0, height)) + grid.gap;
    return place;
  });
  return { places, height: Math.max(0, Math.max(...feet) - grid.gap) };
}
