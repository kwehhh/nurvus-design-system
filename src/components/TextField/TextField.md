**Rules.** Every field has a label, even when it is hidden (`hideLabel`, for a search box whose icon says it). A hint says what to type before anyone gets it wrong; an error says what is wrong and how to fix it, in words ("Enter a 5-digit ZIP code", not "Invalid"). Match the button beside it: a field next to a `medium` Button is `medium`.

**Say it under the field it is about.** What a field is for, who reads it, or what happens when it changes is the field's hint, not a sentence above it or under the section's heading. The hint is tied to its field (`aria-describedby` on the web, `accessibilityHint` in React Native), so a screen reader says it with the field, and it sits where the eye is while typing. A line above the fields reads as the whole section's, and someone moving from field to field never hears it. One or two short sentences: "The installer reads this. A change is on the job's history."

On a touch screen the text is 16px whatever the size, or iOS zooms the page in when the field takes focus. DateField draws the same box, so it does too; Select is a button, not a field you type in, so nothing zooms.

The sizes are design data, in `@nurvus/ui/metrics/text-field.json` (heights, padding, corners, words, the button inside), so an app that is not on the web (React Native) draws the same box.

A read-only field (`readOnly`) holds a value to read or copy, not to change: a link to send, an id. It takes the surface fill; its text keeps its full color and can be selected, which a disabled field's can't. To copy it, put the copy button inside it (`action`, the `copy` icon) rather than a Copy button beside it, and say it worked: the icon turns to a check and its name to Copied. [CopyField](#/Components/CopyField) is that field made once, so every copy in an app looks and works the same: use it for a link or a code to take away, and a plain read-only TextField only for a value nobody copies.

**An error's icon is 16, beside 12px words.** Icons beside words are drawn to the words' cap height everywhere else; the error line is the exception. At 12 or 14 the alert circle's mark is too small to read as a warning, and the icon is what says "error" to someone who can't tell the red from the text colour, so it keeps the size of the icons inside the field.

**The box answers the pointer.** Under the pointer its edge darkens to the muted text colour, so a field reads as something to press before it is pressed, as a Button's wash does. Focus (the accent ring) and an error (the danger edge) each keep their own edge over it, a disabled field doesn't change, and a touch screen has no hover. [Select](#/Components/Select) and DateField do the same, so a form's boxes stay one look.

The button inside the end (the password's eye, an `action`) answers as a ghost Button does: under the pointer the text's wash at 8%, pressed 14%, its icon in the text colour for both; on a disabled field, neither.

**One focus ring at a time.** With the field focused, its edge turns accent and a second pixel inside makes the ring 2px. With the keyboard on the button inside it (Tab from the field to the clear X, the eye or the copy button), only that button is ringed, and the box goes back to the edge it has at rest: the plain edge, the danger edge on an error, none on a quiet field. A ring says which one control the keys are on; the box's ring round the button's, 1px apart, read as one thick edge and said two things were focused. [CopyField](#/Components/CopyField), DateField and TimeField draw the same box, so they follow it too.

### A Field, and What It Can Carry
What a TextField can be, at a glance: a label, a placeholder and a hint; an icon; an error; a password, with its button inside; several lines; one to read, not change, with its copy button inside ([CopyField](#/Components/CopyField): a read-only TextField and that button, made once); a disabled one. Each has a section below, and so do its sizes, the round shape and a search box.
```jsx
import { CopyField, Layout, TextField } from '@nurvus/ui';

<Layout display="flex" flexDirection="column" itemSpacing={ 16 } style={ { maxWidth: 360 } }>
  <TextField label="Email" type="email" icon="mail" placeholder="name@company.com" hint="We send the photos here when they are in." />
  <TextField label="ZIP code" defaultValue="1460" error="Enter a 5-digit ZIP code, like 14607." />
  <TextField label="Password" type="password" defaultValue="correct horse" autoComplete="current-password" />
  <TextField label="Notes for the installer" multiline placeholder="Gate code, where to park, who to ask for" />
  <CopyField label="Link to this run" value="https://example.com/r/2291" copyLabel="Copy the link" />
  <TextField label="Work order" defaultValue="WO-2291" disabled />
</Layout>
```

### Sizes, and a Hint
```jsx
import { Layout, TextField } from '@nurvus/ui';

<Layout display="flex" flexDirection="column" itemSpacing={ 16 } style={ { maxWidth: 360 } }>
  <TextField size="small" label="Small (32)" placeholder="Beside a small button" />
  <TextField label="Medium (40, the default)" placeholder="name@company.com" icon="mail" type="email" hint="We send the photos here when they are in." />
  <TextField size="large" label="Large (48)" placeholder="On a phone's main form" />
</Layout>
```

### A Hint That Says Who Reads It
```jsx
import { Layout, TextField } from '@nurvus/ui';

<Layout display="flex" flexDirection="column" itemSpacing={ 16 } style={ { maxWidth: 360 } }>
  <TextField label="Brief" multiline defaultValue="Photos of the sign, lit and unlit, from across the street." hint="The installer reads this. A change is on the job's history." />
  <TextField label="Your reference" placeholder="WO-2291" hint="Your own, for your records. Nobody else sees it." />
</Layout>
```

### Round
`shape="round"`: corners of half the height (16, 20, 24), as Button's round shape, and a round button inside. For an app whose look is round, beside round buttons. One line only: a multiline field keeps its corners and sides.

**Its sides are half its height too**, as a round Button's: 16, 20 and 24 (small, medium, large; `paddingXRound` in `metrics.json`), where the default shape keeps 8, 12 and 16, so a round field has 8 more room each side. A field beside a button reads as one row, so their insides match; the button inside the end still sits as far in from the end as from the top. 20 is not a 4px step: it follows the corner.
```jsx
import { Button, Layout, TextField } from '@nurvus/ui';

<Layout display="flex" flexDirection="column" itemSpacing={ 16 } style={ { maxWidth: 420 } }>
  <TextField shape="round" size="small" label="Small (32, corners 16)" placeholder="Beside a small button" />
  <Layout display="flex" alignItems="center" itemSpacing={ 8 }>
    <TextField shape="round" style={ { flex: 1 } } label="Search your notes" hideLabel icon="search" placeholder="Search your notes" defaultValue="Groceries" action={ { icon: 'close', label: 'Clear the search', onClick: () => {} } } />
    <Button shape="round" icon="add">New Note</Button>
  </Layout>
  <TextField shape="round" size="large" label="Large (48, corners 24)" placeholder="On a phone's main form" />
</Layout>
```

```js respawn
import { Button, Layout, TextField } from '@nurvus/ui/respawn';

document.getElementById('app').append(Layout({
  display: 'flex',
  flexDirection: 'column',
  itemSpacing: 16,
  style: { maxWidth: 420 },
  children: [
    TextField({ shape: 'round', size: 'small', label: 'Small (32, corners 16)', placeholder: 'Beside a small button' }),
    Layout({
      display: 'flex',
      alignItems: 'center',
      itemSpacing: 8,
      children: [
        TextField({ shape: 'round', style: { flex: 1 }, label: 'Search your notes', hideLabel: true, icon: 'search', placeholder: 'Search your notes', value: 'Groceries', action: { icon: 'close', label: 'Clear the search', onClick: () => {} } }),
        Button({ shape: 'round', icon: 'add', children: 'New Note' }),
      ],
    }),
    TextField({ shape: 'round', size: 'large', label: 'Large (48, corners 24)', placeholder: "On a phone's main form" }),
  ],
}));
```

### A Search Box
The label hidden, an action to clear it
```jsx
import React from 'react';
import { Button, Layout, TextField } from '@nurvus/ui';

const Search = () => {
  const [q, setQ] = React.useState('Glasgow');
  return (
    <Layout display="flex" alignItems="center" itemSpacing={ 8 } style={ { maxWidth: 520 } }>
      <TextField
        style={ { flex: 1 } }
        label="Search your runs"
        hideLabel
        icon="search"
        placeholder="Search by run, address or person"
        value={ q }
        onChange={ (e) => setQ(e.target.value) }
        action={ q ? { icon: 'close', label: 'Clear the search', onClick: () => setQ('') } : undefined }
      />
      <Button icon="add">Create Run</Button>
    </Layout>
  );
};
<Search />
```

```js respawn
import { Button, Layout, TextField } from '@nurvus/ui/respawn';

// The clear button shows while there are words; it comes and goes with update(), and the typing keeps its place.
let q = 'Glasgow';
const action = () => (q ? { icon: 'close', label: 'Clear the search', onClick: () => set('', true) } : undefined);
const set = (next, focus) => {
  const had = !!q;
  q = next;
  if (had === !!q && !focus) return;
  const input = field.update({ value: q, action: action() }).querySelector('input');
  input.value = q;
  input.focus();
  input.setSelectionRange(q.length, q.length);
};
const field = TextField({
  style: { flex: 1 },
  label: 'Search your runs',
  hideLabel: true,
  icon: 'search',
  placeholder: 'Search by run, address or person',
  value: q,
  onInput: (event) => set(event.target.value),
  action: action(),
});

document.getElementById('app').append(Layout({
  display: 'flex',
  alignItems: 'center',
  itemSpacing: 8,
  style: { maxWidth: 520 },
  children: [field, Button({ icon: 'add', children: 'Create Run' })],
}));
```

### An Error, a Password, and Several Lines
```jsx
import { Layout, TextField } from '@nurvus/ui';

<Layout display="flex" flexDirection="column" itemSpacing={ 16 } style={ { maxWidth: 360 } }>
  <TextField label="ZIP code" defaultValue="1460" error="Enter a 5-digit ZIP code, like 14607." />
  <TextField label="Password" type="password" defaultValue="correct horse" autoComplete="current-password" />
  <TextField label="Notes for the installer" multiline placeholder="Gate code, where to park, who to ask for" />
  <TextField label="Work order" defaultValue="WO-2291" disabled />
</Layout>
```

### A Button on the Label's Line, and Something at the Field's End
`labelAction` is a small text button at the end of the label's line, for the one thing a person may need instead of filling the field: "Forgot password?" beside Password. It sits where the field is named, so it is found before typing, and the field keeps its whole width. One per field, in a few words; it is not drawn with `hideLabel`, which leaves it no line.

`trailing` is something of the app's inside the box at its end, after the words and before the field's own button (`action`): a unit ("mi"), a count of characters, the send button of a message box. In a field of several lines it sits at the foot, where the last line ends, so a message's send button stays by the thumb as the box grows. The field does not name it: a control in it needs its own name. For a single button that acts on the field (clear it, look something up), use `action`, which is sized and placed for you.

```jsx
import { Button, Layout, Text, TextField } from '@nurvus/ui';

<Layout display="flex" flexDirection="column" itemSpacing={ 16 } style={ { maxWidth: 360 } }>
  <TextField label="Password" type="password" autoComplete="current-password" labelAction={ { label: 'Forgot password?', onClick: () => {} } } />
  <TextField label="Search radius" defaultValue="25" trailing={ <Text variant="caption" tone="muted">mi</Text> } />
  <TextField label="Message" hideLabel multiline placeholder="Write a message" trailing={ <Button size="small" icon="arrow-up" aria-label="Send" /> } />
</Layout>
```

### A Link to Copy
Read-only, with the copy button inside it
```jsx
import React from 'react';
import { Layout, TextField } from '@nurvus/ui';

const LinkToCopy = () => {
  const url = 'https://fieldrun.app/r/7Kq2xW9mPd';
  const [copied, setCopied] = React.useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <Layout display="flex" flexDirection="column" itemSpacing={ 16 } style={ { maxWidth: 520 } }>
      <TextField
        label="Client photo page"
        hint="Expires January 7, 2027"
        readOnly
        value={ url }
        action={ copied ? { icon: 'check', label: 'Copied', onClick: copy } : { icon: 'copy', label: 'Copy the link', onClick: copy } }
      />
    </Layout>
  );
};
<LinkToCopy />
```

```js respawn
import { Layout, TextField } from '@nurvus/ui/respawn';

const url = 'https://fieldrun.app/r/7Kq2xW9mPd';
// Copy swaps the button to Copied for 2 seconds.
const copy = () => {
  navigator.clipboard?.writeText(url);
  field.update({ action: { icon: 'check', label: 'Copied', onClick: copy } });
  setTimeout(() => field.update({ action: { icon: 'copy', label: 'Copy the link', onClick: copy } }), 2000);
};
const field = TextField({
  label: 'Client photo page',
  hint: 'Expires January 7, 2027',
  readOnly: true,
  value: url,
  action: { icon: 'copy', label: 'Copy the link', onClick: copy },
});

document.getElementById('app').append(Layout({ display: 'flex', flexDirection: 'column', itemSpacing: 16, style: { maxWidth: 520 }, children: field }));
```

### Quiet: No Box Until It Is Used
For words that are the page's own, edited where they are read: an open note's title and its checklist's rows. `variant="quiet"` draws no box at rest; under the pointer the field's edge shows, and typing in it, its focus ring, as any field's. So there is no box until you point at it or type in it.
```jsx
import { Layout, Panel, TextField } from '@nurvus/ui';

<Panel style={ { maxWidth: 360 } }>
  <Layout display="flex" flexDirection="column" itemSpacing={ 4 }>
    <TextField variant="quiet" label="Title" hideLabel placeholder="Title" defaultValue="Groceries" />
    <TextField variant="quiet" label="Item 1" hideLabel defaultValue="Milk" />
    <TextField variant="quiet" label="Item 2" hideLabel defaultValue="Bread" />
    <TextField variant="quiet" label="New item" hideLabel placeholder="List item" />
  </Layout>
</Panel>
```

- **Nothing moves.** The box keeps its height and padding when it is hidden, so the words sit where they would in a box and don't jump when it shows. So quiet fields of one size line up with each other, their words 12 in (8 small, 16 large): mixing sizes in one column puts their words 4 apart.
- **What is under it shows.** The fill is clear at rest, under the pointer and while typing, so a note's colour runs under its title; only the edge comes and goes. The edge is the control edge (`border-strong`), 3:1 on the theme's page and its cards in every theme; on a colour of the app's, check it: on a see-through yellow in a dark theme it falls to about 2.3:1.
- **On a phone there is no pointer**, so the edge shows only while you type (and a touch screen on the web, which keeps a hover after a tap, does the same).
- **An error keeps its box**, in the danger colour, with its words under it.
- **Only where everything is to edit.** At rest a quiet field doesn't look like a field (WCAG 1.4.11 asks for an edge of 3:1 to see one by), so keep it for a page that is plainly the thing being edited, an open note, where every word is. A form's fields keep their box.

**Why `variant`.** NURVUS names a second look of a part `variant` (Text, SegmentedControl, Sheet); `type` is the `<input>`'s own here (email, password), so a look can't take it as Button's does, and `shape` is the box's corners (`round`), which a quiet field keeps. `default` is the box, as it is for `shape`.
