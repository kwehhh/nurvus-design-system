// NodeMap's row of key hints, kept on one line: the browser's part (it measures), shared by the React and the Respawn
// NodeMap. The sum is nodeMapHintsFit (src/nodeMap.ts).
import { nodeMapHintsFit } from './nodeMap';

export interface NodeMapHintsRow {
  /** Measures again: the hints have changed. */
  fit(): void;
  /** Stops watching. */
  destroy(): void;
}

/**
 * Keeps the row of key hints `list` on one line. The hints that do not fit the room are left out from the end
 * (`data-cut`, which the stylesheet takes out of the row); what is marked `data-keep` (the button that closes the row)
 * always stays. `room`, an empty element with the row's own place and its own most width, is what says how wide the
 * row may be: it is as wide as that whatever the row holds, so it is the one thing watched, and the row is measured
 * again whenever the map, the page or an app's own rule changes the room. Nothing is watched on the row itself, which
 * this changes.
 */
export function nodeMapHintsRow(list: HTMLElement, room: HTMLElement | null): NodeMapHintsRow {
  let dead = false;
  let again = 0;
  const fit = (): void => {
    if (dead) return;
    const items = Array.from(list.children) as HTMLElement[];
    const kept = items.filter((el) => el.hasAttribute('data-keep'));
    const hints = items.filter((el) => !el.hasAttribute('data-keep'));
    const style = getComputedStyle(list);
    // Not shown now (a map too narrow for it): nothing to measure. The room may have been told of its new width a
    // frame before the row is shown again, so it is looked at once more on the next frame, and no more than that.
    if (style.display === 'none') { if (!again && typeof requestAnimationFrame === 'function') again = requestAnimationFrame(() => { again = -1; fit(); again = 0; }); return; }
    const wide = room ? room.getBoundingClientRect().width : list.parentElement ? list.parentElement.getBoundingClientRect().width : 0;
    if (!(wide > 0)) return;
    hints.forEach((el) => { if (el.hasAttribute('data-cut')) el.removeAttribute('data-cut'); });
    const gap = parseFloat(style.columnGap) || 0;
    const edges = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0) + (parseFloat(style.borderLeftWidth) || 0) + (parseFloat(style.borderRightWidth) || 0);
    const widths = hints.map((el) => el.getBoundingClientRect().width);
    const end = kept.reduce((sum, el, at) => sum + el.getBoundingClientRect().width + (at ? gap : 0), 0);
    const count = nodeMapHintsFit(widths, gap, wide - edges, end);
    hints.forEach((el, at) => { if (at >= count) el.setAttribute('data-cut', 'true'); });
    // How many show, said on the row only while some are left out: a row with room for all is as it was made.
    if (count >= hints.length) { if (list.hasAttribute('data-hints-shown')) list.removeAttribute('data-hints-shown'); } else if (list.getAttribute('data-hints-shown') !== String(count)) list.setAttribute('data-hints-shown', String(count));
  };
  const watch = typeof ResizeObserver === 'undefined' || !room ? null : new ResizeObserver(() => fit());
  if (room) watch?.observe(room);
  // A typeface that arrives late changes how wide a hint is.
  const fonts = (document as Document & { fonts?: { ready?: Promise<unknown> } }).fonts;
  fonts?.ready?.then(() => fit());
  // The watcher tells the room's size once as it starts, after the page is laid out and before it is drawn: the row is
  // measured then. So a map is the same element as it is made, in the page or not yet in it, and no frame shows a
  // row that does not fit. Only where there is no watcher is it measured here.
  if (!watch) fit();
  return { fit, destroy: () => { dead = true; watch?.disconnect(); if (again > 0 && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(again); } };
}
