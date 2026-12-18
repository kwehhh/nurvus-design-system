From johnyagiz.dev's private stats page ("Where they came from", "What they read", "Countries"), after [ColumnChart](#/Visualizations/ColumnChart) (John, 17 Dec 2026: "yes to all"). Bars in a list, each as long as its value, its number written at its tip: which sites sent people, which parts they read, which countries they came from. `data` is the bars, each a `label` and a `value`; `label` names the list. The largest comes first unless `sort="none"`. Every number is on the page, so nothing hides in a tooltip and nothing needs a table: a screen reader hears each name and its number in words (`valueLabel`). For how many each day, over a week or a month, use ColumnChart.

### Where They Came From
The stats page's list, with made-up numbers: the site that sent each visit, the largest first. `valueLabel` puts the number in words for a screen reader ("12 visits"); `tag` adds a small Tag after a name, here for a link shared with a tag on it.
```jsx
import { BarList } from '@nurvus/ui';

// Made up: visits by the site that sent them, 18 Nov – 17 Dec 2026.
const data = [
  { label: 'None (typed in, a bookmark, or an app)', value: 14 },
  { label: 'www.google.com', value: 12 },
  { label: 'www.linkedin.com', value: 9, tag: 'your tag' },
  { label: 'github.com', value: 6 },
  { label: 'design.nurvus.ai', value: 3 },
  { label: 'duckduckgo.com', value: 1 },
];

<BarList label="Where they came from" data={ data } valueLabel={ (n) => (n === 1 ? '1 visit' : `${n} visits`) } locale="en-US" />
```

### What They Read
Shares in the page's own order: `sort="none"` keeps the order given (a list, not a ranking), `max={ 100 }` makes a whole bar 100%, and `format` writes the number at the tip.
```jsx
import { BarList } from '@nurvus/ui';

// Made up: the share of visits that kept each part of the page on screen for 3 seconds or more.
const data = [
  { label: 'Top', value: 100 },
  { label: 'About', value: 64 },
  { label: 'Skills', value: 41 },
  { label: 'Career', value: 38 },
  { label: 'Projects', value: 52 },
  { label: 'Contact', value: 17 },
];

<BarList
  label="What they read"
  data={ data }
  sort="none"
  max={ 100 }
  format={ (n) => `${n}%` }
  valueLabel={ (n) => `${n}% of visits` }
/>
```

### The First Five, Then All
`limit` shows the first few and a "Show all" button under them; pressed, it shows the rest and turns into "Show fewer". The button says whether the list is open (`aria-expanded`) and which list it opens.
```jsx
import { BarList } from '@nurvus/ui';

// Made up: visits by country.
const data = [
  ['United States', 31], ['Canada', 6], ['United Kingdom', 5], ['Germany', 4], ['India', 4], ['Australia', 3],
  ['Netherlands', 2], ['France', 2], ['Japan', 1], ['Brazil', 1], ['Unknown', 2],
].map(([label, value]) => ({ label, value }));

<BarList label="Countries" data={ data } limit={ 5 } valueLabel={ (n) => (n === 1 ? '1 visit' : `${n} visits`) } locale="en-US" />
```

### Names That Link
`href` makes a name a link: here each page that sent people, to open it. A long name wraps rather than being cut off.
```jsx
import { BarList } from '@nurvus/ui';

// Made up: the full address of the page that sent them.
const data = [
  { label: 'https://example.com/blog/design-systems-worth-reading', href: 'https://example.com/blog/design-systems-worth-reading', value: 8 },
  { label: 'https://example.org/weekly/issue-42', href: 'https://example.org/weekly/issue-42', value: 5 },
  { label: 'https://example.net/', href: 'https://example.net/', value: 2 },
];

<BarList label="Pages that linked" data={ data } valueLabel={ (n) => `${n} requests` } />
```

### A Badge Before the Name
`badge` puts a short code in a small [Tag](#/Components/Tag) before a name (17 Dec 2026, from the stats page's countries, as GoAccess shows them: the continent first). Codes of one length line the names up; a long name wraps beside its badge. The badge is read before the name ("NA, United States").
```jsx
import { BarList } from '@nurvus/ui';

// Made up: visits by country, each with its continent.
const data = [
  { label: 'United States', badge: 'NA', value: 31 },
  { label: 'Germany', badge: 'EU', value: 6 },
  { label: 'United Kingdom', badge: 'EU', value: 5 },
  { label: 'India', badge: 'AS', value: 4 },
  { label: 'Brazil', badge: 'SA', value: 1 },
];

<BarList label="Countries" data={ data } valueLabel={ (n) => (n === 1 ? '1 visit' : `${n} visits`) } locale="en-US" style={ { maxWidth: 420 } } />
```

### Nothing in This Range
No bars: the list says so (`emptyLabel`), in muted text where the bars would be.
```jsx
import { BarList } from '@nurvus/ui';

<BarList label="Where they came from" data={ [] } emptyLabel="No visits in these 7 days" />
```

### In the Dark Theme
The same list in Tokyo Neon (a theme nests: `data-theme` on any element), on a Panel as the stats page has it.
```jsx
import { BarList, Panel } from '@nurvus/ui';

const data = [['www.google.com', 12], ['www.linkedin.com', 9], ['github.com', 6], ['design.nurvus.ai', 3]].map(([label, value]) => ({ label, value }));

<div data-theme="tokyo-neon" style={ { padding: 16, borderRadius: 12, background: 'var(--nv-bg)', color: 'var(--nv-text)' } }>
  <Panel title="Where They Came From">
    <BarList label="Where they came from" data={ data } valueLabel={ (n) => `${n} visits` } locale="en-US" />
  </Panel>
</div>
```

### Rules
- **One series, one colour, no legend.** A BarList is one measure over its names, so its bars are one colour, ColumnChart's: the theme's `chart-single` (the accent with 12% of the page in it; in Tokyo Neon the deeper violet #6E6DF8, the stats page's), which passes the chart colour check (its lightness band, chroma and contrast) in every theme but one: Newsprint is black and white by design, so its bars are charcoal, which the check reads as grey and darker than its band. They still stand far out from the card, and every number is written at its tip. Two measures are two lists. The number at the tip is the text colour, never the accent.
- **The largest first, unless the order means something.** `sort="value"` (the default) ranks the bars, and the list is an `ol`; `sort="none"` keeps your order (a page's own parts, the days of the week), and the list is a `ul`.
- **The number at the tip, so no tooltip.** Every bar's number is written beside it, so everything the picture says is already text: nothing is only under a pointer, and no table is needed. A screen reader hears the name, a Tag if there is one, and the number in words (`valueLabel`); the bars themselves are hidden from it.
- **Thin bars, square where they start.** Each bar 10 thick (as the stats page draws them), 4 round at its tip, 2 long at the least when its value is above zero; zero draws no bar and says 0. `max` sets what a whole bar is (100 for percentages); without it the longest bar is the largest value.
- **Names wrap.** The name takes 38% of the width (6rem at the least) and wraps a long one, an address for one, rather than cutting it off. In a column under 22rem wide the name sits over its bar, and the bar takes the whole width.
- **A few, then all.** With many names, `limit` shows the first ones and a "Show all" button, a ghost [Button](#/Components/Button): the rest are in the page, folded, and the button's `aria-expanded` says so.
