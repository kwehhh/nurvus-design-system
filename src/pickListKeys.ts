// Picking several from a list: its keys, on the web (a phone has no arrow keys; pickList.ts holds what both share).

/** Where the keyboard can stand in the list: the search, then every row's box that can be ticked, in the page's order. */
export function pickListStops(list: Element): HTMLInputElement[] {
  return [...list.querySelectorAll<HTMLInputElement>('input[type="search"], input[type="text"], input:not([type]), input[type="checkbox"]')].filter((el) => !el.disabled);
}

/**
 * The list's keys, for its `keydown`: Down and Up go from row to row (Up from the first row is the search again, Down
 * from the search the first row), and Enter in the search or on a row applies. Space is the checkbox's own. Returns
 * true when it took the key (and prevented its default), so the app's own handler can stop there.
 */
export function pickListKey(event: { key: string; target: EventTarget | null; preventDefault: () => void; altKey?: boolean; ctrlKey?: boolean; metaKey?: boolean; shiftKey?: boolean }, list: Element, apply?: () => void): boolean {
  if (event.altKey || event.ctrlKey || event.metaKey) return false;
  const stops = pickListStops(list);
  const at = stops.indexOf(event.target as HTMLInputElement);
  if (at < 0) return false;
  if (event.key === 'Enter') {
    if (!apply || event.shiftKey) return false;
    event.preventDefault();
    apply();
    return true;
  }
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return false;
  const to = event.key === 'ArrowDown' ? at + 1 : at - 1;
  // At an end the key is left alone: the page may scroll, a caret may move.
  if (to < 0 || to >= stops.length) return false;
  event.preventDefault();
  stops[to].focus();
  return true;
}
