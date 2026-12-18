// COPIED by native/build.mjs from NURVUS's src/components/Button/iconLook.ts, as it is. Do not edit: change src/components/Button/iconLook.ts, then `npm run copy` in native/.
import metrics from './metrics.json';

type Size = keyof typeof metrics.sizes;

/**
 * A leading icon's size and line at a button size, from metrics.json: the size's own (16, or 20 on the two big ones,
 * drawn 2px), or an icon alone at `iconSize` px with its line kept at the size's drawn width (iconStroke × icon ÷ 24).
 * The header's bell at 20 (John, 10 Dec 2026: "yeah do 20"; 28 from 8 Dec, "make bell icon larger"). Shared by the React and the Respawn Button.
 */
export const iconLook = (size: Size, iconSize?: number): { size: string; strokeWidth: number } => {
  const m = metrics.sizes[size];
  const px = iconSize ?? m.icon;
  return { size: `${px / 16}rem`, strokeWidth: (m.iconStroke * m.icon) / px };
};
