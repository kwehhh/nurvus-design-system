// COPIED by native/build.mjs from NURVUS's src/pickList.ts, as it is but its imports (./components/Checkbox/metrics.json -> ./checkboxMetrics.json).
// Do not edit: change src/pickList.ts, then `npm run copy` in native/.
// Picking several from a list (Patterns, Picking Several from a List): a search, then a row with a tick box for each
// thing, then one action that says what it will do. The rows are Checkboxes; this holds what the list adds to them:
// its numbers and the order of its rows (the keys that go from row to row are pickListKeys.ts, the web's). Nothing is
// drawn here, so React, Respawn, React Native and an app's own markup use the same rules.
import type { Spacing } from './spacing';
import metrics from './checkboxMetrics.json';

/**
 * The list's numbers (Checkbox's metrics.json, `list`): its rows are 4 apart (one group), the search is 12 above them
 * (things that work together), and it draws at most 50 rows, then says to search. The two gaps are typed as spacing
 * steps, so a Layout's `itemSpacing` takes them as they are.
 */
export const PICK_LIST = metrics.list as { rowGap: Spacing; searchGap: Spacing; most: number };

/**
 * The rows in the list's order: what is ticked already comes first, in the order given, then the rest in the order
 * given. The order is made once, when the list opens, from what was ticked then: a row does not jump as it is ticked.
 */
export function pickListOrder<T>(rows: readonly T[], ticked: (row: T) => boolean): T[] {
  return [...rows.filter((row) => ticked(row)), ...rows.filter((row) => !ticked(row))];
}

/** The rows to draw, at most `most` (50), and how many more match: past that the list says to search. */
export function pickListShown<T>(rows: readonly T[], most: number = PICK_LIST.most): { rows: T[]; more: number } {
  return { rows: rows.slice(0, most), more: Math.max(0, rows.length - most) };
}
