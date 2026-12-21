// A Modal's or a Sheet's footer in React: its buttons in the order to draw them, and whether they stack. The rule is
// src/footer.ts's, measured as stackFooter.ts measures it for Respawn (John, 21 Dec 2026: "1A 2B").

import React from 'react';
import { stackOrder } from './footer';
import { footerWraps, watchFooter } from './stackFooter';

const useLayout = typeof window === 'undefined' ? React.useEffect : React.useLayoutEffect;

/** A footer's buttons, one by one, each with a key of its own: those in a fragment (<>Cancel Save</>) too. */
const buttonsOf = (nodes: React.ReactNode, at = ''): { key: string; node: React.ReactNode }[] =>
  React.Children.toArray(nodes).flatMap((node, i) => {
    const key = `${at}${React.isValidElement(node) && node.key !== null ? node.key : i}`;
    return React.isValidElement<{ children?: React.ReactNode }>(node) && node.type === React.Fragment
      ? buttonsOf(node.props.children, `${key}/`)
      : [{ key, node }];
  });

/**
 * Measures the footer (ref) before it is drawn, after every render (its buttons' words may have changed) and whenever
 * its size changes. When its buttons don't fit side by side it says so (stacked: the footer's data-stacked) and gives
 * them turned round, the action first, so the page's order is the order seen; a button that had the focus keeps it.
 */
export function useFooterStack(footer: React.ReactNode): { ref: React.RefObject<HTMLDivElement>; stacked: boolean; buttons: React.ReactNode } {
  const ref = React.useRef<HTMLDivElement>(null);
  const [stacked, setStacked] = React.useState(false);
  const now = React.useRef(false);
  const held = React.useRef<HTMLElement | null>(null);
  const measure = React.useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const next = footerWraps(el);
    if (next === now.current) return;
    now.current = next;
    const active = typeof document === 'undefined' ? null : document.activeElement;
    held.current = active instanceof HTMLElement && el.contains(active) ? active : null;
    setStacked(next);
  }, []);
  useLayout(() => { measure(); });
  const has = Boolean(footer);
  useLayout(() => {
    const el = ref.current;
    return has && el ? watchFooter(el, measure) : undefined;
  }, [has, measure]);
  // Turned round, one of the buttons moved in the page: the focus goes back to it.
  useLayout(() => {
    const el = held.current;
    held.current = null;
    if (el && el.isConnected && document.activeElement !== el) el.focus({ preventScroll: true });
  }, [stacked]);

  const row = buttonsOf(footer);
  const drawn = stacked ? stackOrder(row) : row;
  return { ref, stacked, buttons: drawn.map(({ key, node }) => React.createElement(React.Fragment, { key }, node)) };
}
