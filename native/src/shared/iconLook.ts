// COPIED by native/build.mjs from NURVUS's src/components/Button/iconLook.ts, as it is. Do not edit: change src/components/Button/iconLook.ts, then `npm run copy` in native/.
import metrics from './metrics.json';

// Written out, not read from the JSON: the package's types then need no JSON file.
type Size = 'extra-large' | 'large' | 'medium' | 'small' | 'mini';

/**
 * A button's icon at a button size, from metrics.json (the one copy).
 *
 * Beside words (`alone` false): the size's `icon`, a box that draws the icon as tall as the label's capital letters,
 * with a 1.5px line (`iconStroke` on the 24 grid), the width of the label's own strokes.
 *
 * With no words (`alone` true): the size's `iconAlone`, 20px (16 on mini), or `iconSize` px when the button asks for
 * its own, and no line of its own: the icon keeps the set's (2 of 24, so 1.67px at 20). The button's square does not
 * change. Shared by the React and the Respawn Button, and copied by React Native.
 */
export const iconLook = (size: Size, alone = false, iconSize?: number): { size: string; strokeWidth?: number } => {
  const m = metrics.sizes[size];
  if (alone) return { size: `${(iconSize ?? m.iconAlone) / 16}rem` };
  return { size: `${+(m.icon / 16).toFixed(4)}rem`, strokeWidth: m.iconStroke };
};

/** The working ring's width and height at a button size: drawn in the words' place. */
export const busyRingSize = (size: Size): string => `${metrics.sizes[size].busyRing / 16}rem`;

/**
 * How far a flush icon alone is pulled out, in px, so its drawing (not its box) ends on the line beside it: the room
 * between the icon's box and the button's edge, (height − icon) ÷ 2, plus the room inside the icon's box before its
 * drawing starts (metrics.json `iconInk`: 2 of the set's 24 grid, 5 for the close icon). Medium with the close icon:
 * 10 + 4.17 = 14.17. Shared by the React and the Respawn Button, and copied by React Native.
 */
export const flushPull = (size: Size, icon?: string, iconSize?: number): number => {
  const m = metrics.sizes[size];
  const drawn = iconSize ?? m.iconAlone;
  const ink = metrics.iconInk;
  const inset = (ink.icons as Record<string, number>)[icon ?? ''] ?? ink.inset;
  return +((m.height - drawn) / 2 + (drawn * inset) / ink.grid).toFixed(2);
};
