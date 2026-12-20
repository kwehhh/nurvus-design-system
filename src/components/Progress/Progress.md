### How Far Along
Shows how far along something is. Give it a `label` (what is in progress) and, where the number helps, `showValue`. Screen readers hear "Uploading, progress bar, 40%" and hear it change. The bar glides to each new share in 0.3 seconds, quick to start so it keeps up with its words, rather than jumping (John, 19 Dec 2026: "can we make it animate instead of jumping, so it 'fills' like water?"); with less motion asked for, it steps.
```jsx
import { Layout, Progress } from '@nurvus/ui';

<Layout itemSpacing={ 24 } style={ { maxWidth: 360 } }>
  <Progress label="Uploading photos" percent={ 40 } showValue />
  <Progress label="Storage used" percent={ 72 } size="large" showValue />
  <Progress label="Step 2 of 5" percent={ 40 } size="small" />
</Layout>
```

### Status
The status colors the bar, and with `showValue` it is also an icon and a word (Done, Needs attention, Failed), so it never rests on color alone. Screen readers hear the word: "100%, Done".
```jsx
import { Layout, Progress } from '@nurvus/ui';

<Layout itemSpacing={ 24 } style={ { maxWidth: 360 } }>
  <Progress label="Backup" status="success" percent={ 100 } showValue />
  <Progress label="Disk space" status="warning" percent={ 88 } showValue />
  <Progress label="Import" status="critical" percent={ 35 } showValue />
</Layout>
```

### Sizes
Small, medium (the default) and large, each with its label over it.
```jsx
import { Layout, Progress } from '@nurvus/ui';

<Layout itemSpacing={ 24 } style={ { maxWidth: 360 } }>
  <Progress size="small" percent={ 50 } label="Small" showValue />
  <Progress size="medium" percent={ 50 } label="Medium, the default" showValue />
  <Progress size="large" percent={ 50 } label="Large" showValue />
</Layout>
```

### Its Label for Screen Readers Only
Give every bar a `label`: it is what a screen reader calls it ("Downloading Blade Sign, Garland Ave, progress bar, 35%"). Where the words beside the bar already say what it is, as on a DownloadCard, `hideLabel` keeps the label for screen readers only, so it is not written twice (John, 20 Dec 2026: "why is there a label, and then hideLabel? I want to see all labels on this example": the Sizes example hid all three).
```jsx
import { Layout, Progress, Text } from '@nurvus/ui';

<Layout itemSpacing={ 8 } style={ { maxWidth: 360 } }>
  <Text weight="semibold">Blade Sign, Garland Ave</Text>
  <Progress size="small" percent={ 35 } label="Downloading Blade Sign, Garland Ave" hideLabel />
  <Text variant="caption" tone="muted">Downloading 22 photos · 256.9 MB of 734.0 MB · 35%</Text>
</Layout>
```
