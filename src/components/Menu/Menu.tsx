import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import { sectionId, groupId, isGroup, menuGroups, menuOpenState, ownPageCounts, menuKeydown, menuFocus, menuKind, MenuKind, MenuSize } from '../../menu';
import MenuTree, { MenuTreeBaseProps, MenuTreeItem } from './MenuTree';
import Icon from '../Icon/Icon';
import type { IconName } from '../../icons';
import { useHold } from '../Button/useHold';
import { HOLD_TIME } from '../../hold';
import './Menu.scss';

export type { MenuKind, MenuSize };

export interface MenuItem {
  /** What the item says. */
  label: React.ReactNode;
  /** Makes the item a link to this address. The item whose href equals `current` is marked as the current page. */
  href?: string;
  /** Makes the item a button that calls this (an action: "Duplicate", "Sign out"). */
  onSelect?: (event: React.MouseEvent<HTMLElement>) => void;
  /** Shows the item but stops it working (actions only). */
  disabled?: boolean;
  /**
   * A second action for the same row, when it is held: held `holdTime` (1 s), onHold runs. The ring a Button draws
   * starts after 0.3 s, so a click never shows it, and fills as the hold goes on, inside the row, where its focus
   * ring is. Letting go after it does not also follow the link or call onSelect; a short press does as it always
   * did; moving 10px or more lets go. On a link a mouse's right click keeps the browser's own menu; a finger's long
   * press is the hold. A shortcut, never the only way: the keyboard gets no hold (Enter and Space are the press), so
   * the same action must be reachable another way (another row, a control on the page the row opens), and the ring
   * is the only sign a row can be held. Rows that are a link or a button, in navigation and actions; not a nested
   * group's title, not a tree's rows, and nothing on a disabled row (Patterns › Press and Hold).
   */
  onHold?: () => void;
  /** With onHold: how long to hold, in ms; 1000 (Button's metrics.json hold.time) unless set. */
  holdTime?: number;
  /**
   * Actions: makes the item a choice, on or off, as a filter is ("In progress"). Screen readers hear a radio
   * item, "checked" or "not checked"; a check marks the one on, at the row's end. Give it to every item of the
   * group, true on one.
   */
  checked?: boolean;
  /** A short word or number at the row's end, muted: how many there are ("7"), a shortcut. Navigation and actions. */
  meta?: React.ReactNode;
  /** An icon at the row's start, 16 and in the muted text colour, 8 from the words: an icon's name, or your own element (an app's mark), set 16 tall with its width its own. Decorative: the words name the row. */
  icon?: IconName | React.ReactElement;
  /** Draws a hairline above this item, to split a section into groups. */
  divider?: boolean;
  /**
   * Navigation: child items, which make this item a nested group that opens
   * and closes like a section, as deep as you like. With an
   * `href` its label is a link too.
   */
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
  title?: React.ReactNode;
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

export interface MenuProps extends Omit<React.HTMLAttributes<HTMLElement>, 'onToggle' | 'onClick'> {
  /**
   * What the menu is, which decides what screen readers hear and which keys
   * work: 'nav' (links: a navigation landmark), 'actions' (commands: a menu
   * of buttons) or 'tree' (rows to pick from, like layers). Left out,
   * it follows the props: navigation if any item has an href, actions if none
   * has, a tree for `items`.
   */
  kind?: MenuKind;
  /** Navigation and actions: the sections, in order. */
  sections?: MenuSection[];
  /** Navigation: the href of the page being shown. Its link is marked, and its section (and nested group) opens. */
  current?: string;
  /** Navigation: which sections and nested groups start open: true (all), false (none) or a map of id → open. Defaults to all. */
  defaultOpen?: boolean | Record<string, boolean>;
  /**
   * Navigation: whether a section's (or nested group's) own page, the one its title links to, opens it. True (the
   * default): it does, as a page inside it does. False, or a map of id → false for the ones it is for: only a page
   * inside it opens it, so on its own page it stays as `defaultOpen` says; for a title whose page is not about its
   * items, such as a site's front page under the first section's name. Its title is still marked as the current
   * page, and a press on it there still folds and unfolds it.
   */
  ownPageOpens?: boolean | Record<string, boolean>;
  /** Navigation: called when a section or nested group opens or closes (e.g. to remember it). */
  onToggle?: (id: string, open: boolean) => void;
  /** Navigation: called when any link is clicked, with its href (e.g. to close a drawer). */
  onNavigate?: (href: string, event: React.MouseEvent<HTMLAnchorElement>) => void;
  /**
   * Navigation: where each section's chevron sits. 'start' (the default): before
   * the title, with a guide line down the open section's items. 'end': after the
   * title. Either way it is the wings (Ant Design's submenu arrow): down when closed and up when open, its two bars swinging past each
   * other in 0.3s; with reduced motion it jumps.
   */
  chevron?: 'start' | 'end';
  /**
   * Navigation: how the current page's row is marked. 'bar' (the default): its tint and a small accent bar beside it, as
   * GitHub Primer's NavList. 'outline': its tint and a thin accent edge round it, no bar: the background with the edge in place of a bar at
   * the words' left.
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
  /** Tree: the rows, each with optional child `items`. */
  items?: MenuTreeItem[];
  /** Tree: the picked row as a path of indexes, e.g. [2, 0] = the first child of the third row. */
  activePath?: number[];
  /** Tree: called when a row is picked (a click, Enter or Space), with the event and the row's path. */
  onClick?: (event: React.MouseEvent<HTMLDivElement>, path: number[]) => void;
  /** Tree: draws a row's content instead of its label. */
  itemRenderer?: (item: MenuTreeItem) => React.ReactNode;
  /** Tree: the deepest level that still indents. */
  maxIndentDepth?: number;
  /** What screen readers call the menu ("Pages", "Actions", "Layers"). */
  label?: string;
  /** Prefix for the ids inside (each toggle names its list). Defaults to "menu". A menu of actions also carries it (so a button can point at it with aria-controls). */
  id?: string;
  /** Custom class name. */
  className?: string;
}

/** Menu's props for navigation and actions. */
export type MenuListProps = Omit<MenuProps, 'items' | 'activePath' | 'onClick' | 'itemRenderer' | 'maxIndentDepth'>;
/** Menu kind="tree": a tree's props (formerly also the public Tree component). */
export type MenuTreeProps = MenuTreeBaseProps & { kind: 'tree' };
export type { MenuTreeItem };

// A row's icon: a named icon in the 16 square, or the app's own mark in a holder, 16 tall and as wide as its shape
// (styles/ownMark.scss). Both hidden from screen readers: the words name the row.
function rowIcon(icon: MenuItem['icon']): React.ReactNode {
  if (!icon) return null;
  return typeof icon === 'string'
    ? <Icon name={ icon } size="1rem" className="menu-item-icon" />
    : <span className="menu-item-icon" data-own="" aria-hidden="true">{ icon }</span>;
}

// A row's element: a link (href) or a button, with the item's hold on it when it has one (onHold: useHold.ts, as a
// Button's). A disabled row is not held (`off`). A held link is not dragged: a drag would end the hold, and on a
// phone a long press lifts a link to drag it. Its markup is the row's own either way.
function MenuRow({ item, off = false, ...own }: { item: MenuItem; off?: boolean; href?: string; type?: 'button'; disabled?: boolean } & React.HTMLAttributes<HTMLElement>) {
  const link = own.href !== undefined;
  const hold = useHold<HTMLElement>(off ? undefined : item.onHold, item.holdTime ?? HOLD_TIME, own, { keepMenu: link });
  return React.createElement(link ? 'a' : 'button', { ...own, ...hold, ...(link && hold['data-hold'] !== undefined ? { draggable: false } : null) });
}

/**
 * One component for lists of things to go to, do or pick. The items decide
 * what it is, and screen readers hear it that way:
 *  - links: site navigation (sections that open and close, nested groups as
 *    deep as you like, the current page marked), and Tab goes link by link;
 *  - actions: a menu of commands, one Tab stop, the arrow keys move;
 *  - kind="tree": a tree to pick a row from, like layers (the WAI-ARIA tree).
 * Up and Down move between items in all three.
 */
export default function Menu(props: MenuProps) {
  const kind = menuKind(props);
  if (kind === 'tree') {
    const { kind: _kind, sections: _s, current: _c, defaultOpen: _d, ownPageOpens: _o, onToggle: _t, onNavigate: _n, chevron: _ch, size: _sz, showMeta: _sm, ...tree } = props;
    return <MenuTree { ...(tree as MenuTreeBaseProps) } />;
  }
  const { label = kind === 'actions' ? 'Actions' : 'Pages', items: _i, activePath: _a, onClick: _o, itemRenderer: _r, maxIndentDepth: _m, ...rest } = props;
  return kind === 'actions' ? <MenuActions label={ label } { ...rest } /> : <MenuNav label={ label } { ...rest } />;
}

function MenuNav({
  kind: _kind,
  sections = [],
  current,
  defaultOpen = true,
  ownPageOpens = true,
  onToggle,
  onNavigate,
  chevron = 'start',
  currentStyle = 'bar',
  size = 'small',
  showMeta = 'always',
  label,
  id = 'menu',
  className,
  onKeyDown,
  ...restProps
}: MenuListProps) {
  // The current page's section (and group) starts open, whatever defaultOpen says (its own page too, unless ownPageOpens says false for it).
  const [open, setOpen] = React.useState<Record<string, boolean>>(() => menuOpenState(sections, current, defaultOpen, ownPageOpens));

  // Navigating into a closed section or group opens it, so the current page is always visible.
  React.useEffect(() => {
    const closed = menuGroups(sections, current, ownPageOpens).filter(([gid, home]) => home && open[gid] === false);
    if (closed.length) setOpen((was) => ({ ...was, ...Object.fromEntries(closed.map(([gid]) => [gid, true])) }));
  }, [current]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (sid: string) => {
    const next = open[sid] === false;
    setOpen((was) => ({ ...was, [sid]: next }));
    if (onToggle) onToggle(sid, next);
  };
  const navigate = (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => { if (onNavigate) onNavigate(href, event); };
  // A section's name, when it is a link: it opens its page and, with it, its section. Pressed again while that page is
  // the one showing, there is nowhere to go, so it folds the section (and unfolds it the next time), as its chevron does.
  // A press that opens a new tab or window (⌘, Ctrl, Shift, the middle button) is left to the link.
  const titlePress = (gid: string, href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) { navigate(href)(event); return; }
    if (current === href) { event.preventDefault(); toggle(gid); return; }
    // Where ownPageOpens says false its own page does not open it, so going there leaves it as it is.
    if (ownPageCounts(ownPageOpens, gid) && open[gid] === false) toggle(gid);
    navigate(href)(event);
  };

  return (
    <nav className={ classNames(className, 'menu', CONSTANT.CLASS_PREFIX) }
      aria-label={ label }
      data-kind="nav"
      data-chevron={ chevron }
      data-current-style={ currentStyle === 'outline' ? 'outline' : undefined }
      data-size={ size }
      data-show-meta={ showMeta === 'hover' ? 'hover' : undefined }
      { ...restProps }
      onKeyDown={ (e) => { menuKeydown(e.nativeEvent, e.currentTarget); if (onKeyDown) onKeyDown(e); } }
    >
      { sections.map((section, s) => (section.title === undefined || section.title === null || section.collapsible === false
        ? renderPlain(section, s)
        : renderGroup(sectionId(section), section.title, section.href, section.items))) }
    </nav>
  );

  // A section, or a nested group (an item with items): a heading that opens and closes its list.
  function renderGroup(gid: string, title: React.ReactNode, href: string | undefined, items: MenuItem[]): React.ReactNode {
    const shown = open[gid] !== false;
    const listId = `${id}-${gid}`;
    const toggleProps = {
      type: 'button' as const,
      'aria-expanded': shown,
      'aria-controls': listId,
      onClick: () => toggle(gid),
    };
    return (
      <div key={ gid } className="menu-section" data-section={ gid } data-open={ shown }>
        <div className="menu-heading">
          { href ? (
            <>
              { chevron === 'start' && <button className="menu-toggle" aria-label={ `${shown ? 'Hide' : 'Show'} ${String(title)}` } { ...toggleProps } /> }
              <a className="menu-title" href={ href } data-active={ current === href } aria-current={ current === href ? 'page' : undefined } onClick={ titlePress(gid, href) }>
                { title }
              </a>
              { chevron === 'end' && <button className="menu-toggle" aria-label={ `${shown ? 'Hide' : 'Show'} ${String(title)}` } { ...toggleProps } /> }
            </>
          ) : (
            <button className="menu-title menu-toggle" { ...toggleProps }>{ title }</button>
          ) }
        </div>
        <div className="menu-items" id={ listId }>
          <ul>
            { items.map((item, i) => renderItem(item, i, gid)) }
          </ul>
        </div>
      </div>
    );
  }

  // A section that doesn't fold: no title (its items always show), or collapsible={ false } (its title a label).
  function renderPlain(section: MenuSection, s: number): React.ReactNode {
    const sid = sectionId({ id: section.id, title: section.title ?? `section-${s + 1}` });
    const titleId = `${id}-${sid}-title`;
    const titled = section.title !== undefined && section.title !== null;
    return (
      <div key={ sid } className="menu-section" data-section={ sid } data-open="true" data-fold="false"
        data-icons={ section.items.some((item) => item.icon) || undefined }
        role={ titled ? 'group' : undefined } aria-labelledby={ titled ? titleId : undefined }
      >
        { titled && (
          <div className="menu-heading">
            { section.href ? (
              <a className="menu-title" id={ titleId } href={ section.href } data-active={ current === section.href } aria-current={ current === section.href ? 'page' : undefined } onClick={ navigate(section.href) }>
                { section.title }
              </a>
            ) : <span className="menu-title" id={ titleId }>{ section.title }</span> }
          </div>
        ) }
        <div className="menu-items">
          <ul>{ section.items.map((item, i) => renderItem(item, i, sid)) }</ul>
        </div>
      </div>
    );
  }

  // One row: a link, a button, or a nested group. An icon, when given, before the words; a count (meta) after them, at
  // the row's end, as an actions menu's (WordMe.sh's labels, each with its count of notes).
  function renderItem(item: MenuItem, i: number, gid: string): React.ReactNode {
    const end = item.meta !== undefined;
    const words = item.icon || end
      ? (
        <>
          { rowIcon(item.icon) }
          <span className="menu-item-label">{ item.label }</span>
          { end ? <span className="menu-item-meta">{ item.meta }</span> : null }
        </>
      )
      : item.label;
    return (
      <li key={ item.href || i } data-divider={ item.divider || undefined }>
        { isGroup(item) ? renderGroup(groupId(item, gid), item.label, item.href, item.items as MenuItem[]) : item.href !== undefined ? (
          <MenuRow
            item={ item }
            className="menu-item"
            href={ item.href }
            data-active={ current === item.href }
            data-icon={ item.icon ? '' : undefined }
            data-end={ end || undefined }
            aria-current={ current === item.href ? 'page' : undefined }
            onClick={ navigate(item.href) }
          >
            { words }
          </MenuRow>
        ) : (
          <MenuRow item={ item } off={ item.disabled } type="button" className="menu-item" data-icon={ item.icon ? '' : undefined } data-end={ end || undefined } disabled={ item.disabled } onClick={ item.onSelect }>
            { words }
          </MenuRow>
        ) }
      </li>
    );
  }
}

function MenuActions({
  kind: _kind,
  sections = [],
  label,
  id = 'menu',
  className,
  onKeyDown,
  onFocus,
  current: _current,
  defaultOpen: _defaultOpen,
  ownPageOpens: _ownPageOpens,
  onToggle: _onToggle,
  onNavigate: _onNavigate,
  chevron: _chevron,
  size = 'small',
  showMeta = 'always',
  ...restProps
}: MenuListProps) {
  let first = true;
  return (
    <div
      className={ classNames(className, 'menu', CONSTANT.CLASS_PREFIX) }
      role="menu"
      id={ id }
      aria-label={ label }
      data-kind="actions"
      data-size={ size }
      data-show-meta={ showMeta === 'hover' ? 'hover' : undefined }
      { ...restProps }
      onKeyDown={ (e) => { menuKeydown(e.nativeEvent, e.currentTarget); if (onKeyDown) onKeyDown(e); } }
      onFocus={ (e) => { menuFocus(e.nativeEvent, e.currentTarget); if (onFocus) onFocus(e); } }
    >
      { sections.map((section, s) => {
        const sid = sectionId({ id: section.id, title: section.title ?? `section-${s + 1}` });
        const titleId = `${id}-${sid}-title`;
        return (
          <div key={ sid } className="menu-section" data-section={ sid } data-divider={ section.divider || undefined } data-icons={ section.items.some((item) => item.icon) || undefined } role="group" aria-labelledby={ section.title ? titleId : undefined }>
            { section.title && (
              <div className="menu-heading"><span className="menu-title" id={ titleId }>{ section.title }</span></div>
            ) }
            <div className="menu-items">
              <ul role="none">
                { section.items.map((item, i) => {
                  const tabIndex = first ? 0 : -1;
                  first = false;
                  return (
                    <li key={ i } role="none" data-divider={ item.divider || undefined }>
                      <MenuRow
                        item={ item }
                        off={ item.disabled }
                        type="button"
                        role={ item.checked === undefined ? 'menuitem' : 'menuitemradio' }
                        aria-checked={ item.checked }
                        className="menu-item"
                        tabIndex={ tabIndex }
                        aria-disabled={ item.disabled || undefined }
                        data-end={ item.checked !== undefined || item.meta !== undefined || undefined }
                        data-icon={ item.icon ? '' : undefined }
                        onClick={ (event) => { if (!item.disabled && item.onSelect) item.onSelect(event); } }
                      >
                        { rowIcon(item.icon) }
                        { item.checked !== undefined || item.meta !== undefined || item.icon ? <span className="menu-item-label">{ item.label }</span> : item.label }
                        { item.meta !== undefined ? <span className="menu-item-meta">{ item.meta }</span> : null }
                        { item.checked !== undefined ? <span className="menu-item-check" aria-hidden="true">{ item.checked ? <Icon name="check" size="1em" /> : null }</span> : null }
                      </MenuRow>
                    </li>
                  );
                }) }
              </ul>
            </div>
          </div>
        );
      }) }
    </div>
  );
}
