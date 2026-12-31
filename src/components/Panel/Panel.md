### Title and Caption
Give it a `title`, a `caption` footer, or both.

**Its title is a window's.** Title level 3: 18 on a 24 line, semibold, as a [Modal](#/Components/Modal)'s and a [Sheet](#/Components/Sheet)'s, so a card and the window opened from it name themselves at one size; the title role's 22 is for a page's sections. Under it is 8, then what the card holds: it has no Close beside it, so it keeps a title's 8 where a window's head has 16. In `metrics.json`: `titleSize`, `titleLine`, `titleBelow`.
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

### A Smaller Title
`titleSize="small"` sets the title at 16 on 24, the body's size at the title's weight, where a Panel's title is 18. Use it for a card among many on a dense page (a dashboard's tiles), where a row of 18s shouts over the numbers they name. The subtitle keeps its caption type.
```jsx
import { Layout, Panel, Text } from '@nurvus/ui';

<Layout display="flex" itemSpacing={ 16 } alignItems="flex-start">
  <Panel title="Visitors" titleLevel={ 2 } titleSize="small" subtitle="Last 30 days">
    <Text variant="display">128</Text>
  </Panel>
  <Panel title="Page Views" titleLevel={ 2 } titleSize="small" subtitle="Last 30 days">
    <Text variant="display">412</Text>
  </Panel>
</Layout>
```

### No Padding
With `padding="none"`, content runs to the edges, for an image or a table.

**On a phone a card is 8 in.** `padding` is 16 (`medium`, the default) or 12 (`small`) from 640 wide up; under 640 both are 8, and a caption's sides too. A card sits in a page that keeps 16 at its sides on a phone, and 16 inside every card as well would take 64 of a 390 screen from the words; 16 and 8 take 48, and the card's words still start clear of the screen's edge. What the card holds keeps its own sizes, and what a finger presses is still 44 ([Spacing → On a Phone](#/Foundations/Spacing)). `@nurvus/native`'s Panel does the same from the window's width.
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

### Gradient
`variant="gradient"` fades the card from its top to its foot: from `--nv-fade-top` to `--nv-fade-foot`, two colours every theme gets. In a light theme that is white down to the grey card. In a dark theme it is the raised card a little whiter, down to the same card a little darker: the whole card stays lifted, so its foot does not sink into the page. Use it for a page of figures and charts (a stats page), where a row of flat cards reads as one grey band. The words read at every point: text is checked on both ends. Keep one fill on a screen: every panel gradient, or none. A `fill` wins over it, and a bevelled theme keeps its window face.
```jsx
import { ColumnChart, Panel, StatTile } from '@nurvus/ui';

// StatTile is its own card: it has the same variant.

<div style={ { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 } }>
  <StatTile variant="gradient" label="People" value={ 72 } hint="Different visitors" locale="en-US" />
  <StatTile variant="gradient" label="Visits" value={ 83 } hint="The same person within 30 min is one visit" locale="en-US" />
  <StatTile variant="gradient" label="Typical time on the page" value="29s" hint="Half the visits stay longer" />
  <Panel variant="gradient" title="People per Day" titleLevel={ 2 } subtitle="Last 7 days" style={ { gridColumn: '1 / -1' } }>
    <ColumnChart label="People per day" valueLabel={ (n) => `${n} people` } data={ [
      { key: '2026-12-21', value: 16 }, { key: '2026-12-22', value: 12 }, { key: '2026-12-23', value: 13 }, { key: '2026-12-24', value: 14 },
      { key: '2026-12-25', value: 4 }, { key: '2026-12-26', value: 2 }, { key: '2026-12-27', value: 4 },
    ] } />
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

### A Card to Press
A note on WordMe.sh's board: the card is the note's colour (`fill`), and a press anywhere on it opens the note (`onPress`), while its own controls, the checklist's boxes and the pin, keep working on their own. The colours here are see-through, so they tint the page in every theme. `fill` takes any colour the app passes; `onPress` has hover, press and focus ring, as NURVUS's other pressable parts. The phone has the same props.
```jsx
import React from 'react';
import { Button, Checkbox, Layout, Panel, Text } from '@nurvus/ui';

