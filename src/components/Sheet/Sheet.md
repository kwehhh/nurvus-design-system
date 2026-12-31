<!-- tagline: Awww, Sheet. -->
A panel that rises from the foot of the screen over the page (or, with `side="right"`, slides in beside it), for a short task that belongs to the page under it: request changes, give a run back, pick one of a few actions. For a task that needs the whole screen, a [FullPageModal](#/Components/FullPageModal).

**One window, a Modal on a desk.** A window that is the same thing everywhere (a note to edit, a short form) is a Modal on a desk and a Sheet on a phone: a phone-or-desk choice, made by the window's width, not the device. Under 640 wide (NURVUS's `sm` breakpoint, 40em: `isAtLeast('sm')` is false) it opens as a [Sheet](#/Components/Sheet), rising from the foot of the screen, up to 92% of it, so a long list has room and a thumb reaches its buttons. From 640 up it opens as a [Modal](#/Components/Modal) in the middle, `size="large"` for a note (640 at most). 640 is where a Sheet stops widening (it is never wider) and where a Modal's buttons stop sharing the width, so past it a Sheet would be a strip along the foot of a wide screen. Both take the same parts (`title`, what it holds, its buttons in `footer`) and close the same ways (Esc, the dimmed page, Close, the focus going back to what opened it), so one window's contents go in either. A question or a confirm stays a Modal at every width. A phone app on `@nurvus/native` opens such a window as its Sheet. WordMe.sh's note window works this way: on a phone a Sheet that rises from the foot of the screen, up to 92% of it; on a desk a large Modal.

**After it has closed.** `onClose` asks to close it; `onClosed` says it has finished closing and is gone: after its move, or at once when the system asks for less motion. That is the moment to clear what it held (cleared sooner, its words change while it is still dropping away) and to open what comes next (a second window opened while the first is closing fights it for the screen and the focus). It is called once for each close, and never for a sheet that was not open.

### A Short Task
It is a modal dialog: focus moves into it, Tab stays inside, its Close (beside its title), Esc or a click on the page behind closes it, and focus goes back to the button that opened it. The Close is there because Esc and a click behind can't be seen, and a phone has neither ([Patterns → Actions](#/Patterns/Actions), rule 8). The page behind stops scrolling. A tall one scrolls inside, from edge to edge of the sheet with its content 16 in, so a focus ring or a row's hover fill by the side is never cut off.

**The phone's keyboard (React Native).** A sheet that asks for typing stands on the keyboard, its footer's buttons with it, in at most 92% of the room left above: a sheet at the foot of the screen would have its buttons under the keys. A press on a button inside it presses at once, without first putting the keyboard away. While the keyboard is up, a press on the page behind puts the keyboard away and leaves the sheet open: closing it there would lose what was typed to a tap meant to see the page. In a browser the browser moves its own window for its keyboard.

Its buttons go in its `footer`: the way out on the left, the action on the right, sharing the width, each at least its own width (stacked when they don't fit side by side: Two That Don't Fit Side by Side, below), pinned under a hairline while the rest scrolls, so both stay in reach with the keyboard up too ([Patterns → Actions](#/Patterns/Actions)). The sheet's 48 under its content becomes 16 under the buttons, as at the sides.
```jsx
import React from 'react';
import { Button, Sheet, TextField } from '@nurvus/ui';

const RequestChanges = () => {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button type="secondary" onClick={ () => setOpen(true) }>Request Changes</Button>
      <Sheet
        visible={ open }
        onClose={ () => setOpen(false) }
        title="Request changes"
        footer={ (
          <>
            <Button type="secondary" onClick={ () => setOpen(false) }>Cancel</Button>
            <Button onClick={ () => setOpen(false) }>Send to the Runner</Button>
          </>
        ) }
      >
        <TextField label="What needs to change?" multiline placeholder="e.g. a wider shot of the front" />
      </Sheet>
    </>
  );
};
<RequestChanges />
```

```js respawn
import { Button, Sheet, TextField } from '@nurvus/ui/respawn';

// Mounted on the page's body, closed; update({ visible }) slides it in and out.
const close = () => sheet.update({ visible: false });
const sheet = Sheet({
  visible: false,
  mountEl: document.body,
  onClose: close,
  title: 'Request changes',
  children: TextField({ label: 'What needs to change?', multiline: true, placeholder: 'e.g. a wider shot of the front' }),
  // The way out on the left, the action on the right, pinned at the foot.
  footer: [
    Button({ type: 'secondary', onClick: close, children: 'Cancel' }),
    Button({ onClick: close, children: 'Send to the Runner' }),
  ],
});

document.getElementById('app').append(Button({ type: 'secondary', onClick: () => sheet.update({ visible: true }), children: 'Request Changes' }));
```

### Two That Don't Fit Side by Side
Its two buttons sit side by side only while each has room for its own width, its words and its 16 on each side, with the 12 between; the shorter one takes what is left, as Keep Editing does here on a 375 or 393 phone. Otherwise they stack, full width, one above the other, 8 apart, the action on top. The Sheet measures them, once it is drawn and whenever its width changes, and when they stack it puts the action first in the page itself, never with CSS, so Tab and a screen reader meet it first, as the eye does ([Patterns → Actions](#/Patterns/Actions)). React and Respawn do it alike, and `@nurvus/native` with `onLayout`. Here, with large buttons, Keep Editing and Create Your Account stack at 320 wide and sit side by side from 375; Cancel and Send stay a row at every width.
```jsx
import React from 'react';
import { Button, Sheet, TextField } from '@nurvus/ui';

// Two sheets: the first's buttons stack on a narrow phone, the action on top; the second's stay a row.
const SaveYourBoard = () => {
  const [open, setOpen] = React.useState(null);
  const close = () => setOpen(null);
  return (
    <div style={ { display: 'flex', flexWrap: 'wrap', gap: 8 } }>
      <Button type="secondary" onClick={ () => setOpen('board') }>Save Your Board</Button>
      <Button type="secondary" onClick={ () => setOpen('note') }>Add a Note</Button>
      <Sheet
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
      </Sheet>
      <Sheet
        visible={ open === 'note' }
        onClose={ close }
        title="Add a note"
        footer={ (
          <>
            <Button type="secondary" size="large" onClick={ close }>Cancel</Button>
            <Button size="large" onClick={ close }>Send</Button>
          </>
        ) }
      >
        <TextField label="Note" placeholder="e.g. the gate code is 4412" />
      </Sheet>
    </div>
  );
};
<SaveYourBoard />
```

```js respawn
import { Button, Sheet, TextField, spawn } from '@nurvus/ui/respawn';

// Two sheets: the first's buttons stack on a narrow phone, the action on top; the second's stay a row.
const board = Sheet({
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
const note = Sheet({
  visible: false,
  mountEl: document.body,
  onClose: () => note.update({ visible: false }),
  title: 'Add a note',
  children: TextField({ label: 'Note', placeholder: 'e.g. the gate code is 4412' }),
  footer: [
    Button({ type: 'secondary', size: 'large', onClick: () => note.update({ visible: false }), children: 'Cancel' }),
    Button({ size: 'large', onClick: () => note.update({ visible: false }), children: 'Send' }),
  ],
});

document.getElementById('app').append(spawn({
  style: { display: 'flex', flexWrap: 'wrap', gap: 8 },
  children: [
    Button({ type: 'secondary', onClick: () => board.update({ visible: true }), children: 'Save Your Board' }),
    Button({ type: 'secondary', onClick: () => note.update({ visible: true }), children: 'Add a Note' }),
  ],
}));
```

### A Line Above the Buttons
`footerNote` is one line above the footer's buttons, under its hairline and 8 from the buttons, small and muted at the end where the action is. Use it when the button's words cannot say all the press will do: a list that both links and removes has a plain Save Changes, and the line says "2 to link, 1 to remove" ([Actions](#/Patterns/Actions), rule 3). It stays in view with the buttons while the rows scroll, which a line at the end of the rows does not. Give your words an `id` and the action `aria-describedby` that id, so a screen reader hears the line with the button. Pass a no-break space when there is nothing to say, so the sheet keeps its height as the line comes and goes. One line: more than that belongs in what scrolls.
```jsx
import React from 'react';
import { Button, Checkbox, Layout, Sheet, PICK_LIST, Tag } from '@nurvus/ui';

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
      <Sheet
        visible={ open }
        onClose={ close }
        title="Linked Notes"
        footerNote={ <span id="sheet-link-change">{ add && remove ? add + ' to link, ' + remove + ' to remove' : '\u00a0' }</span> }
        footer={ (
          <>
            <Button type="secondary" onClick={ close }>Cancel</Button>
            <Button type={ remove && !add ? 'danger' : 'primary' } disabled={ !add && !remove } aria-describedby="sheet-link-change" onClick={ close }>{ words }</Button>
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
      </Sheet>
    </>
  );
};
<LinkNotes />
```

```js respawn
import { Button, Checkbox, Layout, Sheet, PICK_LIST, Tag, spawn } from '@nurvus/ui/respawn';

const NOTES = [
  { id: 'lake', title: 'By the lake', linked: true },
  { id: 'packing', title: 'Packing list', linked: true },
  { id: 'tickets', title: 'Tickets' },
  { id: 'budget', title: 'Budget' },
];
let ticked = ['lake', 'tickets', 'budget'];

const close = () => sheet.update({ visible: false });
const line = spawn({ tag: 'span', id: 'sheet-link-change' });
let action = Button({ type: 'primary', 'aria-describedby': 'sheet-link-change', onClick: close, children: 'Save Changes' });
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
const sheet = Sheet({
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

document.getElementById('app').append(Button({ type: 'secondary', icon: 'link', onClick: () => sheet.update({ visible: true }), children: 'Linked Notes' }));
```

### Beside the Page
`side="right"`: it slides in from the window's right edge, its whole height and at most 25rem wide (the whole width on a narrow screen), for a list to look at beside the page, such as a desk's notifications. Its Close sits beside its title, as on every sheet; Esc and a click on the page behind close it too, and focus goes back to the button that opened it.

**The room under it scrolls.** The 16 under a sheet's content (the same as at its sides: a frame is the same on every side), and the phone's inset under its home bar, are inside what scrolls, so rows run to the sheet's foot as it scrolls and the last one comes up clear of it. Nothing sits under what scrolls but a footer. Kept outside what scrolls, it would stop a tall sheet's rows above its foot, cut. From the side, 16, as its other edges.
**Its sizes are data.** Every size of a sheet, and which Button its Close is, live in one file, `src/components/Sheet/metrics.json` (it ships in the package): 8 above the handle, 16 at the sides, 16 from the handle to the head, 16 from the head to what the sheet holds (as under a Modal's head), 16 under the content; with a footer, 16 over its buttons, 12 between them and 16 under them, as at its sides. The web Sheet's styles, the Respawn Sheet and `@nurvus/native`'s Sheet all read that file, so they cannot drift. An app that draws its own sheet copies the file by machine and reads the same numbers.

**The Close is the Sheet's.** Every sheet with a title draws its own Close beside it (a ghost, muted, medium Button with the close icon, named "Close"), and calls `onClose`. Never add a second Close at the foot of a sheet that only shows something: the one beside the title is the way out. A footer is for a task's buttons (Cancel, then the action).

**On a phone a window keeps 16.** A sheet's sides, the room under its content and round its footer are 16 at every width. A sheet on a phone runs from one edge of the screen to the other, so its sides are all that stand between the glass and its rows: at 8 the rows met the screen's rounded corners. The page behind keeps 16 at its sides too, so a sheet's content lines up with the page it rose over. Cards inside the page take 8 on a phone; a window does not ([Spacing → On a Phone](#/Foundations/Spacing)). In `metrics.json` a name alone is a phone's number (`paddingX`) and its `Wide` twin (`paddingXWide`) holds from `wideFrom` up; today the two are the same.

**Its × ends where the content ends.** The eye lines up the drawing, not its box: the Close is a 20px icon in a 40px square, so left alone its × would end 14px short of the sheet's content edge, where the line under the head and the right end of every row end. So the Close is flush at the end ([Button → Flush](#/Components/Button)): it is pulled out by that room, and the drawn × ends on the same edge as the line and the rows. Its square and its 44 to a finger stay as they are, the title does not move, and the square keeps at least 1.83 from the sheet's edge, its focus ring drawn inside it. An app that draws its own sheet reads `close.flush` from `metrics.json`.

**Its title is 18, and its head is the title's line.** A window's title is Title level 3: 18 on a 24 line, semibold, a [Modal](#/Components/Modal)'s too. It stands beside the Close, whose × is drawn 10 wide; at the title role's 22 the two did not read as one row. The head is as tall as the title's line (24), not as the Close's 40 square: the square reaches 8 over the row and 8 under it, as it already reaches past the row's end. So no room is added between the handle's 16 and the title, or under it. A title of two lines makes the head taller, and the Close stays beside the first line. In `metrics.json`: `titleSize`, `titleLine`, `headHeight`, `closeOverhang`.

**A line where it is cut.** Once what a sheet holds has scrolled, a hairline under its head marks where its rows are cut: right on the cut, with no space under it, 16 in from each side as a row's own hairline. Rows that slide under a title with no edge look as if they run into it; the line says the title stays and the rows go under. Back at the top it goes, and nothing moves: its room is always there. It fades in and out in 0.15s, and at once when the device asks for less motion. Every sheet does it, bottom or beside the page; one that holds too little to scroll never shows it. Its footer's hairline is always there. It is one rule for every window that scrolls under a head: a [Modal](#/Components/Modal) does the same. Scroll the list below.

**A notice's row.** What it is about comes first, small and muted, as a mail list puts the sender first, so a list read down its first lines finds a thing by name; when it happened sits at the right of that line. Then what happened, in `semibold` while it is unread (`medium` once read), then up to two lines of detail. An unread one has a dot before the row, in the accent, where Mail and Messages put it, and its name for a screen reader ends "Unread". A notice about nothing in particular starts with what happened. Opening a row marks it read and goes where it points.
```jsx
import React from 'react';
import { Button, Sheet, Text } from '@nurvus/ui';

const NOTICES = [
  { about: 'Method Juice install', time: '2m ago', title: 'Dana Ruiz sent the photos', body: 'They are ready to approve.', unread: true },
  { about: 'Blade sign, 7 Water St', time: '1h ago', title: 'Kamil accepted the run', body: 'Due Friday.', unread: true },
  { about: 'Pylon sign', time: 'Yesterday', title: 'A message from Kamil', body: '“Gate code is 4471, the lot is round the back.”', unread: false },
  { about: 'Channel letters, Northtown Mall', time: 'Yesterday', title: 'Your client approved the photos', body: 'Lee Park approved all 12.', unread: false },
  { about: 'Menu board, Hamilton St', time: 'Mon', title: 'Dana Ruiz sent the photos', body: 'They are ready to approve.', unread: false },
  { about: 'Vehicle graphics, van 12', time: 'Mon', title: 'Your client left a comment', body: '“Can we see the passenger side too?”', unread: false },
  { about: 'Window graphics, library', time: 'Sun', title: 'Kamil accepted the run', body: 'Due next Tuesday.', unread: false },
  { about: 'Monument sign, Valley', time: 'Sat', title: 'A message from Dana Ruiz', body: '“Sent the wide shot. The light is better after four.”', unread: false },
  { about: 'ADA signs, 2nd floor', time: 'Fri', title: 'Your client opened the photos', body: 'Someone with the client link opened them.', unread: false },
];

const Notice = ({ about, time, title, body, unread }) => (
  <div style={ { display: 'flex', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--nv-border)' } }>
    <span aria-hidden="true" style={ { width: 8, height: 8, marginTop: 6, flex: 'none', borderRadius: 4, background: unread ? 'var(--nv-accent)' : 'transparent' } } />
    <div style={ { flex: 1, minWidth: 0, display: 'grid', gap: 2 } }>
      <div style={ { display: 'flex', alignItems: 'baseline', gap: 8 } }>
        <Text variant="caption" tone="muted" weight="semibold" style={ { flex: 1 } }>{ about }</Text>
        <Text variant="caption" tone="subtle">{ time }</Text>
      </div>
      <Text as="p" variant="body" weight={ unread ? 'semibold' : 'medium' }>{ title }</Text>
      <Text as="p" variant="caption" tone={ unread ? 'default' : 'muted' }>{ body }</Text>
    </div>
  </div>
);

const Notifications = () => {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button type="secondary" icon="bell" onClick={ () => setOpen(true) }>Notifications</Button>
      <Sheet visible={ open } onClose={ () => setOpen(false) } side="right" title="Notifications">
        <div>
          { NOTICES.map((n) => <Notice key={ n.about } { ...n } />) }
        </div>
      </Sheet>
    </>
  );
};
<Notifications />
```

```js respawn
import { Button, Sheet, Text, spawn } from '@nurvus/ui/respawn';

const NOTICES = [
  { about: 'Method Juice install', time: '2m ago', title: 'Dana Ruiz sent the photos', body: 'They are ready to approve.', unread: true },
  { about: 'Blade sign, 7 Water St', time: '1h ago', title: 'Kamil accepted the run', body: 'Due Friday.', unread: true },
  { about: 'Pylon sign', time: 'Yesterday', title: 'A message from Kamil', body: '“Gate code is 4471, the lot is round the back.”', unread: false },
  { about: 'Channel letters, Northtown Mall', time: 'Yesterday', title: 'Your client approved the photos', body: 'Lee Park approved all 12.', unread: false },
  { about: 'Menu board, Hamilton St', time: 'Mon', title: 'Dana Ruiz sent the photos', body: 'They are ready to approve.', unread: false },
  { about: 'Vehicle graphics, van 12', time: 'Mon', title: 'Your client left a comment', body: '“Can we see the passenger side too?”', unread: false },
  { about: 'Window graphics, library', time: 'Sun', title: 'Kamil accepted the run', body: 'Due next Tuesday.', unread: false },
  { about: 'Monument sign, Valley', time: 'Sat', title: 'A message from Dana Ruiz', body: '“Sent the wide shot. The light is better after four.”', unread: false },
  { about: 'ADA signs, 2nd floor', time: 'Fri', title: 'Your client opened the photos', body: 'Someone with the client link opened them.', unread: false },
];

const Notice = ({ about, time, title, body, unread }) => spawn({
  tag: 'div',
  style: { display: 'flex', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--nv-border)' },
  children: [
    spawn({ tag: 'span', 'aria-hidden': 'true', style: { width: 8, height: 8, marginTop: 6, flex: 'none', borderRadius: 4, background: unread ? 'var(--nv-accent)' : 'transparent' } }),
    spawn({
      tag: 'div',
      style: { flex: 1, minWidth: 0, display: 'grid', gap: 2 },
      children: [
        spawn({
          tag: 'div',
          style: { display: 'flex', alignItems: 'baseline', gap: 8 },
          children: [
            Text({ variant: 'caption', tone: 'muted', weight: 'semibold', style: { flex: 1 }, children: about }),
            Text({ variant: 'caption', tone: 'subtle', children: time }),
          ],
        }),
        Text({ as: 'p', variant: 'body', weight: unread ? 'semibold' : 'medium', children: title }),
        Text({ as: 'p', variant: 'caption', tone: unread ? 'default' : 'muted', children: body }),
      ],
    }),
  ],
});

// Mounted on the page's body, closed; update({ visible }) slides it in from the right.
const sheet = Sheet({
  visible: false,
  mountEl: document.body,
  onClose: () => sheet.update({ visible: false }),
  side: 'right',
  title: 'Notifications',
  children: spawn({ tag: 'div', children: NOTICES.map((n) => Notice(n)) }),
});

document.getElementById('app').append(Button({ type: 'secondary', icon: 'bell', onClick: () => sheet.update({ visible: true }), children: 'Notifications' }));
```

### A List of Actions

`variant="action"`: a short list. With no title, give it a `label`: a sheet needs one or the other, so a screen reader can say what opened. A sheet from the foot with no title draws no heading row and no Close (an empty row with only a Close would take a line from a short list), so end the list with a way out people can see: a Close or a Cancel row. It still closes by Esc, a click on the page behind it and a swipe down. A side sheet keeps its Close with or without a title.

```jsx
import React from 'react';
import { Button, Layout, Sheet } from '@nurvus/ui';

const More = () => {
  const [open, setOpen] = React.useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button type="secondary" icon="more-horizontal" onClick={ () => setOpen(true) }>More</Button>
      <Sheet visible={ open } onClose={ close } variant="action" label="Run actions">
        <Layout display="flex" flexDirection="column" itemSpacing={ 8 }>
          <Button type="secondary" icon="share" onClick={ close }>Share the Run</Button>
          <Button type="secondary" icon="edit" onClick={ close }>Edit the Run</Button>
          <Button type="secondary" icon="delete" onClick={ close }>Cancel the Run</Button>
          <Button type="ghost" onClick={ close }>Close</Button>
        </Layout>
      </Sheet>
    </>
  );
};
<More />
```

```js respawn
import { Button, Layout, Sheet } from '@nurvus/ui/respawn';

// Mounted on the page's body, closed; update({ visible }) slides it in and out.
const close = () => sheet.update({ visible: false });
const sheet = Sheet({
  visible: false,
  mountEl: document.body,
  onClose: close,
  variant: 'action',
  label: 'Run actions',
  children: Layout({
    display: 'flex',
    flexDirection: 'column',
    itemSpacing: 8,
    children: [
      Button({ type: 'secondary', icon: 'share', onClick: close, children: 'Share the Run' }),
      Button({ type: 'secondary', icon: 'edit', onClick: close, children: 'Edit the Run' }),
      Button({ type: 'secondary', icon: 'delete', onClick: close, children: 'Cancel the Run' }),
      Button({ type: 'ghost', onClick: close, children: 'Close' }),
    ],
  }),
});

document.getElementById('app').append(Button({ type: 'secondary', icon: 'more-horizontal', onClick: () => sheet.update({ visible: true }), children: 'More' }));
```

### Swipe Down to Close
A sheet at the foot follows a finger dragged down from its handle or its title, and from what it holds once that is scrolled to its top, so scrolling back up a long list never closes it. Let go past a quarter of its height or 96 px, whichever is less, or flick it down, and it slides away and calls `onClose`, as Esc and a press on the dimmed page do; short of that it settles back, in the 0.3 s it rises in. It starts after 8 px down, so a tap, a sideways move or a scroll is left alone. Pulled up, it gives a fifth of the pull and at most 8 px: it never grows. The dimmed page lightens as it goes down. A mouse drags it by its handle or title only: in what it holds, a mouse selects text. What drags by itself is left alone: a slider, a text box, and anything you mark with `data-own-drag` (a canvas that is drawn on, a row moved by its grip), so a line drawn downward never closes the sheet. In `@nurvus/native`, spread `sheetOwnDrag` on that View for the same. The numbers are in `src/styles/motion.json` (`sheet`), the one copy the web, Respawn and React Native read.

Every sheet at the foot does it, with no prop to turn on: every phone's sheet does (iPhone's, Android's), and a handle that can't be dragged is a promise the sheet breaks. Under a mouse the handle says so before it is taken: the pointer becomes an open grip and the bar darkens a step; held, the bar is the text color and the grip closes at once, before the sheet has moved. The bar is 48 by 4, too thin to point at, so the place that answers is 72 by 28 around it. A swipe calls the same `onClose` that Esc and the dimmed page already call, so there is nothing new to handle: an app that must ask first ("Discard your changes?") leaves `visible` as it is there, and the sheet settles back. A sheet beside the page (`side="right"`) doesn't move. With less motion asked for, it still follows the finger, then jumps back or away. The keyboard and screen readers close it as before: Esc, or a button in it. Try it below with a finger (or the mouse on its title), and scroll the list first.
```jsx
import React from 'react';
import { Button, Checkbox, Layout, Sheet } from '@nurvus/ui';

const ITEMS = ['Oat milk', 'Sourdough', 'Spinach', 'Lemons', 'Tomatoes', 'Coffee beans', 'Eggs', 'Butter', 'Rice', 'Chickpeas', 'Basil', 'Garlic', 'Onions', 'Apples', 'Yogurt', 'Honey', 'Oats', 'Pasta', 'Olive oil', 'Bananas'];

const Groceries = () => {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button type="secondary" onClick={ () => setOpen(true) }>Open Groceries</Button>
      <Sheet visible={ open } onClose={ () => setOpen(false) } title="Groceries">
        <Layout display="flex" flexDirection="column" itemSpacing={ 12 }>
          { ITEMS.map((item) => <Checkbox key={ item } label={ item } />) }
        </Layout>
      </Sheet>
    </>
  );
};
<Groceries />
```

```js respawn
import { Button, Checkbox, Layout, Sheet } from '@nurvus/ui/respawn';

const ITEMS = ['Oat milk', 'Sourdough', 'Spinach', 'Lemons', 'Tomatoes', 'Coffee beans', 'Eggs', 'Butter', 'Rice', 'Chickpeas', 'Basil', 'Garlic', 'Onions', 'Apples', 'Yogurt', 'Honey', 'Oats', 'Pasta', 'Olive oil', 'Bananas'];

// Mounted on the page's body, closed; a swipe down calls onClose, as Esc and the dimmed page do.
const sheet = Sheet({
  visible: false,
  mountEl: document.body,
  onClose: () => sheet.update({ visible: false }),
  title: 'Groceries',
  children: Layout({ display: 'flex', flexDirection: 'column', itemSpacing: 12, children: ITEMS.map((item) => Checkbox({ label: item })) }),
});

document.getElementById('app').append(Button({ type: 'secondary', onClick: () => sheet.update({ visible: true }), children: 'Open Groceries' }));
```

### One Window, a New Thing in It
`contentKey` says which thing the sheet is showing, as a [Modal](#/Components/Modal)'s does. Change it while the sheet is open, with the new title, content and footer, and the sheet swaps one for the other: what it held slides out one way as it fades, the new slides in from the other, and the sheet goes from the old height to the new, in 0.25s. The dimmed page behind does not change, and the sheet never drops away to rise again. `swapFrom="start"` brings the new content in from the other side, for going back. For moving between things of one kind (a linked note, the next photo's details), not for a different kind of thing, which is a sheet of its own. The keyboard goes to the sheet and a screen reader hears the new title; Esc, Close and a swipe down work mid-swap. With less motion asked for, or `swap="none"`, the new content is there at once.
```jsx
import React from 'react';
import { Button, Layout, Sheet, Text } from '@nurvus/ui';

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
      <Sheet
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
      </Sheet>
    </>
  );
}

<LinkedNotes />
```

```js respawn
import { Button, Layout, Sheet, Text } from '@nurvus/ui/respawn';

const NOTES = [
  { id: 'trip', title: 'Trip in March', text: 'Book the train before the 12th. Window seats.', links: ['lake', 'list'] },
  { id: 'lake', title: 'By the lake', text: 'Swim before breakfast. Bring the red canoe, ask Dana about the cabin, charge the camera, leave by nine and pick up bread on the way. Call when we arrive.', links: ['trip'] },
  { id: 'list', title: 'Packing list', text: 'Boots. A good umbrella.', links: ['trip', 'lake'] },
];
const byId = (id) => NOTES.find((n) => n.id === id);

// The notes opened, in order: the last one is showing.
let trail = ['trip'];
const close = () => sheet.update({ visible: false });
// What the sheet holds for the note showing: a new contentKey swaps it in, from the side asked for.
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
          children: note.links.map((id) => Button({ type: 'secondary', size: 'small', icon: 'link', children: byId(id).title, onClick: () => { trail = [...trail, id]; sheet.update(content('end')); } })),
        }),
      ],
    }),
    footer: [
      trail.length > 1 ? Button({ type: 'secondary', children: 'Back', onClick: () => { trail = trail.slice(0, -1); sheet.update(content('start')); } }) : null,
      Button({ children: 'Done', onClick: close }),
    ],
  };
};
const sheet = Sheet({ mountEl: document.body, onClose: close, ...content('end') });

document.getElementById('app').append(Button({
  type: 'secondary',
  children: 'Open a Note',
  onClick: () => { trail = ['trip']; sheet.update(content('end')); sheet.update({ visible: true }); },
}));
```
