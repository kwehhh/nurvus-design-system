A panel in the middle of the screen over the dimmed page, for something to read or do before going back to the page: a question, a short form, a person's account ([Account Panel](#/Patterns/Account%20panel)). For a task that belongs to the bottom of a phone's screen or beside the page, a [Sheet](#/Components/Sheet); for one that needs the whole screen, a [FullPageModal](#/Components/FullPageModal).

### Open One
It is a modal dialog: focus moves into it, Tab stays inside, Esc, its Close or a click on the page behind closes it, and focus goes back to the button that opened it. The page behind stops scrolling. A tall one scrolls inside. `size`: small (400 wide at most), medium (460, the default) or large (640). On a phone it takes the screen's width, 16 from each edge.

**How it moves.** It opens by growing from 60% of its size, starting 40% of its own height lower and see-through, to where it rests, in 0.3s on the curve a Sheet rises on (`cubic-bezier(0.2, 0.8, 0.2, 1)`); it leaves lightly, sinking 12% and shrinking to 90% as it fades, in 0.2s, ease-in. The dimmed page fades with it. When the device asks for less motion it only fades, 0.15s in and 0.1s out. From WordMe.sh's account panel (John, 19 Dec 2026: "I want the modal to be like 60% size and about 40% vertically down from loading.. the loading speed is good", then, of it: "motion looks perfect... lets make this the default for NURVUS"). The numbers are one file, `src/styles/motion.json` (`@nurvus/ui/motion.json`), that the CSS and React Native both read.
```jsx
import React from 'react';
import { Button, Dialog, Layout, TextField } from '@nurvus/ui';

const Rename = () => {
  const [open, setOpen] = React.useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button type="secondary" onClick={ () => setOpen(true) }>Rename the Board</Button>
      <Dialog visible={ open } onClose={ close } title="Rename the board">
        <Layout display="flex" flexDirection="column" itemSpacing={ 16 }>
          <TextField label="Name" placeholder="e.g. Kitchen notes" />
          <Layout display="flex" itemSpacing={ 8 } justifyContent="flex-end">
            <Button type="secondary" onClick={ close }>Cancel</Button>
            <Button onClick={ close }>Save</Button>
          </Layout>
        </Layout>
      </Dialog>
    </>
  );
};
<Rename />
```

```js respawn
import { Button, Dialog, Layout, TextField } from '@nurvus/ui/respawn';

// Mounted on the page's body, closed; update({ visible }) grows it in and sends it away.
const close = () => dialog.update({ visible: false });
const dialog = Dialog({
  visible: false,
  mountEl: document.body,
  onClose: close,
  title: 'Rename the board',
  children: Layout({
    display: 'flex',
    flexDirection: 'column',
    itemSpacing: 16,
    children: [
      TextField({ label: 'Name', placeholder: 'e.g. Kitchen notes' }),
      Layout({
        display: 'flex',
        itemSpacing: 8,
        justifyContent: 'flex-end',
        children: [
          Button({ type: 'secondary', onClick: close, children: 'Cancel' }),
          Button({ onClick: close, children: 'Save' }),
        ],
      }),
    ],
  }),
});

document.getElementById('app').append(Button({ type: 'secondary', onClick: () => dialog.update({ visible: true }), children: 'Rename the Board' }));
```

### A Question
`size="small"`: a question and its answers. The title asks it; the answers name what happens, the one that loses something first and in red, then the one that keeps it (Patterns › Writing).
```jsx
import React from 'react';
import { Button, Dialog, Layout, Text } from '@nurvus/ui';

const DeleteNote = () => {
  const [open, setOpen] = React.useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button type="secondary" icon="delete" onClick={ () => setOpen(true) }>Delete Note…</Button>
      <Dialog visible={ open } onClose={ close } title="Delete this note?" size="small">
        <Layout display="flex" flexDirection="column" itemSpacing={ 16 }>
          <Text as="p" variant="body">It goes from every device you sign in on. It can't be undone.</Text>
          <Layout display="flex" itemSpacing={ 8 } justifyContent="flex-end">
            <Button type="secondary" onClick={ close }>Keep It</Button>
            <Button type="danger" onClick={ close }>Delete Note</Button>
          </Layout>
        </Layout>
      </Dialog>
    </>
  );
};
<DeleteNote />
```

```js respawn
import { Button, Dialog, Layout, Text } from '@nurvus/ui/respawn';

const close = () => dialog.update({ visible: false });
const dialog = Dialog({
  visible: false,
  mountEl: document.body,
  onClose: close,
  title: 'Delete this note?',
  size: 'small',
  children: Layout({
    display: 'flex',
    flexDirection: 'column',
    itemSpacing: 16,
    children: [
      Text({ as: 'p', variant: 'body', children: 'It goes from every device you sign in on. It can\'t be undone.' }),
      Layout({
        display: 'flex',
        itemSpacing: 8,
        justifyContent: 'flex-end',
        children: [
          Button({ type: 'secondary', onClick: close, children: 'Keep It' }),
          Button({ type: 'danger', onClick: close, children: 'Delete Note' }),
        ],
      }),
    ],
  }),
});

document.getElementById('app').append(Button({ type: 'secondary', icon: 'delete', onClick: () => dialog.update({ visible: true }), children: 'Delete Note…' }));
```

### Without a Title
With no `title` there is no head (no title, no Close): what it holds brings its own, as the [Account Panel](#/Patterns/Account%20panel)'s picture, address and Close do. Name it with a `label` (or `aria-labelledby` on words inside it), and give it a way out of its own; Esc and a click on the page behind still close it.
```jsx
import React from 'react';
import { Button, Dialog, Layout, Text } from '@nurvus/ui';

const Shortcuts = () => {
  const [open, setOpen] = React.useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button type="secondary" onClick={ () => setOpen(true) }>Shortcuts</Button>
      <Dialog visible={ open } onClose={ close } label="Keyboard shortcuts" size="small">
        <Layout display="flex" flexDirection="column" itemSpacing={ 16 }>
          <Text as="p" variant="body">N starts a note, / searches, and ? shows this list.</Text>
          <Layout display="flex" justifyContent="flex-end">
            <Button type="secondary" onClick={ close }>Close</Button>
          </Layout>
        </Layout>
      </Dialog>
    </>
  );
};
<Shortcuts />
```

```js respawn
import { Button, Dialog, Layout, Text } from '@nurvus/ui/respawn';

const close = () => dialog.update({ visible: false });
const dialog = Dialog({
  visible: false,
  mountEl: document.body,
  onClose: close,
  label: 'Keyboard shortcuts',
  size: 'small',
  children: Layout({
    display: 'flex',
    flexDirection: 'column',
    itemSpacing: 16,
    children: [
      Text({ as: 'p', variant: 'body', children: 'N starts a note, / searches, and ? shows this list.' }),
      Layout({
        display: 'flex',
        justifyContent: 'flex-end',
        children: Button({ type: 'secondary', onClick: close, children: 'Close' }),
      }),
    ],
  }),
});

document.getElementById('app').append(Button({ type: 'secondary', onClick: () => dialog.update({ visible: true }), children: 'Shortcuts' }));
```
