**Two places.** After a label it is quiet: how many are in a filter or a list ("In progress 4"). Pinned to an icon it is filled: something is waiting ("Messages" with 2 on its corner), and it hides itself at 0.

| Where | Tone | Shows |
|---|---|---|
| After a label: a Button, a ButtonGroup filter, a heading | `neutral` (default) | How many there are. 0 is a fact, so it shows. |
| Pinned to an icon: a tab, a sidebar row, an inbox | `danger` (default when pinned) | How many need you. Hidden at 0. |
| Either, when it counts the one thing to do next | `accent` | As above, in the accent. |
| Pinned, when the count has a status of its own | `success`, `warning`, `info` | Done, held up, or for your information, in that status's colour. The colour alone says nothing to some readers: say which in its `label`. |
| Pinned, when it only counts | `neutral` | Filled in the muted text colour: a count that does not ask for you. |
| On a picture, when there are more than fit | `more` with `overlay` | "+2": how many are not shown. Hidden at 0. |

**Status, not colour.** A tone is named for what the count means (`danger`, `success`, `warning`, `info`, `neutral`), so each theme draws it in its own colours and every one is checked at 4.5:1. `color` takes a fill of your own in place of a tone's, for a count that belongs to something with a colour (a project, a calendar). A fill of your own does not change with the theme, so its number is drawn in white in every theme, and the contrast is then yours to keep: choose a fill that reads 4.5:1 against white.

**More than fit.** When a row or a grid shows some of what there is (three pictures of five, four faces of nine), `more` counts the rest: it reads "+2", so it is not taken for a count of what is shown, and a screen reader hears "2 more" (or your `label`: "2 more photos"). `overlay` is for when that count sits on a picture. A picture can be any colour, so a see-through tint or a status colour can vanish into it: the pill is filled in the text colour with the page's colour on it (4.5:1 in every theme) and ringed in the page's colour, so its edge shows on a dark picture and on a light one. It is 24 tall with 8 at its sides, a step up from a count in a line, and sits 8 in from the bottom-right corner of the box that holds it. That box keeps its own layout (a grid, one wide picture) and needs only `position: relative`.

