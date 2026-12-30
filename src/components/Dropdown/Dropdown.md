**The chevron is the wings**, Ant Design's submenu arrow: two short bars (6 × 1.5, in the button's colour) that swing past each other as the menu opens, so the arrow flips from ⌄ to ⌃ and rises 2, in 0.3s (`cubic-bezier(0.645, 0.045, 0.355, 1)`); with reduced motion it jumps. Menu's chevron is the same.

### A Menu of Actions
Screen readers hear "Actions, menu button, collapsed"; once it opens, the menu and its items ("Duplicate, menu item"). A disabled action stays in the list, so people still find it, but does nothing.
```jsx
import { Dropdown, Text } from '@nurvus/ui';

const Demo = () => {
  const [done, setDone] = React.useState('Nothing yet');
  const run = (what) => () => setDone(what);
  return (
    <div style={ { display: 'flex', alignItems: 'center', gap: 16 } }>
      <Dropdown
        id="file-actions"
        label="Actions"
        sections={ [
          { title: 'File', items: [
            { label: 'Duplicate', onSelect: run('Duplicated') },
            { label: 'Rename', onSelect: run('Renamed') },
            { label: 'Move to a Folder', onSelect: run('Moved'), disabled: true },
          ] },
          { items: [{ label: 'Delete', onSelect: run('Deleted') }] },
        ] }
      />
      <Text tone="muted">{ done }</Text>
    </div>
  );
};
<Demo />
```

```js respawn
import { Dropdown, Text, spawn } from '@nurvus/ui/respawn';

// The line beside it says what was done last.
const done = Text({ tone: 'muted', children: 'Nothing yet' });
const run = (what) => () => done.update({ children: what });

document.getElementById('app').append(spawn({
  tag: 'div',
  style: { display: 'flex', alignItems: 'center', gap: 16 },
  children: [
    Dropdown({
      id: 'file-actions',
      label: 'Actions',
      sections: [
        { title: 'File', items: [
          { label: 'Duplicate', onSelect: run('Duplicated') },
          { label: 'Rename', onSelect: run('Renamed') },
          { label: 'Move to a Folder', onSelect: run('Moved'), disabled: true },
        ] },
        { items: [{ label: 'Delete', onSelect: run('Deleted') }] },
      ],
    }),
    done,
  ],
}));
```

### A Choice, with Counts
A filter: the button names what is chosen and how many it shows, and the menu marks it. Give every item `checked` (true on one) and each becomes a radio item, heard "In progress, 7, radio checked"; `meta` puts its count at the row's end. Choosing one closes the menu, as an action does.
```jsx
import { Dropdown } from '@nurvus/ui';

const Demo = () => {
  const counts = { All: 8, 'In progress': 7, Done: 1 };
  const [shown, setShown] = React.useState('In progress');
  return (
    <Dropdown
      id="runs-filter"
      label={ `${ shown } ${ counts[shown] }` }
      items={ Object.keys(counts).map((name) => ({
        label: name,
        meta: counts[name],
        checked: name === shown,
        onSelect: () => setShown(name),
      })) }
    />
  );
};
<Demo />
```

```js respawn
import { Dropdown } from '@nurvus/ui/respawn';

const counts = { All: 8, 'In progress': 7, Done: 1 };
let shown = 'In progress';
// The button says what is shown; a choice moves the check and the words (after the menu has closed).
const props = () => ({
  label: `${shown} ${counts[shown]}`,
  items: Object.keys(counts).map((name) => ({
    label: name,
    meta: counts[name],
    checked: name === shown,
    onSelect: () => { shown = name; setTimeout(() => filter.update(props())); },
  })),
});
const filter = Dropdown({ id: 'runs-filter', ...props() });

document.getElementById('app').append(filter);
```

### A Flat List, from an Icon
A flat list with `items`, lined up with the button's right edge (`align="end"`), and an icon-only button: give the icon a `label` so the button has a name.
```jsx
import { Dropdown, Icon } from '@nurvus/ui';

<div style={ { display: 'flex', justifyContent: 'flex-end' } }>
  <Dropdown
    id="row-actions"
    label={ <Icon name="more-horizontal" label="More actions" size="1.25em" /> }
    align="end"
    type="secondary"
    size="small"
    items={ [
      { label: 'Share', onSelect: () => {} },
      { label: 'Download', onSelect: () => {} },
      { label: 'Archive', onSelect: () => {} },
    ] }
  />
</div>
```

