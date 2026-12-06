import React from 'react';
import { newFieldId } from './fieldId';

/**
 * An id for a field that ties its label, hint and error to it. Yours if you
 * pass one; otherwise one made once per field (React 16.8 up has no useId).
 */
export function useFieldId(id: string | undefined, prefix: string): string {
  const made = React.useRef<string>('');
  if (!made.current) made.current = newFieldId(prefix);
  return id || made.current;
}
