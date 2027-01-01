import classNames from 'classnames';
import CONSTANT from '../constants';
import { sectionId, groupId, isGroup, menuOpenState, ownPageCounts, menuKeydown, menuFocus, menuKind, MenuKind, MenuSize } from '../menu';
import MenuTree, { MenuTreeBaseProps, MenuTreeItem } from './MenuTree';
import Icon from './Icon';
import type { IconName } from '../icons';
import { spawn, Child, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import { watchHold } from '../components/Button/holdDom';
import { HOLD_TIME } from '../hold';
import '../components/Menu/Menu.scss';

export type { MenuKind, MenuSize };

export interface MenuItem {
  /** What the item says. */
  label: Child;
  /** Makes the item a link to this address. The item whose href equals `current` is marked as the current page. */
  href?: string;
  /** Makes the item a button that calls this (an action: "Duplicate", "Sign out"). */
  onSelect?: (event: MouseEvent) => void;
  /** Shows the item but stops it working (actions only). */
  disabled?: boolean;
  /**
   * A second action for the same row, when it is held `holdTime` (1 s): the ring a Button draws fills inside the row
   * from 0.3 s, and letting go does not also follow the link or call onSelect. A shortcut, never the only way: the
   * keyboard gets no hold. Rows that are a link or a button; not a nested group's title, a tree's rows or a disabled
   * row. As the React Menu.
   */
  onHold?: () => void;
  /** With onHold: how long to hold, in ms; 1000 (Button's metrics.json hold.time) unless set. */
  holdTime?: number;
  /** Actions: makes the item a choice, on or off (a radio item); a check marks the one on, at the row's end. */
  checked?: boolean;
  /** A short word or number at the row's end, muted: how many there are ("7"), a shortcut. Navigation and actions. */
  meta?: Child;
  /** An icon at the row's start, 16 and in the muted text colour, 8 from the words: an icon's name, or your own element (an app's mark), set 16 tall with its width its own. Decorative: the words name the row. */
  icon?: IconName | Node;
  /** Draws a hairline above this item, to split a section into groups. */
  divider?: boolean;
  /** Navigation: child items, which make this item a nested group that opens and closes like a section, as deep as you like. With an `href` its label is a link too. */
  items?: MenuItem[];
  /** Navigation, a nested group: a stable id for its open state. Defaults to its section's id and its label ("settings-advanced"). */
  id?: string;
}

export interface MenuSection {
  /** Stable id: names the section's open state and links its toggle to its list. Defaults to the title. */
  id?: string;
  /**
   * The section heading. Optional: a section without one draws no heading, and in navigation its items always show
   * (an app's Notes, Reminders, Archive at the top). In actions it is the group's label ("Appearance"), not a button.
   */
  title?: string;
  /**
   * Navigation: false keeps the section open, its heading a label ("Labels") with no chevron, its items flush with
   * the heading's words. Defaults to true: the heading opens and closes the section.
   */
  collapsible?: boolean;
  /** Actions: draws a hairline above this section, to split the menu into groups (a labelled group included). */
  divider?: boolean;
  /** Makes the heading a link too (e.g. to the section's overview page). */
  href?: string;
  /** The section's items. */
  items: MenuItem[];
}

/** What navigation and actions take. */
interface MenuBaseProps extends ElementProps {
  /** Navigation and actions: the sections, in order. */
  sections?: MenuSection[];
  /** The href of the page being shown: its link is marked, and its section opens. */
  current?: string;
  /** Which sections and nested groups start open: true (all), false (none) or a map of id -> open. Defaults to all. */
  defaultOpen?: boolean | Record<string, boolean>;
  /**
   * Navigation: whether a section's (or nested group's) own page, the one its title links to, opens it. True (the
   * default): it does, as a page inside it does. False, or a map of id → false for the ones it is for: only a page
   * inside it opens it, so on its own page it stays as `defaultOpen` says; for a title whose page is not about its
   * items, such as a site's front page under the first section's name. Its title is still marked as the current
   * page, and a press on it there still folds and unfolds it.
   */
  ownPageOpens?: boolean | Record<string, boolean>;
  /** Called when a section opens or closes (e.g. to remember it). */
  onToggle?: (id: string, open: boolean) => void;
  /** Called when any link is clicked, with its href (e.g. to close a drawer). */
  onNavigate?: (href: string, event: MouseEvent) => void;
  /** What screen readers call the menu ("Pages", "Actions"). */
  label?: string;
  /** Prefix for the ids inside (each toggle names its list). Defaults to "menu". */
  id?: string;
  /** Navigation: the chevron before the title ('start', the default, with a guide line down the items) or after it ('end'); either way the wings, down when closed and up when open. */
  chevron?: 'start' | 'end';
  /**
   * Navigation: how the current page's row is marked. 'bar' (the default): its tint and a small accent bar beside it, as
   * GitHub Primer's NavList. 'outline': its tint and a thin accent edge round it, no bar (WordMe.sh's: the
   * background with a border, in place of a bar at the left of the text).
   */
  currentStyle?: 'bar' | 'outline';
  /**
   * Navigation and actions: how tall the rows are. 'small' (the default): 28, 14px words, for a desk sidebar with many
   * links. 'medium': 40, 16px words, a medium Button's height, for a menu of a few places. On a touch screen small rows
   * grow to 40 too, their words and corners as they are (a finger needs 40; the 4px between rows stays dead). Sizes: metrics.json.
   */
  size?: MenuSize;
  /**
   * Navigation and actions: when the rows' `meta` shows. 'always' (the default), or 'hover': only on the row under the
   * pointer or with keyboard focus (a label's count of notes), so a long list stays quiet. Where
   * nothing can point (a touch screen) it always shows. Screen readers hear it either way; it keeps its place.
   */
  showMeta?: 'always' | 'hover';
}

export interface MenuProps extends MenuBaseProps {
  /** What the menu is: 'nav' (links), 'actions' (commands) or 'tree' (rows to pick from, like layers). Left out, it follows the props. */
  kind?: MenuKind;
  /** Tree: the rows, each with optional child `items`. */
  items?: MenuTreeBaseProps['items'];
  /** Tree: the picked row as a path of indexes. */
  activePath?: number[];
  /** Tree: draws a row's content instead of its label. */
  itemRenderer?: MenuTreeBaseProps['itemRenderer'];
  /** Tree: the deepest level that still indents. */
  maxIndentDepth?: number;
}

/** Menu's props for navigation and actions. */
export interface MenuListProps extends MenuBaseProps {
  /** 'nav' or 'actions'; left out, it follows the items. */
  kind?: 'nav' | 'actions';
}
/** Menu kind: 'tree': a tree's props (once also the public Tree component). */
export type MenuTreeProps = MenuTreeBaseProps & { kind: 'tree' };
export type { MenuTreeItem };

// A row's icon, as React's: a named icon, or the app's own mark in a holder (styles/ownMark.scss).
function rowIcon(icon: MenuItem['icon']): Child {
  if (!icon) return null;
  return typeof icon === 'string'
    ? Icon({ name: icon, size: '1rem', className: 'menu-item-icon' })
    : spawn({ tag: 'span', className: 'menu-item-icon', 'data-own': '', 'aria-hidden': 'true', children: icon });
}

// An item's hold on its row (onHold: holdDom.ts, as a Button's), as React's: a disabled row is not held, a link keeps
// the browser's own menu for a mouse and is not dragged while it can be held.
function held<T extends HTMLElement>(row: T, item: MenuItem): T {
  if (!item.onHold || item.disabled) return row;
  const link = row.tagName === 'A';
  if (link) row.setAttribute('draggable', 'false');
  watchHold(row, item.onHold, item.holdTime ?? HOLD_TIME, { keepMenu: link });
  return row;
}

/**
 * One component for lists of things to go to, do or pick, the same markup as
 * the React Menu. The items decide what it is, and screen readers hear it so:
 * links make navigation (sections open and close in place; update({ current })
 * marks another page), actions make a menu of commands (one Tab stop, the
 * arrow keys move), kind: 'tree' makes a tree to pick a row from (layers).
 */
export default function Menu(props: MenuProps = { sections: [] }): NurvusElement<HTMLElement, MenuProps> {
  const kind = menuKind(props || {});
  if (kind === 'tree') {
    const { kind: _kind, sections: _s, current: _c, defaultOpen: _d, ownPageOpens: _o, onToggle: _t, onNavigate: _n, chevron: _ch, currentStyle: _cs, size: _sz, ...tree } = props;
    return MenuTree(tree as MenuTreeBaseProps) as any;
  }
  if (kind === 'actions') return MenuActions(props as MenuListProps) as any;
  return updatable<HTMLElement, MenuListProps>(({
    kind: _kind, sections = [], current, defaultOpen = true, ownPageOpens = true, onToggle, onNavigate, chevron = 'start', currentStyle = 'bar', size = 'small', showMeta = 'always', label = 'Pages', id = 'menu', className, ...rest
  }: MenuListProps, keep) => {
    // As in React: defaultOpen, and the current page's section and group always open (its own page too, unless ownPageOpens says false for it).
    const open: Record<string, boolean> = menuOpenState(sections, current, defaultOpen, ownPageOpens);

    const navigate = (href: string) => ({ click: (event: MouseEvent) => { if (onNavigate) onNavigate(href, event); } });

    // A section, or a nested group (an item with items): a heading that opens and closes its list.
    const renderGroup = (sid: string, title: Child, href: string | undefined, items: MenuItem[]): HTMLElement => {
      const listId = `${id}-${sid}`;
      const toggles: HTMLElement[] = [];
      const toggle = () => {
        open[sid] = !open[sid];
        keep({ defaultOpen: { ...open } });
        el.setAttribute('data-open', String(open[sid]));
        toggles.forEach((t) => {
          t.setAttribute('aria-expanded', String(open[sid]));
          if (t.hasAttribute('aria-label')) t.setAttribute('aria-label', `${open[sid] ? 'Hide' : 'Show'} ${String(title)}`);
        });
        if (onToggle) onToggle(sid, open[sid]);
      };
      // As in React: the name opens its page and its section; pressed again on that page, it folds the section (and
      // unfolds it the next time). A press that opens a new tab or window is left to the link.
      const titlePress = (event: MouseEvent) => {
        const go = navigate(href as string).click;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) { go(event); return; }
        if (current === href) { event.preventDefault(); toggle(); return; }
        // Where ownPageOpens says false its own page does not open it, so going there leaves it as it is.
        if (ownPageCounts(ownPageOpens, sid) && !open[sid]) toggle();
        go(event);
      };
      const toggleProps = (extra: Record<string, unknown>) => ({
        tag: 'button', type: 'button', 'aria-expanded': open[sid], 'aria-controls': listId, events: { click: toggle }, ...extra,
      });
      const link = () => spawn({ tag: 'a', className: 'menu-title', href, 'data-active': current === href, 'aria-current': current === href ? 'page' : undefined, events: { click: titlePress }, children: title });
      const chev = () => spawn(toggleProps({ className: 'menu-toggle', 'aria-label': `${open[sid] ? 'Hide' : 'Show'} ${String(title)}` }));
      const heading = href
        ? (chevron === 'start' ? [chev(), link()] : [link(), chev()])
        : [spawn(toggleProps({ className: 'menu-title menu-toggle', children: title }))];
      heading.forEach((h) => { if (h.tagName === 'BUTTON') toggles.push(h); });

      const el: HTMLElement = spawn({
        className: 'menu-section',
        'data-section': sid,
        'data-open': open[sid],
        children: [
          spawn({ className: 'menu-heading', children: heading }),
          spawn({
            className: 'menu-items',
            id: listId,
            children: spawn({
              tag: 'ul',
              children: items.map((item) => renderItem(item, sid)),
            }),
          }),
        ],
      });
      return el;
    };

    // One row: a link, a button, or a nested group. An icon, when given, before the words (as React's).
    const renderItem = (item: MenuItem, sid: string): HTMLElement => spawn({
      tag: 'li',
      'data-divider': item.divider || undefined,
      children: isGroup(item) ? renderGroup(groupId(item, sid), item.label, item.href, item.items as MenuItem[]) : item.href !== undefined
        ? held(spawn({
          tag: 'a',
          className: 'menu-item',
          href: item.href,
          'data-active': current === item.href,
          'data-icon': item.icon ? '' : undefined,
          'data-end': item.meta !== undefined || undefined,
          'aria-current': current === item.href ? 'page' : undefined,
          events: navigate(item.href),
          children: words(item),
        }), { ...item, disabled: false })
        : held(spawn({
          tag: 'button',
          type: 'button',
          className: 'menu-item',
          'data-icon': item.icon ? '' : undefined,
          'data-end': item.meta !== undefined || undefined,
          disabled: item.disabled,
          events: { click: (event: MouseEvent) => { if (item.onSelect) item.onSelect(event); } },
          children: words(item),
        }), item),
    });
    // As React's: an icon before the words, a count (meta) after them, at the row's end.
    const words = (item: MenuItem): Child => (item.icon || item.meta !== undefined
      ? [
        rowIcon(item.icon),
        spawn({ tag: 'span', className: 'menu-item-label', children: item.label }),
        item.meta !== undefined ? spawn({ tag: 'span', className: 'menu-item-meta', children: item.meta }) : null,
      ]
      : item.label) as Child;

    // A section that doesn't fold (as React's): no title (its items always show), or collapsible: false (its title a label).
    const renderPlain = (section: MenuSection, s: number): HTMLElement => {
      const sid = sectionId({ id: section.id, title: section.title ?? `section-${s + 1}` });
      const titleId = `${id}-${sid}-title`;
      const titled = section.title !== undefined && section.title !== null;
      return spawn({
        className: 'menu-section',
        'data-section': sid,
        'data-open': 'true',
        'data-fold': 'false',
        'data-icons': section.items.some((item) => item.icon) || undefined,
        role: titled ? 'group' : undefined,
        'aria-labelledby': titled ? titleId : undefined,
        children: [
          titled ? spawn({
            className: 'menu-heading',
            children: section.href
              ? spawn({ tag: 'a', className: 'menu-title', id: titleId, href: section.href, 'data-active': current === section.href, 'aria-current': current === section.href ? 'page' : undefined, events: navigate(section.href), children: section.title })
              : spawn({ tag: 'span', className: 'menu-title', id: titleId, children: section.title }),
          }) : null,
          spawn({ className: 'menu-items', children: spawn({ tag: 'ul', children: section.items.map((item) => renderItem(item, sid)) }) }),
        ],
      });
    };

    const { events, ...others } = rest;
    return spawn<HTMLElement>({
      tag: 'nav',
      className: classNames(className, 'menu', CONSTANT.CLASS_PREFIX),
      'aria-label': label,
      'data-kind': 'nav',
      'data-chevron': chevron,
      'data-current-style': currentStyle === 'outline' ? 'outline' : undefined,
      'data-size': size,
      'data-show-meta': showMeta === 'hover' ? 'hover' : undefined,
      ...others,
      events: {
        ...events,
        keydown: (event: KeyboardEvent, el: HTMLElement) => {
          menuKeydown(event, el);
          if (events && events.keydown) events.keydown(event, el);
        },
      },
      children: sections.map((section, s) => (section.title === undefined || section.title === null || section.collapsible === false
        ? renderPlain(section, s)
        : renderGroup(sectionId(section), section.title as Child, section.href, section.items))),
    });
  }, props as MenuListProps) as any;
}

