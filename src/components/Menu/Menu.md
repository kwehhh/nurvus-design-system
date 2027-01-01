**The items decide what it is**, and screen readers hear it that way:

| Items | It becomes | Screen readers say | Keys |
|---|---|---|---|
| Links (`href`) | Navigation: a `<nav>` landmark | "Pages, navigation… Billing, link, current page" | Tab goes link by link; ↑ ↓ Home End move too; → ← open and close sections; Enter or Space follows a link |
| Actions (`onSelect`) | A menu of commands (`role="menu"`) | "Actions, menu… Duplicate, menu item" | One Tab stop; ↑ ↓ Home End move; type a letter to jump; Enter or Space runs it |
| Rows to pick, `kind="tree"` | A tree, like a layers panel | "Layers, tree… Header, level 1, 1 of 3, selected" | One Tab stop; ↑ ↓ move, → ← go in and out, Enter or Space picks |

Left out, `kind` follows the items: navigation when any item has an `href`, actions when none has. An item without an `href` inside navigation is a button there ("Sign out").

**What each row is.** In navigation, a page is a link (`<a href>`): it opens in a new tab, copies, and is listed with the page's links by screen readers, so it stays a link. A section heading without a page, and every chevron, is a `<button>`. Buttons take Enter and Space everywhere; a link on the web takes only Enter (Space scrolls the page), but in a Menu **Space follows a link too**, as the WAI-ARIA navigation tree does, so every row answers the same two keys. Tree rows take Enter and Space.

**A dead gap between rows, on purpose.** Items sit 4px apart, and that 4px belongs to no item: a click that lands between two rows opens neither, so a slightly-off click or tap doesn’t take you to the neighbour. The highlight goes out for that moment as the pointer crosses it.

### Navigation
Sections open and close with the chevron (or the whole heading, when it isn't a link). The chevron sits before the title, so it stays next to the words it belongs to (easier to find for people who zoom in) and every title lines up: ⌄ while a section is closed, ⌃ while it is open. An open section has a hairline guide down its items, and the current page's bar sits on it; the page also opens its section by itself.

**A section's name that is a link does one thing at a time.** It opens its page, and its section with it, so the pages inside are in sight. Pressed again while that page is showing, there is nowhere left to go, so it folds the section, and unfolds it on the next press, as the chevron does. The chevron only ever folds and unfolds. That way a reader who never finds the chevron can still open and close a section from its name, and a press on a name never closes a section they have just asked for. `chevron="end"` puts the chevron after the title instead, with no guide line.

**The chevron is the wings**, Ant Design's submenu arrow: two short bars (6 × 1.5, in the row's colour) that swing past each other as a section opens, so the arrow flips from ⌄ to ⌃ and rises 2, in 0.3s (`cubic-bezier(0.645, 0.045, 0.355, 1)`); with reduced motion it jumps. Dropdown's chevron is the same. The wings only flip down to up, so a chevron before the title is now ⌄ and ⌃ too (it was › and ⌄, a quarter turn).

**The section folds in the same 0.3s**, so its items and the chevron finish together; with reduced motion both jump. At 0.2s the list stopped while the arrow still turned. Anything else that folds open under the wings takes the same 0.3s.

**Its rows come in one after the other.** As a section opens, each row fades in and settles 6 down into place, 25ms after the row above; from the 14th row on they come in together, so a long list is not kept waiting. Folding, the rows all go at once, in 0.12s: what is being put away is not shown off. With reduced motion nothing moves.

