import React from 'react';
import { Menu, Sidebar as NurvusSidebar } from '@nurvus/ui';
import { navSections } from '../nav';
import { matchKeyword } from '../lib/keywords';
import Search from './Search';
import { getLang, t } from '../i18n';

/** A nav item in Menu's shape; a group (Components › Overlays) keeps its own items, so Menu nests it. */
const menuItem = (item) => ({
  label: item.name,
  href: item.href,
  divider: item.divider,
  keywords: item.keywords,
  ...(item.items ? { id: item.id, items: item.items.map(menuItem) } : null),
});

/**
 * The pages a filter keeps: the ones whose name holds `q`, and the components known by it (src/components/keywords.json:
 * "popup" keeps Modal, Sheet, Tooltip…), which say the name that matched at the row's end, muted (Menu's `meta`), so
 * the reader sees why a row is there. A group or section is kept for the rows left in it.
 */
const keep = (items, q) => items.flatMap((item) => {
  if (item.items) {
    const items2 = keep(item.items, q);
    return items2.length ? [{ ...item, items: items2 }] : [];
  }
  if (String(item.label).toLowerCase().includes(q)) return [item];
  const other = matchKeyword(item.keywords, q);
  return other ? [{ ...item, meta: <><span className="dx-sr-only">, also called </span>{ other.keyword }</> }] : [];
});
const keepSections = (sections, q) => sections.map((s) => ({ ...s, items: keep(s.items, q) })).filter((s) => s.items.length);

/** The nav data in Menu's shape; components link to the `framework` version. */
const menuSections = (framework) => navSections(framework).map((s) => ({
  id: s.id,
  title: s.name,
  href: s.href,
  items: s.items.map(menuItem),
}));

/**
 * Every section and page, drawn by @nurvus/ui's own Menu (sections start folded but the one the current page is inside:
 * on the front page, which is Get Started's own page and not one of its pages, every section is folded; Components,
 * Themes and Visualizations are open on their own pages, which list what is in them; open and
 * close, stay as the reader left them until a reload (nothing is saved
 * between visits, see index.html), and the arrow keys move through
 * them), in @nurvus/ui's own Sidebar: on a desktop it slides shut whole (the
 * header's menu button or ⌘B); on a phone it is a drawer with the search at
 * its top.
 *
 * On a desktop the header's search filters the menu as it is typed in (`query`): by a page's name, or by another name
 * a component is known by. One field does both: its list offers the best eight to open with Enter, and the menu
 * shows every page it found, in place. The menu has no field of its own, because two fields that find the same pages
 * make the reader choose between them. The filtered menu is a second Menu, every section open; the whole one waits
 * hidden behind it with its sections as the reader left them, and is back when the search is cleared. A phone's
 * drawer has the search at its top, over the menu; its list covers the menu while it is typed in, so the menu under
 * it is left whole.
 */
/**
 * The page you are on, in sight: without this, a page opened from a link (design.nurvus.ai/#/Components/DownloadCard)
 * is marked in a menu still at its top, far above the item, with no context. When the page changes, or the drawer
 * opens, and its item is out of sight, the menu scrolls it to the middle, at once (no glide: nothing to follow). An item already in sight
 * stays where it is, so a click in the menu never moves it.
 */
function currentInSight() {
  // The one on screen: while the menu is filtered, the whole menu waits behind it, hidden.
  const item = [...document.querySelectorAll('.dx-sidebar .menu-item[aria-current="page"]')].find((el) => el.getClientRects().length);
  if (!item) return;
  let box = item.parentElement;
  while (box && !(box.scrollHeight > box.clientHeight && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
  if (!box) return;
  const b = box.getBoundingClientRect();
  const r = item.getBoundingClientRect();
  if (r.top >= b.top && r.bottom <= b.bottom) return;
  box.scrollTop += r.top - b.top - (b.height - r.height) / 2;
}
function useCurrentInSight(current, open) {
  // The first time, before the first paint: the page's section is open from the start (Menu), so the menu is drawn
  // once, already at the item. Two frames later (below) it was drawn at its top first and then jumped.
  React.useLayoutEffect(currentInSight, []);
  React.useEffect(() => {
    let frame = requestAnimationFrame(() => {
      // Twice: Menu opens the current page's section in its own effect, after this one.
      frame = requestAnimationFrame(currentInSight);
    });
    return () => cancelAnimationFrame(frame);
  }, [current, open]);
}

export default function Sidebar({ current, framework, open, animate, query = '', onClose, onNavigate }) {
  const lang = getLang();
  const sections = React.useMemo(() => menuSections(framework), [framework, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  const typed = query;
  const q = typed.trim().toLowerCase();
  const found = React.useMemo(() => (q ? keepSections(sections, q) : null), [sections, q]);
  useCurrentInSight(current, open);
  return (
    <NurvusSidebar
      id="dx-sidebar"
      className="dx-sidebar"
      label={ t('Pages') }
      open={ open }
      animate={ animate }
      top="var(--dx-header-h)"
      onOpenChange={ (next) => { if (!next && onClose) onClose(); } }
    >
      <div className="dx-sidebar-body">
        <Search id="dx-search-drawer" className="dx-search-drawer" onNavigate={ onNavigate } inDrawer />
        <p className="dx-nav-none" role="status">{ found && !found.length ? t('No page is called “{q}”.', { q: typed.trim() }) : '' }</p>
        { found && found.length ? (
          <Menu
            id="dx-nav-found"
            label={ `Pages called “${typed.trim()}”` }
            sections={ found }
            current={ current }
            onNavigate={ () => { if (onNavigate) onNavigate(); } }
          />
        ) : null }
        <div hidden={ Boolean(found) }>
          <Menu
            id="dx-nav"
            label={ t('Pages') }
            // Every section starts folded but the one the page is in: the menu is seven names to choose from, not
            // a hundred rows to scroll, and the page's own place is open and in sight (useCurrentInSight).
            defaultOpen={ false }
            // The front page is Get Started's own page (its title links to it) and is not about its seven guides, so
            // it does not open the section: on the front page every section is folded, on a phone's drawer and a
            // desk's sidebar alike. A guide inside it (React, Changelog) opens it as any page opens its section.
            // Only Get Started: Components, Themes and Visualizations have own pages that list their items, and
            // those pages open their sections as before.
            ownPageOpens={ { 'get-started': false } }
            sections={ sections }
            current={ current }
            onNavigate={ () => { if (onNavigate) onNavigate(); } }
          />
        </div>
      </div>
    </NurvusSidebar>
  );
}
