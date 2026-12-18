### With a Hint
For a yes or no that takes effect when the form is sent ("I agree", "Email me a copy"). For something that takes effect at once, a switch is clearer; for one choice from a few, a [ButtonGroup](#/Components/ButtonGroup) or a [Select](#/Components/Select).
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
