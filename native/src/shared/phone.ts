// COPIED by native/build.mjs from NURVUS's src/phone.ts, as it is. Do not edit: change src/phone.ts, then `npm run copy` in native/.
// A phone's spacing, as numbers: no DOM and no React here, so the web, Respawn and React Native (@nurvus/native copies
// this file) read the same rule.
//
// The rule: on a phone, the screen's edges and windows keep 16, and cards take 8.
//   16 (`edge`): the page's frame (32 on a desk), a top bar's sides, a window's distance from the screen's edge and the
//       room inside it (a Modal, a Sheet). A window is on a phone what it is on a desk at its narrowest.
//   8 (`space`): the room inside a card (a Panel, a StatTile), the gap of a grid of cards, the gap between blocks stacked
//       down the page, and between the rows of a list.
// Why: content 8 from the glass reads as cut off by the screen's rounded corners and by a case, and a window 8 from the
// screen no longer reads as lying over the page. Inside the page the levels still nest (a card, a row in the card), and
// there 8 keeps the width for the words: two cards are 8 apart and 8 in, 16 from the screen.
// What stays: every control's own size and the padding inside it (a button, a field), the gaps inside a row of
// controls, text sizes, the 44 reach, and the 24 between a page's sections.

/** A phone's spacing. */
export const PHONE = {
  /** A phone is a window narrower than this, in px: the `sm` breakpoint (40em), where a Modal and a Sheet turn wide. */
  below: 640,
  /** On a phone, the step a card keeps inside, and the gap between two cards, two stacked blocks or two rows. */
  space: 8,
  /** The desk's step that `space` stands in for. */
  deskSpace: 16,
  /** On a phone, the step at the screen's edges: the page's sides, a top bar's sides, a window from the screen and inside. */
  edge: 16,
  /** The page's frame, the same on all four sides: on a desk, and on a phone (`edge`). */
  frame: { desk: 32, phone: 16 },
} as const;

/** True when a window `width` px wide is a phone's. */
export const isPhone = (width: number): boolean => Number.isFinite(width) && width < PHONE.below;

/**
 * A card's step at a window `width` px wide (its padding, the gap to the next card, block or row): `space` on a desk;
 * on a phone a 16 (or a 12, which would otherwise be the larger of the two there) becomes 8. Smaller steps, and the
 * larger ones between sections, are as they are. Not for the page's frame (`pageFrame`) nor for a window, which keep
 * 16 on a phone.
 */
export function phoneSpace(space: number, width: number): number {
  return isPhone(width) && space > PHONE.space && space <= PHONE.deskSpace ? PHONE.space : space;
}

/** The page's frame at a window `width` px wide: 32 on a desk, 16 on a phone. */
export const pageFrame = (width: number): number => (isPhone(width) ? PHONE.frame.phone : PHONE.frame.desk);
