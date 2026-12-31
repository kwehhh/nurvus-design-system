### With a Hint
For a yes or no that takes effect when the form is sent ("I agree", "Email me a copy"). For something that takes effect at once, a [Switch](#/Components/Switch) is clearer; for one choice from a few, a [ButtonGroup](#/Components/ButtonGroup) or a [Select](#/Components/Select).
```jsx
import React from 'react';
import { Checkbox, Layout } from '@nurvus/ui';

const Consent = () => {
  const [agree, setAgree] = React.useState(false);
  const [copy, setCopy] = React.useState(true);
  return (
    <Layout display="flex" flexDirection="column" itemSpacing={ 8 }>
      <Checkbox label={ <>I agree to the <a href="#/Components/Checkbox">terms</a></> } checked={ agree } onChange={ setAgree } />
      <Checkbox label="Email me a copy" hint="Sent to the address on your account." checked={ copy } onChange={ setCopy } />
      <Checkbox label="Some shots chosen" indeterminate />
      <Checkbox label="Can't change this one" checked disabled readOnly />
    </Layout>
  );
};
<Consent />
```

```js respawn
import { Checkbox, Layout, spawn } from '@nurvus/ui/respawn';

// A checkbox keeps its own tick; onChange(checked) tells the app.
let agree = false;
let copy = true;
document.getElementById('app').append(Layout({
  display: 'flex',
  flexDirection: 'column',
  itemSpacing: 8,
  children: [
    Checkbox({ label: ['I agree to the ', spawn({ tag: 'a', href: '#/Components/Checkbox', children: 'terms' })], checked: agree, onChange: (on) => { agree = on; } }),
    Checkbox({ label: 'Email me a copy', hint: 'Sent to the address on your account.', checked: copy, onChange: (on) => { copy = on; } }),
    Checkbox({ label: 'Some shots chosen', indeterminate: true }),
    Checkbox({ label: "Can't change this one", checked: true, disabled: true, readOnly: true }),
  ],
}));
```

A `hint` sits under the label, and a click on it ticks the box too. Screen readers hear it once, as the description after the name; the label alone is the name.

### Sizes
The box is 16 unless asked. Beside 14 words a 16 box is about as tall as a capital letter and its line's room, so the box reads as part of the line; a 20 box is as tall as the whole line and reads louder than the words it belongs to, which shows most down a list of many rows. `size="large"` is the 20 box, for a checkbox that stands alone (one consent line over a button) or must be easier to see and hit. Only the drawing changes: the words stay 14 on a 20 line, 8 from the box, and the row is the target at the same height, 44 on a touch screen, in both.
```jsx
import { Checkbox, Layout } from '@nurvus/ui';

<Layout display="flex" flexDirection="column" itemSpacing={ 8 }>
  <Checkbox label="Medium, the default: a 16 box" defaultChecked />
  <Checkbox label="Large: a 20 box" size="large" defaultChecked />
</Layout>
```

```js respawn
import { Checkbox, Layout } from '@nurvus/ui/respawn';

document.getElementById('app').append(Layout({
  display: 'flex',
  flexDirection: 'column',
  itemSpacing: 8,
  children: [
    Checkbox({ label: 'Medium, the default: a 16 box', checked: true }),
    Checkbox({ label: 'Large: a 20 box', size: 'large', checked: true }),
  ],
}));
```

The numbers are in Checkbox's `metrics.json`: a 16 box with a 12 tick, 2 down the words' 20 line so it is centred on it; large, a 20 box with a 14 tick. Don't mix the two in one list.

### On a Touch Screen
On a touch screen the whole row is the target, and it is at least 44 tall. A row is its words with 4 above and below: one line (20) is centred in the 44, two lines are 48 and three are 68, whether the second line is a `hint` or a label that wraps. So a label that wraps is no taller than a row with a hint, and the rows of a list keep their words 12 apart. With a mouse the row is its words alone: 20, 40 or 60.
```jsx
import { Checkbox, Layout } from '@nurvus/ui';

<Layout display="flex" flexDirection="column" itemSpacing={ 4 } style={ { maxWidth: 200 } }>
  <Checkbox label="Rent and bills" />
  <Checkbox label="Things to ask the landlord before we sign" />
  <Checkbox label="Rent and bills" hint="Shared with two people" />
</Layout>
```

### See-Through
`seeThrough` draws no fill in the box while it is off, so what it sits on shows through: a Panel's grey here (the boxes in the first example hold the page's colour), a coloured note in WordMe.sh. Its edge takes a tenth of the text colour, as the ground meets it directly (border-strong alone is under 3:1 on a Panel in Nether); the tick and the fill once ticked stay as they are. On a ground of your own, check the edge clears 3:1 against it. Left out, the box takes the page's colour, so it reads as a box on any ground.
```jsx
import React from 'react';
import { Checkbox, Layout, Panel } from '@nurvus/ui';

const Groceries = () => {
  const [eggs, setEggs] = React.useState(true);
  const [bread, setBread] = React.useState(false);
  return (
    <Panel title="Groceries">
      <Layout display="flex" flexDirection="column" itemSpacing={ 8 }>
        <Checkbox label="Eggs" seeThrough checked={ eggs } onChange={ setEggs } />
        <Checkbox label="Bread" seeThrough checked={ bread } onChange={ setBread } />
      </Layout>
    </Panel>
  );
};
<Groceries />
```

