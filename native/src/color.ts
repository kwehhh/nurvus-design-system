import { GHOST_MIX, GHOST_TONE_INK, INK_MIX, OUTLINE_MIX, PRESS_MIX, TAG_CODE_TINT, TAG_CODE_TINTS, mixHex, opposite } from './shared/contrast';

/**
 * NURVUS's colour mixes, as values: what its CSS does with color-mix() on the web. The steps are NURVUS's own
 * (tools/contrast.mjs, copied as it is), so a part here changes with them.
 */
export { GHOST_MIX, GHOST_TONE_INK, INK_MIX, OUTLINE_MIX, PRESS_MIX, TAG_CODE_TINT, TAG_CODE_TINTS, opposite };

/** color-mix(in srgb, a share, b): `share` of a (0 to 1). */
export const mix = (a: string, b: string, share: number): string => mixHex(a, b, share);

/** color-mix(in srgb, a colour N%, transparent): the colour at a strength, see-through, over whatever is under it. */
export const seeThrough = (hex: string, share: number): string => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${share})`;
};
