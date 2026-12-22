// COPIED by native/build.mjs from NURVUS's src/colorSwatch.ts, as it is. Do not edit: change src/colorSwatch.ts, then `npm run copy` in native/.
// ColorSwatch's rules, shared by the React and the Respawn ColorSwatch, and copied as they are into @nurvus/native
// (native/build.mjs). No React and no DOM here.

/**
 * Where a key moves the choice in a ColorSwatch, as a radio group's arrow keys do (the WAI-ARIA radio group): ← and ↑
 * back, → and ↓ on, round from the last to the first and back; Home the first, End the last. `at` is the option that
 * has the focus (-1 for none). null for any other key.
 */
export function colorSwatchStep(key: string, at: number, count: number): number | null {
  if (count < 1) return null;
  if (key === 'ArrowRight' || key === 'ArrowDown') return at < 0 ? 0 : (at + 1) % count;
  if (key === 'ArrowLeft' || key === 'ArrowUp') return at < 0 ? count - 1 : (at - 1 + count) % count;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return null;
}

/** A colour's red, green and blue (0 to 255) from #RGB, #RRGGBB (an alpha part ignored) or rgb()/rgba(); null for anything else. */
function channels(color: string): [number, number, number] | null {
  const c = color.trim();
  let m = /^#([0-9a-f]{3,4})$/i.exec(c);
  if (m) return [0, 1, 2].map((i) => parseInt(m![1][i] + m![1][i], 16)) as [number, number, number];
  m = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(c);
  if (m) return [0, 2, 4].map((i) => parseInt(m![1].slice(i, i + 2), 16)) as [number, number, number];
  m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(c);
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
  return null;
}

/** WCAG's relative luminance of a colour's channels. */
function luminance([r, g, b]: [number, number, number]): number {
  const f = (v: number) => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

/**
 * The tick's colour on a dot of `color`: black or white, whichever stands out more from it (WCAG contrast), so the tick
 * shows on any colour an app passes. null when the colour can't be read here (a CSS variable, color-mix()): the tick then
 * takes the theme's text colour, which reads on a fill made for the theme's text (a note's colour).
 */
export function colorSwatchInk(color: string): string | null {
  const rgb = channels(color);
  if (!rgb) return null;
  const l = luminance(rgb);
  return (1.05) / (l + 0.05) >= (l + 0.05) / 0.05 ? '#FFFFFF' : '#000000';
}

/** ColorSwatch's sizes, in px: the dot, its edge, the gap to the chosen ring, the ring, the target, and the gap between targets. */
export const COLOR_SWATCH = { dot: 24, edge: 1, gap: 2, ring: 2, target: 32, between: 4, tick: 16 } as const;
