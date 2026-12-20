import React from 'react';
import { Menu, Sidebar as NurvusSidebar } from '@nurvus/ui';
import { navSections } from '../nav';
import Search from './Search';

/** A nav item in Menu's shape; a group (Components › Overlays) keeps its own items, so Menu nests it. */
const menuItem = (item) => ({
  label: item.name,
  href: item.href,
  divider: item.divider,
  ...(item.items ? { id: item.id, items: item.items.map(menuItem) } : null),
});

/** The nav data in Menu's shape; components link to the `framework` version. */
const menuSections = (framework) => navSections(framework).map((s) => ({
  id: s.id,
  title: s.name,
  href: s.href,
  items: s.items.map(menuItem),
}));

/**
 * Every section and page, drawn by @nurvus/ui's own Menu (sections open and
 * close, stay as the reader left them until a reload (nothing is saved
 * between visits, see index.html), and the arrow keys move through
 * them), in @nurvus/ui's own Sidebar: on a desktop it slides shut whole (the
 * header's menu button or ⌘B); on a phone it is a drawer with the search at
 * its top.
 */
/**
 * The page you are on, in sight: opened from a link (design.nurvus.ai/#/Components/DownloadCard), the menu marked
 * DownloadCard but stayed at its top, 1359 down a 900 window (John, 20 Dec 2026: "I have no context... can opening
 * the urls scroll the menu and highlight the menu item?"). When the page changes, or the drawer opens, and its item is
 * out of sight, the menu scrolls it to the middle, at once (no glide: nothing to follow). An item already in sight
 * stays where it is, so a click in the menu never moves it.
 */
function useCurrentInSight(current, open) {
  React.useEffect(() => {
    let frame = requestAnimationFrame(() => {
      // Twice: Menu opens the current page's section in its own effect, after this one.
      frame = requestAnimationFrame(() => {
        const item = document.querySelector('.dx-sidebar .menu-item[aria-current="page"]');
        if (!item) return;
        let box = item.parentElement;
        while (box && !(box.scrollHeight > box.clientHeight && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
        if (!box) return;
        const b = box.getBoundingClientRect();
        const r = item.getBoundingClientRect();
        if (r.top >= b.top && r.bottom <= b.bottom) return;
        box.scrollTop += r.top - b.top - (b.height - r.height) / 2;
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [current, open]);
}

export default function Sidebar({ current, framework, open, animate, onClose, onNavigate }) {
  const sections = React.useMemo(() => menuSections(framework), [framework]);
  useCurrentInSight(current, open);
  return (
    <NurvusSidebar
      id="dx-sidebar"
      className="dx-sidebar"
      label="Pages"
      open={ open }
      animate={ animate }
      top="var(--dx-header-h)"
      onOpenChange={ (next) => { if (!next && onClose) onClose(); } }
    >
      <div className="dx-sidebar-body">
        <Search id="dx-search-drawer" className="dx-search-drawer" onNavigate={ onNavigate } inDrawer />
        <Menu
          id="dx-nav"
          label="Pages"
          sections={ sections }
          current={ current }
          onNavigate={ () => { if (onNavigate) onNavigate(); } }
        />
      </div>
    </NurvusSidebar>
  );
}
