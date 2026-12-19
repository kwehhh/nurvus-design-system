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

### See-Through
`seeThrough` draws no fill in the box while it is off, so what it sits on shows through: a Panel's grey here (the boxes in the first example hold the page's colour), a coloured note in WordMe.sh. Its edge takes a tenth of the text colour, as the ground meets it directly (border-strong alone is under 3:1 on a Panel in Nether); the tick and the fill once ticked stay as they are. On a ground of your own, check the edge clears 3:1 against it. Left out, the box takes the page's colour, so it reads as a box on any ground. Added for WordMe.sh's list notes (John, 19 Dec 2026: "Stay as is, add an option for see through so that Wordme can use it").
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

