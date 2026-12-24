### Title and Caption
Give it a `title`, a `caption` footer, or both.
```jsx
import { Panel, Tag, Text } from '@nurvus/ui';

<div style={ { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 } }>
  <Panel title="Deploys" caption="Updated 2 minutes ago">
    <Text variant="display">128</Text>
    <Text as="p" variant="caption" tone="muted">this week, up 12%</Text>
  </Panel>
  <Panel title="Status" caption={ <Tag tone="success">All systems normal</Tag> }>
    <Text as="p" variant="body">Every service answered in under 200 ms.</Text>
  </Panel>
</div>
```

### A Subtitle and Actions
For cards that say their period under the title and hold a toggle beside it. `subtitle` is a line under the title in muted caption type; `actions` sit at the right of the title and wrap under it when there is no room. `titleLevel` sets the title's heading (`h2` to `h6`; `h3` if you leave it out) so a page's headings go in order: here the cards are the page's sections, so `h2`.
```jsx
import { Button, Panel, SegmentedControl, Text } from '@nurvus/ui';

<div style={ { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 } }>
  <Panel
    title="People"
    titleLevel={ 2 }
    subtitle="Last 30 days"
    actions={ <SegmentedControl size="small" label="Group by" options={ [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }] } /> }
  >
    <Text variant="display">128</Text>
  </Panel>
  <Panel title="Where They Came From" titleLevel={ 2 } subtitle="The sites that sent them" actions={ <Button size="small" type="ghost" flush>Show all</Button> }>
    <Text as="p" variant="body">google.com, github.com and 4 more.</Text>
  </Panel>
</div>
```

### No Padding
With `padding="none"`, content runs to the edges, for an image or a table.
```jsx
import { Panel } from '@nurvus/ui';

<Panel padding="none" caption="Full-bleed content, then a caption" style={ { maxWidth: 360 } }>
  <div style={ { height: 120, background: 'linear-gradient(135deg, var(--nv-accent-fill), var(--nv-syntax-tag))' } } />
</Panel>
```

### Outline
`variant="outline"` makes the panel white with a hairline in a light theme, and the raised card in a dark one (`--nv-raised`), as Button's `outline`. Use it on a tinted page (`--nv-bg-alt`), where the grey panel would melt into the page, and for panels that hold grey parts (a `secondary` button, a SegmentedControl), which would otherwise sit grey on grey. Keep one fill on a screen: every panel outline, or none. A bevelled theme keeps its window face.
```jsx
import { Button, Panel, Text } from '@nurvus/ui';

<div style={ { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16, padding: 16, background: 'var(--nv-bg-alt)' } }>
  <Panel variant="outline" title="Plan" caption="Renews January 24">
    <Text as="p" variant="body">Pro, billed yearly.</Text>
  </Panel>
  <Panel variant="outline" title="Sign-In">
    <div style={ { display: 'flex', flexWrap: 'wrap', gap: 8 } }>
      <Button type="secondary" size="small">Change Email</Button>
      <Button type="secondary" size="small">Log Out</Button>
    </div>
  </Panel>
</div>
```

### A Status Card
Where something stands, and what to do about it, on one card. Top to bottom:

1. **The top line**: a [Tag](#/Components/Tag) with the state in a word (Waiting, Approved, Commented), then the headline in `semibold`, saying it with the person in it ("Waiting for Dana Lee"). At the right, at most one quiet action for the whole card: a `ghost` (accent for an add, + Add Another Approver). On a narrow screen the line becomes a column, the action under the headline.
2. **The body**: what happened and what happens next, in a muted sentence or two, or a row for each person or thing it holds.
3. **The buttons**, last: the one `primary` for the next thing to do, then a `secondary` beside it.

An action on one row sits on that row, at its right (Remove Approver, a red `ghost`), never in the top line. One `primary` on the card; when every row has the same next step, none of them is primary.
```jsx
import { Avatar, Button, Panel, Tag, Text } from '@nurvus/ui';

const Row = ({ name, said, children }) => (
  <div style={ { display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 12, paddingTop: 12, borderTop: '1px solid var(--nv-border)' } }>
    <Avatar name={ name } size="small" />
    <div style={ { flex: 1, display: 'grid', gap: 4 } }>
      <Text variant="body" weight="semibold">{ said }</Text>
      { children }
    </div>
    <Button type="ghost" tone="danger" size="small" aria-label={ `Remove Approver, ${name}` }>Remove Approver</Button>
  </div>
);

<div style={ { maxWidth: 560 } }>
  <Panel>
    <div style={ { display: 'grid', gap: 16 } }>
      <div style={ { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 } }>
        <Tag tone="success">Approved</Tag>
        <Text variant="body" weight="semibold" style={ { flex: 1 } }>Sam Ortiz approved the photos</Text>
        <Button type="ghost" tone="accent" icon="add">Add Another Approver</Button>
      </div>
      <Row name="Sam Ortiz" said="Approved by Sam Ortiz">
        <Text variant="caption" tone="muted">sam@customer.test · Approved Dec 12, 2:40 PM</Text>
      </Row>
      <Row name="Dana Lee" said="Waiting for Dana Lee">
        <Text variant="caption" tone="muted">dana@customer.test · Link sent Dec 11</Text>
        <div style={ { display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 } }>
          <Button type="secondary" size="small">Send Again</Button>
          <Button type="secondary" size="small">Preview Their Page</Button>
        </div>
      </Row>
    </div>
  </Panel>
</div>
```