### Collisions
The menu stays inside the window, by the rules every floating part keeps ([How Floating Parts Are Placed](#/Patterns/Grow%20from%20the%20button#floating-parts)). There are three, and they need no prop:

- **Shift.** Where it would pass the left or right side of the window, it moves along until it ends 8 inside. `align` still says which edge of the button it hangs from where there is room.
- **Flip.** Where under the button has no room for it, 8 from the foot of the window, and above has more, it opens above the button, 4 from it, and grows from the corner it hangs from there.
- **Room.** Where it is taller than the side it took, it is cut to that side's room and scrolls, so its last action can still be reached. It is never cut under 120, about three rows.

A closed menu takes no room, so a button at the window's right edge does not make the page wider than the window.

**In a sticky, blurred bar, don't clip the bar.** A menu in a top bar hangs below the bar. If the bar is stuck to the top, has a backdrop blur, and clips either axis (`overflow` set to `clip` or `hidden`, even sideways only), iPhone Safari stops drawing the menu as soon as it has opened: it is still open, so the next tap closes it and it looks as if it shut by itself. Leave `overflow` alone on such a bar, and keep what is in it inside its sides (16 on a phone) so there is nothing to clip.

It is placed each time it opens, before it shows, so a button that has moved is taken as it is; and again while it is open in any frame its button has moved: the window changes size, the page (or a box its button is in) scrolls, so a menu that opened under its button goes above it once the button nears the foot of the window. The 8 is the padding, the same for a [Tooltip](#/Components/Tooltip), a [Select](#/Components/Select), a [DateField](#/Components/DateField)'s calendar and a [TimeField](#/Components/TimeField)'s list: one file holds the rules for all of them (`src/floatFit.ts`). Press the button to put four menus at the sides of the window, two under the header and two at the foot, then open each.
```jsx
import { Button, Dropdown, Layout } from '@nurvus/ui';

const Demo = () => {
  const [sides, setSides] = React.useState(false);
  const at = (place) => (sides ? { position: 'fixed', zIndex: 1200, ...place } : undefined);
  const items = [
    { label: 'Share with the Team', onSelect: () => {} },
    { label: 'Download', onSelect: () => {} },
    { label: 'Archive', onSelect: () => {} },
  ];
  return (
    <Layout display="flex" itemSpacing={ 16 } style={ { flexWrap: 'wrap' } }>
      <Button size="small" type="secondary" onClick={ () => setSides(!sides) }>
        { sides ? 'Put them back' : 'Put them at the sides' }
      </Button>
      <span style={ at({ top: 72, left: 8 }) }>
        <Dropdown id="edge-menu-1" size="small" label="Left Side" align="end" items={ items } />
      </span>
      <span style={ at({ top: 72, right: 8 }) }>
        <Dropdown id="edge-menu-2" size="small" label="Right Side" items={ items } />
      </span>
      <span style={ at({ bottom: 8, left: 8 }) }>
        <Dropdown id="edge-menu-3" size="small" label="Bottom Left" align="end" items={ items } />
      </span>
      <span style={ at({ bottom: 8, right: 8 }) }>
        <Dropdown id="edge-menu-4" size="small" label="Bottom Right" items={ items } />
      </span>
    </Layout>
  );
};

<Demo />
```

```js respawn
import { Button, Dropdown, Layout, spawn } from '@nurvus/ui/respawn';

// Each menu sits in a span: fixed at a side of the window while they are out, in the row otherwise.
const places = [{ top: 72, left: 8 }, { top: 72, right: 8 }, { bottom: 8, left: 8 }, { bottom: 8, right: 8 }];
const menus = [
  ['edge-menu-1', 'Left Side', 'end'],
  ['edge-menu-2', 'Right Side', 'start'],
  ['edge-menu-3', 'Bottom Left', 'end'],
  ['edge-menu-4', 'Bottom Right', 'start'],
];
const spans = menus.map(([id, label, align]) => spawn({
  tag: 'span',
  children: Dropdown({
    id,
    size: 'small',
    label,
    align,
    items: [
      { label: 'Share with the Team', onSelect: () => {} },
      { label: 'Download', onSelect: () => {} },
      { label: 'Archive', onSelect: () => {} },
    ],
  }),
}));

let sides = false;
let toggle = Button({ size: 'small', type: 'secondary', onClick: move, children: 'Put them at the sides' });
function move() {
  sides = !sides;
  spans.forEach((span, i) => {
    span.removeAttribute('style');
    if (sides) Object.assign(span.style, { position: 'fixed', zIndex: 1200 }, Object.fromEntries(Object.entries(places[i]).map(([side, px]) => [side, `${px}px`])));
  });
  toggle = toggle.update({ children: sides ? 'Put them back' : 'Put them at the sides' });
}

document.getElementById('app').append(Layout({
  display: 'flex',
  itemSpacing: 16,
  style: { flexWrap: 'wrap' },
  children: [toggle, ...spans],
}));
```

The window is what it is kept inside: a box that clips what passes it (`overflow: hidden`) still clips a menu, so give such a box the room. While the page scrolls it stays with its button, and takes the side that has the room.
