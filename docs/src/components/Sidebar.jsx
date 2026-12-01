import React from 'react';
import { Menu } from '@nurvus/ui';
import { navSections } from '../nav';
import Search from './Search';

/** The nav data in Menu's shape; components link to the `framework` version. */
const menuSections = (framework) => navSections(framework).map((s) => ({
  id: s.id,
  title: s.name,
  href: s.href,
  items: s.items.map((item) => ({ label: item.name, href: item.href, divider: item.divider })),
}));

/**
 * Every section and page, drawn by @nurvus/ui's own Menu (sections open and
 * close, stay as the reader left them until a reload (nothing is saved
 * between visits, see index.html), and the arrow keys move through
 * them). On a desktop the whole sidebar can slide shut (the header's menu
 * button); on a phone it is a drawer with the search at its top.
 */
export default function Sidebar({ current, framework, open, onNavigate }) {
  const sections = React.useMemo(() => menuSections(framework), [framework]);
  return (
    <aside id="dx-sidebar" className="dx-sidebar" data-open={ open }>
      { /* A fixed-width layer: when the column closes it slides away whole, nothing re-wraps. */ }
      <div className="dx-sidebar-inner">
      <Search id="dx-search-drawer" className="dx-search-drawer" onNavigate={ onNavigate } />
      <Menu
        id="dx-nav"
        label="Pages"
        sections={ sections }
        current={ current }
        onNavigate={ () => { if (onNavigate) onNavigate(); } }
      />
      </div>
    </aside>
  );
}
