**Under the pointer** the trigger takes the hover surface and its edge darkens to the muted text colour, as a [TextField](#/Components/TextField)'s edge does, so the two read alike in a form. A disabled Select doesn't change.

### Picking with the Keys
Click it, or Tab to it and use the keys: ↓ ↑ open the list and move, Home and End jump, typing finds an option by its first letters, Enter or Space picks, Esc closes.
```jsx
import { Layout, Select, Text } from '@nurvus/ui';

const Region = () => {
  const [region, setRegion] = React.useState('eu-west');
  return (
    <Layout display="flex" alignItems="center" itemSpacing={ 12 }>
      <Select
        id="region"
        label="Region"
        value={ region }
        onChange={ setRegion }
        options={ [
          { value: 'us-east', label: 'US East', description: 'Virginia' },
          { value: 'us-west', label: 'US West', description: 'Oregon' },
          { value: 'eu-west', label: 'EU West', description: 'Ireland' },
          { value: 'ap-south', label: 'Asia Pacific', description: 'Mumbai', disabled: true },
        ] }
      />
      <Text tone="muted">Deploying to { region }</Text>
    </Layout>
  );
};
<Region />
```

```js respawn
import { Layout, Select, Text } from '@nurvus/ui/respawn';

// The Select keeps the picked value itself; onChange(value) changes the line beside it.
const note = Text({ tone: 'muted', children: 'Deploying to eu-west' });
document.getElementById('app').append(Layout({
  display: 'flex',
  alignItems: 'center',
  itemSpacing: 12,
  children: [
    Select({
      id: 'region',
      label: 'Region',
      value: 'eu-west',
      onChange: (region) => note.update({ children: `Deploying to ${region}` }),
      options: [
        { value: 'us-east', label: 'US East', description: 'Virginia' },
        { value: 'us-west', label: 'US West', description: 'Oregon' },
        { value: 'eu-west', label: 'EU West', description: 'Ireland' },
        { value: 'ap-south', label: 'Asia Pacific', description: 'Mumbai', disabled: true },
      ],
    }),
    note,
  ],
}));
```

### Groups, and Your Own Options
Groups, and options drawn your own way: here a swatch beside each theme, in the theme's own colors. `renderValue` draws the picked one inside the button.
```jsx
import { Select, themes } from '@nurvus/ui';

const Swatch = ({ theme }) => (
  <span style={ { width: 16, height: 16, borderRadius: 4, flex: 'none', background: theme.colors.bg, border: `2px solid ${theme.colors['accent-fill']}` } } />
);

const ThemePicker = () => {
  const [id, setId] = React.useState('tokyo-neon');
  const byId = (value) => themes.find((t) => t.id === value);
  return (
    <Select
      id="theme-example"
      label="Theme"
      value={ id }
      onChange={ setId }
      options={ themes.map((t) => ({ value: t.id, label: t.name, description: t.keywords, group: t.mode === 'light' ? 'Light' : 'Dark' })) }
      renderValue={ (option) => <><Swatch theme={ byId(option.value) } />{ option.label }</> }
      renderOption={ (option) => (
        <>
          <Swatch theme={ byId(option.value) } />
          <span className="select-option-text">
            <span>{ option.label }</span>
            <span className="select-option-description">{ option.description }</span>
          </span>
        </>
      ) }
    />
  );
};
<ThemePicker />
```

```js respawn
import { Select, spawn, themes } from '@nurvus/ui/respawn';

const Swatch = ({ theme }) => spawn({
  tag: 'span',
  style: { width: 16, height: 16, borderRadius: 4, flex: 'none', background: theme.colors.bg, border: `2px solid ${theme.colors['accent-fill']}` },
});
const byId = (value) => themes.find((t) => t.id === value);

// The Select keeps the picked value itself; renderValue and renderOption draw a swatch before the words.
document.getElementById('app').append(Select({
  id: 'theme-example',
  label: 'Theme',
  value: 'tokyo-neon',
  options: themes.map((t) => ({ value: t.id, label: t.name, description: t.keywords, group: t.mode === 'light' ? 'Light' : 'Dark' })),
  renderValue: (option) => [Swatch({ theme: byId(option.value) }), option.label],
  renderOption: (option) => [
    Swatch({ theme: byId(option.value) }),
    spawn({
      tag: 'span',
      className: 'select-option-text',
      children: [spawn({ tag: 'span', children: option.label }), spawn({ tag: 'span', className: 'select-option-description', children: option.description })],
    }),
  ],
}));
```

### Nothing Picked Yet
The placeholder shows until a value is chosen.
```jsx
import { Select } from '@nurvus/ui';

<Select
  id="size"
  label="Size"
  placeholder="Pick a size"
  options={ [{ value: 's', label: 'Small' }, { value: 'm', label: 'Medium' }, { value: 'l', label: 'Large' }] }
/>
```

### In a Row of Fields and Buttons
`size="medium"` makes the Select 40 tall, a medium TextField's, Button's and Dropdown's height, so a toolbar lines up. Left out it is small, 32 tall, a small Button's height.
```jsx
import React from 'react';
import { Button, Layout, Select, TextField } from '@nurvus/ui';

const Toolbar = () => {
  const [period, setPeriod] = React.useState('30');
  return (
    <Layout display="flex" alignItems="center" itemSpacing={ 8 }>
      <TextField label="Search reports" hideLabel icon="search" placeholder="Search reports" />
      <Select
        id="period"
        label="Period"
        size="medium"
        value={ period }
        onChange={ setPeriod }
        options={ [{ value: '7', label: 'Last 7 days' }, { value: '30', label: 'Last 30 days' }, { value: '90', label: 'Last 90 days' }] }
      />
      <Button type="primary">New report</Button>
    </Layout>
  );
};
<Toolbar />
```

```js respawn
import { Button, Layout, Select, TextField } from '@nurvus/ui/respawn';

// A Select keeps its own value; onChange(value) tells the app.
document.getElementById('app').append(Layout({
  display: 'flex',
  alignItems: 'center',
  itemSpacing: 8,
  children: [
    TextField({ label: 'Search reports', hideLabel: true, icon: 'search', placeholder: 'Search reports' }),
    Select({
      id: 'period',
      label: 'Period',
      size: 'medium',
      defaultValue: '30',
      options: [{ value: '7', label: 'Last 7 days' }, { value: '30', label: 'Last 30 days' }, { value: '90', label: 'Last 90 days' }],
    }),
    Button({ type: 'primary', children: 'New report' }),
  ],
}));
```