```js respawn
import { Checkbox, Layout, Panel } from '@nurvus/ui/respawn';

// A checkbox keeps its own tick; onChange(checked) tells the app.
document.getElementById('app').append(Panel({
  title: 'Groceries',
  children: Layout({
    display: 'flex',
    flexDirection: 'column',
    itemSpacing: 8,
    children: [
      Checkbox({ label: 'Eggs', seeThrough: true, checked: true }),
      Checkbox({ label: 'Bread', seeThrough: true }),
    ],
  }),
}));
```


### A Tag After the Label
`trailing` puts a small [Tag](#/Components/Tag) after the label, on its line and 8 from the words: something about the row that is not its name, such as that it is linked already, or in Trash. When the label wraps, the Tag keeps its place at the top line and the words take the room that is left. Screen readers hear it after the name, before the hint ("By the lake, checkbox, checked, Linked, Swim before breakfast."). A press on it ticks the box as the rest of the row does, so put nothing to press in it.
```jsx
import { Checkbox, Layout, Tag } from '@nurvus/ui';

<Layout display="flex" flexDirection="column" itemSpacing={ 4 } style={ { maxWidth: 360 } }>
  <Checkbox label="By the lake" hint="Swim before breakfast. Bring the red canoe." trailing={ <Tag size="small">Linked</Tag> } defaultChecked />
  <Checkbox label="Packing list" hint="Boots. A good umbrella." />
  <Checkbox label="Things to ask the landlord before we sign anything at all" hint="Is the heating included?" trailing={ <Tag size="small">In Trash</Tag> } />
</Layout>
```
```js respawn
import { Checkbox, Layout, Tag } from '@nurvus/ui/respawn';

document.getElementById('app').append(Layout({
  display: 'flex',
  flexDirection: 'column',
  itemSpacing: 4,
  style: { maxWidth: '360px' },
  children: [
    Checkbox({ label: 'By the lake', hint: 'Swim before breakfast. Bring the red canoe.', trailing: Tag({ size: 'small', children: 'Linked' }), checked: true }),
    Checkbox({ label: 'Packing list', hint: 'Boots. A good umbrella.' }),
    Checkbox({ label: 'Things to ask the landlord before we sign anything at all', hint: 'Is the heating included?', trailing: Tag({ size: 'small', children: 'In Trash' }) }),
  ],
}));
```

### A List to Pick Several From
Rows of checkboxes under a search, and one action that says what it will do: the rules are [Picking Several from a List](#/Patterns/Picking%20several%20from%20a%20list). The rows are 4 apart and the search 12 above them (`PICK_LIST`); `pickListOrder` puts what is ticked already first, once, when the list opens; `pickListShown` keeps it to 50 rows; `pickListKey` on the list's `keydown` makes Down and Up go from row to row and Enter apply. Space ticks, as on any checkbox.
```jsx
import React from 'react';
import { Button, Checkbox, EmptyState, Layout, PICK_LIST, Tag, Text, TextField, pickListKey, pickListOrder, pickListShown } from '@nurvus/ui';

const NOTES = [
  { id: 'trip', title: 'Trip in March', text: 'Book the train before the 12th.' },
  { id: 'lake', title: 'By the lake', text: 'Swim before breakfast.', linked: true },
  { id: 'list', title: 'Packing list', text: 'Boots. A good umbrella.' },
  { id: 'ask', title: 'Things to ask the landlord', text: 'Is the heating included?', linked: true },
  { id: 'gift', title: 'Gift ideas', text: 'A film camera. The blue scarf.' },
];
// Ticked ones first, in the order made once: a row does not jump when it is ticked.
const ORDER = pickListOrder(NOTES, (n) => !!n.linked);

function Example() {
  const [query, setQuery] = React.useState('');
  const [ticked, setTicked] = React.useState(() => NOTES.filter((n) => n.linked).map((n) => n.id));
  const [done, setDone] = React.useState('');
  const list = React.useRef(null);
  const add = ticked.filter((id) => !NOTES.find((n) => n.id === id).linked).length;
  const remove = NOTES.filter((n) => n.linked && !ticked.includes(n.id)).length;
  const words = add && remove ? 'Save Changes' : remove ? `Remove ${remove} ${remove > 1 ? 'Links' : 'Link'}` : add ? `Link ${add} ${add > 1 ? 'Notes' : 'Note'}` : 'Link a Note';
  // When it adds and removes, a line above the buttons says both, and the button is a plain Save Changes.
  // The line keeps its room when it has nothing to say, so the buttons do not move.
  const both = add && remove ? `${add} to link, ${remove} to remove` : '';
  const apply = () => { if (add || remove) setDone(`Done: ${both || words}.`); };
  const shown = pickListShown(ORDER.filter((n) => n.title.toLowerCase().includes(query.trim().toLowerCase())));
  return (
    <div ref={ list } style={ { maxWidth: 360 } } onKeyDown={ (e) => pickListKey(e, list.current, apply) }>
      <Layout display="flex" flexDirection="column" itemSpacing={ PICK_LIST.searchGap }>
        <TextField label="Search notes" hideLabel icon="search" placeholder="Search notes" onChange={ (e) => setQuery(e.target.value) } />
        <div>
        { shown.rows.length ? (
          <Layout display="flex" flexDirection="column" itemSpacing={ PICK_LIST.rowGap } role="group" aria-label="Notes">
            { shown.rows.map((n) => (
              <Checkbox
                key={ n.id }
                label={ n.title }
                hint={ n.text }
                trailing={ n.linked ? <Tag size="small">Linked</Tag> : undefined }
                checked={ ticked.includes(n.id) }
                onChange={ (on) => setTicked((was) => (on ? [...was, n.id] : was.filter((id) => id !== n.id))) }
              />
            )) }
          </Layout>
        ) : <EmptyState icon="search" title="No notes match" /> }
        </div>
        <Text id="pick-change" tone="muted" variant="caption" style={ { textAlign: 'end' } }>{ both || '\u00a0' }</Text>
        <Layout display="flex" itemSpacing={ 8 } justifyContent="flex-end">
          <Button type="secondary" onClick={ () => { setTicked(NOTES.filter((n) => n.linked).map((n) => n.id)); setDone(''); } }>Cancel</Button>
          <Button type={ remove && !add ? 'danger' : 'primary' } disabled={ !add && !remove } aria-describedby="pick-change" onClick={ apply }>{ words }</Button>
        </Layout>
        <Text tone="muted" role="status">{ done }</Text>
      </Layout>
    </div>
  );
}

<Example />
```
```js respawn
import { Button, Checkbox, EmptyState, Layout, PICK_LIST, Tag, Text, TextField, pickListKey, pickListOrder, pickListShown, spawn } from '@nurvus/ui/respawn';

const NOTES = [
  { id: 'trip', title: 'Trip in March', text: 'Book the train before the 12th.' },
  { id: 'lake', title: 'By the lake', text: 'Swim before breakfast.', linked: true },
  { id: 'list', title: 'Packing list', text: 'Boots. A good umbrella.' },
  { id: 'ask', title: 'Things to ask the landlord', text: 'Is the heating included?', linked: true },
  { id: 'gift', title: 'Gift ideas', text: 'A film camera. The blue scarf.' },
];
// Ticked ones first, in the order made once: a row does not jump when it is ticked.
const ORDER = pickListOrder(NOTES, (n) => !!n.linked);
const linked = () => NOTES.filter((n) => n.linked).map((n) => n.id);

let query = '';
let ticked = linked();
const counts = () => ({
  add: ticked.filter((id) => !NOTES.find((n) => n.id === id).linked).length,
  remove: NOTES.filter((n) => n.linked && !ticked.includes(n.id)).length,
});
const words = ({ add, remove }) => (add && remove ? 'Save Changes' : remove ? `Remove ${remove} ${remove > 1 ? 'Links' : 'Link'}` : add ? `Link ${add} ${add > 1 ? 'Notes' : 'Note'}` : 'Link a Note');

const done = Text({ tone: 'muted', role: 'status', children: '' });
// When it adds and removes, a line above the buttons says both, and the button is a plain Save Changes.
const both = ({ add, remove }) => (add && remove ? `${add} to link, ${remove} to remove` : '');
// The line keeps its room when it has nothing to say, so the buttons do not move.
const change = Text({ id: 'pick-change', tone: 'muted', variant: 'caption', style: { textAlign: 'end' }, children: '\u00a0' });
const apply = () => { const c = counts(); if (c.add || c.remove) done.textContent = `Done: ${both(c) || words(c)}.`; };
let action = Button({ disabled: true, 'aria-describedby': 'pick-change', children: 'Link a Note', onClick: apply });
// The action says what it will do: red when it only removes, Save Changes when it does both.
const said = () => { const c = counts(); change.textContent = both(c) || '\u00a0'; action = action.update({ type: c.remove && !c.add ? 'danger' : 'primary', disabled: !c.add && !c.remove, children: words(c) }); };

const rows = document.createElement('div');
const draw = () => {
  const shown = pickListShown(ORDER.filter((n) => n.title.toLowerCase().includes(query.trim().toLowerCase())));
  rows.replaceChildren(shown.rows.length ? Layout({
    display: 'flex',
    flexDirection: 'column',
    itemSpacing: PICK_LIST.rowGap,
    role: 'group',
    'aria-label': 'Notes',
    children: shown.rows.map((n) => Checkbox({
      label: n.title,
      hint: n.text,
      trailing: n.linked ? Tag({ size: 'small', children: 'Linked' }) : undefined,
      checked: ticked.includes(n.id),
      onChange: (on) => { ticked = on ? [...ticked, n.id] : ticked.filter((id) => id !== n.id); said(); },
    })),
  }) : EmptyState({ icon: 'search', title: 'No notes match' }));
};
draw();

const column = Layout({
  display: 'flex',
  flexDirection: 'column',
  itemSpacing: PICK_LIST.searchGap,
  children: [
    TextField({ label: 'Search notes', hideLabel: true, icon: 'search', placeholder: 'Search notes', onInput: (e) => { query = e.target.value; draw(); } }),
    rows,
    change,
    Layout({ display: 'flex', itemSpacing: 8, justifyContent: 'flex-end', children: [
      Button({ type: 'secondary', children: 'Cancel', onClick: () => { ticked = linked(); done.textContent = ''; draw(); said(); } }),
      action,
    ] }),
    done,
  ],
});
const list = spawn({ style: { maxWidth: '360px' }, events: { keydown: (e) => pickListKey(e, list, apply) }, children: column });
document.getElementById('app').append(list);
```
