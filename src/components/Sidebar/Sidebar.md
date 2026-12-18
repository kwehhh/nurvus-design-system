**Where its button and the logo go.** Not in the sidebar: in the header above it, at the start, a [NavToggle](#/Components/NavToggle) and then the product's logo. Both stay in view whether the sidebar is open or shut, so the way back is always where it was. The logo is a link to the product's first page. The header does not move when the sidebar does; only the page below it gets the room.

| | Beside the page (desktop) | Over the page (phone, below 761px) |
|---|---|---|
| Its button | NavToggle `variant="sidebar"`: the pane fills while it shows, empties as the divider slides when it shuts | NavToggle hamburger: three bars that turn into a cross |
| Open | 240px wide (`width`), the page beside it | A drawer, 300px or 85% of the screen, a backdrop behind it |
| Shut | Gone: 0px, the page takes the whole width. No strip of icons is left behind | Off the screen |
| Closes with | Its button, ⌘B / Ctrl+B (`shortcut`) | Its button, Esc, a tap on the backdrop |

**Rules.**
- **It hides whole.** Shut means gone, not a rail of icons: a rail is a second navigation to learn. What has a count (a Badge on a row) shows that count somewhere on the page too.
- **Its contents keep their width.** The column closes; what is in it slides 24px left and fades, at its full width, so no label re-wraps on the way out. 250ms, fast out and gentle settle, the same motion as its button's icon. Instant when the system asks for less motion.
- **It moves only when the reader moves it.** Pass `animate={ false }` for a change they didn't make (arriving on a page that starts with it shut), so nothing slides under them.
- **Shut, it is out of reach.** It is `inert`: Tab skips it and screen readers don't read it. If focus was inside it when it shut, focus goes back to its button (give the button `controls` with the sidebar's `id`).
- **Remember it or not; say which.** An app that people work in all day keeps the reader's choice on the device; a reference site may open fresh each visit. This site does not remember it.

### An App with a Sidebar
```jsx
import { Menu, NavToggle, Sidebar, Text, Title } from '@nurvus/ui';

const App = () => {
  const [open, setOpen] = React.useState(true);
  return (
    <div style={ { display: 'grid', gridTemplateRows: '3.5rem 20rem', overflow: 'hidden', border: '1px solid var(--nv-border)', borderRadius: 12 } }>
      <header style={ { display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px', borderBottom: '1px solid var(--nv-border)', background: 'var(--nv-bg-alt)' } }>
        <NavToggle open={ open } variant="sidebar" label="sidebar" controls="demo-sidebar" onClick={ () => setOpen(!open) } />
        <a href="#/" onClick={ (event) => event.preventDefault() } style={ { color: 'var(--nv-text)', fontWeight: 600, textDecoration: 'none' } }>Acme</a>
      </header>
      <div style={ { display: 'flex', minHeight: 0 } }>
        <Sidebar id="demo-sidebar" label="Pages" open={ open } mode="docked" onOpenChange={ setOpen } style={ { '--sidebar-height': '100%' } }>
          <div style={ { padding: '16px 12px' } }>
            <Menu
              current="#/settings/billing"
              onNavigate={ (href, event) => event.preventDefault() }
              sections={ [
                { title: 'Account', items: [
                  { label: 'Profile', href: '#/account/profile' },
                  { label: 'Security', href: '#/account/security' },
                ] },
                { title: 'Settings', items: [
                  { label: 'General', href: '#/settings/general' },
                  { label: 'Billing', href: '#/settings/billing' },
                ] },
              ] }
            />
          </div>
        </Sidebar>
        <main style={ { flex: 1, minWidth: 0, padding: 32 } }>
          <Title level={ 3 }>Billing</Title>
          <Text tone="muted">Press the sidebar icon: the sidebar slides away whole and this page takes the room. The icon and the logo stay where they are.</Text>
        </main>
      </div>
    </div>
  );
};

<App />
```

```js respawn
import { Menu, NavToggle, Sidebar, Text, Title, spawn } from '@nurvus/ui/respawn';

// One open state for the toggle and the sidebar; update({ open }) changes each in place, so it slides.
let open = true;
const setOpen = (next) => { open = next; toggle.update({ open }); sidebar.update({ open }); };
const toggle = NavToggle({ open, variant: 'sidebar', label: 'sidebar', controls: 'demo-sidebar', onClick: () => setOpen(!open) });
const sidebar = Sidebar({
  id: 'demo-sidebar',
  label: 'Pages',
  open,
  mode: 'docked',
  onOpenChange: setOpen,
  style: { '--sidebar-height': '100%' },
  children: spawn({
    tag: 'div',
    style: { padding: '16px 12px' },
    children: Menu({
      current: '#/settings/billing',
      onNavigate: (href, event) => event.preventDefault(),
      sections: [
        { title: 'Account', items: [
          { label: 'Profile', href: '#/account/profile' },
          { label: 'Security', href: '#/account/security' },
        ] },
        { title: 'Settings', items: [
          { label: 'General', href: '#/settings/general' },
          { label: 'Billing', href: '#/settings/billing' },
        ] },
      ],
    }),
  }),
});

document.getElementById('app').append(spawn({
  tag: 'div',
  style: { display: 'grid', gridTemplateRows: '3.5rem 20rem', overflow: 'hidden', border: '1px solid var(--nv-border)', borderRadius: 12 },
  children: [
    spawn({
      tag: 'header',
      style: { display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px', borderBottom: '1px solid var(--nv-border)', background: 'var(--nv-bg-alt)' },
      children: [
        toggle,
        spawn({ tag: 'a', href: '#/', onClick: (event) => event.preventDefault(), style: { color: 'var(--nv-text)', fontWeight: 600, textDecoration: 'none' }, children: 'Acme' }),
      ],
    }),
    spawn({
      tag: 'div',
      style: { display: 'flex', minHeight: 0 },
      children: [
        sidebar,
        spawn({
          tag: 'main',
          style: { flex: 1, minWidth: 0, padding: 32 },
          children: [
            Title({ level: 3, children: 'Billing' }),
            Text({ tone: 'muted', children: 'Press the sidebar icon: the sidebar slides away whole and this page takes the room. The icon and the logo stay where they are.' }),
          ],
        }),
      ],
    }),
  ],
}));
```

### On a Phone
The same Sidebar, with `mode="auto"` (the default), becomes a drawer below 761px: narrow this window to see this site's own. Give it `top` (the header's height) so it opens under the header, and let the header's button switch to the hamburger at the same width.
```jsx static
<Sidebar id="site-nav" label="Pages" open={ open } top={ 56 } shortcut onOpenChange={ setOpen }>
  <Menu sections={ sections } current={ current } />
</Sidebar>
```
