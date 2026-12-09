### A menu of actions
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

### A choice, with counts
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

### A flat list, from an icon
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
