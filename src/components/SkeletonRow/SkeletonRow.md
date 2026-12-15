Where lines of content will be, while they load: a 1px accent line that slowly pulses, the lightest way to say it. Never a flat, still grey bar: a block of grey reads as something that failed, and it is the heaviest thing on a page that has nothing on it yet. A [Skeleton](#/Components/Skeleton) is not that, and is the one to use for a page or a card whose shape you know: its blocks are the size of what comes, a translucent tint of the accent (the page or the card shows through it, in every theme), and they move (John, 14 Dec 2026, of these lines on FieldRun's page loading: "our skeleton rows look terrible... needs to be taller... like button or content size.. and animated.. and some transparencies..."). Keep SkeletonRow for a quiet hint where a block would be too much. Vary the widths, so the lines read as text to come.

### While Loading
The lines are hidden from screen readers. Say "Loading" once, for the region they fill: `aria-busy` on it, and a status.
```jsx
import { SkeletonRow, Text } from '@nurvus/ui';

<div aria-busy="true" style={ { maxWidth: 420 } }>
  <Text variant="caption" tone="muted" role="status">Loading your runs…</Text>
  <SkeletonRow width={ 92 } />
  <SkeletonRow width={ 64 } />
  <SkeletonRow width={ 80 } />
  <SkeletonRow width={ 48 } />
</div>
```

When the system asks for less motion, the lines hold still, half-way.
