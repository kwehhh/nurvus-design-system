### Between Sections
Between two sections that are not the same kind of thing, when the space between them has not been enough: a team's people, then the fields its runs ask for. Not between the rows of a list; rows carry their own hairline (see [SummaryRow](#/Components/SummaryRow)).
```jsx
import { Button, Divider, Text, Title } from '@nurvus/ui';

<div style={ { maxWidth: 420 } }>
  <Title level={ 3 }>People</Title>
  <Text tone="muted">Dana Reyes, Kamil, and 2 more.</Text>
  <div style={ { marginTop: 16 } }><Button type="secondary" size="small" icon="add">Add Someone</Button></div>
  <Divider />
  <Title level={ 3 }>Run fields</Title>
  <Text tone="muted">What every run asks for, on top of the address.</Text>
</div>
```

### With a Label
Where a stream of things changes day or group, the words at the rule's start and the rule running on after them: a conversation's messages, Thursday's then Saturday's. Screen readers hear a separator named by the words.
```jsx
import { Divider, Text } from '@nurvus/ui';

<div style={ { maxWidth: 420 } }>
  <Divider spacing={ 16 } label="Thursday, December 4" />
  <Text>On site now. Light is better this morning.</Text>
  <Divider spacing={ 16 } label="Saturday, December 6" />
  <Text>Can you also shoot the electrical box at the base?</Text>
</div>
```

### A Choice: Or
`labelAlign="center"` puts the words in the middle with the rule on both sides: between two ways to do one thing, as "or" between signing in with a password and with an emailed link, where an "or" at the start reads awkwardly.
```jsx
import { Button, Divider } from '@nurvus/ui';

<div style={ { display: 'grid', maxWidth: 360 } }>
  <Button type="primary">Sign In</Button>
  <Divider spacing={ 16 } label="or" labelAlign="center" />
  <Button type="secondary">Email Me a Sign-In Link</Button>
</div>
```

