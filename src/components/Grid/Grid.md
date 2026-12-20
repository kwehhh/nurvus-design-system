Lays its children out in equal columns. Columns never overflow the grid: a long word or a wide child shrinks its cell instead of pushing the page sideways.

### Columns by Breakpoint
`columns` can change at the breakpoints: `{ base: 1, sm: 2, lg: 3 }` is one column on phones, two from sm (40em, 640 pixels) and three from lg (64em, 1024 pixels). Make the window narrower to see it.
```jsx
import { Grid, Panel, Text } from '@nurvus/ui';

<Grid columns={ { base: 1, sm: 2, lg: 3 } } gap={ 16 }>
  { ['Checkout API', 'Search', 'Billing jobs', 'Images', 'Email', 'Webhooks'].map((name) => (
    <Panel key={ name } title={ name }><Text tone="muted">Healthy</Text></Panel>
  )) }
</Grid>
```

### As Many as Fit
Or no count at all: `minItemWidth` fits as many columns as there is room for, each at least that wide, and they share what is left. Good for cards and galleries.
```jsx
import { Grid, Icon, Stack, Text } from '@nurvus/ui';

<Grid minItemWidth="9rem" gap={ 12 }>
  { ['home', 'search', 'settings', 'user', 'bell', 'calendar', 'mail', 'star'].map((name) => (
    <Stack key={ name } align="center" gap={ 4 } style={ { padding: 12, border: '1px solid var(--nv-border)', borderRadius: 8 } }>
      <Icon name={ name } size="1.5em" />
      <Text variant="caption">{ name }</Text>
    </Stack>
  )) }
</Grid>
```

### A Wall of Photos
Square photos, as many to a row as fit at 72 or more, sharing what is left, so no row ends in a gap: in a desk's 736, 9 at 74.7; on an iPhone's 332, 4 at 77. The row's width decides the size, and 72 is only its floor: the fixed size FieldRun's run page had (31 Aug 2026), so no photo gets smaller than it was, and well over the 44 a finger needs. The gap and the corners stay 8, on the scale. John, 20 Dec 2026, of FieldRun's 72 tiles, 24 short of the row's end: "so 72 is just based on filling the width based on the container? if so, lets just document that reasoning".
```jsx
import { Grid, ImageFallback } from '@nurvus/ui';

<Grid minItemWidth={ 72 } gap={ 8 } style={ { maxWidth: 736 } }>
  { Array.from({ length: 22 }, (_, n) => (
    <div key={ n } style={ { aspectRatio: '1', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--nv-border)' } }>
      <ImageFallback size="small" iconOnly icon={ n > 19 ? 'play' : 'image-off' } label={ n > 19 ? 'Video' : `Photo ${n + 1} not available` } />
    </div>
  )) }
</Grid>
```

### Columns of Different Widths
For a chart beside a narrower list (John, 17 Dec 2026: "add all of these"). `columns` as weights: `[2, 1]` is two thirds and a third, `[1, 2, 1]` a wide middle. They change at the breakpoints like a count: here one column on phones, the weights from lg (64em, 1024 pixels). Columns of weights shrink like equal ones, never past the grid.
```jsx
import { Grid, Panel, Text } from '@nurvus/ui';

<Grid columns={ { base: 1, lg: [2, 1] } } gap={ 16 }>
  <Panel title="People per Day"><Text tone="muted">The chart: two thirds of the width.</Text></Panel>
  <Panel title="Countries"><Text tone="muted">The list: a third.</Text></Panel>
</Grid>
```

### Spanning Two Columns
A fixed count, and a child that spans two columns with `style={ { gridColumn: 'span 2' } }`.
```jsx
import { Grid, Panel, Text } from '@nurvus/ui';

<Grid columns={ 4 } gap={ 12 }>
  <Panel title="Revenue" style={ { gridColumn: 'span 2' } }><Text>$48,200</Text></Panel>
  <Panel title="Orders"><Text>1,284</Text></Panel>
  <Panel title="Refunds"><Text>12</Text></Panel>
</Grid>
```
