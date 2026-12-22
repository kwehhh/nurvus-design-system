The page's decision, floating over the foot of the page: the main action and who it is waiting on at the start, a second action at the right end. The page scrolls on under it, showing round its edges, and it stops where its section ends, so the last of the page is never hidden behind it. One per page, for the decision the page is for (approve these photos, send this order); a form's own Save stays at the form's foot.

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
