import { GHOST_MIX, GHOST_TONE_INK, INK_MIX, OUTLINE_MIX, PRESS_MIX, TAG_CODE_TINT, TAG_CODE_TINTS, TAG_SOLID, TAG_SOLID_MIX, opposite } from './shared/contrast';

/**
 * NURVUS's colour mixes, as values: what its CSS does with color-mix() on the web. The steps are NURVUS's own
 * (tools/contrast.mjs, copied as it is), so a part here changes with them.
 */
export { GHOST_MIX, GHOST_TONE_INK, INK_MIX, OUTLINE_MIX, PRESS_MIX, TAG_CODE_TINT, TAG_CODE_TINTS, TAG_SOLID, TAG_SOLID_MIX, opposite };

/**
 * color-mix(in srgb, a share, b): `share` of a (0 to 1), each channel as a browser works it out: from 0 to 1, kept to 6
 * places that count, then to the nearest of 255 steps. Only a channel that lands on a half step can differ from plain
 * rounding: Callout's 10% wash of Nether's info falls on 24.5 of 255, which the web draws as 24.
 */
export const mix = (a: string, b: string, share: number): string => {
  const channels = (hex: string) => [16, 8, 0].map((s) => (parseInt(hex.slice(1), 16) >> s) & 255);
  const [x, y] = [channels(a), channels(b)];
  return `#${x.map((v, i) => Math.round(Number(((v * share + y[i] * (1 - share)) / 255).toPrecision(6)) * 255).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
};

/** color-mix(in srgb, a colour N%, transparent): the colour at a strength, see-through, over whatever is under it. */
export const seeThrough = (hex: string, share: number): string => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${share})`;
};
