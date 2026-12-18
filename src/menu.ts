// Menu rules shared by the React and the Respawn Menu (no React here): which
// kind of menu the props make, the section ids, which sections start open,
// and the keys.

/**
 * What a Menu is, and so what screen readers hear:
 *  - 'nav': navigation. A <nav> landmark of links ("link", "current page");
 *    an item without an href is a button in it ("button").
 *  - 'actions': a menu of commands (the WAI-ARIA menu pattern): role="menu",
 *    each item a "menu item"; one Tab stop, the arrow keys move.
 *  - 'tree': a tree to pick from (the WAI-ARIA tree pattern), like layers:
 *    "tree", each row "level 2, 3 of 5, selected". Drawn by Tree.
 */
export type MenuKind = 'nav' | 'actions' | 'tree';
/**
 * A menu's rows (navigation and actions): 'small', 28 tall with 14px words (the default: a desk sidebar with many
 * links), or 'medium', 40 tall with 16px words, a medium Button's height (a menu of a few places). On a touch screen
 * small rows grow to 40 too, keeping their words and corners. The sizes: components/Menu/metrics.json.
 */
export type MenuSize = 'small' | 'medium';

/** An item as the rules see it: a link, and maybe child items (a nested group). */
interface NavNode { id?: string; label?: unknown; href?: string; items?: NavNode[] }

interface KindProps {
  kind?: MenuKind;
  sections?: { href?: string; items?: NavNode[] }[];
  items?: unknown;
  activePath?: unknown;
}

/**
 * The kind to draw: `kind` when given; else a tree for Tree's props (items,
 * activePath), navigation when any item is a link, a menu of actions when
 * none is.
 */
export function menuKind(props: KindProps): MenuKind {
  if (props.kind) return props.kind;
  if (!props.sections && (props.items !== undefined || props.activePath !== undefined)) return 'tree';
  const sections = props.sections || [];
  const linked = (items: NavNode[] | undefined): boolean => !!items && items.some((item) => item.href !== undefined || linked(item.items));
  const links = sections.some((s) => s.href !== undefined || linked(s.items));
  return links || !sections.length ? 'nav' : 'actions';
}

const slug = (text: unknown): string => String(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** A section's id: its own, or its title as a slug ("Get started" -> "get-started"). */
export const sectionId = (section: { id?: string; title?: unknown }): string => section.id || slug(section.title ?? 'section');

/** Whether a navigation item is a nested group: it has child items of its own. */
export const isGroup = (item: NavNode): boolean => !!(item.items && item.items.length);

/** A nested group's id: its own, or its parent's id and its label as a slug ("settings" + "Advanced" -> "settings-advanced"). */
export const groupId = (item: NavNode, parent: string): string => item.id || `${parent}-${slug(item.label)}`;

/** Whether `current` is the link of one of these items, at any depth. */
export const holdsCurrent = (items: NavNode[] | undefined, current: string | undefined): boolean =>
  current !== undefined && !!items && items.some((item) => item.href === current || holdsCurrent(item.items, current));

/** Every section and nested group of a navigation menu, by id, and whether the current page is inside it. */
export function menuGroups(sections: { id?: string; title?: unknown; items?: NavNode[] }[], current?: string): [string, boolean][] {
  const all: [string, boolean][] = [];
  const walk = (items: NavNode[], parent: string) => items.forEach((item) => {
    if (!isGroup(item)) return;
    const gid = groupId(item, parent);
    all.push([gid, holdsCurrent(item.items, current)]);
    walk(item.items as NavNode[], gid);
  });
  sections.forEach((section) => {
    const sid = sectionId(section);
    all.push([sid, holdsCurrent(section.items, current)]);
    walk(section.items || [], sid);
  });
  return all;
}

/** Which sections and groups start open: as `defaultOpen` says, and always the ones the current page is in. */
export const menuOpenState = (sections: { id?: string; title?: unknown; items?: NavNode[] }[], current: string | undefined, defaultOpen: boolean | Record<string, boolean> | undefined): Record<string, boolean> =>
  Object.fromEntries(menuGroups(sections, current).map(([gid, home]) => [gid, home || startsOpen(defaultOpen, gid)]));

/** Whether a section starts open: true / false for all, or a map of id -> open (missing = open). */
export const startsOpen = (defaultOpen: boolean | Record<string, boolean> | undefined, id: string): boolean =>
  typeof defaultOpen === 'boolean' ? defaultOpen : !defaultOpen || defaultOpen[id] !== false;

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

function navKeydown(event: KeyboardEvent, nav: HTMLElement): boolean {
  if (event.shiftKey) return false;
  const target = event.target as HTMLElement;
  const rows = Array.from(nav.querySelectorAll<HTMLElement>('.menu-title, .menu-item'))
    .filter((row) => !row.closest('.menu-section[data-open="false"] .menu-items'));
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
      if (!onHeading) focus(title);
      else if (isOpen) toggle();
      else if (outer) focus(outer.querySelector(':scope > .menu-heading .menu-title'));
      break;
    default: return false;
  }
  event.preventDefault();
  return true;
}