const Notes = () => {
  const [opened, setOpened] = React.useState('none yet');
  const [milk, setMilk] = React.useState(true);
  const [bread, setBread] = React.useState(false);
  return (
    <Layout display="flex" flexDirection="column" itemSpacing={ 16 }>
      <Layout display="flex" alignItems="flex-start" itemSpacing={ 16 }>
        <Panel title="Groceries" fill="rgba(255, 191, 0, 0.2)" style={ { flex: 1 } } onPress={ () => setOpened('Groceries') } actions={ <Button type="ghost" tone="muted" size="small" icon="pin" aria-label="Pin Groceries" /> }>
          <Layout display="flex" flexDirection="column" itemSpacing={ 8 }>
            <Checkbox label="Milk" checked={ milk } onChange={ setMilk } />
            <Checkbox label="Bread" checked={ bread } onChange={ setBread } />
          </Layout>
        </Panel>
        <Panel title="Water the Plants" fill="rgba(0, 191, 110, 0.16)" style={ { flex: 1 } } onPress={ () => setOpened('Water the Plants') }>
          <Text as="p" variant="body">The fern on Sunday, the cactus once a month.</Text>
        </Panel>
      </Layout>
      <Text variant="caption" tone="muted">{ `Opened: ${opened}` }</Text>
    </Layout>
  );
};
<Notes />
```

```js respawn
import { Button, Checkbox, Layout, Panel, Text } from '@nurvus/ui/respawn';

// onPress opens the note (here: names it under the cards); the boxes and the pin keep their own presses.
let opened = Text({ variant: 'caption', tone: 'muted', children: 'Opened: none yet' });
const open = (title) => { opened = opened.update({ children: `Opened: ${title}` }); };
let milk = Checkbox({ label: 'Milk', checked: true, onChange: (checked) => { milk = milk.update({ checked }); } });
let bread = Checkbox({ label: 'Bread', checked: false, onChange: (checked) => { bread = bread.update({ checked }); } });

document.getElementById('app').append(Layout({
  display: 'flex',
  flexDirection: 'column',
  itemSpacing: 16,
  children: [
    Layout({
      display: 'flex',
      alignItems: 'flex-start',
      itemSpacing: 16,
      children: [
        Panel({
          title: 'Groceries',
          fill: 'rgba(255, 191, 0, 0.2)',
          style: { flex: 1 },
          onPress: () => open('Groceries'),
          actions: Button({ type: 'ghost', tone: 'muted', size: 'small', icon: 'pin', 'aria-label': 'Pin Groceries' }),
          children: Layout({ display: 'flex', flexDirection: 'column', itemSpacing: 8, children: [milk, bread] }),
        }),
        Panel({
          title: 'Water the Plants',
          fill: 'rgba(0, 191, 110, 0.16)',
          style: { flex: 1 },
          onPress: () => open('Water the Plants'),
          children: Text({ as: 'p', variant: 'body', children: 'The fern on Sunday, the cactus once a month.' }),
        }),
      ],
    }),
    opened,
  ],
}));
```

### Its Colour
`fill` takes any colour the app has and puts it where the theme's surface was. The words keep the theme's text colour and the hairline stays, so a white note still has its edge on a white page. So the colour must let the theme's text read on it (4.5:1) in every theme the app offers:

- **One colour for every theme**: a see-through one (`rgba(255, 191, 0, 0.2)`, above) tints whatever is under it, pale on a light page, dark on a dark one.
- **A colour per theme**: a solid pastel (`#FFEFBA`, WordMe.sh's Sun) reads only in a light theme; pass a darker one in a dark theme. On the web a CSS variable the app sets per theme does it (`var(--note-sun)`); on a phone, pass the value for the theme the app is in.

### Pressing It: a Button Under the Content
A card that opens can't be a `<button>`: a button inside a button is not valid HTML (React warns of it, and a press on the inner one presses the card too), and a screen reader would read the whole card, boxes and all, as one long button. So `onPress` puts a real `<button>` first in the card, covering it, under its content (the stretched-link pattern):

- **The pointer**: a press on the card's words or its empty space reaches the button; the card's own controls (buttons, links, fields, a checkbox's label) sit over it and keep their own press. The words can't be selected with the pointer, as on any button.
- **The keyboard**: the card is one Tab stop, then its controls in order. Enter or Space on it calls `onPress`.
- **Screen readers**: "Groceries, button", named by the title (or `pressLabel`, "Open Groceries"; with neither, by what the card says), then the heading and the card's contents as usual.
- **Its look**: while the pointer is on the card it washes in the text, 6%, and 12% while the card itself is pressed (the outline Button's steps); the keyboard's focus ring is NURVUS's, 2 outside the card's edge. Nothing lifts, grows or moves: no shadow on hover, so the cards around it never shift and the page holds still.
- **On a phone** (`@nurvus/native`, the same props): the card takes a press anywhere its own controls don't, and a screen reader finds a button the size of the card first, named by the title; the controls inside stay their own stops.
