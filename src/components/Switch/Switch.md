<!-- lede: On or off, at once: a setting that takes effect the moment it is switched. -->

### On or Off, at Once
For a setting that takes effect the moment it is switched ("Show the grid", "Email me when a run ends"): nothing to save, and the page already shows the result. Built as a [Checkbox](#/Components/Checkbox) is, with a switch where the box stands: the words are part of the target, and a `hint` sits under them. Space and Enter switch it from the keyboard, and Enter never sends the form it is in. Screen readers say "switch" and "on" or "off"; with a `hint` they hear the label as the name and the hint once, as the description.
```jsx
import React from 'react';
import { Layout, Switch } from '@nurvus/ui';

const Settings = () => {
  const [grid, setGrid] = React.useState(true);
  const [email, setEmail] = React.useState(false);
  return (
    <Layout display="flex" flexDirection="column" itemSpacing={ 8 }>
      <Switch label="Show the grid" checked={ grid } onChange={ setGrid } />
      <Switch label="Email me when a run ends" hint="Sent to the address on your account." checked={ email } onChange={ setEmail } />
      <Switch label="Can't change this one" checked disabled readOnly />
      <Switch label="Nor this one" disabled />
    </Layout>
  );
};
<Settings />
```

```js respawn
import { Layout, Switch } from '@nurvus/ui/respawn';

// A switch keeps its own state; onChange(checked) tells the app.
let grid = true;
let email = false;
document.getElementById('app').append(Layout({
  display: 'flex',
  flexDirection: 'column',
  itemSpacing: 8,
  children: [
    Switch({ label: 'Show the grid', checked: grid, onChange: (on) => { grid = on; } }),
    Switch({ label: 'Email me when a run ends', hint: 'Sent to the address on your account.', checked: email, onChange: (on) => { email = on; } }),
    Switch({ label: "Can't change this one", checked: true, disabled: true, readOnly: true }),
    Switch({ label: 'Nor this one', disabled: true }),
  ],
}));
```

### A Switch or a Checkbox
- **A Switch takes effect at once.** Switching it is the whole action: the grid shows, the alerts stop. It reads as a light switch does, so people expect no second step.
- **A Checkbox is part of something that is saved.** It is an answer on a form ("I agree", "Email me a copy") that counts only when the form is sent with a button.
- **So never a Switch above a Save button.** A switch that waits for Save looks done when it is not, and people leave the page with the change unsaved. In a form, use a Checkbox.
- **Its label names the thing, not the action.** "Show the grid", not "Turn the grid on": the switch already says on or off, and the words must read true in both states.

Below, the same setting both ways: the switch changes the picture as it moves, the checkbox waits for its button.
```jsx
import React from 'react';
import { Button, Checkbox, Layout, Panel, Switch, Text } from '@nurvus/ui';

const BothWays = () => {
  const [live, setLive] = React.useState(false);
  const [ticked, setTicked] = React.useState(false);
  const [saved, setSaved] = React.useState(false);
  return (
    <Layout display="flex" flexDirection="column" itemSpacing={ 16 }>
      <Panel title="At Once">
        <Layout display="flex" flexDirection="column" itemSpacing={ 8 }>
          <Switch label="Show the grid" checked={ live } onChange={ setLive } />
          <Text tone="muted">{ live ? 'The grid is showing' : 'The grid is hidden' }</Text>
        </Layout>
      </Panel>
      <Panel title="When Saved">
        <Layout display="flex" flexDirection="column" itemSpacing={ 8 }>
          <Checkbox label="Show the grid" checked={ ticked } onChange={ setTicked } />
          <Text tone="muted">{ saved ? 'The grid is showing' : 'The grid is hidden' }</Text>
          <div><Button size="small" onClick={ () => setSaved(ticked) }>Save</Button></div>
        </Layout>
      </Panel>
    </Layout>
  );
};
<BothWays />
```

```js respawn
import { Button, Checkbox, Layout, Panel, Switch, Text, spawn } from '@nurvus/ui/respawn';

const words = (on) => (on ? 'The grid is showing' : 'The grid is hidden');
const column = (children) => Layout({ display: 'flex', flexDirection: 'column', itemSpacing: 8, children });

// At once: the switch's own change is the action.
const liveSaid = Text({ tone: 'muted', children: words(false) });
const live = Switch({ label: 'Show the grid', onChange: (on) => { liveSaid.textContent = words(on); } });

// When saved: the checkbox only holds the answer until Save is pressed.
let ticked = false;
const savedSaid = Text({ tone: 'muted', children: words(false) });
const box = Checkbox({ label: 'Show the grid', onChange: (on) => { ticked = on; } });
const save = Button({ size: 'small', children: 'Save', onClick: () => { savedSaid.textContent = words(ticked); } });

document.getElementById('app').append(Layout({
  display: 'flex',
  flexDirection: 'column',
  itemSpacing: 16,
  children: [
    Panel({ title: 'At Once', children: column([live, liveSaid]) }),
    Panel({ title: 'When Saved', children: column([box, savedSaid, spawn({ children: save })]) }),
  ],
}));
```

### The Switch Alone
`hideLabel` draws the switch with no words, for a row that already says what it switches: a table's row, a list of settings with the name at the start of the line. The `label` is still needed: it is the switch's name to a screen reader.
```jsx
import React from 'react';
import { Layout, Switch, Text } from '@nurvus/ui';

const Row = ({ name }) => {
  const [on, setOn] = React.useState(name === 'Photos');
  return (
    <Layout display="flex" alignItems="center" justifyContent="space-between" style={ { maxWidth: 280 } }>
      <Text>{ name }</Text>
      <Switch label={ `Back up ${name}` } hideLabel checked={ on } onChange={ setOn } />
    </Layout>
  );
};
<Layout display="flex" flexDirection="column" itemSpacing={ 8 }>
  <Row name="Photos" />
  <Row name="Notes" />
</Layout>
```

```js respawn
import { Layout, Switch, Text } from '@nurvus/ui/respawn';

// The row's own words are seen; the label names the switch to a screen reader.
const row = (name) => Layout({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  style: { maxWidth: '280px' },
  children: [Text({ children: name }), Switch({ label: `Back up ${name}`, hideLabel: true, checked: name === 'Photos' })],
});
document.getElementById('app').append(Layout({
  display: 'flex',
  flexDirection: 'column',
  itemSpacing: 8,
  children: [row('Photos'), row('Notes')],
}));
```

### Sizes
One size, from `src/components/Switch/metrics.json` (`@nurvus/ui/metrics/switch.json`): a track 32 wide and 20 tall, as tall as the label's line (a large Checkbox's box), so a Switch and a Checkbox line up in one column; a 12 thumb, 4 inside the track, that slides 12 in 0.15s. The words are 8 from the switch, the hint 4 under the label. On a touch screen the row is 44 tall. When the device asks for less motion, nothing slides: on and off change at once.

Off, the track is the strong border's colour and the thumb the page's; on, the accent's fill and the thumb in the colour made for words on it. Every theme holds both pairs to 3:1 when it is built, so a switch reads on or off without its colour: the thumb's side says it.
