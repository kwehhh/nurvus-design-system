import React from 'react';

let next = 0;

/**
 * An id for a field that ties its label, hint and error to it. Yours if you
 * pass one; otherwise one made once per field (React 16.8 up has no useId).
 */
export function useFieldId(id: string | undefined, prefix: string): string {
  const made = React.useRef<string>('');
  if (!made.current) {
    next += 1;
    made.current = `nurvus-${prefix}-${next}`;
  }
  return id || made.current;
}

/** The same for Respawn: a fresh id each call. */
export function fieldId(id: string | undefined, prefix: string): string {
  if (id) return id;
  next += 1;
  return `nurvus-${prefix}-${next}`;
}
