// Menu rules shared by the React and the Respawn Menu (no React here): which
// kind of menu the props make, the section ids, which sections start open,
// and the keys.
//
// The rules that are data alone (the kind, the ids, which sections start open) are in menuState.ts, which @nurvus/native
// copies; the keys, below, need the DOM.

export { menuKind, sectionId, isGroup, groupId, holdsCurrent, menuGroups, menuOpenState, startsOpen, ownPageCounts } from './menuState';
export type { MenuKind, MenuSize } from './menuState';

/** An item of an actions menu: a command, or a choice (`checked`: a radio item). */
export const MENU_ITEM = '[role="menuitem"], [role="menuitemradio"]';

/** Makes `row` the one item of an actions menu that Tab reaches (roving tabindex). */
export function roveTo(menu: HTMLElement, row: HTMLElement): void {
  menu.querySelectorAll<HTMLElement>(MENU_ITEM).forEach((item) => item.setAttribute('tabindex', item === row ? '0' : '-1'));
}

/** Focus moved onto an item of an actions menu (a click, say): it becomes the Tab stop. */
export function menuFocus(event: FocusEvent, menu: HTMLElement): void {
  const row = (event.target as HTMLElement).closest<HTMLElement>(MENU_ITEM);
  if (row && menu.getAttribute('role') === 'menu') roveTo(menu, row);
}

/**
 * The keys on a Menu. Up / Down move to the previous / next item (going round
 * at the ends) and Home / End to the first / last, in every kind.
 *  - Navigation (the WAI-ARIA disclosure navigation pattern, with its
 *    optional keys): Tab still goes link by link. The rows are the section
 *    and group titles and the links in open ones; Right on a section or group
 *    opens it, or goes to its first row; Left closes it, or goes up to the
 *    one it is in. Enter or Space follows a link (Space too, as in the
 *    WAI-ARIA navigation tree) and opens a section.
 *  - Actions (the WAI-ARIA menu pattern): one Tab stop that follows the
 *    focus; typing a letter goes to the next item starting with it; Enter or
 *    Space runs the item.
 * Returns true when it used the key.
 */
export function menuKeydown(event: KeyboardEvent, nav: HTMLElement): boolean {
  if (event.altKey || event.ctrlKey || event.metaKey) return false;
  return nav.getAttribute('role') === 'menu' ? actionsKeydown(event, nav) : navKeydown(event, nav);
}

function actionsKeydown(event: KeyboardEvent, menu: HTMLElement): boolean {
  const rows = Array.from(menu.querySelectorAll<HTMLElement>(MENU_ITEM));
  const target = (event.target as HTMLElement).closest<HTMLElement>(MENU_ITEM);
  if (!rows.length || !target) return false;
  const at = rows.indexOf(target);
  let next: HTMLElement | undefined;
  switch (event.key) {
    case 'ArrowDown': next = rows[(at + 1) % rows.length]; break;
    case 'ArrowUp': next = rows[at <= 0 ? rows.length - 1 : at - 1]; break;
    case 'Home': next = rows[0]; break;
    case 'End': next = rows[rows.length - 1]; break;
    default:
      // Type to find: the next item whose text starts with the letter.
      if (event.key.length === 1 && !event.shiftKey && /\S/.test(event.key)) {
        const key = event.key.toLowerCase();
        for (let i = 1; i <= rows.length; i += 1) {
          const row = rows[(at + i) % rows.length];
          if ((row.textContent || '').trim().toLowerCase().startsWith(key)) { next = row; break; }
        }
        if (!next) return false;
        break;
      }
      return false;
  }
  event.preventDefault();
  roveTo(menu, next);
  next.focus();
  return true;
}

/** Whether a row can be given focus: a link, a button, or anything given a tabindex. */
const takesFocus = (row: Element): boolean => row.matches('a[href], button:not([disabled]), [tabindex]');

function navKeydown(event: KeyboardEvent, nav: HTMLElement): boolean {
  if (event.shiftKey) return false;
  const target = event.target as HTMLElement;
  const rows = Array.from(nav.querySelectorAll<HTMLElement>('.menu-title, .menu-item'))
    .filter((row) => !row.closest('.menu-section[data-open="false"] .menu-items'))
    // A title that is words only (a section's label, not a link or a button) takes no focus: the arrows pass over it.
    .filter(takesFocus);
  if (!rows.length) return false;
  // The section or nested group the key was pressed in (its own heading, or a row of its list).
  const section = target.closest<HTMLElement>('.menu-section');
  // The chevron beside a linked title counts as that title's row.
  const onHeading = !!target.closest('.menu-heading');
  const title = section && section.querySelector<HTMLElement>(':scope > .menu-heading .menu-title');
  const at = rows.indexOf(onHeading && title ? title : target);
  const focus = (row: Element | null | undefined) => { if (row) (row as HTMLElement).focus(); };
  const toggle = () => { const button = section && section.querySelector<HTMLElement>(':scope > .menu-heading .menu-toggle'); if (button) button.click(); };
  const isOpen = !!section && section.getAttribute('data-open') !== 'false';
  const outer = section && section.parentElement ? section.parentElement.closest<HTMLElement>('.menu-section') : null;

  switch (event.key) {
    case 'ArrowDown': focus(rows[(at + 1) % rows.length]); break;
    case 'ArrowUp': focus(rows[at <= 0 ? rows.length - 1 : at - 1]); break;
    case 'Home': focus(rows[0]); break;
    case 'End': focus(rows[rows.length - 1]); break;
    case ' ':
      // Space follows a link as Enter does (buttons take Space by themselves).
      if (target.tagName !== 'A') return false;
      target.click();
      break;
    case 'ArrowRight':
      if (!onHeading || !section) return false;
      if (!isOpen) toggle();
      else focus(section.querySelector(':scope > .menu-items .menu-title, :scope > .menu-items .menu-item'));
      break;
    case 'ArrowLeft':
      if (!section) return false;
      if (!onHeading) { if (!title || !takesFocus(title)) return false; focus(title); }
      else if (isOpen) toggle();
      else if (outer) focus(outer.querySelector(':scope > .menu-heading .menu-title'));
      break;
    default: return false;
  }
  event.preventDefault();
  return true;
}
