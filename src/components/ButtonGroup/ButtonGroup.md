Buttons joined into one row: square where they meet, rounded at the two ends at the buttons' own radius.

### A filter, with counts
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

### Icon buttons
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

### Sizes, and when to use each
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
