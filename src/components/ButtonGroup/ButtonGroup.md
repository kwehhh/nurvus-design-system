Buttons joined into one row: square where they meet, rounded at the two ends at the buttons' own radius.

### A Filter, with Counts
One choice from a few: the chosen one is `primary` with `aria-pressed`, the rest `secondary`, and each says how many with a [Badge](#/Components/Badge). Readers hear "In progress, 4, toggle button, not pressed".
```jsx
import React from 'react';
import { Badge, Button, ButtonGroup } from '@nurvus/ui';

function Filter() {
  const [shown, setShown] = React.useState('all');
  const options = [['all', 'All', 5], ['active', 'In progress', 4], ['done', 'Done', 1]];
  return (
    <ButtonGroup role="group" aria-label="Filter runs by status">
      { options.map(([value, label, count]) => (
        <Button
          key={ value }
          type={ shown === value ? 'primary' : 'secondary' }
          aria-pressed={ shown === value }
          onClick={ () => setShown(value) }
        >
          { label } <Badge count={ count } />
        </Button>
      )) }
    </ButtonGroup>
  );
}

<Filter />
```

```js respawn
import { Badge, Button, ButtonGroup } from '@nurvus/ui/respawn';

const options = [['all', 'All', 5], ['active', 'In progress', 4], ['done', 'Done', 1]];
let shown = 'all';
// A press marks its button; update() changes each button's look.
const buttons = options.map(([value, label, count]) => Button({
  type: shown === value ? 'primary' : 'secondary',
  'aria-pressed': shown === value,
  onClick: () => {
    shown = value;
    buttons.forEach((button, i) => button.update({ type: shown === options[i][0] ? 'primary' : 'secondary', 'aria-pressed': shown === options[i][0] }));
  },
  children: [label, ' ', Badge({ count })],
}));

document.getElementById('app').append(ButtonGroup({ role: 'group', 'aria-label': 'Filter runs by status', children: buttons }));
```

### On a Tinted Page
On a tinted page (`--nv-bg-alt`), where a grey `secondary` would melt into the page, the choices not taken are `outline`. Where two outline buttons meet they share one hairline.
```jsx
import React from 'react';
import { Button, ButtonGroup } from '@nurvus/ui';

function Range() {
  const [range, setRange] = React.useState('7d');
  const options = [['1d', '24 Hours'], ['7d', '7 Days'], ['30d', '30 Days'], ['all', 'All Time']];
  return (
    <div style={ { padding: 16, background: 'var(--nv-bg-alt)' } }>
      <ButtonGroup role="group" aria-label="Time range">
        { options.map(([value, label]) => (
          <Button key={ value } size="small" type={ range === value ? 'primary' : 'outline' } aria-pressed={ range === value } onClick={ () => setRange(value) }>
            { label }
          </Button>
        )) }
      </ButtonGroup>
    </div>
  );
}

<Range />
```

```js respawn
import { Button, ButtonGroup, spawn } from '@nurvus/ui/respawn';

const options = [['1d', '24 Hours'], ['7d', '7 Days'], ['30d', '30 Days'], ['all', 'All Time']];
let range = '7d';
// A press marks its button; update() changes each button's look.
const buttons = options.map(([value, label]) => Button({
  size: 'small',
  type: range === value ? 'primary' : 'outline',
  'aria-pressed': range === value,
  onClick: () => {
    range = value;
    buttons.forEach((button, i) => button.update({ type: range === options[i][0] ? 'primary' : 'outline', 'aria-pressed': range === options[i][0] }));
  },
  children: label,
}));

document.getElementById('app').append(spawn({
  tag: 'div',
  style: { padding: 16, background: 'var(--nv-bg-alt)' },
  children: ButtonGroup({ role: 'group', 'aria-label': 'Time range', children: buttons }),
}));
```

### Icon Buttons
```jsx
import { Button, ButtonGroup, Icon, Layout } from '@nurvus/ui';

<Layout>
  <ButtonGroup>
    <Button aria-label="Add"><Icon name="add" size="1.25em" /></Button>
    <Button aria-label="Copy"><Icon name="copy" size="1.25em" /></Button>
    <Button disabled={ true } aria-label="Show"><Icon name="eye" size="1.25em" /></Button>
    <Button aria-label="Unlock"><Icon name="unlock" size="1.25em" /></Button>
  </ButtonGroup>

  <ButtonGroup>
    <Button disabled={ true } aria-label="Show"><Icon name="eye" size="1.25em" /></Button>
    <Button aria-label="Unlock"><Icon name="unlock" size="1.25em" /></Button>
  </ButtonGroup>

  <ButtonGroup>
    <Button aria-label="Unlock"><Icon name="unlock" size="1.25em" /></Button>
  </ButtonGroup>
</Layout>
```

### Sizes, and When to Use Each
A group takes its buttons' size: give every button in it the same one. One choice from a few, at each size, with where it goes. A group's widths come from its words; mini also has smaller words (12px), so it narrows most.

| Size | Height | A group of choices for |
|---|---|---|
| `large` | 48px | The main choice on a phone's screen, where it is the thing to do there. |
| `medium` | 40px | A setting in a form or a card: a theme's System, Light and Dark. On a touch screen it reaches 44px to the finger. |
| `small` | 32px | A view switch in a toolbar or a card's header, beside a title. It reaches 44px to the finger, too. |
| `mini` | 24px | A dense table's filter, with a mouse only: it does not grow for a finger. |
```jsx
import React from 'react';
import { Button, ButtonGroup, Text } from '@nurvus/ui';

function Choice({ size }) {
  const [theme, setTheme] = React.useState('system');
  return (
    <ButtonGroup role="group" aria-label={ `Appearance, ${size}` }>
      { [['system', 'System'], ['light', 'Light'], ['dark', 'Dark']].map(([value, label]) => (
        <Button key={ value } size={ size } type={ theme === value ? 'primary' : 'secondary' } aria-pressed={ theme === value } onClick={ () => setTheme(value) }>
          { label }
        </Button>
      )) }
    </ButtonGroup>
  );
}

<div style={ { display: 'grid', gridTemplateColumns: 'max-content max-content', alignItems: 'center', justifyItems: 'start', columnGap: 24, rowGap: 16 } }>
  { [['large', '48px'], ['medium', '40px'], ['small', '32px'], ['mini', '24px']].map(([size, height]) => (
    <React.Fragment key={ size }>
      <Choice size={ size } />
      <Text variant="mono">{ size } · { height }</Text>
    </React.Fragment>
  )) }
</div>
```

```js respawn
import { Button, ButtonGroup, Text, spawn } from '@nurvus/ui/respawn';

// One group at a size: three buttons, the chosen one pressed.
function Choice({ size }) {
  const options = [['system', 'System'], ['light', 'Light'], ['dark', 'Dark']];
  let theme = 'system';
  const buttons = options.map(([value, label]) => Button({
    size,
    type: theme === value ? 'primary' : 'secondary',
    'aria-pressed': theme === value,
    onClick: () => {
      theme = value;
      buttons.forEach((button, i) => button.update({ type: theme === options[i][0] ? 'primary' : 'secondary', 'aria-pressed': theme === options[i][0] }));
    },
    children: label,
  }));
  return ButtonGroup({ role: 'group', 'aria-label': `Appearance, ${size}`, children: buttons });
}

document.getElementById('app').append(spawn({
  tag: 'div',
  style: { display: 'grid', gridTemplateColumns: 'max-content max-content', alignItems: 'center', justifyItems: 'start', columnGap: 24, rowGap: 16 },
  children: [['large', '48px'], ['medium', '40px'], ['small', '32px'], ['mini', '24px']].map(([size, height]) => [
    Choice({ size }),
    Text({ variant: 'mono', children: [size, ' · ', height] }),
  ]),
}));
```
