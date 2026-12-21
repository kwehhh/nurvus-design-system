// A Modal's or a Sheet's footer on the web, shared by the React and the Respawn parts: whether its buttons stack,
// and watching for when that changes. The rule and the order are src/footer.ts's (John, 21 Dec 2026: "1A 2B").

import { stackOrder } from './footer';

/**
 * Whether its buttons stack. Set out as a row, each button at least its own width (flex: 1 1 0; min-width:
 * max-content), a row with no room for them wraps: that is the test (footerStacks in footer.ts, summed by the
 * browser to the pixel). A stacked footer is set back to a row for the moment it takes to look, in the same frame,
 * so nothing is drawn so.
 */
export function footerWraps(footer: HTMLElement): boolean {
  const buttons = Array.from(footer.children) as HTMLElement[];
  if (buttons.length < 2) return false;
  const stacked = footer.getAttribute('data-stacked');
  if (stacked !== null) footer.removeAttribute('data-stacked');
  const top = buttons[0].offsetTop;
  const wraps = buttons.some((button) => button.offsetTop !== top);
  if (stacked !== null) footer.setAttribute('data-stacked', stacked);
  return wraps;
}

/**
 * Calls `changed` whenever the footer's size changes (its width, or its height as its row wraps) and once the
 * page's fonts have come, which change its buttons' widths. Returns the stop.
 */
export function watchFooter(footer: HTMLElement, changed: () => void): () => void {
  let live = true;
  const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => { if (live && footer.isConnected) changed(); });
  watch?.observe(footer);
  if (typeof document !== 'undefined' && document.fonts) document.fonts.ready.then(() => { if (live && footer.isConnected) changed(); });
  return () => {
    live = false;
    watch?.disconnect();
  };
}

/**
 * Respawn's: stacks the footer when its buttons don't fit side by side, or sets it back as a row when they do,
 * turning their order round in the page itself (stackOrder). A button that had the focus keeps it.
 */
export function restackFooter(footer: HTMLElement): void {
  const stacks = footerWraps(footer);
  if (stacks === (footer.getAttribute('data-stacked') === 'true')) return;
  const held = document.activeElement;
  footer.append(...stackOrder(Array.from(footer.children)));
  if (stacks) footer.setAttribute('data-stacked', 'true');
  else footer.removeAttribute('data-stacked');
  if (held instanceof HTMLElement && footer.contains(held) && document.activeElement !== held) held.focus({ preventScroll: true });
}
