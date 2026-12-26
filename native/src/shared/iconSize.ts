// COPIED by native/build.mjs from NURVUS's src/iconSize.ts, as it is. Do not edit: change src/iconSize.ts, then `npm run copy` in native/.
// How big an Icon is when no size is given: beside words. No React here; @nurvus/native reads the same file.

/** The icon grid: 24 units, of which the middle 20 are drawn in (2 units of room on every side). */
export const ICON_GRID = 24;
export const ICON_LIVE = 20;

/**
 * A capital letter's height as a share of the text size: the design data's capHeight.sans (src/styles/type.json),
 * written here too so a page that draws an icon does not carry the whole type scale (tests/unit/iconSize.test.ts
 * keeps the two the same).
 */
export const CAP_HEIGHT = 0.7275;

const round = (n: number) => Math.round(n * 10000) / 10000;

/**
 * An icon beside words, in em of the text it sits in: its drawing (the live area) is as tall as a capital letter and
 * stands on the baseline, so the icon is never taller than its words. `box` is the icon's width and height (the
 * drawing plus the grid's room: cap height × 24 ÷ 20), `drop` how far its box hangs below the baseline (that room).
 * Beside 14px text: a 12.22px box, 10.19px drawn; beside 16px: 13.97px and 11.64px.
 */
export const ICON_BESIDE_WORDS = {
  box: round((CAP_HEIGHT * ICON_GRID) / ICON_LIVE),
  drawn: round(CAP_HEIGHT),
  drop: round((CAP_HEIGHT * (ICON_GRID - ICON_LIVE)) / 2 / ICON_LIVE),
};

/** The same as a CSS length: the size an Icon takes when it is given none. */
export const ICON_DEFAULT_SIZE = `${ICON_BESIDE_WORDS.box}em`;

/** An icon's box and drawn height in px beside text of this size. */
export const iconBesideWords = (textPx: number): { box: number; drawn: number; drop: number } => ({
  box: textPx * ICON_BESIDE_WORDS.box,
  drawn: textPx * ICON_BESIDE_WORDS.drawn,
  drop: textPx * ICON_BESIDE_WORDS.drop,
});
