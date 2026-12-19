// COPIED by native/build.mjs from NURVUS's src/components/Avatar/initials.ts, as it is. Do not edit: change src/components/Avatar/initials.ts, then `npm run copy` in native/.
/** "Dana Reyes" → "DR", "Kamil" → "K": the first and last word, so a middle name doesn't push the surname out. */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '';
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : [words[0]];
  return picked.map((w) => Array.from(w)[0].toUpperCase()).join('');
}
