The page's decision, floating over the foot of the page: the main action and who it is waiting on at the start, a second action at the right end. The page scrolls on under it, showing round its edges, and it stops where its section ends, so the last of the page is never hidden behind it. One per page, for the decision the page is for (approve these photos, send this order); a form's own Save stays at the form's foot.

**Toasts go to the top on a page with an island.** A message must never cover the page's main action, and a toast at the foot of the screen lands on the island's button. Give the app's [ToastHost](#/Components/ToastHost) `placement="top"` on such a page (and on any page with an action bar pinned at its foot): toasts then show 16 under the page's top bar, coming from above. Pages with nothing pinned at the foot keep them at the foot.

### The Page's Decision
The main action first, then what it is waiting on, in muted type. `end` holds the other way out, apart, at the right end. Scroll the box: the content passes under the island. Every button on it is one size, the same as the page's other main buttons, `end` too ([Patterns → Actions](#/Patterns/Actions), One Size per Row).
```jsx
import { Button, Island, Text } from '@nurvus/ui';

<div style={ { height: 280, overflow: 'auto', padding: 16, border: '1px solid var(--nv-border)', borderRadius: 12 } }>
  { ['Wide shot of the site', 'The address on the building', 'The meter', 'The roof, from the street', 'The back gate'].map((title) => (
    <div key={ title } style={ { padding: '24px 0', borderBottom: '1px solid var(--nv-border)' } }>
      <Text>{ title }</Text>
    </div>
  )) }
  <Island label="Your decision" end={ <Button type="secondary">Request Changes</Button> }>
    <Button type="primary">Approve</Button>
    <Text tone="muted">Waiting on Chris to approve</Text>
  </Island>
</div>
```

A screen reader calls it a region by its `label` ("Your decision, region"), so it is one jump from anywhere on the page.

### Shown Only While There Is a Decision
An island is on the page only while there is something to decide: render it when the decision opens, and leave it out once it is made. Pick two photos and it comes; Approve, or clear the picks, and it goes. The list under it keeps its place either way, because the island floats over the page and takes no room in it.
```jsx
import React from 'react';
import { Button, Checkbox, Island, Text } from '@nurvus/ui';

const Picks = () => {
  const shots = ['Wide shot of the site', 'The address on the building', 'The meter', 'The roof, from the street'];
  const [picked, setPicked] = React.useState([]);
  const toggle = (title) => setPicked((was) => (was.includes(title) ? was.filter((t) => t !== title) : [...was, title]));
  return (
    <div style={ { height: 280, overflow: 'auto', padding: 16, border: '1px solid var(--nv-border)', borderRadius: 12 } }>
      { shots.map((title) => (
        <div key={ title } style={ { padding: '16px 0', borderBottom: '1px solid var(--nv-border)' } }>
          <Checkbox checked={ picked.includes(title) } onChange={ () => toggle(title) } label={ title } />
        </div>
      )) }
      { picked.length > 0 ? (
        <Island label="Your picks" end={ <Button type="secondary" onClick={ () => setPicked([]) }>Clear</Button> }>
          <Button type="primary" onClick={ () => setPicked([]) }>Approve</Button>
          <Text tone="muted">{ picked.length === 1 ? '1 photo picked' : `${picked.length} photos picked` }</Text>
        </Island>
      ) : null }
    </div>
  );
};

<Picks />
```

```js respawn
import { Button, Checkbox, Island, Text, spawn } from '@nurvus/ui/respawn';

const shots = ['Wide shot of the site', 'The address on the building', 'The meter', 'The roof, from the street'];
const picked = new Set();
const box = spawn({ tag: 'div', style: { height: '280px', overflow: 'auto', padding: '16px', border: '1px solid var(--nv-border)', borderRadius: '12px' } });
let island = null;

// The island is in the page only while something is picked: made when the first pick comes, removed when none are left.
const draw = () => {
  if (island) { island.remove(); island = null; }
  if (picked.size === 0) return;
  island = Island({
    label: 'Your picks',
    end: Button({ type: 'secondary', onClick: clear, children: 'Clear' }),
    children: [
      Button({ type: 'primary', onClick: clear, children: 'Approve' }),
      Text({ tone: 'muted', children: picked.size === 1 ? '1 photo picked' : `${picked.size} photos picked` }),
    ],
  });
  box.append(island);
};

const boxes = shots.map((title) => Checkbox({
  label: title,
  onChange: (on) => { if (on) picked.add(title); else picked.delete(title); draw(); },
}));
function clear() { picked.clear(); boxes.forEach((b) => b.update({ checked: false })); draw(); }

boxes.forEach((b) => box.append(spawn({ tag: 'div', style: { padding: '16px 0', borderBottom: '1px solid var(--nv-border)' }, children: b })));
document.getElementById('app').append(box);
```

### In Its Place
`floating={ false }`: the same island, where it is in the page, for a decision that should not follow the reader (the end of a short page).
```jsx
import { Button, Island, Text } from '@nurvus/ui';

<Island label="Your decision" floating={ false } end={ <Button type="ghost">Not Now</Button> }>
  <Button type="primary">Send the Order</Button>
  <Text tone="muted">3 items · $120.00</Text>
</Island>
```

### On a Phone
On a narrow page the start and the end each keep their row: `end` wraps under the main action rather than squeezing it.
```jsx
import { Button, Island, Text } from '@nurvus/ui';

<div style={ { maxWidth: 340 } }>
  <Island label="Your decision" floating={ false } end={ <Button type="secondary">Request Changes</Button> }>
    <Button type="primary">Approve</Button>
    <Text tone="muted">Waiting on Chris</Text>
  </Island>
</div>
```
