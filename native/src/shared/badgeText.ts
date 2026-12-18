// COPIED by native/build.mjs from NURVUS's src/components/Badge/badgeText.ts, as it is. Do not edit: change src/components/Badge/badgeText.ts, then `npm run copy` in native/.
/** The text a badge shows: the count, or "max+" past max. No React here: the React Badge and the React Native one (@nurvus/native) share it. */
export const badgeText = (count: number, max = 99) => (count > max ? `${max}+` : String(count));
