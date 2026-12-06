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
