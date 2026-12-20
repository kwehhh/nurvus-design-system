**Two places.** After a label it is quiet: how many are in a filter or a list ("In progress 4"). Pinned to an icon it is filled: something is waiting ("Messages" with 2 on its corner), and it hides itself at 0.

| Where | Tone | Shows |
|---|---|---|
| After a label: a Button, a ButtonGroup filter, a heading | `neutral` (default) | How many there are. 0 is a fact, so it shows. |
| Pinned to an icon: a tab, a sidebar row, an inbox | `danger` (default when pinned) | How many need you. Hidden at 0. |
| Either, when it counts the one thing to do next | `accent` | As above, in the accent. |

**Rules.** Numbers only (a word belongs in a [Tag](#/Components/Tag)). Past 99 it reads 99+. Give a `label` when nothing beside it says what the number means: a pinned badge on an icon with no text needs "2 unread messages", or a screen reader hears only "2". A pinned badge is ringed in the page's color; on another background (a Panel, a tinted bar) set `--badge-ring` to that color.

**Coming in.** A pinned badge fades in and grows from half its size, in 0.15s, when its count first shows: from 0, or as the page loads. A new number after that does not move it, so a count that changes while you read does not keep catching the eye. With less motion asked for, it fades in place. The numbers are `src/styles/motion.json`'s (badge), which React Native reads too. From FieldRun's tab badges (John, 19 Dec 2026: "the alert badges animate on load.. looks really cool..."; of the bell's, which did not: "everything should come from NURVUS badge").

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
Its bottom-left corner, ring included, sits 8 × 8 over the icon's top-right corner, so a wider number (120 shows as 99+) grows outward, right and up, never further over the icon. John, 20 Dec 2026, of FieldRun's bell: centred on the corner, "23" covered 14 × 12 of the 20 px bell; he chose "B: small fixed overlap".

So it rises 16 above its icon (24 tall, ring included, 8 of it over). Whatever holds the icon leaves it that room inside its own edge: in a tab bar, at least 16 between the bar's top line and the icons' tops, so a badge never crosses the line and sits over the page scrolling under it. John, 20 Dec 2026, of FieldRun's tab bar, where with 11.5 of room the badges rose 4.5 over the line: "I don't want it to block content on the content scrolling area".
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