Under the pointer an item takes `row-hover`, and pressed `row-pressed`, a step more: roles each theme sets so they show on the panel the rows sit on. Paper and Newsprint take the text at 6% and 12%, Dopamine its peach and a deeper one, Outworld its accent at 8% and 14%; the other themes their `surface-hover`, as before. The current page's item answers too: the text's 8% over its accent-soft, so every item shows the pointer, the current one included.
```jsx
import { Layout, Menu } from '@nurvus/ui';

<Layout style={ { maxWidth: 260 } }>
  <Menu
    current="#/settings/billing"
    onNavigate={ (href, event) => event.preventDefault() }
    sections={ [
      { title: 'Account', href: '#/account', items: [
        { label: 'Profile', href: '#/account/profile' },
        { label: 'Security', href: '#/account/security' },
      ] },
      { title: 'Settings', items: [
        { label: 'General', href: '#/settings/general' },
        { label: 'Billing', href: '#/settings/billing' },
        { label: 'Danger zone', href: '#/settings/danger', divider: true },
      ] },
    ] }
  />
</Layout>
```

### Medium Rows
`size="medium"`: rows 40 tall with 16px words and 12 corners, a medium Button's height, for a menu of a few places (an app's Notes, Reminders, Archive). The default, `small`, is 28 with 14px words, for a desk sidebar with many links. Either way the rows stay 4 apart and that 4 stays dead.

**On a touch screen every row is at least 40 tall**, whatever the size: 28 is small for a finger (Apple asks 44). A small row grows to 40 (a 24 line, 8 above and below) and keeps its words and corners, so a Dropdown's rows still sit inside its popup's corners; the rows grow rather than reach past themselves, so the dead 4 between them stays. Section labels in a menu of actions keep their size: they are not tapped.

The sizes are design data, in `@nurvus/ui/metrics/menu.json`, so an app that is not on the web (React Native) draws the same rows.
```jsx
import { Layout, Menu } from '@nurvus/ui';

<Layout style={ { maxWidth: 260 } }>
  <Menu
    size="medium"
    current="#/notes"
    onNavigate={ (href, event) => event.preventDefault() }
    sections={ [
      { title: 'Notes', items: [
        { label: 'Notes', href: '#/notes' },
        { label: 'Reminders', href: '#/reminders' },
        { label: 'Archive', href: '#/archive' },
        { label: 'Trash', href: '#/trash' },
      ] },
    ] }
  />
</Layout>
```

### An App's Side Menu
A section with no `title` draws no heading, and its items always show: an app's places at the top (Notes, Reminders, Archive, Trash). `collapsible: false` keeps a titled section open, its title a label with no chevron ("Labels"). Either way there is no chevron, so no guide line: the items start where a heading's words do. Items in navigation take an `icon` too, 16 and muted, 8 from the words.
```jsx
import { Layout, Menu } from '@nurvus/ui';

<Layout style={ { maxWidth: 260 } }>
  <Menu
    size="medium"
    current="#/notes"
    onNavigate={ (href, event) => event.preventDefault() }
    sections={ [
      { id: 'places', items: [
        { label: 'Notes', href: '#/notes', icon: 'note' },
        { label: 'Reminders', href: '#/reminders', icon: 'alarm' },
        { label: 'Archive', href: '#/archive', icon: 'archive' },
        { label: 'Trash', href: '#/trash', icon: 'delete' },
      ] },
      { title: 'Labels', collapsible: false, items: [
        { label: 'Groceries', href: '#/label/groceries', icon: 'tag' },
        { label: 'Quarterly planning notes and lists', href: '#/label/planning', icon: 'tag' },
        { label: 'Edit labels', href: '#/labels', icon: 'edit' },
      ] },
    ] }
  />
</Layout>
```

### The Current Page: a Bar or an Outline
`currentStyle` says how the current page's row is marked. `'bar'`, the default: its tint and a small accent bar beside it. `'outline'`: its tint and a thin accent edge round it, no bar, for an app whose own buttons and fields are outlined (WordMe.sh's side menu). Either way the words go from grey to the text's color and screen readers hear "current page"; only the mark changes.
```jsx
import { Layout, Menu } from '@nurvus/ui';

<Layout style={ { maxWidth: 260 } }>
  <Menu
    size="medium"
    currentStyle="outline"
    current="#/notes"
    onNavigate={ (href, event) => event.preventDefault() }
    sections={ [
      { id: 'places', items: [
        { label: 'Notes', href: '#/notes', icon: 'note' },
        { label: 'Reminders', href: '#/reminders', icon: 'alarm' },
        { label: 'Archive', href: '#/archive', icon: 'archive' },
        { label: 'Trash', href: '#/trash', icon: 'delete' },
      ] },
    ] }
  />
</Layout>
```

