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
export default function Sidebar({ current, framework, open, animate, onClose, onNavigate }) {
  const sections = React.useMemo(() => menuSections(framework), [framework]);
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
