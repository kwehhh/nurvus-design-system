**Rules.** Every field has a label, even when it is hidden (`hideLabel`, for a search box whose icon says it). A hint says what to type before anyone gets it wrong; an error says what is wrong and how to fix it, in words ("Enter a 5-digit ZIP code", not "Invalid"). Match the button beside it: a field next to a `medium` Button is `medium`.

On a phone the text is 16px whatever the size, or iOS zooms the page in when the field takes focus.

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