/** A menu of actions (role="menu"): one Tab stop that follows the focus, arrow keys, type to find. */
function MenuActions(props: MenuListProps): NurvusElement<HTMLElement, MenuListProps> {
  return updatable(({
    kind: _kind, sections = [], label = 'Actions', id = 'menu', className, current: _c, defaultOpen: _d, ownPageOpens: _o, onToggle: _t, onNavigate: _n, chevron: _ch, size = 'small', showMeta = 'always', ...rest
  }: MenuListProps) => {
    let first = true;
    const { events, ...others } = rest;
    return spawn<HTMLElement>({
      className: classNames(className, 'menu', CONSTANT.CLASS_PREFIX),
      role: 'menu',
      id,
      'aria-label': label,
      'data-kind': 'actions',
      'data-size': size,
      'data-show-meta': showMeta === 'hover' ? 'hover' : undefined,
      ...others,
      events: {
        ...events,
        keydown: (event: KeyboardEvent, el: HTMLElement) => { menuKeydown(event, el); if (events && events.keydown) events.keydown(event, el); },
        focusin: (event: FocusEvent, el: HTMLElement) => { menuFocus(event, el); if (events && events.focusin) events.focusin(event, el); },
      },
      children: sections.map((section, s) => {
        const sid = sectionId({ id: section.id, title: section.title ?? `section-${s + 1}` });
        const titleId = `${id}-${sid}-title`;
        return spawn({
          className: 'menu-section',
          'data-section': sid,
          'data-divider': section.divider || undefined,
          'data-icons': section.items.some((item) => item.icon) || undefined,
          role: 'group',
          'aria-labelledby': section.title ? titleId : undefined,
          children: [
            section.title ? spawn({ className: 'menu-heading', children: spawn({ tag: 'span', className: 'menu-title', id: titleId, children: section.title }) }) : null,
            spawn({
              className: 'menu-items',
              children: spawn({
                tag: 'ul',
                role: 'none',
                children: section.items.map((item) => {
                  const tabindex = first ? 0 : -1;
                  first = false;
                  return spawn({
                    tag: 'li',
                    role: 'none',
                    'data-divider': item.divider || undefined,
                    children: held(spawn({
                      tag: 'button',
                      type: 'button',
                      role: item.checked === undefined ? 'menuitem' : 'menuitemradio',
                      'aria-checked': item.checked === undefined ? undefined : String(item.checked),
                      className: 'menu-item',
                      tabindex,
                      'aria-disabled': item.disabled || undefined,
                      'data-end': item.checked !== undefined || item.meta !== undefined || undefined,
                      'data-icon': item.icon ? '' : undefined,
                      events: { click: (event: MouseEvent) => { if (!item.disabled && item.onSelect) item.onSelect(event); } },
                      children: [
                        rowIcon(item.icon),
                        item.checked !== undefined || item.meta !== undefined || item.icon ? spawn({ tag: 'span', className: 'menu-item-label', children: item.label }) : item.label,
                        item.meta !== undefined ? spawn({ tag: 'span', className: 'menu-item-meta', children: item.meta }) : null,
                        item.checked !== undefined ? spawn({ tag: 'span', className: 'menu-item-check', 'aria-hidden': 'true', children: item.checked ? Icon({ name: 'check', size: '1em' }) : null }) : null,
                      ],
                    }), item),
                  });
                }),
              }),
            }),
          ],
        });
      }),
    });
  }, props);
}
