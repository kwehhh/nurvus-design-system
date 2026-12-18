// Grid's columns as data attributes and custom properties, shared by the React and the Respawn Grid (no React here).
// A count (1 to 12) is equal columns; an array of weights (17 Dec 2026, from johnyagiz.dev's private stats page, where
// a chart sits beside a narrower list: [2, 1]) is columns that share the width in those parts. Either can change at the
// breakpoints: { base: 1, lg: [2, 1] }.
import { BREAKPOINTS, Breakpoint, Responsive, responsiveData } from './breakpoints';

export type GridColumns = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

/** Columns that share the width in these parts: [2, 1] is two thirds and a third. */
export type GridWeights = number[];

/** "minmax(0, 2fr) minmax(0, 1fr)": the weights as a grid template (each can shrink below its content, like the counts). */
export const gridTemplate = (weights: GridWeights): string => weights
  .map((w) => `minmax(0, ${Number.isFinite(w) && w > 0 ? w : 1}fr)`)
  .join(' ');

/**
 * The attributes for `columns`: data-columns(-md…) with the count, or "custom" and a --nurvus-grid-cols(-md…) property
 * with the template where it is weights.
 */
export function gridColumns(columns: Responsive<GridColumns | GridWeights>): { data: Record<string, unknown>; vars: Record<string, string> } {
  const vars: Record<string, string> = {};
  const one = (v: GridColumns | GridWeights | undefined, suffix: string) => {
    if (!Array.isArray(v)) return v;
    vars[`--nurvus-grid-cols${suffix}`] = gridTemplate(v);
    return 'custom';
  };
  if (Array.isArray(columns) || typeof columns !== 'object') return { data: responsiveData('columns', one(columns as GridColumns | GridWeights, '')), vars };
  const v = columns as { base?: GridColumns | GridWeights } & Partial<Record<Breakpoint, GridColumns | GridWeights>>;
  const mapped: Record<string, unknown> = { base: one(v.base, '') };
  (Object.keys(BREAKPOINTS) as Breakpoint[]).forEach((bp) => { if (v[bp] !== undefined) mapped[bp] = one(v[bp], `-${bp}`); });
  return { data: responsiveData('columns', mapped as Responsive<unknown>), vars };
}
