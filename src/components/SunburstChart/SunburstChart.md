From the bundle analyzers' sunburst (rollup-plugin-visualizer, the one Vite uses; John, 18 Dec 2026, for the [Bundle Size](#/Guides/Bundle%20size) page: "use the example I shared"). A whole and its parts, in rings: the whole in the middle, its parts round it, their parts in the next ring out. `data` is the inner ring, each with a `name` and a `value` (a leaf) or `children` (a branch, as big as its children together); `label` names the chart. The inner ring's branches take the theme's chart colours in the order given (`--nv-chart-1` to `--nv-chart-4`), and each keeps its colour outward. Point at an arc, or Tab to the chart and use ← → (Home and End for the ends): the middle says its name, its value and its share of the whole, and every arc but it, its branch and its parts dims. A legend names the inner ring with its numbers, and "Show as a table" opens every number. Use it for a whole made of parts made of parts (a bundle, a disk, a budget); to compare a few parts with each other, a [BarList](#/Visualizations/BarList) reads closer.

### What a 3-Part App Downloads
The Bundle Size page's own chart, measured: an app that imports OptionCard, ThemeSwatch and ImageFallback, built by Vite. `muted` draws a branch in plain light grey, here what the app leaves out; past the inner ring each branch is a lighter tint of its colour; the middle says what is filled and its share of the whole ("21% of 62.8 KB"). `sort="none"` keeps the order given, `format` writes the bytes as KB, and `centerLabel` names the number in the middle.
```jsx
import { SunburstChart } from '@nurvus/ui';

// Measured 18 Dec 2026: @nurvus/ui 0.1.0-alpha.86, Vite 8, gzipped bytes. The totals are the builds' own; gzip
// can't be split by file, so each file's share is its minified size, scaled to them.
const LEFT_OUT = [
  ['Menu', 3540], ['ImageViewer', 3140], ['Heatmap', 2847], ['LineChart', 2784], ['ColumnChart', 2637],
  ['DateField', 2504], ['Anchor', 2380], ['Select', 2024], ['Calendar', 1897], ['Button', 1840], ['Table', 1820],
  ['Timeline', 1375], ['Grid', 1231], ['NavToggle', 1141], ['BarList', 1009], ['TextField', 987], ['Sidebar', 963],
  ['Dropdown', 916], ['Sheet', 843], ['StatTile', 838], ['Layout', 636], ['Progress', 636], ['FullPageModal', 615],
  ['HistoryList', 608], ['ToastHost', 600], ['Tooltip', 580], ['Checkbox', 575], ['LinkButton', 518],
  ['Loader', 516], ['Callout', 501], ['UploadCard', 492], ['Skeleton', 444], ['SummaryRow', 436], ['Panel', 426],
  ['SegmentedControl', 414], ['Badge', 408], ['Stack', 368], ['PageHeader', 365], ['DropZone', 332], ['Text', 315],
  ['Avatar', 307], ['EmptyState', 299], ['Divider', 255], ['Island', 223], ['Tag', 200], ['Kbd', 188],
  ['Title', 173], ['SkeletonRow', 169], ['ButtonGroup', 135], ['Link', 133], ['Shared code', 1980],
];

const data = [
  { name: 'The 3 parts you import', children: [{ name: 'OptionCard', value: 1090 }, { name: 'ThemeSwatch', value: 609 }, { name: 'ImageFallback', value: 477 }] },
  { name: 'Icon and its icons', children: [{ name: 'Icon', value: 291 }, { name: 'Every icon', value: 3325 }] },
  { name: 'Saved-theme restore', children: [{ name: "The 9 themes' colours", value: 4459 }, { name: 'The restore', value: 680 }] },
  { name: 'Core', children: [{ name: 'Core styles', value: 2386 }, { name: 'Shared code', value: 464 }] },
  { name: 'The 50 parts left out', muted: true, children: LEFT_OUT.map(([name, value]) => ({ name, value })) },
];

<SunburstChart
  label="What a 3-part app downloads"
  data={ data }
  sort="none"
  size={ 320 }
  centerLabel="Downloaded"
  format={ (n) => `${(n / 1024).toFixed(1)} KB` }
  valueLabel={ (n) => `${(n / 1024).toFixed(1)} kilobytes` }
  locale="en-US"
/>
```

### A Week, by the Hour
Made up: three branches and their parts, each ring's largest first (`sort`'s default). With nothing muted the middle says the whole.
```jsx
import { SunburstChart } from '@nurvus/ui';

const data = [
  { name: 'Work', children: [{ name: 'Writing code', value: 18 }, { name: 'Meetings', value: 9 }, { name: 'Email', value: 5 }, { name: 'Reviews', value: 6 }] },
  { name: 'Home', children: [{ name: 'Cooking', value: 7 }, { name: 'Kids', value: 14 }, { name: 'Cleaning', value: 4 }] },
  { name: 'Sleep', value: 52 },
  { name: 'Out', children: [{ name: 'Running', value: 4 }, { name: 'Friends', value: 6 }] },
];

<SunburstChart label="A week, by the hour" data={ data } centerLabel="Hours" valueLabel={ (n) => `${n} hours` } keyName="Where" valueName="Hours" locale="en-US" />
```

### One Ring
No `children`: one ring round the middle, a donut. Here a share of something: what is filled, of the whole.
```jsx
import { SunburstChart } from '@nurvus/ui';

const data = [
  { name: 'Read to the end', value: 312 },
  { name: 'Left halfway', value: 140 },
  { name: 'Left at the top', muted: true, value: 221 },
];

<SunburstChart label="How far people read" data={ data } sort="none" size={ 220 } centerLabel="Read on" valueLabel={ (n) => `${n} people` } locale="en-US" />
```

### Nothing to Show
No arcs: `emptyLabel` says so in the chart's place.
```jsx
import { SunburstChart } from '@nurvus/ui';

<SunburstChart label="What a 3-part app downloads" data={ [] } emptyLabel="Nothing built yet" />
```
