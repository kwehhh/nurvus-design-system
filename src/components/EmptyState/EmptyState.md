Say what is not here as a plain fact, then the one way out. Two cases: nothing yet ("No runs yet", with the action that makes the first) and nothing matches ("No runs match", with the action that clears the filters). Put it where the list would be, inside the same frame.

### Nothing Yet
```jsx
import { Button, EmptyState } from '@nurvus/ui';

<EmptyState icon="briefcase" title="No runs yet." action={ <Button icon="add">Create Run</Button> }>
  Drop a pin, write a brief, and send your first run.
</EmptyState>
```

### Nothing Matches
```jsx
import { Button, EmptyState } from '@nurvus/ui';

<EmptyState icon="search" title="No runs match." action={ <Button type="secondary">Clear Search and Filters</Button> }>
  Try fewer words, or clear the filters.
</EmptyState>
```

### Your Own Mark
`icon` is an icon's name or your own element: an app's mark where the empty place is that feature's. A named icon is drawn 24 in the circle. Your own mark is set 24 tall and keeps its shape, its width following from its `viewBox`; give it a `viewBox` and no size of its own, and a mark up to one and a half times as wide as it is tall (36 by 24) stays inside the 48 circle. Drawn with `currentColor` it is muted as a named icon is. Screen readers skip it; the title says what is missing.
```jsx
import { Button, EmptyState } from '@nurvus/ui';

const mark = (
  <svg viewBox="0 0 24 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M2 10c2-7 4-7 6 0s4 7 6 0s4-7 6 0s2 4 2 0" />
  </svg>
);

<EmptyState icon={ mark } title="No linked notes yet." action={ <Button type="secondary">Link a Note</Button> }>
  Notes you link to each other show here.
</EmptyState>
```
```js respawn
import { Button, EmptyState, spawn } from '@nurvus/ui/respawn';

const SVG = 'http://www.w3.org/2000/svg';
const mark = spawn({
  tag: 'svg',
  namespace: SVG,
  viewBox: '0 0 24 16',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '1.5',
  'stroke-linecap': 'round',
  children: spawn({ tag: 'path', namespace: SVG, d: 'M2 10c2-7 4-7 6 0s4 7 6 0s4-7 6 0s2 4 2 0' }),
});

document.getElementById('app').append(EmptyState({
  icon: mark,
  title: 'No linked notes yet.',
  action: Button({ type: 'secondary', children: 'Link a Note' }),
  children: 'Notes you link to each other show here.',
}));
```
