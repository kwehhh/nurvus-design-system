On a page in another language, every word a bar shows or says is a prop: `label`, `statusLabel` for the status's word, and `locale` for how the percent is written (Turkish puts the sign first: %40). Left out, a bar writes "40%" and says Done, Needs attention or Failed, as always. The example In Another Language shows all three.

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

### In Another Language
From johnyagiz.dev's Turkish page (John, 21 Dec 2026: "perhaps we can also add i18n japanese language support? And Turkish? My dad will be proud"). `locale` writes the percent the language's way, here with the sign first (%40, %100); `statusLabel` is the status's word ("Tamamlandı", done), beside its icon and heard after the value ("%100, Tamamlandı"); and `label` names the bar, because without one a screen reader hears "Progress". `lang` on each tells a screen reader to read it in Turkish. For any other way of writing the number, `format`: (n) => `${n} percent`.
```jsx
import { Layout, Progress } from '@nurvus/ui';

<Layout itemSpacing={ 24 } style={ { maxWidth: 360 } }>
  <Progress lang="tr" label="Fotoğraflar yükleniyor" percent={ 40 } locale="tr" showValue />
  <Progress lang="tr" label="Yedekleme" status="success" percent={ 100 } locale="tr" statusLabel="Tamamlandı" showValue />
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

### Two Colours
For a few bars side by side, each saying how much (skills, scores), `fill="gradient"` fades the bar along its length, from the theme's `progress-from` to its `progress-to`, and the number beside it takes the accent. From johnyagiz.dev's skill bars (John, 20 Dec 2026: "I prefer the look and feel of the current site skill bars can we add them to NURVUS?"). Tokyo Neon runs from teal to violet, his pick ("Yes middle is perfect"); the other themes fade from their accent to their accent's fill, except where those are the same colour or nearly (Apollo White, Paper, Dopamine and Outworld): there the bar fades from the accent into the theme's code-keyword purple (John, 20 Dec 2026, picked from flat, that purple, or the code green into the accent). Only an active bar: success, warning and critical keep their one colour, because the colour is what they mean.
```jsx
import { Layout, Progress } from '@nurvus/ui';

<Layout itemSpacing={ 16 } style={ { maxWidth: 360 } }>
  <Progress label="TypeScript" percent={ 90 } fill="gradient" size="large" showValue />
  <Progress label="React" percent={ 85 } fill="gradient" size="large" showValue />
  <Progress label="CSS" percent={ 75 } fill="gradient" size="large" showValue />
  <Progress label="Node.js" percent={ 60 } fill="gradient" size="large" showValue />
</Layout>
```

### The Top One
`highlight` picks one bar out from the others, the one to look at first: it takes two colours of its own, `progress-highlight-from` to `progress-highlight-to`, and its number the warning colour. One to a list, or none stands out. The glow johnyagiz.dev puts around it stays that site's own: a NURVUS bar has no shadow.
```jsx
import { Layout, Progress } from '@nurvus/ui';

<Layout itemSpacing={ 16 } style={ { maxWidth: 360 } }>
  <Progress label="TypeScript" percent={ 95 } highlight size="large" showValue />
  <Progress label="React" percent={ 85 } fill="gradient" size="large" showValue />
  <Progress label="CSS" percent={ 75 } fill="gradient" size="large" showValue />
</Layout>
```

### Sliding In
With `slideIn` the bar starts at 0 and slides to its value the first time it is on screen, once, in 1.1 seconds, fast at first and settling slowly; after that a new value glides in 0.3 seconds, as on any bar. It is for bars read as the page comes to them, like these, not for work going on: there a bar that moves by itself says something is happening. Screen readers hear the real value from the start, and with less motion asked for the bar is simply at its value. It waits until 18% of it is in the window, not counting the window's lowest 8%, on the web and in React Native.
```jsx
import { Layout, Progress } from '@nurvus/ui';

<Layout itemSpacing={ 16 } style={ { maxWidth: 360 } }>
  <Progress label="TypeScript" percent={ 95 } highlight slideIn size="large" showValue />
  <Progress label="React" percent={ 85 } fill="gradient" slideIn size="large" showValue />
  <Progress label="CSS" percent={ 75 } fill="gradient" slideIn size="large" showValue />
</Layout>
```
