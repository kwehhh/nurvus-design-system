**Rules.** Every field has a label, even when it is hidden (`hideLabel`, for a search box whose icon says it). A hint says what to type before anyone gets it wrong; an error says what is wrong and how to fix it, in words ("Enter a 5-digit ZIP code", not "Invalid"). Match the button beside it: a field next to a `medium` Button is `medium`.

On a phone the text is 16px whatever the size, or iOS zooms the page in when the field takes focus.

A read-only field (`readOnly`) holds a value to read or copy, not to change: a link to send, an id. It takes the surface fill; its text keeps its full color and can be selected, which a disabled field's can't. To copy it, put the copy button inside it (`action`, the `copy` icon) rather than a Copy button beside it, and say it worked: the icon turns to a check and its name to Copied, for two seconds.

### Sizes, and a Hint
```jsx
import { Layout, TextField } from '@nurvus/ui';

<Layout display="flex" flexDirection="column" itemSpacing={ 16 } style={ { maxWidth: 360 } }>
  <TextField size="small" label="Small (32)" placeholder="Beside a small button" />
  <TextField label="Medium (40, the default)" placeholder="name@company.com" icon="mail" type="email" hint="We send the photos here when they are in." />
  <TextField size="large" label="Large (48)" placeholder="On a phone's main form" />
</Layout>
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
