import React from 'react';
import { floatUp } from './floatUp';

export interface UseFloatUpOptions {
  /** true: each direct child floats up, one after the other (a list, a grid of cards). Left out: the element itself. */
  children?: boolean;
  /** When this changes the content floats up again: the tab that is open, the page's address. */
  key?: unknown;
}

/**
 * Float up, for React: put the ref it returns on an element, and it (or with `children`, each of its direct children)
 * rises into place as it fades in when it comes into view. Change `key` and it plays again, for the new content of a
 * tab. Nothing moves when the device asks for less motion.
 *
 *   const list = useFloatUp<HTMLUListElement>({ children: true, key: tab });
 *   <ul ref={ list }>…</ul>
 */
export function useFloatUp<T extends HTMLElement = HTMLDivElement>({ children = false, key }: UseFloatUpOptions = {}): React.RefObject<T | null> {
  const ref = React.useRef<T | null>(null);
  // Before the first paint, so nothing is drawn in place and then hidden.
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    return floatUp(children ? [...el.children] : el);
  }, [children, key]);
  return ref;
}
