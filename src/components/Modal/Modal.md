A panel in the middle of the screen over the dimmed page, for something to read or do before going back to the page: a question, a short form, a person's account ([Account Panel](#/Patterns/Account%20panel)). For a task that belongs to the bottom of a phone's screen or beside the page, a [Sheet](#/Components/Sheet); for one that needs the whole screen, a [FullPageModal](#/Components/FullPageModal).

**One window, a Sheet on a phone.** A window that is the same thing everywhere (a note to edit, a short form) is a Modal on a desk and a Sheet on a phone: a phone-or-desk choice, made by the window's width, not the device. Under 640 wide (NURVUS's `sm` breakpoint, 40em: `isAtLeast('sm')` is false) it opens as a [Sheet](#/Components/Sheet), rising from the foot of the screen, up to 92% of it, so a long list has room and a thumb reaches its buttons. From 640 up it opens as a [Modal](#/Components/Modal) in the middle, `size="large"` for a note (640 at most). 640 is where a Sheet stops widening (it is never wider) and where a Modal's buttons stop sharing the width, so past it a Sheet would be a strip along the foot of a wide screen. Both take the same parts (`title`, what it holds, its buttons in `footer`) and close the same ways (Esc, the dimmed page, Close, the focus going back to what opened it), so one window's contents go in either. A question or a confirm stays a Modal at every width. A phone app on `@nurvus/native` opens such a window as its Sheet. This is WordMe.sh's note window: a Sheet on a phone, a large Modal on a desk.

### Open One
**Its colour** is `--nv-raised`, the lighter of the page and the card: white in a light theme (the white Button's colour), the raised card in a dark one, so it stands off the dimmed page in every theme. A theme made without it falls back to the page colour.

It is a modal dialog: focus moves into it, Tab stays inside, Esc, its Close or a click on the page behind closes it, and focus goes back to the button that opened it. The page behind stops scrolling. A tall one scrolls inside. `size`: small (400 wide at most), medium (460, the default) or large (640). On a phone it takes the screen's width, 16 from each edge.

**A window is 16 in, at every width.** A modal sits 16 from the screen's edges and is 16 in on every side, on a phone and on a desk, with 16 under its head and over its footer's hairline. So its title, what it holds and its buttons each have the same room on every side ([Spacing → A frame is the same on all four sides](#/Foundations/Spacing)), and a Modal measures as a [Sheet](#/Components/Sheet) does, so a window that is a Sheet on a phone and a Modal on a desk frames what it holds alike. A modal lies over the page: closer than 16 to the screen it reads as part of the page, and its words meet the screen's rounded corners. Cards inside the page take 8 on a phone; a window does not ([Spacing → On a Phone](#/Foundations/Spacing)). The numbers are in `metrics.json` (`@nurvus/ui/metrics/modal.json`): a name alone is a phone's (`padding`, `edge`, `headBelow`, `bodyBelowFooter`, `footerAbove`), and its `Wide` twin holds from `wideFrom` up. Every twin holds the same number as the name alone; they are kept so that code reading them goes on working.

**Its × ends where the content ends.** The eye lines up the drawing, not its box: the Close is a 20px icon in a 40px square, so left alone its × would end 14px short of the modal's content edge, where the line under the head and the right end of every row end. So the Close is flush at the end ([Button → Flush](#/Components/Button)): pulled out by that room, its drawn × ends on the same edge as the line and the rows. Its square and its 44 to a finger stay as they are, and the title does not move; the square keeps 2.83 from the modal's edge at every width, its focus ring drawn inside it. In a theme with title bars the Close stays inside the bar.

**Its title is 18, and its head is the title's line.** A window's title is Title level 3: 18 on a 24 line, semibold, a [Sheet](#/Components/Sheet)'s too. It stands beside the Close, whose × is drawn 10 wide; at the title role's 22 the two did not read as one row. The head is as tall as the title's line (24), not as the Close's 40 square: the square reaches 8 over the row and 8 under it, as it already reaches past the row's end. So the room over the title is the window's own 16 and nothing more, the same as beside it. A title of two lines makes the head taller, and the Close stays beside the first line. In a theme with title bars the bar is as tall as its Close. In `metrics.json`: `titleSize`, `titleLine`, `headHeight`, `closeOverhang`.

**How it moves.** It opens by growing from 60% of its size, starting 40% of its own height lower and see-through, to where it rests, in 0.3s on the curve a Sheet rises on (`cubic-bezier(0.2, 0.8, 0.2, 1)`); it leaves lightly, sinking 12% and shrinking to 90% as it fades, in 0.2s, ease-in. The dimmed page fades with it. When the device asks for less motion it only fades, 0.15s in and 0.1s out. The numbers are one file, `src/styles/motion.json` (`@nurvus/ui/motion.json`), that the CSS and React Native both read.

**Its buttons go in its `footer`**, as a [Sheet](#/Components/Sheet)'s do: the way out, then the action, 12 apart, under a hairline across the modal. On a phone they share the width, each at least its own width; when they don't fit side by side, they stack (Two That Don't Fit Side by Side, below); from 640 wide up each takes its own width, at the modal's right edge, as macOS and Material set a dialog's buttons. The footer stays put while what is above it scrolls, so the buttons are always in reach ([Patterns → Actions](#/Patterns/Actions)). What scrolls keeps 16 above the hairline.

**The footer is framed as the window is.** From the hairline to the buttons is the window's own padding, 16 at every width. So the buttons have the same room above them as under them and beside them (the hairline's own 1px is not counted). With less above than below, the buttons look pushed up against the line and the window reads as heavier at its foot ([Spacing → A frame is the same on all four sides](#/Foundations/Spacing)).
```jsx
import React from 'react';
import { Button, Modal, TextField } from '@nurvus/ui';

const Rename = () => {
  const [open, setOpen] = React.useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button type="secondary" onClick={ () => setOpen(true) }>Rename the Board</Button>
      <Modal
        visible={ open }
        onClose={ close }
        title="Rename the board"
        footer={ (
          <>
            <Button type="secondary" onClick={ close }>Cancel</Button>
            <Button onClick={ close }>Save</Button>
          </>
        ) }
      >
        <TextField label="Name" placeholder="e.g. Kitchen notes" />
      </Modal>
    </>
  );
};
<Rename />
```

```js respawn
import { Button, Modal, TextField } from '@nurvus/ui/respawn';

// Mounted on the page's body, closed; update({ visible }) grows it in and sends it away.
const close = () => modal.update({ visible: false });
const modal = Modal({
  visible: false,
  mountEl: document.body,
  onClose: close,
  title: 'Rename the board',
  children: TextField({ label: 'Name', placeholder: 'e.g. Kitchen notes' }),
  // The way out on the left, the action on the right, at its foot.
  footer: [
    Button({ type: 'secondary', onClick: close, children: 'Cancel' }),
    Button({ onClick: close, children: 'Save' }),
  ],
});

document.getElementById('app').append(Button({ type: 'secondary', onClick: () => modal.update({ visible: true }), children: 'Rename the Board' }));
```

### Two That Don't Fit Side by Side
Its two buttons sit side by side only while each has room for its own width, its words and its 16 on each side, with the 12 between; the shorter one takes what is left. Otherwise they stack, full width, one above the other, 8 apart, the action on top. The Modal measures them, once it is drawn and whenever its width changes, and when they stack it puts the action first in the page itself, never with CSS, so Tab and a screen reader meet it first, as the eye does ([Patterns → Actions](#/Patterns/Actions)). React and Respawn do it alike, and `@nurvus/native` with `onLayout`. Here, with large buttons, Keep Editing and Create Your Account stack on a phone up to 393 wide and sit side by side from 430; Cancel and Save stay a row at every width.
```jsx
import React from 'react';
import { Button, Modal, TextField } from '@nurvus/ui';

// Two modals: the first's buttons stack on a phone, the action on top; the second's stay a row.
const SaveYourBoard = () => {
  const [open, setOpen] = React.useState(null);
  const close = () => setOpen(null);
  return (
    <div style={ { display: 'flex', flexWrap: 'wrap', gap: 8 } }>
      <Button type="secondary" onClick={ () => setOpen('board') }>Save Your Board</Button>
      <Button type="secondary" onClick={ () => setOpen('name') }>Rename</Button>
      <Modal
        visible={ open === 'board' }
        onClose={ close }
        title="Keep your board?"
        footer={ (
          <>
            <Button type="secondary" size="large" onClick={ close }>Keep Editing</Button>
            <Button size="large" onClick={ close }>Create Your Account</Button>
          </>
        ) }
      >
        <TextField label="Email" type="email" placeholder="e.g. you@example.com" />
      </Modal>
      <Modal
        visible={ open === 'name' }
        onClose={ close }
        title="Rename the board"
        footer={ (
          <>
            <Button type="secondary" size="large" onClick={ close }>Cancel</Button>
            <Button size="large" onClick={ close }>Save</Button>
          </>
        ) }
      >
        <TextField label="Name" placeholder="e.g. Kitchen notes" />
      </Modal>
    </div>
  );
};
<SaveYourBoard />
```

```js respawn
import { Button, Modal, TextField, spawn } from '@nurvus/ui/respawn';

// Two modals: the first's buttons stack on a phone, the action on top; the second's stay a row.
const board = Modal({
  visible: false,
  mountEl: document.body,
  onClose: () => board.update({ visible: false }),
  title: 'Keep your board?',
  children: TextField({ label: 'Email', type: 'email', placeholder: 'e.g. you@example.com' }),
  footer: [
    Button({ type: 'secondary', size: 'large', onClick: () => board.update({ visible: false }), children: 'Keep Editing' }),
    Button({ size: 'large', onClick: () => board.update({ visible: false }), children: 'Create Your Account' }),
  ],
});
const name = Modal({
  visible: false,
  mountEl: document.body,
  onClose: () => name.update({ visible: false }),
  title: 'Rename the board',
  children: TextField({ label: 'Name', placeholder: 'e.g. Kitchen notes' }),
  footer: [
    Button({ type: 'secondary', size: 'large', onClick: () => name.update({ visible: false }), children: 'Cancel' }),
    Button({ size: 'large', onClick: () => name.update({ visible: false }), children: 'Save' }),
  ],
});

document.getElementById('app').append(spawn({
  style: { display: 'flex', flexWrap: 'wrap', gap: 8 },
  children: [
    Button({ type: 'secondary', onClick: () => board.update({ visible: true }), children: 'Save Your Board' }),
    Button({ type: 'secondary', onClick: () => name.update({ visible: true }), children: 'Rename' }),
  ],
}));
```

### A Question
`size="small"`: a question and its answers. The title asks it; the answers name what happens: the one that keeps it first, then the one that loses something, in red, at the edge (Patterns › Writing, Patterns › Actions).
```jsx
import React from 'react';
import { Button, Modal, Text } from '@nurvus/ui';

const DeleteNote = () => {
  const [open, setOpen] = React.useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button type="secondary" icon="delete" onClick={ () => setOpen(true) }>Delete Note</Button>
      <Modal
        visible={ open }
        onClose={ close }
        title="Delete this note?"
        size="small"
        footer={ (
          <>
            <Button type="secondary" onClick={ close }>Keep It</Button>
            <Button type="danger" onClick={ close }>Delete Note</Button>
          </>
        ) }
      >
        <Text as="p" variant="body">It goes from every device you sign in on. It can't be undone.</Text>
      </Modal>
    </>
  );
};
<DeleteNote />
```

```js respawn
import { Button, Modal, Text } from '@nurvus/ui/respawn';

const close = () => modal.update({ visible: false });
const modal = Modal({
  visible: false,
  mountEl: document.body,
  onClose: close,
  title: 'Delete this note?',
  size: 'small',
  children: Text({ as: 'p', variant: 'body', children: 'It goes from every device you sign in on. It can\'t be undone.' }),
  footer: [
    Button({ type: 'secondary', onClick: close, children: 'Keep It' }),
    Button({ type: 'danger', onClick: close, children: 'Delete Note' }),
  ],
});

document.getElementById('app').append(Button({ type: 'secondary', icon: 'delete', onClick: () => modal.update({ visible: true }), children: 'Delete Note' }));
```

### Without a Title
With no `title` there is no head (no title, no Close): what it holds brings its own, as the [Account Panel](#/Patterns/Account%20panel)'s picture, address and Close do. Name it with a `label` (or `aria-labelledby` on words inside it), and give it a way out of its own, here a Close in its footer; Esc and a click on the page behind still close it.
```jsx
import React from 'react';
import { Button, Modal, Text } from '@nurvus/ui';

const Shortcuts = () => {
  const [open, setOpen] = React.useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button type="secondary" onClick={ () => setOpen(true) }>Shortcuts</Button>
      <Modal
        visible={ open }
        onClose={ close }
        label="Keyboard shortcuts"
        size="small"
        footer={ <Button type="secondary" onClick={ close }>Close</Button> }
      >
        <Text as="p" variant="body">N starts a note, / searches, and ? shows this list.</Text>
      </Modal>
    </>
  );
};
<Shortcuts />
```

```js respawn
import { Button, Modal, Text } from '@nurvus/ui/respawn';

const close = () => modal.update({ visible: false });
const modal = Modal({
  visible: false,
  mountEl: document.body,
  onClose: close,
  label: 'Keyboard shortcuts',
  size: 'small',
  children: Text({ as: 'p', variant: 'body', children: 'N starts a note, / searches, and ? shows this list.' }),
  footer: Button({ type: 'secondary', onClick: close, children: 'Close' }),
});

document.getElementById('app').append(Button({ type: 'secondary', onClick: () => modal.update({ visible: true }), children: 'Shortcuts' }));
```

### A Line Above the Buttons
`footerNote` is one line above the footer's buttons, under its hairline and 8 from the buttons, small and muted at the end where the action is. Use it when the button's words cannot say all the press will do: a list that both links and removes has a plain Save Changes, and the line says "2 to link, 1 to remove" ([Actions](#/Patterns/Actions), rule 3). It stays in view with the buttons while the rows scroll, which a line at the end of the rows does not. Give your words an `id` and the action `aria-describedby` that id, so a screen reader hears the line with the button. Pass a no-break space when there is nothing to say, so the modal keeps its height as the line comes and goes. One line: more than that belongs in what scrolls.
```jsx
import React from 'react';
import { Button, Checkbox, Layout, Modal, PICK_LIST, Tag } from '@nurvus/ui';

const NOTES = [
  { id: 'lake', title: 'By the lake', linked: true },
  { id: 'packing', title: 'Packing list', linked: true },
  { id: 'tickets', title: 'Tickets' },
  { id: 'budget', title: 'Budget' },
];

const LinkNotes = () => {
  const [open, setOpen] = React.useState(false);
  const [ticked, setTicked] = React.useState(['lake', 'tickets', 'budget']);
  const close = () => setOpen(false);
  const add = ticked.filter((id) => !NOTES.find((n) => n.id === id).linked).length;
  const remove = NOTES.filter((n) => n.linked && !ticked.includes(n.id)).length;
  const words = add && remove ? 'Save Changes' : remove ? 'Remove ' + remove + (remove > 1 ? ' Links' : ' Link') : add ? 'Link ' + add + (add > 1 ? ' Notes' : ' Note') : 'Link a Note';
  return (
    <>
      <Button type="secondary" icon="link" onClick={ () => setOpen(true) }>Linked Notes</Button>
      <Modal
        visible={ open }
        onClose={ close }
        title="Linked Notes"
        footerNote={ <span id="modal-link-change">{ add && remove ? add + ' to link, ' + remove + ' to remove' : '\u00a0' }</span> }
        footer={ (
          <>
            <Button type="secondary" onClick={ close }>Cancel</Button>
            <Button type={ remove && !add ? 'danger' : 'primary' } disabled={ !add && !remove } aria-describedby="modal-link-change" onClick={ close }>{ words }</Button>
          </>
        ) }
      >
        <Layout display="flex" flexDirection="column" itemSpacing={ PICK_LIST.rowGap } role="group" aria-label="Notes">
          { NOTES.map((n) => (
            <Checkbox
              key={ n.id }
              label={ n.title }
              trailing={ n.linked ? <Tag size="small">Linked</Tag> : undefined }
              checked={ ticked.includes(n.id) }
              onChange={ (on) => setTicked((was) => (on ? [...was, n.id] : was.filter((id) => id !== n.id))) }
            />
          )) }
        </Layout>
      </Modal>
    </>
  );
};
<LinkNotes />
```

```js respawn
import { Button, Checkbox, Layout, Modal, PICK_LIST, Tag, spawn } from '@nurvus/ui/respawn';

const NOTES = [
  { id: 'lake', title: 'By the lake', linked: true },
  { id: 'packing', title: 'Packing list', linked: true },
  { id: 'tickets', title: 'Tickets' },
  { id: 'budget', title: 'Budget' },
];
let ticked = ['lake', 'tickets', 'budget'];

const close = () => modal.update({ visible: false });
const line = spawn({ tag: 'span', id: 'modal-link-change' });
let action = Button({ type: 'primary', 'aria-describedby': 'modal-link-change', onClick: close, children: 'Save Changes' });
const said = () => {
  const add = ticked.filter((id) => !NOTES.find((n) => n.id === id).linked).length;
  const remove = NOTES.filter((n) => n.linked && !ticked.includes(n.id)).length;
  line.textContent = add && remove ? add + ' to link, ' + remove + ' to remove' : '\u00a0';
  action = action.update({
    type: remove && !add ? 'danger' : 'primary',
    disabled: !add && !remove,
    children: add && remove ? 'Save Changes' : remove ? 'Remove ' + remove + (remove > 1 ? ' Links' : ' Link') : add ? 'Link ' + add + (add > 1 ? ' Notes' : ' Note') : 'Link a Note',
  });
};
const modal = Modal({
  visible: false,
  mountEl: document.body,
  onClose: close,
  title: 'Linked Notes',
  children: Layout({
    display: 'flex',
    flexDirection: 'column',
    itemSpacing: PICK_LIST.rowGap,
    role: 'group',
    'aria-label': 'Notes',
    children: NOTES.map((n) => Checkbox({
      label: n.title,
      trailing: n.linked ? Tag({ size: 'small', children: 'Linked' }) : undefined,
      defaultChecked: ticked.includes(n.id),
      onChange: (on) => { ticked = on ? [...ticked, n.id] : ticked.filter((id) => id !== n.id); said(); },
    })),
  }),
  footerNote: line,
  footer: [Button({ type: 'secondary', onClick: close, children: 'Cancel' }), action],
});
said();

document.getElementById('app').append(Button({ type: 'secondary', icon: 'link', onClick: () => modal.update({ visible: true }), children: 'Linked Notes' }));
```

### A Long One: Its Buttons Stay
`size="large"` (640 wide at most), for a form. Taller than the screen, what it holds scrolls between the head and the footer; the title, its Close, Cancel and the action stay where they are.
```jsx
import React from 'react';
import { Button, Layout, Modal, TextField } from '@nurvus/ui';

const EditDetails = () => {
  const [open, setOpen] = React.useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button type="secondary" onClick={ () => setOpen(true) }>Edit Details</Button>
      <Modal
        visible={ open }
        onClose={ close }
        title="Edit details"
        size="large"
        footer={ (
          <>
            <Button type="secondary" onClick={ close }>Cancel</Button>
            <Button onClick={ close }>Save Details</Button>
          </>
        ) }
      >
        <Layout display="flex" flexDirection="column" itemSpacing={ 16 }>
          <TextField label="Title" placeholder="e.g. Front window sign" />
          <TextField label="Address" placeholder="e.g. 12 Water St" />
          <TextField label="Contact" placeholder="e.g. the shop's manager" />
          <TextField label="What to photograph" multiline placeholder="e.g. the whole sign, then each corner close up" />
          <TextField label="Notes for the runner" multiline placeholder="e.g. the gate code, where to park" />
          <TextField label="Anything else" multiline placeholder="e.g. call before you go" />
        </Layout>
      </Modal>
    </>
  );
};
<EditDetails />
```

```js respawn
import { Button, Layout, Modal, TextField } from '@nurvus/ui/respawn';

const close = () => modal.update({ visible: false });
const modal = Modal({
  visible: false,
  mountEl: document.body,
  onClose: close,
  title: 'Edit details',
  size: 'large',
  children: Layout({
    display: 'flex',
    flexDirection: 'column',
    itemSpacing: 16,
    children: [
      TextField({ label: 'Title', placeholder: 'e.g. Front window sign' }),
      TextField({ label: 'Address', placeholder: 'e.g. 12 Water St' }),
      TextField({ label: 'Contact', placeholder: 'e.g. the shop\'s manager' }),
      TextField({ label: 'What to photograph', multiline: true, placeholder: 'e.g. the whole sign, then each corner close up' }),
      TextField({ label: 'Notes for the runner', multiline: true, placeholder: 'e.g. the gate code, where to park' }),
      TextField({ label: 'Anything else', multiline: true, placeholder: 'e.g. call before you go' }),
    ],
  }),
  footer: [
    Button({ type: 'secondary', onClick: close, children: 'Cancel' }),
    Button({ onClick: close, children: 'Save Details' }),
  ],
});

document.getElementById('app').append(Button({ type: 'secondary', onClick: () => modal.update({ visible: true }), children: 'Edit Details' }));
```

### A Long List: Its Rows End at a Line
**A line where it is cut.** Once what a modal holds has scrolled, a hairline under its head marks where its rows are cut: right on the cut, with no space under it, as wide as what the modal holds. Rows that slide under a title with no edge look as if they run into it; the line says the title stays and the rows go under. At the top there is no line, so a modal that holds too little to scroll never shows one. Its room is always there, 1 of the 16 under the head, so nothing moves when it shows. It fades in and out in 0.15s, and at once when the device asks for less motion. A modal with no title has no head for rows to go under, and no line. Its footer's hairline is always there. It is one rule for every window that scrolls under a head: a [Sheet](#/Components/Sheet) does the same. Scroll the list below.
```jsx
import React from 'react';
import { Button, Modal, SummaryRow } from '@nurvus/ui';

const Shortcuts = () => {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button type="secondary" onClick={ () => setOpen(true) }>See All Keys</Button>
      <Modal visible={ open } onClose={ () => setOpen(false) } title="Keyboard shortcuts">
        <SummaryRow label="New note" value="N" />
        <SummaryRow label="New list" value="L" />
        <SummaryRow label="New drawing" value="D" />
        <SummaryRow label="Search" value="/" />
        <SummaryRow label="Next note" value="J" />
        <SummaryRow label="Previous note" value="K" />
        <SummaryRow label="Open the note" value="Enter" />
        <SummaryRow label="Close the note" value="Esc" />
        <SummaryRow label="Pin or unpin" value="P" />
        <SummaryRow label="Archive" value="E" />
        <SummaryRow label="Delete" value="#" />
        <SummaryRow label="Change its colour" value="C" />
        <SummaryRow label="Add a label" value="G" />
        <SummaryRow label="Select the note" value="X" />
        <SummaryRow label="Select all" value="Ctrl + A" />
        <SummaryRow label="Undo" value="Ctrl + Z" />
        <SummaryRow label="Redo" value="Ctrl + Shift + Z" />
        <SummaryRow label="Bold" value="Ctrl + B" />
        <SummaryRow label="Italic" value="Ctrl + I" />
        <SummaryRow label="Grid or list" value="Ctrl + G" />
        <SummaryRow label="Light or dark" value="Ctrl + D" />
        <SummaryRow label="Show or hide the menu" value="Ctrl + M" />
        <SummaryRow label="Go to Notes" value="G then N" />
        <SummaryRow label="Go to Archive" value="G then A" />
        <SummaryRow label="Go to Trash" value="G then T" />
        <SummaryRow label="Show these shortcuts" value="?" />
      </Modal>
    </>
  );
};
<Shortcuts />
```

```js respawn
import { Button, Modal, SummaryRow } from '@nurvus/ui/respawn';

const modal = Modal({
  visible: false,
  mountEl: document.body,
  onClose: () => modal.update({ visible: false }),
  title: 'Keyboard shortcuts',
  children: [
    SummaryRow({ label: 'New note', value: 'N' }),
    SummaryRow({ label: 'New list', value: 'L' }),
    SummaryRow({ label: 'New drawing', value: 'D' }),
    SummaryRow({ label: 'Search', value: '/' }),
    SummaryRow({ label: 'Next note', value: 'J' }),
    SummaryRow({ label: 'Previous note', value: 'K' }),
    SummaryRow({ label: 'Open the note', value: 'Enter' }),
    SummaryRow({ label: 'Close the note', value: 'Esc' }),
    SummaryRow({ label: 'Pin or unpin', value: 'P' }),
    SummaryRow({ label: 'Archive', value: 'E' }),
    SummaryRow({ label: 'Delete', value: '#' }),
    SummaryRow({ label: 'Change its colour', value: 'C' }),
    SummaryRow({ label: 'Add a label', value: 'G' }),
    SummaryRow({ label: 'Select the note', value: 'X' }),
    SummaryRow({ label: 'Select all', value: 'Ctrl + A' }),
    SummaryRow({ label: 'Undo', value: 'Ctrl + Z' }),
    SummaryRow({ label: 'Redo', value: 'Ctrl + Shift + Z' }),
    SummaryRow({ label: 'Bold', value: 'Ctrl + B' }),
    SummaryRow({ label: 'Italic', value: 'Ctrl + I' }),
    SummaryRow({ label: 'Grid or list', value: 'Ctrl + G' }),
    SummaryRow({ label: 'Light or dark', value: 'Ctrl + D' }),
    SummaryRow({ label: 'Show or hide the menu', value: 'Ctrl + M' }),
    SummaryRow({ label: 'Go to Notes', value: 'G then N' }),
    SummaryRow({ label: 'Go to Archive', value: 'G then A' }),
    SummaryRow({ label: 'Go to Trash', value: 'G then T' }),
    SummaryRow({ label: 'Show these shortcuts', value: '?' }),
  ],
});

document.getElementById('app').append(Button({ type: 'secondary', onClick: () => modal.update({ visible: true }), children: 'See All Keys' }));
```

### Opens from the Card Pressed
`openFrom` is the thing that was pressed: the modal grows out of it in 0.28s and shrinks back into it in 0.2s, so it is plain where the modal came from and where it went. The card is hidden while the modal is open, as if it had become it. `openFromAnchors` names what keeps its place while the rest fades: here the title, which starts at the card's text size on the card's own title. With less motion asked for, or when the card is not on screen, the modal comes and goes its usual way. The whole pattern, with its numbers: [Expand from Origin](#/Patterns/Expand%20from%20origin).
```jsx
import React from 'react';
import { Button, Layout, Modal, Panel, Text } from '@nurvus/ui';

const NOTES = [
  { id: 'paint', title: 'Paint for the hallway', text: 'Two coats of the warm white. Ask about the trim.' },
  { id: 'trip', title: 'Trip in March', text: 'Book the train before the 12th. Window seats.' },
  { id: 'gift', title: 'Gift ideas', text: 'A good umbrella. The cookbook she borrowed.' },
];

function Notes() {
  const [open, setOpen] = React.useState(null);
  const [last, setLast] = React.useState(NOTES[0]);
  const note = open || last;
  return (
    <>
      <Layout display="flex" itemSpacing={ 0 } style={ { flexWrap: 'wrap', gap: 16 } }>
        { NOTES.map((n) => (
          <Panel
            key={ n.id }
            data-note={ n.id }
            role="button"
            tabIndex={ 0 }
            style={ { width: 200, cursor: 'pointer' } }
            onClick={ () => { setLast(n); setOpen(n); } }
            onKeyDown={ (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setLast(n); setOpen(n); } } }
          >
            <Text className="note-title" style={ { fontWeight: 600, display: 'block' } }>{ n.title }</Text>
            <Text variant="caption" tone="muted">{ n.text }</Text>
          </Panel>
        )) }
      </Layout>
      <Modal
        visible={ Boolean(open) }
        onClose={ () => setOpen(null) }
        title={ note.title }
        openFrom={ () => document.querySelector(`[data-note="${note.id}"]`) }
        openFromAnchors={ [{ origin: '.note-title', panel: '.modal-title' }] }
        footer={ <Button type="primary" onClick={ () => setOpen(null) }>Done</Button> }
      >
        <Text>{ note.text }</Text>
      </Modal>
    </>
  );
}

<Notes />
```

```js respawn
import { Button, Layout, Modal, Panel, Text } from '@nurvus/ui/respawn';

const NOTES = [
  { id: 'paint', title: 'Paint for the hallway', text: 'Two coats of the warm white. Ask about the trim.' },
  { id: 'trip', title: 'Trip in March', text: 'Book the train before the 12th. Window seats.' },
  { id: 'gift', title: 'Gift ideas', text: 'A good umbrella. The cookbook she borrowed.' },
];

const modal = Modal({
  mountEl: document.body,
  openFromAnchors: [{ origin: '.note-title', panel: '.modal-title' }],
  onClose: () => modal.update({ visible: false }),
  footer: Button({ type: 'primary', onClick: () => modal.update({ visible: false }), children: 'Done' }),
});

// What it holds first, and where it grows from; then it is shown.
const open = (n, card) => {
  modal.update({ title: n.title, children: Text({ children: n.text }), openFrom: card });
  modal.update({ visible: true });
};

document.getElementById('app').append(Layout({
  display: 'flex',
  itemSpacing: 0,
  style: { flexWrap: 'wrap', gap: '16px' },
  children: NOTES.map((n) => {
    const card = Panel({
      'data-note': n.id,
      role: 'button',
      tabindex: 0,
      style: { width: '200px', cursor: 'pointer' },
      onClick: () => open(n, card),
      onKeyDown: (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(n, card); } },
      children: [
        Text({ className: 'note-title', style: { fontWeight: 600, display: 'block' }, children: n.title }),
        Text({ variant: 'caption', tone: 'muted', children: n.text }),
      ],
    });
    return card;
  }),
}));
```

### One Window, a New Thing in It
`contentKey` says which thing the modal is showing. Change it while the modal is open, with the new title, content and footer, and the modal swaps one for the other: what it held slides out one way as it fades, the new slides in from the other, and the box goes from the old size to the new, in 0.25s. The dimmed page behind does not change, so nothing flickers: closing one modal to open another like it would flash the page between them. `swapFrom="start"` brings the new content in from the other side, for going back. Use it to move between things of one kind without leaving the window: a linked note, the next photo's details. A different kind of thing (a confirm over a form) is a Modal of its own, and a change inside the same thing (a row added) needs no key. The keyboard goes to the window and a screen reader hears the new title; Esc and Close work mid-swap. With less motion asked for, or `swap="none"`, the new content is there at once. The rule and its numbers: [Motion](#/Foundations/Motion).
```jsx
import React from 'react';
import { Button, Layout, Modal, Text } from '@nurvus/ui';

const NOTES = [
  { id: 'trip', title: 'Trip in March', text: 'Book the train before the 12th. Window seats.', links: ['lake', 'list'] },
  { id: 'lake', title: 'By the lake', text: 'Swim before breakfast. Bring the red canoe, ask Dana about the cabin, charge the camera, leave by nine and pick up bread on the way. Call when we arrive.', links: ['trip'] },
  { id: 'list', title: 'Packing list', text: 'Boots. A good umbrella.', links: ['trip', 'lake'] },
];
const byId = (id) => NOTES.find((n) => n.id === id);

function LinkedNotes() {
  const [open, setOpen] = React.useState(false);
  // The notes opened, in order: the last one is showing. Going back comes in from the start.
  const [trail, setTrail] = React.useState(['trip']);
  const [from, setFrom] = React.useState('end');
  const note = byId(trail[trail.length - 1]);
  const go = (id) => { setFrom('end'); setTrail((t) => [...t, id]); };
  const back = () => { setFrom('start'); setTrail((t) => t.slice(0, -1)); };
  return (
    <>
      <Button type="secondary" onClick={ () => { setTrail(['trip']); setOpen(true); } }>Open a Note</Button>
      <Modal
        visible={ open }
        onClose={ () => setOpen(false) }
        title={ note.title }
        contentKey={ note.id }
        swapFrom={ from }
        footer={ <>{ trail.length > 1 ? <Button type="secondary" onClick={ back }>Back</Button> : null }<Button onClick={ () => setOpen(false) }>Done</Button></> }
      >
        <Layout display="flex" flexDirection="column" itemSpacing={ 12 }>
          <Text>{ note.text }</Text>
          <Layout display="flex" itemSpacing={ 8 } style={ { flexWrap: 'wrap' } }>
            { note.links.map((id) => <Button key={ id } type="secondary" size="small" icon="link" onClick={ () => go(id) }>{ byId(id).title }</Button>) }
          </Layout>
        </Layout>
      </Modal>
    </>
  );
}

<LinkedNotes />
```

```js respawn
import { Button, Layout, Modal, Text } from '@nurvus/ui/respawn';

const NOTES = [
  { id: 'trip', title: 'Trip in March', text: 'Book the train before the 12th. Window seats.', links: ['lake', 'list'] },
  { id: 'lake', title: 'By the lake', text: 'Swim before breakfast. Bring the red canoe, ask Dana about the cabin, charge the camera, leave by nine and pick up bread on the way. Call when we arrive.', links: ['trip'] },
  { id: 'list', title: 'Packing list', text: 'Boots. A good umbrella.', links: ['trip', 'lake'] },
];
const byId = (id) => NOTES.find((n) => n.id === id);

// The notes opened, in order: the last one is showing.
let trail = ['trip'];
const close = () => modal.update({ visible: false });
// What the modal holds for the note showing: a new contentKey swaps it in, from the side asked for.
const content = (swapFrom) => {
  const note = byId(trail[trail.length - 1]);
  return {
    contentKey: note.id,
    swapFrom,
    title: note.title,
    children: Layout({
      display: 'flex',
      flexDirection: 'column',
      itemSpacing: 12,
      children: [
        Text({ children: note.text }),
        Layout({
          display: 'flex',
          itemSpacing: 8,
          style: { flexWrap: 'wrap' },
          children: note.links.map((id) => Button({ type: 'secondary', size: 'small', icon: 'link', children: byId(id).title, onClick: () => { trail = [...trail, id]; modal.update(content('end')); } })),
        }),
      ],
    }),
    footer: [
      trail.length > 1 ? Button({ type: 'secondary', children: 'Back', onClick: () => { trail = trail.slice(0, -1); modal.update(content('start')); } }) : null,
      Button({ children: 'Done', onClick: close }),
    ],
  };
};
const modal = Modal({ mountEl: document.body, onClose: close, ...content('end') });

document.getElementById('app').append(Button({
  type: 'secondary',
  children: 'Open a Note',
  onClick: () => { trail = ['trip']; modal.update(content('end')); modal.update({ visible: true }); },
}));
```

### No Padding of Its Own
`flush` takes the window's own padding away, so what it holds runs to its edges: a drawing board, a picture, a map. The head, what scrolls and the footer lose their sides together. Use it rather than setting the box's padding to 0 in your own CSS: what scrolls is pulled out by the window's padding, so a focus ring at its edge is drawn whole, and with the padding gone from the box alone it would be wider than the box. What you put inside brings its own room where it needs some.
```jsx
import React from 'react';
import { Button, Modal } from '@nurvus/ui';

const Board = () => {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button type="secondary" onClick={ () => setOpen(true) }>Open the Board</Button>
      <Modal visible={ open } onClose={ () => setOpen(false) } label="Drawing board" flush>
        <div style={ { height: 240, display: 'grid', placeItems: 'center', background: 'var(--nv-surface)', color: 'var(--nv-text-muted)' } }>The board runs to the window's edges.</div>
      </Modal>
    </>
  );
};
<Board />
```

```js respawn
import { Button, Modal, spawn } from '@nurvus/ui/respawn';

const modal = Modal({
  visible: false,
  mountEl: document.body,
  onClose: () => modal.update({ visible: false }),
  label: 'Drawing board',
  flush: true,
  children: spawn({ style: { height: '240px', display: 'grid', placeItems: 'center', background: 'var(--nv-surface)', color: 'var(--nv-text-muted)' }, children: 'The board runs to the window\'s edges.' }),
});

document.getElementById('app').append(Button({ type: 'secondary', onClick: () => modal.update({ visible: true }), children: 'Open the Board' }));
```
