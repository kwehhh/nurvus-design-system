/**
 * A link drawn as a button (Button with href) takes Space as a button does: Space no longer scrolls the page, and the
 * link is followed when Space comes up. Enter works as on any link. Without this,
 * Space on a link that looks like a button (WordMe.sh's "Sign in") moves the page down. Shared by the React and Respawn
 * Buttons.
 */
const DOWN = 'nvSpaceDown';

export function linkSpaceDown(event: KeyboardEvent, el: HTMLElement): void {
  if (event.key !== ' ' || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  el.dataset[DOWN] = '';
}

export function linkSpaceUp(event: KeyboardEvent, el: HTMLElement): void {
  if (event.key !== ' ' || !(DOWN in el.dataset)) return;
  delete el.dataset[DOWN];
  event.preventDefault();
  el.click();
}
