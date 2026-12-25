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

/** How many colors of the person's own a ColorSwatch remembers, at most: one more row would push the named ones away. */
export const COLOR_SWATCH_RECENT = 6;

/** A color of the person's own as ColorSwatch keeps it: '#RRGGBB' in capitals, from #RGB or #RRGGBB in any case; null for anything else. */
export function colorSwatchHex(color: unknown): string | null {
  if (typeof color !== 'string') return null;
  const c = color.trim();
  let m = /^#([0-9a-f]{3})$/i.exec(c);
  if (m) return `#${[...m[1]].map((x) => x + x).join('')}`.toUpperCase();
  m = /^#([0-9a-f]{6})$/i.exec(c);
  return m ? `#${m[1]}`.toUpperCase() : null;
}

/**
 * The remembered colors with `color` put first, once, and no more than `max` of them: what an app keeps after
 * onCustom. The same list back (the same array) when the color can't be read or is first already.
 */
export function addRecentColor(list: string[], color: string, max: number = COLOR_SWATCH_RECENT): string[] {
  const hex = colorSwatchHex(color);
  if (!hex || list[0] === hex) return list;
  return [hex, ...list.filter((c) => colorSwatchHex(c) !== hex)].slice(0, max);
}

/**
 * The remembered colors a ColorSwatch draws after the named ones: each readable one once, none that is a named
 * option's value, and first the chosen value when it is a color of the person's own that the list doesn't hold (chosen
 * on another device). Each is an option named by its code ("#00A3A3").
 */
export function colorSwatchRecent(options: { value: string }[], recent: string[] | undefined, value: string | undefined): { value: string; name: string; color: string }[] {
  const named = new Set(options.map((o) => o.value));
  const out: string[] = [];
  const add = (c: unknown) => { const hex = colorSwatchHex(c); if (hex && !named.has(hex) && !out.includes(hex)) out.push(hex); };
  // The chosen one first only when the list lacks it: one the list holds keeps its place, so choosing never moves a dot.
  const held = (recent || []).some((c) => colorSwatchHex(c) === colorSwatchHex(value));
  if (value !== undefined && !named.has(value) && !held) add(value);
  (recent || []).forEach(add);
  return out.map((hex) => ({ value: hex, name: hex, color: hex }));
}
