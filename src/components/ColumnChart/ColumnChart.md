John, 17 Dec 2026, of johnyagiz.dev's private stats page and its "People per day" chart: "How did you do the CHART? can you create that as a component on NURVUS as well". One column for each key, as tall as its value, from a baseline: how many each day over a week, a month or three. `data` is the columns in order, each a `key` (a day as `YYYY-MM-DD`, or any name) and a `value`; `label` names the chart. Every column says its number in words, to a screen reader and in a tooltip under the pointer or the keyboard's focus, and a table under the chart holds every number, so nothing is only in the picture. For how busy each day of a few months is at a glance, as squares, see [Heatmap](#/Components/Heatmap), for names ranked by how many, [BarList](#/Visualizations/BarList), and for the shape over time as a line, [LineChart](#/Visualizations/LineChart).

### People per Day
The stats page's chart, with made-up numbers: 30 days, one column each, the number of people who came. `valueLabel` puts the number in words for the tooltip and a screen reader ("3 people"), `keyName` and `valueName` head the table's columns. Point at a column for its tooltip, or Tab to the chart and use ← → (Home and End for the ends); "Show as a table" opens every number.
```jsx
import { ColumnChart } from '@nurvus/ui';

// Made up: people per day, 18 Nov – 17 Dec 2026.
const PEOPLE = [2, 0, 1, 3, 1, 0, 0, 4, 2, 1, 1, 5, 3, 0, 2, 1, 0, 6, 2, 3, 1, 0, 2, 4, 1, 1, 0, 3, 2, 5];
const data = PEOPLE.map((value, i) => ({ key: new Date(Date.UTC(2026, 10, 18 + i)).toISOString().slice(0, 10), value }));

<ColumnChart
  label="People per day"
  data={ data }
  valueLabel={ (n) => (n === 1 ? '1 person' : `${n} people`) }
  keyName="Day"
  valueName="People"
  locale="en-US"
/>
```

### A Week
Up to seven columns, each gets its label under it; more, the first, the middle and the last, so the labels never crowd.
```jsx
import { ColumnChart } from '@nurvus/ui';

const data = [
  { key: '2026-12-11', value: 12 }, { key: '2026-12-12', value: 18 }, { key: '2026-12-13', value: 9 },
  { key: '2026-12-14', value: 22 }, { key: '2026-12-15', value: 17 }, { key: '2026-12-16', value: 25 },
  { key: '2026-12-17', value: 14 },
];

<ColumnChart label="Visits per day" data={ data } valueLabel={ (n) => `${n} visits` } valueName="Visits" locale="en-US" />
```

### Ninety Days
Three months in the same width: the columns get thinner (still 2 apart), the scale the same. On a phone a column can be under a finger's width: a press shows the tooltip over the column under it, and sliding left or right moves it along; the table has every day.
```jsx
import { ColumnChart } from '@nurvus/ui';

// Made up: a quiet start, then busier.
const data = Array.from({ length: 90 }, (_, i) => ({
  key: new Date(Date.UTC(2026, 8, 19 + i)).toISOString().slice(0, 10),
  value: Math.max(0, Math.round(2 + i / 12 + 3 * Math.sin(i / 3) + ((i * 7) % 5) - 2)),
}));

<ColumnChart label="People per day, 90 days" data={ data } valueLabel={ (n) => `${n} people` } valueName="People" locale="en-US" />
```

### Not Days
Any keys: here the 24 hours of a day. `keyLabel` writes a key for each place it goes: `axis` under a column, `short` in the tooltip and the table, `full` for a screen reader.
```jsx
import { ColumnChart } from '@nurvus/ui';

const REQUESTS = [14, 12, 3, 0, 5, 7, 2, 0, 4, 2, 9, 3, 6, 7, 11, 6, 2, 3, 4, 5, 1, 14, 6, 3];
const data = REQUESTS.map((value, h) => ({ key: String(h).padStart(2, '0'), value }));
const hour = (key, form) => (form === 'axis' ? `${key}:00` : form === 'short' ? `${key}:00–${key}:59` : `from ${key}:00 to ${key}:59`);

<ColumnChart label="Requests by hour" data={ data } keyLabel={ hour } keyName="Hour" valueName="Requests" valueLabel={ (n) => `${n} requests` } height={ 120 } />
```

### Nothing in This Range
No columns: the chart says so, in your words.
```jsx
import { ColumnChart } from '@nurvus/ui';

<ColumnChart label="People per day" data={ [] } emptyLabel="Nobody yet in this range" />
```

### In the Dark Theme
The same chart in Tokyo Neon (a theme nests: `data-theme` on any element): its `chart-single`, the deeper violet #6E6DF8, brighter under the pointer.
```jsx
import { ColumnChart, Panel } from '@nurvus/ui';

const data = [3, 5, 2, 6, 4, 7, 5, 8, 6, 9, 7, 10, 8, 6].map((value, i) => ({ key: new Date(Date.UTC(2026, 11, 4 + i)).toISOString().slice(0, 10), value }));

<div data-theme="tokyo-neon" style={ { padding: 16, borderRadius: 12, background: 'var(--nv-bg)', color: 'var(--nv-text)' } }>
  <Panel>
    <ColumnChart label="People per day" data={ data } valueLabel={ (n) => `${n} people` } valueName="People" locale="en-US" />
  </Panel>
</div>
```

### Rules
- **One series, one colour, no legend.** A ColumnChart is one measure over its keys, so its columns are one colour, the theme's `chart-single` (the accent with 12% of the page in it; Tokyo Neon a deeper violet): the chart colour check (its lightness band, chroma and contrast) passes in every theme with it, where the accent alone is too light for a chart in Arcane and Outworld, but one: Newsprint is black and white by design, so its columns are charcoal, which the check reads as grey and darker than its band. They still stand far out from the card (7.1:1), and every number is in words and in the table. Two measures are two charts, never a second axis. Under the pointer or the focus a column goes past the accent toward the text. Measured in the browser on this page:

| Theme | Column, page | Column, Panel | Under the pointer, Panel |
|---|---|---|---|
| Apollo White | 4.78 | 4.26 | 6.86 |
| Dopamine | 4.63 | 4.23 | 6.63 |
| Tokyo Neon | 4.93 | 4.67 | 7.06 |
| Arcane | 5.75 | 5.33 | 8.08 |
| Outworld | 6.32 | 5.84 | 8.47 |
| Nether, Nether Neon | 5.28 | 4.78 | 7.55 |
| Paper | 4.32 | 4.74 | 8.00 |
| Newsprint | 7.09 | 7.95 | 13.20 |

- **Thin columns, square on the baseline.** Each column at most 24 wide, 4 round at its top and square where it stands, at least 2 apart so the card shows between them. A value above zero is never drawn under 2 tall; zero draws nothing over the baseline.
- **Lines at whole numbers, a few labels.** The scale goes up in steps of 1, 2 or 5 (times 10, 100…), four at most above zero; its lines are hairlines, the baseline a little stronger, the numbers muted text on the left. Under the columns: each one's label up to seven, more, the first, the middle and the last. Text is never the accent.
- **The number in words, everywhere.** Every column is a list item that says its key and value ("Wednesday, December 17, 2026: 5 people"); the tooltip says the number first ("5 people · Wed, Dec 17"). The table under the chart ("Show as a table") holds every number, headed by `keyName` and `valueName`: the tooltip only adds, it never holds a number nothing else has. Leave the table out (`table={ false }`) only where the numbers are on the page already.
- **One tab stop.** Tab reaches the chart's first column (then the table's "Show as a table"); ← → move along the columns, Home and End to the ends, and the tooltip follows. Esc hides the tooltip; it stays hidden until the pointer moves.
- **Values of 0 or more.** A ColumnChart counts things. Values under zero are drawn as zero; for money in and out, use two charts or a table.