### Spacing
`spacing={ 16 }` for groups inside one section; 32, the default, between sections ([Spacing](#/Foundations/Spacing)).
```jsx
import { Divider, Text } from '@nurvus/ui';

<div style={ { maxWidth: 420 } }>
  <Text>Notifications by email</Text>
  <Divider spacing={ 16 } />
  <Text>Notifications on this device</Text>
</div>
```

### In a Card
Inside one card, between two groups that are not the same kind of thing: 16, the room for groups inside a section.
```jsx
import { Divider, Panel, Text } from '@nurvus/ui';

<Panel style={ { maxWidth: 420 } }>
  <Text variant="body">Notifications by email</Text>
  <Divider spacing={ 16 } />
  <Text variant="body">Notifications on this device</Text>
</Panel>
```

### Dashed
`variant="dashed"` is a lighter break: for a part that belongs to the thing above it and is not a section of its own, such as what a note links to, under the note. The dashes are 4 long and 4 apart, the same in every browser and on a phone. They are drawn from the words' own color (muted text) at 80%, not the border color: dashes hold half a hairline's ink, and the border color is a faint 1.2:1 on its ground, so dashes in it could not be seen on a tinted card. From the words' color they are at least 3:1 wherever the words can be read. Use the solid rule between sections; two kinds of rule on one screen should mean two kinds of break.
```jsx
import { Divider, Text } from '@nurvus/ui';

<div style={ { maxWidth: 420 } }>
  <Text>Book the train before the 12th. Window seats.</Text>
  <Divider spacing={ 16 } variant="dashed" />
  <Text tone="muted">Linked from 2 notes.</Text>
  <Divider spacing={ 16 } variant="dashed" label="Linked notes" />
  <Text tone="muted">By the lake, Packing list.</Text>
</div>
```

### With an Icon
`icon` puts a small picture before the words, 16 tall and 8 from them: an icon's name, or your own element, such as an app's mark for the part of the screen that is that feature's. A named icon is drawn in the 16 square. Your own mark is set 16 tall and keeps its shape: its width follows from its `viewBox`, so a mark that is wider than tall stands as tall as the icons around it. Squeezed into the square it would be drawn smaller than they are. Give the mark a `viewBox` and no size of its own; where it draws with `currentColor` it takes the words' color. Screen readers skip it; the words are the name.
```jsx
import { Divider, Text } from '@nurvus/ui';

const mark = (
  <svg viewBox="0 0 24 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M2 10c2-7 4-7 6 0s4 7 6 0s4-7 6 0s2 4 2 0" />
  </svg>
);

<div style={ { maxWidth: 420 } }>
  <Divider spacing={ 16 } label="Files" icon="file" />
  <Text tone="muted">site-plan.pdf, 2 photos.</Text>
  <Divider spacing={ 16 } label="Mesh" icon={ mark } />
  <Text tone="muted">3 notes link here.</Text>
</div>
```
```js respawn
import { Divider, Text, spawn } from '@nurvus/ui/respawn';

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

document.getElementById('app').append(spawn({
  style: { maxWidth: '420px' },
  children: [
    Divider({ spacing: 16, label: 'Files', icon: 'file' }),
    Text({ tone: 'muted', children: 'site-plan.pdf, 2 photos.' }),
    Divider({ spacing: 16, label: 'Mesh', icon: mark }),
    Text({ tone: 'muted', children: '3 notes link here.' }),
  ],
}));
```

### Set into the Line
`labelAlign="inset"` sets the words into the line: a short piece of rule, 24, then the words, then the rest. It reads as a heading cut into a border, for a part of a card or a window, where words standing at the very edge would read as the next line of text.
```jsx
import { Divider, Panel, Text } from '@nurvus/ui';

<Panel style={ { maxWidth: 420 } }>
  <Text variant="body">Book the train before the 12th. Window seats.</Text>
  <Divider spacing={ 16 } variant="dashed" label="Mesh" labelAlign="inset" />
  <Text tone="muted">By the lake, Packing list.</Text>
</Panel>
```

### A Section That Folds
`collapsible` makes the label a button with a chevron, and what you put inside the Divider is the section under the line: a press folds it away and opens it again, in 0.3s, the chevron turning with it ([Motion](#/Foundations/Motion)). For a part of the screen a person may not want every time, that they can get back with one press. Screen readers hear a button named by the label, expanded or collapsed; folded, what it held is out of sight and out of the keyboard's reach. With less motion asked for, it opens and shuts at once. The picture, the words and the chevron are one button with a small ghost [Button](#/Components/Button)'s look and feel: 32 tall with 12 at its sides, a wash under the pointer and a deeper one pressed, the focus ring with the keyboard on it; on a touch screen it answers a press 44 tall. The box is drawn over the line, so the line is no taller than its words, and the rule stops 8 from the box. The picture does not grow under the pointer as an icon-alone button's does: that step says "this picture is the button", and here the words are. It starts open; `defaultOpen={ false }` starts it folded. Don't fold what a person must see to finish the task (an error, a required field), and don't put the only way to do something in a folded section.
```jsx
import { Divider, Layout, Panel, Text } from '@nurvus/ui';

<Panel style={ { maxWidth: 420 } }>
  <Text variant="body">Book the train before the 12th. Window seats.</Text>
  <Divider spacing={ 16 } variant="dashed" label="Mesh" labelAlign="inset" icon="link" collapsible>
    <Layout display="flex" flexDirection="column" itemSpacing={ 4 }>
      <Text tone="muted">By the lake</Text>
      <Text tone="muted">Packing list</Text>
    </Layout>
  </Divider>
</Panel>
```

### Something After the Words
`trailing` puts something small after the words, 8 from them: a count, a [Tag](#/Components/Tag). On a section that folds it sits in the button, before the chevron, and is part of the button's name ("Mesh 3"): a folded section can still say how much it holds, so nobody opens it to find out. Keep it to a few characters, and never put a control there: it is inside a button. On a plain labelled rule it is for the eye only, so put what must be heard in the label.
```jsx
import { Divider, Layout, Panel, Text } from '@nurvus/ui';

<Panel style={ { maxWidth: 420 } }>
  <Text variant="body">Book the train before the 12th. Window seats.</Text>
  <Divider spacing={ 16 } variant="dashed" label="Mesh" labelAlign="inset" icon="link" trailing="3" collapsible defaultOpen={ false }>
    <Layout display="flex" flexDirection="column" itemSpacing={ 4 }>
      <Text tone="muted">By the lake</Text>
      <Text tone="muted">Packing list</Text>
      <Text tone="muted">Tickets</Text>
    </Layout>
  </Divider>
</Panel>
```

### A Control at the End
`end` puts one small control at the row's end, after the rule and 8 from it: an icon-alone ghost [Button](#/Components/Button), a [Tag](#/Components/Tag), a short text Button. It is for what acts on the section and is not its name: add to it, show all of it. It is centred on the rule and the row is no taller for it: a 32 button hangs over the line as the button that folds does. It is a control of its own, so it names itself (an icon-alone Button needs its `aria-label`), it is not part of the button that folds, Tab reaches it after that button, and it stays while the section is folded. One control only: two there leave the rule too little room, and a row of actions belongs in the section. It needs a `label`.
```jsx
import { Button, Divider, Layout, Panel, Text } from '@nurvus/ui';

<Panel style={ { maxWidth: 420 } }>
  <Text variant="body">Book the train before the 12th. Window seats.</Text>
  <Divider spacing={ 16 } variant="dashed" label="Mesh" icon="link" trailing="2" collapsible end={ <Button type="ghost" tone="muted" size="small" icon="add" aria-label="Link a Note" /> }>
    <Layout display="flex" flexDirection="column" itemSpacing={ 4 }>
      <Text tone="muted">By the lake</Text>
      <Text tone="muted">Packing list</Text>
    </Layout>
  </Divider>
  <Divider spacing={ 16 } label="Photos" end={ <Button type="ghost" size="small">Add</Button> } />
</Panel>
```
```js respawn
import { Button, Divider, Layout, Panel, Text } from '@nurvus/ui/respawn';

const panel = Panel({ style: { maxWidth: '420px' }, children: [
  Text({ variant: 'body', children: 'Book the train before the 12th. Window seats.' }),
  Divider({
    spacing: 16, variant: 'dashed', label: 'Mesh', icon: 'link', trailing: '2', collapsible: true,
    end: Button({ type: 'ghost', tone: 'muted', size: 'small', icon: 'add', 'aria-label': 'Link a Note' }),
    children: Layout({ display: 'flex', flexDirection: 'column', itemSpacing: 4, children: [
      Text({ tone: 'muted', children: 'By the lake' }),
      Text({ tone: 'muted', children: 'Packing list' }),
    ] }),
  }),
  Divider({ spacing: 16, label: 'Photos', end: Button({ type: 'ghost', size: 'small', children: 'Add' }) }),
] });
document.getElementById('app').append(panel);
```

### Something in the Middle
`center` sets one small thing into the middle of the line, the rule on both sides of it and 8 from it: a stepper through what the section holds ("1 of 8"), a [Tag](#/Components/Tag), a short text Button. It is for what goes with the whole section and is neither its name nor an action on it. It is at the middle of the whole row while the label and the end leave it the room; when they do not, it moves over, and it is never over them. On a narrow row the words in it (a string, or a `span`) are cut with an ellipsis and its controls keep their size; it never wraps under the line. It works with or without a label, with `trailing`, `end`, dashes and a fold, and stays while the section is folded. It is a control of its own beside the separator, as `end` is, so it names itself. With it the label is at the start: `labelAlign` is for a line with nothing in its middle.
```jsx
import { Button, Divider, Layout, Panel, Text } from '@nurvus/ui';

function Example() {
  const [at, setAt] = React.useState(0);
  const count = 8;
  return (
    <Panel style={ { maxWidth: 520 } }>
      <Text variant="body">Book the train before the 12th. Window seats.</Text>
      <Divider
        spacing={ 16 }
        variant="dashed"
        label="Linked Notes"
        icon="link"
        trailing={ count }
        collapsible
        center={ <>
          <Button type="ghost" tone="muted" size="small" icon="chevron-left" aria-label="Previous Note" onClick={ () => setAt((at + count - 1) % count) } />
          <span>{ at + 1 } of { count }</span>
          <Button type="ghost" tone="muted" size="small" icon="chevron-right" aria-label="Next Note" onClick={ () => setAt((at + 1) % count) } />
        </> }
        end={ <Button type="ghost" tone="muted" size="small" icon="add" aria-label="Link a Note" /> }
      >
        <Text tone="muted">Note { at + 1 }</Text>
      </Divider>
    </Panel>
  );
}

<Example />
```
```js respawn
import { Button, Divider, Panel, Text } from '@nurvus/ui/respawn';

const count = 8;
let at = 0;
const words = document.createElement('span');
const note = Text({ tone: 'muted', children: 'Note 1' });
const say = () => { words.textContent = (at + 1) + ' of ' + count; note.textContent = 'Note ' + (at + 1); };
say();
const step = (by) => { at = (at + count + by) % count; say(); };
const panel = Panel({ style: { maxWidth: '520px' }, children: [
  Text({ variant: 'body', children: 'Book the train before the 12th. Window seats.' }),
  Divider({
    spacing: 16, variant: 'dashed', label: 'Linked Notes', icon: 'link', trailing: String(count), collapsible: true,
    center: [
      Button({ type: 'ghost', tone: 'muted', size: 'small', icon: 'chevron-left', 'aria-label': 'Previous Note', onClick: () => step(-1) }),
      words,
      Button({ type: 'ghost', tone: 'muted', size: 'small', icon: 'chevron-right', 'aria-label': 'Next Note', onClick: () => step(1) }),
    ],
    end: Button({ type: 'ghost', tone: 'muted', size: 'small', icon: 'add', 'aria-label': 'Link a Note' }),
    children: note,
  }),
] });
document.getElementById('app').append(panel);
```

### Holding It Open Yourself
`open` with `onToggle` when the app keeps the state, to remember it between visits or to fold several from one place. `onToggle` is called with the new state.
```jsx
import React from 'react';
import { Button, Divider, Layout, Text } from '@nurvus/ui';

function Example() {
  const [open, setOpen] = React.useState(false);
  return (
    <div style={ { maxWidth: 420 } }>
      <Button type="secondary" size="small" onClick={ () => setOpen(!open) }>{ open ? 'Fold Details' : 'Show Details' }</Button>
      <Divider spacing={ 16 } label="Details" collapsible open={ open } onToggle={ setOpen }>
        <Layout display="flex" flexDirection="column" itemSpacing={ 8 }>
          <Text>Created December 4 by Dana Reyes.</Text>
          <Text tone="muted">Changed 2 hours ago.</Text>
        </Layout>
      </Divider>
    </div>
  );
}

<Example />
```
```js respawn
import { Button, Divider, Layout, Text } from '@nurvus/ui/respawn';

let open = false;
const set = (next) => {
  open = next;
  button = button.update({ children: open ? 'Fold Details' : 'Show Details' });
  divider = divider.update({ open });
};
let button = Button({ type: 'secondary', size: 'small', children: 'Show Details', onClick: () => set(!open) });
let divider = Divider({
  spacing: 16,
  label: 'Details',
  collapsible: true,
  open,
  onToggle: set,
  children: Layout({ display: 'flex', flexDirection: 'column', itemSpacing: 8, children: [
    Text({ children: 'Created December 4 by Dana Reyes.' }),
    Text({ tone: 'muted', children: 'Changed 2 hours ago.' }),
  ] }),
});

const box = document.createElement('div');
box.style.maxWidth = '420px';
box.append(button, divider);
document.getElementById('app').append(box);
```