```js respawn
import { Layout, Menu } from '@nurvus/ui/respawn';

const menu = Menu({
  size: 'medium',
  currentStyle: 'outline',
  current: '#/notes',
  // Respawn: move the mark yourself, the page doesn't change here.
  onNavigate: (href, event) => { event.preventDefault(); menu.update({ current: href }); },
  sections: [
    { id: 'places', items: [
      { label: 'Notes', href: '#/notes', icon: 'note' },
      { label: 'Reminders', href: '#/reminders', icon: 'alarm' },
      { label: 'Archive', href: '#/archive', icon: 'archive' },
      { label: 'Trash', href: '#/trash', icon: 'delete' },
    ] },
  ],
});

document.getElementById('app').append(Layout({ style: { maxWidth: 260 }, children: [menu] }));
```

### Nested Groups
Any item can have its own `items`, as deep as you like (Tree's shape): it becomes a group that opens and closes like a section, its chevron between the guide line and the words, its title lined up with the items around it, and its own guide line under it. With an `href` its title is a link too. → opens a group and ← closes it, or goes up to the one it is in. The current page opens every group it is in; `defaultOpen` and `onToggle` use the group's `id` (or its section's id and its label: "components-forms").
```jsx
import { Layout, Menu } from '@nurvus/ui';

<Layout style={ { maxWidth: 260 } }>
  <Menu
    id="nested-example"
    label="Docs"
    current="#/c/select"
    onNavigate={ (href, event) => event.preventDefault() }
    sections={ [
      { title: 'Components', items: [
        { label: 'Button', href: '#/c/button' },
        { label: 'Forms', items: [
          { label: 'Select', href: '#/c/select' },
          { label: 'Inputs', href: '#/c/inputs', items: [
            { label: 'Text field', href: '#/c/text-field' },
            { label: 'Checkbox', href: '#/c/checkbox' },
          ] },
        ] },
        { label: 'Table', href: '#/c/table' },
      ] },
    ] }
  />
</Layout>
```

### Some Sections Closed
Start with some sections closed: `defaultOpen` takes a map of section ids (the title as a slug, or the section's own `id`).

The current page's section opens whatever `defaultOpen` says, and a section's own page, the one its title links to, counts as being in it. `ownPageOpens={ false }` leaves that page out, for every section, and a map of ids (`{ 'get-started': false }`) for the ones named: only a page inside such a section opens it, so on its own page it stays as `defaultOpen` says. It is for a title whose page is not about its items, such as a site's front page under the first section's name: this site's menu sets it for Get Started, so the front page shows every section folded, while Components, whose own page lists its parts, still opens there. The title is still marked as the current page, and a press on it there still folds and unfolds the section; a press on it from another page goes to its page and leaves the section as it is.
```jsx
import { Layout, Menu } from '@nurvus/ui';

<Layout style={ { maxWidth: 260 } }>
  <Menu
    id="closed-example"
    defaultOpen={ { reports: false } }
    onNavigate={ (href, event) => event.preventDefault() }
    sections={ [
      { title: 'Projects', items: [{ label: 'Website', href: '#/p/web' }, { label: 'App', href: '#/p/app' }] },
      { title: 'Reports', items: [{ label: 'Weekly', href: '#/r/week' }, { label: 'Monthly', href: '#/r/month' }] },
    ] }
  />
</Layout>
```

### Actions
Items with `onSelect` and no `href`: a menu of commands. Tab reaches it once (the item you were last on), then ↑ ↓ move and typing a letter jumps to the next item that starts with it. A disabled item stays in the list, so people still find it, but does nothing.

**A Menu has no popup of its own:** it is a list, drawn where it is put, so it has nothing to keep inside the window. Opened from a button it is a [Dropdown](#/Components/Dropdown), whose popup holds this Menu and stays inside the window by itself: it shifts along a side it would pass and opens above its button where under it has no room (Dropdown › Collisions).
```jsx
import { Layout, Menu, Text } from '@nurvus/ui';

const Actions = () => {
  const [done, setDone] = React.useState('Nothing yet');
  const run = (what) => () => setDone(what);
  return (
    <Layout itemSpacing={ 0 } style={ { maxWidth: 260 } }>
      <Menu
        id="layer-actions"
        label="Layer actions"
        sections={ [
          { title: 'Edit', items: [
            { label: 'Duplicate', onSelect: run('Duplicated') },
            { label: 'Rename', onSelect: run('Renamed') },
            { label: 'Group', onSelect: run('Grouped'), disabled: true },
          ] },
          { title: 'Arrange', items: [
            { label: 'Bring to front', onSelect: run('Brought to front') },
            { label: 'Send to back', onSelect: run('Sent to back') },
            { label: 'Delete', onSelect: run('Deleted'), divider: true },
          ] },
        ] }
      />
      <Text variant="caption" tone="muted">{ done }</Text>
    </Layout>
  );
};
<Actions />
```

```js respawn
import { Layout, Menu, Text } from '@nurvus/ui/respawn';

// The line under it says what was done last.
const done = Text({ variant: 'caption', tone: 'muted', children: 'Nothing yet' });
const run = (what) => () => done.update({ children: what });

document.getElementById('app').append(Layout({
  itemSpacing: 0,
  style: { maxWidth: 260 },
  children: [
    Menu({
      id: 'layer-actions',
      label: 'Layer actions',
      sections: [
        { title: 'Edit', items: [
          { label: 'Duplicate', onSelect: run('Duplicated') },
          { label: 'Rename', onSelect: run('Renamed') },
          { label: 'Group', onSelect: run('Grouped'), disabled: true },
        ] },
        { title: 'Arrange', items: [
          { label: 'Bring to front', onSelect: run('Brought to front') },
          { label: 'Send to back', onSelect: run('Sent to back') },
          { label: 'Delete', onSelect: run('Deleted'), divider: true },
        ] },
      ],
    }),
    done,
  ],
}));
```

### Account Menu
Your account's menu, as FieldRun opens it from your photo. Each row has an `icon` at its start: 16, in the muted text colour so the words lead, 8 from them. A section's `title` labels its group ("Appearance"): where its rows have icons, in its own words and in line with the rows' words past them (without icons it stays in capitals, or it would read as one more row), and screen readers hear the group by that name. The choices take `checked`: each is a radio item, and the one in use has the check at its end and its words in medium. A section's `divider` draws the hairline above it. Here it is drawn open, as it is under the photo; to open it from a button, give a [Dropdown](#/Components/Dropdown) the same sections.
```jsx
import { Menu, Text } from '@nurvus/ui';

const AccountMenu = () => {
  const [theme, setTheme] = React.useState('System');
  const [done, setDone] = React.useState('Nothing yet');
  const go = (what) => () => setDone(what);
  const choice = (name, icon) => ({ label: name, icon, checked: theme === name, onSelect: () => setTheme(name) });
  return (
    <div style={ { display: 'flex', alignItems: 'flex-start', gap: 24, flexWrap: 'wrap' } }>
      <div style={ { width: '15.5rem', padding: 4, border: '1px solid var(--nv-border)', borderRadius: 10, background: 'var(--nv-surface)', boxShadow: '0 12px 32px rgb(0 0 0 / 0.16)' } }>
        <Menu
          id="account-menu"
          label="Your account"
          sections={ [
            { items: [
              { label: 'Settings', icon: 'settings', onSelect: go('Opened Settings') },
              { label: 'Notification Settings', icon: 'bell', onSelect: go('Opened Notification Settings') },
              { label: 'Change Password', icon: 'lock', onSelect: go('Sent the reset link') },
            ] },
            { title: 'Appearance', divider: true, items: [choice('System', 'contrast'), choice('Light', 'sun'), choice('Dark', 'moon')] },
            { divider: true, items: [{ label: 'Sign Out', icon: 'sign-out', onSelect: go('Signed out') }] },
          ] }
        />
      </div>
      <Text variant="caption" tone="muted">{ `${done} · Appearance: ${theme}` }</Text>
    </div>
  );
};
<AccountMenu />
```

```js respawn
import { Menu, Text, spawn } from '@nurvus/ui/respawn';

let theme = 'System';
let done = 'Nothing yet';
const note = Text({ variant: 'caption', tone: 'muted', children: `${done} · Appearance: ${theme}` });
const say = () => note.update({ children: `${done} · Appearance: ${theme}` });
const go = (what) => () => { done = what; say(); };
// A choice of appearance moves the check: update() draws the menu again with it.
const choice = (name, icon) => ({ label: name, icon, checked: theme === name, onSelect: () => { theme = name; menu.update({ sections: sections() }); say(); } });
const sections = () => [
  { items: [
    { label: 'Settings', icon: 'settings', onSelect: go('Opened Settings') },
    { label: 'Notification Settings', icon: 'bell', onSelect: go('Opened Notification Settings') },
    { label: 'Change Password', icon: 'lock', onSelect: go('Sent the reset link') },
  ] },
  { title: 'Appearance', divider: true, items: [choice('System', 'contrast'), choice('Light', 'sun'), choice('Dark', 'moon')] },
  { divider: true, items: [{ label: 'Sign Out', icon: 'sign-out', onSelect: go('Signed out') }] },
];
const menu = Menu({ id: 'account-menu', label: 'Your account', sections: sections() });

document.getElementById('app').append(spawn({
  tag: 'div',
  style: { display: 'flex', alignItems: 'flex-start', gap: 24, flexWrap: 'wrap' },
  children: [
    spawn({
      tag: 'div',
      style: { width: '15.5rem', padding: 4, border: '1px solid var(--nv-border)', borderRadius: 10, background: 'var(--nv-surface)', boxShadow: '0 12px 32px rgb(0 0 0 / 0.16)' },
      children: menu,
    }),
    note,
  ],
}));
```

### A Tree
`kind="tree"` makes rows to pick from, like a layers panel: nested `items`, the `activePath` of the picked row, `onClick(event, path)`, `itemRenderer` to draw a row, and `maxIndentDepth`. One Tab stop: ↑ ↓ move, → ← go in and out, Enter or Space picks.
```jsx
import { Layout, Menu } from '@nurvus/ui';

const Layers = () => {
  const [path, setPath] = React.useState([1, 0]);
  return (
    <Layout style={ { maxWidth: 260 } }>
      <Menu
        kind="tree"
        label="Layers"
        activePath={ path }
        onClick={ (event, next) => setPath(next) }
        items={ [
          { label: 'Header' },
          { label: 'Hero', items: [{ label: 'Title' }, { label: 'Image' }] },
          { label: 'Footer' },
        ] }
      />
    </Layout>
  );
};
<Layers />
```

```js respawn
import { Layout, Menu } from '@nurvus/ui/respawn';

// A tree keeps the picked row itself (activePath); onClick(event, path) tells the app.
let path = [1, 0];
document.getElementById('app').append(Layout({
  style: { maxWidth: 260 },
  children: Menu({
    kind: 'tree',
    label: 'Layers',
    activePath: path,
    onClick: (event, next) => { path = next; },
    items: [
      { label: 'Header' },
      { label: 'Hero', items: [{ label: 'Title' }, { label: 'Image' }] },
      { label: 'Footer' },
    ],
  }),
}));
```

### A Count on Each Row
`meta` puts a short word or number at a row's end, muted, its figures one width: how many notes a label holds. In navigation it is drawn as in actions (WordMe.sh's labels, each with its count of notes).

`showMeta="hover"` shows the counts only on the row under the pointer or with keyboard focus, so a long list of labels stays quiet. The count keeps its place while hidden, so the words never move, and screen readers hear it on every row ("Groceries 12, link"). Where nothing can point first, a touch screen and every phone (`@nurvus/native`), the counts always show. `always`, the default, shows them on every row.
```jsx
import { Layout, Menu } from '@nurvus/ui';

<Layout style={ { maxWidth: 260 } }>
  <Menu
    size="medium"
    showMeta="hover"
    current="#/notes"
    onNavigate={ (href, event) => event.preventDefault() }
    sections={ [
      { items: [
        { label: 'Notes', href: '#/notes', icon: 'note', meta: 128 },
        { label: 'Reminders', href: '#/reminders', icon: 'alarm', meta: 3 },
        { label: 'Archive', href: '#/archive', icon: 'archive', meta: 41 },
      ] },
      { title: 'Labels', collapsible: false, items: [
        { label: 'Groceries', href: '#/label/groceries', icon: 'tag', meta: 12 },
        { label: 'Work', href: '#/label/work', icon: 'tag', meta: 7 },
        { label: 'Garden', href: '#/label/garden', icon: 'tag', meta: 0 },
      ] },
    ] }
  />
</Layout>
```

### Your Own Mark on a Row
A row's `icon` is an icon's name or your own element: an app's mark on the row that leads to the feature the mark stands for. A named icon is drawn in the 16 square. Your own mark is set 16 tall and keeps its shape, its width following from its `viewBox`, so a mark that is wider than tall stands as tall as the icons above and below it; squeezed into the square it would be drawn smaller than they are. The words still start 8 after it. Give the mark a `viewBox` and no size of its own; drawn with `currentColor` it is muted with the other icons. Screen readers skip it. The same rule holds wherever a part takes your own mark: [Divider](#/Components/Divider), [Tag](#/Components/Tag), [EmptyState](#/Components/EmptyState).
```jsx
import { Layout, Menu } from '@nurvus/ui';

const mark = (
  <svg viewBox="0 0 24 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M2 10c2-7 4-7 6 0s4 7 6 0s4-7 6 0s2 4 2 0" />
  </svg>
);

<Layout style={ { maxWidth: 260 } }>
  <Menu
    size="medium"
    current="#/notes"
    onNavigate={ (href, event) => event.preventDefault() }
    sections={ [
      { id: 'places', items: [
        { label: 'Notes', href: '#/notes', icon: 'note' },
        { label: 'Mesh', href: '#/mesh', icon: mark },
        { label: 'Archive', href: '#/archive', icon: 'archive' },
      ] },
    ] }
  />
</Layout>
```
```js respawn
import { Layout, Menu, spawn } from '@nurvus/ui/respawn';

const SVG = 'http://www.w3.org/2000/svg';
const mark = spawn({
  tag: 'svg',
  namespace: SVG,
  viewBox: '0 0 24 16',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '1.5',
  'stroke-linecap': 'round',
  children: spawn({ tag: 'path', namespace: SVG, d: 'M2 10c2-7 4-7 6 0s4 7 6 0s4-7 6 0s2 4 2 0' }),
});

document.getElementById('app').append(Layout({
  style: { maxWidth: '260px' },
  children: Menu({
    size: 'medium',
    current: '#/notes',
    onNavigate: (href, event) => event.preventDefault(),
    sections: [
      { id: 'places', items: [
        { label: 'Notes', href: '#/notes', icon: 'note' },
        { label: 'Mesh', href: '#/mesh', icon: mark },
        { label: 'Archive', href: '#/archive', icon: 'archive' },
      ] },
    ],
  }),
}));
```

### A Row Held for a Second Action
`onHold` on an item gives its row a second action when it is held: after 1 s (`holdTime`), onHold runs. The ring a [Button](#/Components/Button) draws starts at 0.3 s, so a press never shows it, and fills as the hold goes on; it is drawn inside the row, where the row's focus ring is, as the list clips what leaves a row. Letting go after it does not also follow the link or call `onSelect`; a short press does what it always did, and moving 10px or more lets go. A row that is a link or an action takes it, in navigation and in a menu of actions; a nested group's title and a tree's rows do not, and a disabled row is never held. On a link, a mouse's right click still opens the browser's own menu; on a phone the hold is the long press.

A hold is a shortcut, never the only way. The keyboard gets no hold (Enter and Space are the press), so give the same action another way: here, the button under the menu. The ring is the only sign that a row can be held, so hold one row of a menu, not every one. When to use it: [Patterns › Press and Hold](#/Patterns/Press%20and%20hold).
```jsx
import React from 'react';
import { Button, Layout, Menu } from '@nurvus/ui';

function Places() {
  const [page, setPage] = React.useState('#/notes');
  const [calendar, setCalendar] = React.useState(false);
  return (
    <Layout style={ { maxWidth: 260 } }>
      <Menu
        size="medium"
        current={ page }
        onNavigate={ (href, event) => { event.preventDefault(); setPage(href); } }
        sections={ [
          { id: 'places', items: [
            { label: 'Notes', href: '#/notes', icon: 'note' },
            // A press opens Reminders; held 1 s, it opens them the other way round.
            { label: 'Reminders', href: '#/reminders', icon: 'alarm', onHold: () => { setPage('#/reminders'); setCalendar((on) => !on); } },
            { label: 'Archive', href: '#/archive', icon: 'archive' },
          ] },
        ] }
      />
      <Layout display="flex" alignItems="center" itemSpacing={ 8 }>
        <Button type="secondary" size="small" onClick={ () => setCalendar((on) => !on) }>{ calendar ? 'Show as a List' : 'Show as a Calendar' }</Button>
        <span role="status">{ page === '#/reminders' ? `Reminders, as a ${calendar ? 'calendar' : 'list'}` : page.slice(2) }</span>
      </Layout>
    </Layout>
  );
}

<Places />
```
```js respawn
import { Button, Layout, Menu, spawn } from '@nurvus/ui/respawn';

// A press on Reminders opens it; held 1 s, it opens the other way round. The button does the same as the hold.
let page = '#/notes';
let calendar = false;
const shown = spawn({ tag: 'span', role: 'status', children: 'notes' });
const other = Button({ type: 'secondary', size: 'small', children: 'Show as a Calendar', onClick: () => show(page, !calendar) });
const menu = Menu({
  size: 'medium',
  current: page,
  onNavigate: (href, event) => { event.preventDefault(); show(href, calendar); },
  sections: [
    { id: 'places', items: [
      { label: 'Notes', href: '#/notes', icon: 'note' },
      { label: 'Reminders', href: '#/reminders', icon: 'alarm', onHold: () => show('#/reminders', !calendar) },
      { label: 'Archive', href: '#/archive', icon: 'archive' },
    ] },
  ],
});
function show(href, asCalendar) {
  page = href;
  calendar = asCalendar;
  menu.update({ current: page });
  other.update({ children: calendar ? 'Show as a List' : 'Show as a Calendar' });
  shown.textContent = page === '#/reminders' ? `Reminders, as a ${calendar ? 'calendar' : 'list'}` : page.slice(2);
}
document.getElementById('app').append(Layout({
  style: { maxWidth: '260px' },
  children: [menu, Layout({ display: 'flex', alignItems: 'center', itemSpacing: 8, children: [other, shown] })],
}));
```
