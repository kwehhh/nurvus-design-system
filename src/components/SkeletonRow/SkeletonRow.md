Where lines of content will be, while they load: a 1px accent line that slowly pulses. Never a gray bar: a block of gray reads as something that failed, and it is the heaviest thing on a page that has nothing on it yet. Vary the widths, so the lines read as text to come.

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
