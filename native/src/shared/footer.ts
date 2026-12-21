// COPIED by native/build.mjs from NURVUS's src/footer.ts, as it is. Do not edit: change src/footer.ts, then `npm run copy` in native/.
// A Modal's or a Sheet's footer: when its buttons stack, and in what order. The same in React, Respawn and
// @nurvus/native (native/build.mjs copies it). John, 21 Dec 2026, answering "1A 2B" to the footer questions, after
// "Create Your Account" ran past its half of a phone's footer (Patterns › Actions; Button › Side by Side, or Stacked).

/**
 * Whether a footer's buttons stack. They sit side by side while each has room for its own width (its words, its
 * icon, its 16 on each side: what it measures with nothing squeezing it) with `gap` between them, in `room`, the
 * footer's width inside its padding; a pair that fits shares what is left over, so the shorter one takes it
 * (flex: 1 1 0 with min-width: max-content on the web). Otherwise they stack, full width, one above the other (the
 * gap: Button's metrics.json stackGap). One button never stacks. The web's CSS row makes this sum itself and wraps when
 * it fails (stackFooter.ts looks for the wrap); React Native adds up what it measured.
 */
export function footerStacks(own: readonly number[], gap: number, room: number): boolean {
  if (own.length < 2) return false;
  return own.reduce((sum, width) => sum + width, 0) + gap * (own.length - 1) > room;
}

/**
 * A stack's order: the action, last in its row, on top, and the way out under it. The row's order turned round in
 * the code itself, never with CSS (row-reverse, order), so Tab and a screen reader meet the action first, as the eye
 * does (Patterns › Actions; WCAG 1.3.2 and 2.4.3), as Material's web dialog and Android's ButtonBarLayout do.
 */
export function stackOrder<T>(row: readonly T[]): T[] {
  return [...row].reverse();
}