**Rules.** Numbers only (a word belongs in a [Tag](#/Components/Tag)). Past 99 it reads 99+. Give a `label` when nothing beside it says what the number means: a pinned badge on an icon with no text needs "2 unread messages", or a screen reader hears only "2". A pinned badge is ringed in the page's color, so it reads as cut out of what is behind it; on another background (a Panel, a tinted bar, a side menu) give `ring` that color, or the ring shows as a line of the wrong color round the pill. `ring` sets `--badge-ring`, which a stylesheet can set too, for every badge inside a box. In React Native a badge takes its place from the row or column that holds it, as a box in a line does on the web: in a row it stands at the row's middle, so a count sits level with the words beside it, and what it is pinned to stays exactly where it would stand without a badge.

**Coming in, and going.** A pinned badge fades in and grows from half its size, in 0.15s, when its count first shows: from 0, or as the page loads. A new number after that does not move it, so a count that changes while you read does not keep catching the eye. When the count goes back to 0 it leaves the way it came, shrinking toward the corner over the icon, so the last notification read is seen to go. With less motion asked for, it fades in place, in and out. The numbers are `src/styles/motion.json`'s (badge), which React Native reads too.

### Every Status, Count and State
What a Badge can be, at a glance: quiet after a label, each status pinned to an icon, a number of one, two and three figures and past 99, a fill of your own, how many more, and inside a Button.
```jsx
import { Badge, Button, Icon, Layout, Text } from '@nurvus/ui';

const Group = ({ name, children }) => (
  <Layout itemSpacing={ 8 }>
    <Text variant="caption" tone="muted">{ name }</Text>
    <Layout display="flex" alignItems="center" itemSpacing={ 0 } style={ { flexWrap: 'wrap', gap: '16px 32px', minHeight: 40, paddingTop: 8 } }>{ children }</Layout>
  </Layout>
);

<Layout itemSpacing={ 24 }>
  <Group name="After a label: neutral, accent, each status">
    <Badge count={ 4 } />
    <Badge count={ 4 } tone="accent" />
    <Badge count={ 4 } tone="danger" />
    <Badge count={ 4 } tone="success" />
    <Badge count={ 4 } tone="warning" />
    <Badge count={ 4 } tone="info" />
  </Group>
  <Group name="Pinned to an icon: danger (as given), success, warning, info, neutral, accent">
    <Badge count={ 3 } label="3 waiting on you"><Icon name="bell" size={ 24 } /></Badge>
    <Badge count={ 3 } tone="success" label="3 done"><Icon name="bell" size={ 24 } /></Badge>
    <Badge count={ 3 } tone="warning" label="3 held up"><Icon name="bell" size={ 24 } /></Badge>
    <Badge count={ 3 } tone="info" label="3 for your information"><Icon name="bell" size={ 24 } /></Badge>
    <Badge count={ 3 } tone="neutral" label="3 notifications"><Icon name="bell" size={ 24 } /></Badge>
    <Badge count={ 3 } tone="accent" label="3 to review"><Icon name="bell" size={ 24 } /></Badge>
  </Group>
  <Group name="One, two and three figures, past 99, and none (hidden at 0)">
    <Badge count={ 1 } label="1 notification"><Icon name="bell" size={ 24 } /></Badge>
    <Badge count={ 25 } label="25 notifications"><Icon name="bell" size={ 24 } /></Badge>
    <Badge count={ 99 } label="99 notifications"><Icon name="bell" size={ 24 } /></Badge>
    <Badge count={ 120 } label="120 notifications"><Icon name="bell" size={ 24 } /></Badge>
    <Badge count={ 0 } label="No notifications"><Icon name="bell" size={ 24 } /></Badge>
  </Group>
  <Group name="A fill of your own">
    <Badge count={ 7 } color="#6D28D9" />
    <Badge count={ 7 } color="#6D28D9" label="7 in Design"><Icon name="bell" size={ 24 } /></Badge>
  </Group>
  <Group name="How many more: after words, and on a picture">
    <Badge more count={ 2 } />
    <Layout style={ { position: 'relative', width: 80, height: 48, borderRadius: 4, background: '#0F766E' } }>
      <Badge more overlay count={ 2 } label="2 more photos" />
    </Layout>
  </Group>
  <Group name="In a Button">
    <Button type="secondary">Unread <Badge count={ 12 } /></Button>
    <Button>Waiting on You <Badge count={ 3 } /></Button>
  </Group>
</Layout>
```

### More Than Fit, on a Picture
Three pictures of five and of eight: the count of the rest sits on the last one's corner, and reads the same on a dark picture and a light one. After words it needs no `overlay`.
```jsx
import { Badge, Layout, Text } from '@nurvus/ui';

const Pictures = ({ fills, more }) => (
  <Layout display="flex" itemSpacing={ 4 } role="group" aria-label={ `${fills.length + more} photos` } style={ { position: 'relative', width: 248 } }>
    { fills.map((fill) => <Layout key={ fill } style={ { width: 80, height: 80, borderRadius: 4, background: fill } } />) }
    <Badge more overlay count={ more } label={ `${more} more photos` } />
  </Layout>
);

<Layout itemSpacing={ 16 }>
  <Layout display="flex" itemSpacing={ 0 } style={ { flexWrap: 'wrap', gap: 24 } }>
    <Pictures fills={ ['#B45309', '#0F766E', '#111827'] } more={ 2 } />
    <Pictures fills={ ['#1D4ED8', '#9D174D', '#F3F4F6'] } more={ 5 } />
  </Layout>
  <Layout display="flex" alignItems="center" itemSpacing={ 16 }>
    <Text>Ada, Ben and Chidi <Badge more count={ 3 } /></Text>
  </Layout>
</Layout>
```

### After a Label
```jsx
import { Badge, Button, ButtonGroup, Layout, Text } from '@nurvus/ui';

<Layout itemSpacing={ 16 }>
  <Layout display="flex" alignItems="center" itemSpacing={ 16 }>
    <Text>In progress <Badge count={ 4 } /></Text>
    <Text>Archived <Badge count={ 1240 } /></Text>
  </Layout>
  <Layout display="flex" alignItems="center" itemSpacing={ 8 }>
    <Button type="secondary">Unread <Badge count={ 12 } /></Button>
    <Button>All <Badge count={ 5 } /></Button>
  </Layout>
</Layout>
```

### Pinned to an Icon
Its bottom-left corner, ring included, sits 8 × 8 over the icon's top-right corner, so a wider number (120 shows as 99+) grows outward, right and up, never further over the icon. Centred on the corner instead, a "23" covers 14 × 12 of a 20 px bell.

So it rises 16 above its icon (24 tall, ring included, 8 of it over). Whatever holds the icon leaves it that room inside its own edge: in a tab bar, at least 16 between the bar's top line and the icons' tops, so a badge never crosses the line and sits over the page scrolling under it. With 11.5 of room, a tab bar's badges rise 4.5 over the line, onto the content scrolling under it.
```jsx
import { Badge, Icon, Layout } from '@nurvus/ui';

<Layout display="flex" alignItems="center" itemSpacing={ 32 }>
  <Badge count={ 1 } label="1 unread message"><Icon name="tab-chats" size={ 28 } /></Badge>
  <Badge count={ 2 } label="2 runs waiting on you"><Icon name="tab-briefcase" size={ 28 } /></Badge>
  <Badge count={ 120 } label="120 notifications"><Icon name="bell" size={ 24 } /></Badge>
  <Badge count={ 0 } label="No unread messages"><Icon name="tab-chats" size={ 28 } /></Badge>
  <Badge count={ 3 } tone="accent" label="3 to review"><Icon name="check-circle" size={ 24 } /></Badge>
</Layout>
```

### A Count That Rolls
`animate` rolls a new count in, digit by digit, as [RollingNumber](#/Components/RollingNumber) does: a higher one from the top, a lower one from below, in 0.3s. Use it for a count people watch change: how many are selected, how many are unread. With less motion asked for the number is simply the new one.
```jsx
import React from 'react';
import { Badge, Button, Layout } from '@nurvus/ui';

function Selected() {
  const [count, setCount] = React.useState(9);
  return (
    <Layout display="flex" alignItems="center" itemSpacing={ 8 }>
      <Button type="secondary" size="small" onClick={ () => setCount(Math.max(1, count - 1)) }>One Fewer</Button>
      <Button type="secondary" size="small" onClick={ () => setCount(count + 1) }>One More</Button>
      <Badge count={ count } animate tone="accent" label={ `${count} selected` } />
    </Layout>
  );
}

<Selected />
```

```js respawn
import { Badge, Button, Layout } from '@nurvus/ui/respawn';

let count = 9;
let badge = Badge({ count, animate: true, tone: 'accent', label: `${count} selected` });
const set = (next) => { count = next; badge = badge.update({ count, label: `${count} selected` }); };

document.getElementById('app').append(
  Layout({
    display: 'flex',
    alignItems: 'center',
    itemSpacing: 8,
    children: [
      Button({ type: 'secondary', size: 'small', onClick: () => set(Math.max(1, count - 1)), children: 'One Fewer' }),
      Button({ type: 'secondary', size: 'small', onClick: () => set(count + 1), children: 'One More' }),
      badge,
    ],
  }),
);
```

### Entrance, Exit, Count and Status
Hide plays the way out and Show the way in, and so does the count reaching 0 and leaving it. Move the count while the badge shows and it stays still. Each status is its fill with the page's colour on it, 4.5:1 in every theme.
```jsx
import React from 'react';
import { Badge, Button, Icon, Layout, Slider } from '@nurvus/ui';

function BellCount() {
  const [shown, setShown] = React.useState(true);
  const [count, setCount] = React.useState(3);
  const [tone, setTone] = React.useState('danger');
  const words = { danger: 'waiting on you', success: 'done', warning: 'held up', info: 'for your information', neutral: 'notifications' };
  return (
    <Layout itemSpacing={ 16 } style={ { maxWidth: 480 } }>
      <Layout display="flex" alignItems="center" itemSpacing={ 16 } style={ { minHeight: 48, paddingTop: 16, paddingLeft: 8 } }>
        <Badge count={ shown ? count : 0 } tone={ tone } label={ `${count} ${words[tone]}` }><Icon name="bell" size={ 24 } /></Badge>
      </Layout>
      <Slider label="Count" min={ 0 } max={ 200 } value={ count } onChange={ setCount } showValue />
      <Layout display="flex" alignItems="center" itemSpacing={ 0 } style={ { flexWrap: 'wrap', gap: 8 } }>
        <Button type="secondary" size="small" onClick={ () => setShown(!shown) }>{ shown ? 'Hide' : 'Show' }</Button>
        { ['danger', 'success', 'warning', 'info', 'neutral'].map((value) => (
          <Button key={ value } type={ tone === value ? 'primary' : 'secondary' } size="small" onClick={ () => setTone(value) }>{ value[0].toUpperCase() + value.slice(1) }</Button>
        )) }
      </Layout>
    </Layout>
  );
}

<BellCount />
```

```js respawn
import { Badge, Button, Icon, Layout, Slider } from '@nurvus/ui/respawn';

let shown = true;
let count = 3;
let tone = 'danger';
const words = { danger: 'waiting on you', success: 'done', warning: 'held up', info: 'for your information', neutral: 'notifications' };

// update() builds the badge again: a count it already showed stays still, one back at 0 leaves, one from 0 comes in.
let bell = Badge({ count, tone, label: `${count} ${words[tone]}`, children: Icon({ name: 'bell', size: 24 }) });
const draw = () => { bell = bell.update({ count: shown ? count : 0, tone, label: `${count} ${words[tone]}` }); };

let toggle = Button({ type: 'secondary', size: 'small', onClick: () => { shown = !shown; toggle = toggle.update({ children: shown ? 'Hide' : 'Show' }); draw(); }, children: 'Hide' });
const statuses = {};
const pick = (value) => {
  tone = value;
  Object.keys(statuses).forEach((key) => { statuses[key] = statuses[key].update({ type: key === tone ? 'primary' : 'secondary' }); });
  draw();
};
['danger', 'success', 'warning', 'info', 'neutral'].forEach((value) => {
  statuses[value] = Button({ type: value === tone ? 'primary' : 'secondary', size: 'small', onClick: () => pick(value), children: value[0].toUpperCase() + value.slice(1) });
});

document.getElementById('app').append(Layout({
  itemSpacing: 16,
  style: { maxWidth: 480 },
  children: [
    Layout({ display: 'flex', alignItems: 'center', itemSpacing: 16, style: { minHeight: 48, paddingTop: 16, paddingLeft: 8 }, children: [bell] }),
    Slider({ label: 'Count', min: 0, max: 200, value: count, onChange: (next) => { count = next; draw(); }, showValue: true }),
    Layout({ display: 'flex', alignItems: 'center', itemSpacing: 0, style: { flexWrap: 'wrap', gap: 8 }, children: [toggle, ...Object.values(statuses)] }),
  ],
}));
```
