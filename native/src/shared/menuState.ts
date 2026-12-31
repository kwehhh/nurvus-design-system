// COPIED by native/build.mjs from NURVUS's src/menuState.ts, as it is. Do not edit: change src/menuState.ts, then `npm run copy` in native/.
// Menu's rules as data (no React, no DOM here): which kind of menu the props make, the section and group ids, and
// which sections start open. Shared by the React and the Respawn Menu (through menu.ts, which adds the keys) and by
// @nurvus/native's Menu (native/build.mjs copies this file as it is, so a phone opens the same sections).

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

/**
 * Whether the current page is this section's or group's: one of its items, at any depth, or its own page (its title's
 * link). With `ownPage` false its own page does not count: only a page inside it does.
 */
const isHome = (own: { href?: string; items?: NavNode[] }, current: string | undefined, ownPage: boolean): boolean =>
  holdsCurrent(own.items, current) || (ownPage && current !== undefined && own.href === current);

/**
 * Every section and nested group of a navigation menu, by id, and whether the current page is inside it (or is its own
 * page; not its own page where `ownPage`, Menu's ownPageOpens, says false: for all, or for the ids in a map).
 */
export function menuGroups(sections: { id?: string; title?: unknown; href?: string; items?: NavNode[] }[], current?: string, ownPage: boolean | Record<string, boolean> = true): [string, boolean][] {
  const all: [string, boolean][] = [];
  const walk = (items: NavNode[], parent: string) => items.forEach((item) => {
    if (!isGroup(item)) return;
    const gid = groupId(item, parent);
    all.push([gid, isHome(item, current, ownPageCounts(ownPage, gid))]);
    walk(item.items as NavNode[], gid);
  });
  sections.forEach((section) => {
    const sid = sectionId(section);
    all.push([sid, isHome(section, current, ownPageCounts(ownPage, sid))]);
    walk(section.items || [], sid);
  });
  return all;
}

/**
 * Which sections and groups start open: as `defaultOpen` says, and always the ones the current page is in (its own
 * page too, unless `ownPage` says false for it).
 */
export const menuOpenState = (sections: { id?: string; title?: unknown; href?: string; items?: NavNode[] }[], current: string | undefined, defaultOpen: boolean | Record<string, boolean> | undefined, ownPage: boolean | Record<string, boolean> = true): Record<string, boolean> =>
  Object.fromEntries(menuGroups(sections, current, ownPage).map(([gid, home]) => [gid, home || startsOpen(defaultOpen, gid)]));

/**
 * Whether a section's or group's own page (its title's link) opens it, as Menu's ownPageOpens says: true / false for
 * all, or a map of id -> whether it does (missing = it does).
 */
export const ownPageCounts = (ownPage: boolean | Record<string, boolean> | undefined, id: string): boolean =>
  typeof ownPage === 'boolean' ? ownPage : !ownPage || ownPage[id] !== false;

/** Whether a section starts open: true / false for all, or a map of id -> open (missing = open). */
export const startsOpen = (defaultOpen: boolean | Record<string, boolean> | undefined, id: string): boolean =>
  typeof defaultOpen === 'boolean' ? defaultOpen : !defaultOpen || defaultOpen[id] !== false;

