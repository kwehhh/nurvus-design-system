**Under the pointer** the trigger takes the hover surface and its edge darkens to the muted text colour, as a [TextField](#/Components/TextField)'s edge does, so the two read alike in a form. A disabled Select doesn't change.

**The chevron is the wings**, as every chevron that opens something ([Motion](#/Foundations/Motion)): ⌄ while the list is closed, ⌃ while it is open, its two bars turning past each other in 0.3s. With reduced motion it jumps.

**Where you are in the list.** The option under the pointer takes the hover surface. The option the keys moved to takes it too, and a 2px ring in the accent inside the row, since focus itself stays on the button. The ring follows the row's corners; a bar down a rounded row's side would bend round them.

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

### Collisions
The list stays inside the window, by the rules every floating part keeps ([How Floating Parts Are Placed](#/Patterns/Grow%20from%20the%20button#floating-parts)), and they need no prop:

- **Shift.** Where it would pass the left or right side of the window, it moves along until it ends 8 inside. A list wider than the window is kept to the window's width less 8 at each side, and an option that does not fit on one line goes onto a second: every word of a choice shows, since it is read before it is picked.
- **Flip.** Where under the button has no room for it, 8 from the foot of the window, and above has more, it opens above the button, 4 from it.
- **Room.** Where it is taller than the side it took, it is cut to that side's room, never under 120, and scrolls as a long list does.

A closed list takes no room, so a field at the window's right edge does not make the page wider than the window.

It is placed each time it opens, before it shows, and again while it is open in any frame its button has moved: the window changes size, the page (or a box its button is in) scrolls, so a list that opened under its button goes above it once the button nears the foot of the window. Press the button to put four selects at the sides of the window, two under the header and two at the foot, then open each. On a phone the third option is wider than the window, and takes two lines.
```jsx
import { Button, Layout, Select } from '@nurvus/ui';

const Demo = () => {
  const [sides, setSides] = React.useState(false);
  const at = (place) => (sides ? { position: 'fixed', zIndex: 1200, ...place } : undefined);
  const options = [
    { value: 'none', label: 'Does not repeat' },
    { value: 'daily', label: 'Every day' },
    { value: 'weekdays', label: 'Every weekday, Monday to Friday, but not on a public holiday' },
    { value: 'weekly', label: 'Every week' },
    { value: 'monthly', label: 'Every month' },
  ];
  return (
    <Layout display="flex" itemSpacing={ 16 } style={ { flexWrap: 'wrap' } }>
      <Button size="small" type="secondary" onClick={ () => setSides(!sides) }>
        { sides ? 'Put them back' : 'Put them at the sides' }
      </Button>
      <span style={ at({ top: 72, left: 8 }) }>
        <Select id="edge-select-1" label="Left side" placeholder="Left Side" align="end" options={ options } />
      </span>
      <span style={ at({ top: 72, right: 8 }) }>
        <Select id="edge-select-2" label="Right side" placeholder="Right Side" options={ options } />
      </span>
      <span style={ at({ bottom: 8, left: 8 }) }>
        <Select id="edge-select-3" label="Bottom left" placeholder="Bottom Left" align="end" options={ options } />
      </span>
      <span style={ at({ bottom: 8, right: 8 }) }>
        <Select id="edge-select-4" label="Bottom right" placeholder="Bottom Right" options={ options } />
      </span>
    </Layout>
  );
};

<Demo />
```

```js respawn
import { Button, Layout, Select, spawn } from '@nurvus/ui/respawn';

// Each select sits in a span: fixed at a side of the window while they are out, in the row otherwise.
const places = [{ top: 72, left: 8 }, { top: 72, right: 8 }, { bottom: 8, left: 8 }, { bottom: 8, right: 8 }];
const selects = [
  ['edge-select-1', 'Left side', 'Left Side', 'end'],
  ['edge-select-2', 'Right side', 'Right Side', 'start'],
  ['edge-select-3', 'Bottom left', 'Bottom Left', 'end'],
  ['edge-select-4', 'Bottom right', 'Bottom Right', 'start'],
];
const spans = selects.map(([id, label, placeholder, align]) => spawn({
  tag: 'span',
  children: Select({
    id,
    label,
    placeholder,
    align,
    options: [
      { value: 'none', label: 'Does not repeat' },
      { value: 'daily', label: 'Every day' },
      { value: 'weekdays', label: 'Every weekday, Monday to Friday, but not on a public holiday' },
      { value: 'weekly', label: 'Every week' },
      { value: 'monthly', label: 'Every month' },
    ],
  }),
}));

let sides = false;
let toggle = Button({ size: 'small', type: 'secondary', onClick: move, children: 'Put them at the sides' });
function move() {
  sides = !sides;
  spans.forEach((span, i) => {
    span.removeAttribute('style');
    if (sides) Object.assign(span.style, { position: 'fixed', zIndex: 1200 }, Object.fromEntries(Object.entries(places[i]).map(([side, px]) => [side, `${px}px`])));
  });
  toggle = toggle.update({ children: sides ? 'Put them back' : 'Put them at the sides' });
}

document.getElementById('app').append(Layout({
  display: 'flex',
  itemSpacing: 16,
  style: { flexWrap: 'wrap' },
  children: [toggle, ...spans],
}));
```

The window is what it is kept inside: a box that clips what passes it (`overflow: hidden`) still clips a list, so give such a box the room. While the page scrolls it stays with its button, and takes the side that has the room.
