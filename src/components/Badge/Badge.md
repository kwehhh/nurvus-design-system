**Two places.** After a label it is quiet: how many are in a filter or a list ("In progress 4"). Pinned to an icon it is filled: something is waiting ("Messages" with 2 on its corner), and it hides itself at 0.

| Where | Tone | Shows |
|---|---|---|
| After a label: a Button, a ButtonGroup filter, a heading | `neutral` (default) | How many there are. 0 is a fact, so it shows. |
| Pinned to an icon: a tab, a sidebar row, an inbox | `danger` (default when pinned) | How many need you. Hidden at 0. |
| Either, when it counts the one thing to do next | `accent` | As above, in the accent. |
| Pinned, when the count is of things done, or held up | `success`, `warning` | As a pinned badge, in the status colour. The colour alone says nothing to some readers: say which in its `label`. |
| Pinned, when it only counts | `neutral` | Filled in the muted text colour: a count that does not ask for you. |

**Rules.** Numbers only (a word belongs in a [Tag](#/Components/Tag)). Past 99 it reads 99+. Give a `label` when nothing beside it says what the number means: a pinned badge on an icon with no text needs "2 unread messages", or a screen reader hears only "2". A pinned badge is ringed in the page's color; on another background (a Panel, a tinted bar) set `--badge-ring` to that color.

**Coming in.** A pinned badge fades in and grows from half its size, in 0.15s, when its count first shows: from 0, or as the page loads. A new number after that does not move it, so a count that changes while you read does not keep catching the eye. With less motion asked for, it fades in place. The numbers are `src/styles/motion.json`'s (badge), which React Native reads too.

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

### Entrance, Count and Status
Show plays the way in: the badge fades in and grows from the corner over the bell. Change the count while it shows and it stays still. Each status is its fill with the page's colour on it, 4.5:1 in every theme: `danger` for what needs you, `success` for done, `warning` for held up, `neutral` for a plain count.
```jsx
import React from 'react';
import { Badge, Button, Icon, Layout } from '@nurvus/ui';

function BellCount() {
  const [shown, setShown] = React.useState(true);
  const [count, setCount] = React.useState(3);
  const [tone, setTone] = React.useState('danger');
  const words = { danger: 'waiting on you', success: 'done', warning: 'held up', neutral: 'notifications' };
  return (
    <Layout itemSpacing={ 16 }>
      <Layout display="flex" alignItems="center" itemSpacing={ 16 } style={ { minHeight: 48, paddingTop: 16, paddingLeft: 8 } }>
        <Badge count={ shown ? count : 0 } tone={ tone } label={ `${count} ${words[tone]}` }><Icon name="bell" size={ 24 } /></Badge>
      </Layout>
      <Layout display="flex" alignItems="center" itemSpacing={ 8 } style={ { flexWrap: 'wrap' } }>
        <Button type="secondary" size="small" onClick={ () => setShown(!shown) }>{ shown ? 'Hide' : 'Show' }</Button>
        <Button type="secondary" size="small" onClick={ () => setCount(Math.max(1, count - 1)) }>Count Down</Button>
        <Button type="secondary" size="small" onClick={ () => setCount(count + 1) }>Count Up</Button>
        <Button type="secondary" size="small" onClick={ () => setCount(120) }>Set 120</Button>
      </Layout>
      <Layout display="flex" alignItems="center" itemSpacing={ 8 } style={ { flexWrap: 'wrap' } }>
        { [['danger', 'Red'], ['success', 'Green'], ['warning', 'Yellow'], ['neutral', 'Gray']].map(([value, name]) => (
          <Button key={ value } type={ tone === value ? 'primary' : 'secondary' } size="small" onClick={ () => setTone(value) }>{ name }</Button>
        )) }
      </Layout>
    </Layout>
  );
}

<BellCount />
```

```js respawn
import { Badge, Button, Icon, Layout } from '@nurvus/ui/respawn';

let shown = true;
let count = 3;
let tone = 'danger';
const words = { danger: 'waiting on you', success: 'done', warning: 'held up', neutral: 'notifications' };
const label = () => `${count} ${words[tone]}`;

// update() builds the badge again, which plays its way in: right for Show and for a new status.
let bell = Badge({ count, tone, label: label(), children: Icon({ name: 'bell', size: 24 }) });
const draw = () => { bell = bell.update({ count: shown ? count : 0, tone, label: label() }); };
// A new number keeps the badge that is there, so it does not move: only its words change.
const recount = (next) => {
  count = next;
  const pill = bell.querySelector('.badge');
  if (!pill) return;
  pill.firstChild.textContent = count > 99 ? '99+' : String(count);
  pill.lastChild.textContent = label();
};

let toggle = Button({ type: 'secondary', size: 'small', onClick: () => { shown = !shown; toggle = toggle.update({ children: shown ? 'Hide' : 'Show' }); draw(); }, children: 'Hide' });
const statuses = {};
const pick = (value) => {
  tone = value;
  Object.keys(statuses).forEach((key) => { statuses[key] = statuses[key].update({ type: key === tone ? 'primary' : 'secondary' }); });
  draw();
};
[['danger', 'Red'], ['success', 'Green'], ['warning', 'Yellow'], ['neutral', 'Gray']].forEach(([value, name]) => {
  statuses[value] = Button({ type: value === tone ? 'primary' : 'secondary', size: 'small', onClick: () => pick(value), children: name });
});

document.getElementById('app').append(Layout({
  itemSpacing: 16,
  children: [
    Layout({ display: 'flex', alignItems: 'center', itemSpacing: 16, style: { minHeight: 48, paddingTop: 16, paddingLeft: 8 }, children: [bell] }),
    Layout({
      display: 'flex', alignItems: 'center', itemSpacing: 8, style: { flexWrap: 'wrap' },
      children: [
        toggle,
        Button({ type: 'secondary', size: 'small', onClick: () => recount(Math.max(1, count - 1)), children: 'Count Down' }),
        Button({ type: 'secondary', size: 'small', onClick: () => recount(count + 1), children: 'Count Up' }),
        Button({ type: 'secondary', size: 'small', onClick: () => recount(120), children: 'Set 120' }),
      ],
    }),
    Layout({ display: 'flex', alignItems: 'center', itemSpacing: 8, style: { flexWrap: 'wrap' }, children: Object.values(statuses) }),
  ],
}));
```
