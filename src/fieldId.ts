let next = 0;

/**
 * A fresh id for a field, "nurvus-<prefix>-<n>". React and Respawn share the
 * count, so no two fields on one page get the same id.
 *
 * No React in this file: Respawn's bundle imports it, and with React here
 * respawn.js carried a copy of React (useFieldId lives in useFieldId.ts).
 */
export function newFieldId(prefix: string): string {
  next += 1;
  return `nurvus-${prefix}-${next}`;
}

/** The id for a Respawn field: yours if you pass one, otherwise a fresh one each call. */
export function fieldId(id: string | undefined, prefix: string): string {
  return id || newFieldId(prefix);
}
