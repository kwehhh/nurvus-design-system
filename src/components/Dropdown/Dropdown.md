**The chevron is the wings**, Ant Design's submenu arrow: two short bars (6 × 1.5, in the button's colour) that swing past each other as the menu opens, so the arrow flips from ⌄ to ⌃ and rises 2, in 0.3s (`cubic-bezier(0.645, 0.045, 0.355, 1)`); with reduced motion it jumps. Menu's chevron is the same. Why: John, 14 Dec 2026, of Ant Design's own docs sidebar: "I really like the menu how it animated like wings", then for FieldRun "For chevron.. do WINGS mode"; NURVUS draws it first. It was a turned corner that turned half a circle.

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
            { label: 'Move to…', onSelect: run('Moved'), disabled: true },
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
          { label: 'Move to…', onSelect: run('Moved'), disabled: true },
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
