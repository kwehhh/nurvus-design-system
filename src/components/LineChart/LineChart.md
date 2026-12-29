A line through one value for each key, smoothed, with a faint area under it: how something rises and falls over the hours of a day or the days of a month. `data` is the points in order, each a `key` (a day as `YYYY-MM-DD`, an hour, any name) and a `value`; `label` names the chart. It is [ColumnChart](#/Visualizations/ColumnChart) drawn as a line, with the same scale, words, keys, tooltip and table: every point says its number in words, to a screen reader and in a tooltip under the pointer or the keyboard's focus, and a table under the chart holds every number. Use a line when the shape over time is the point (when in the day, the trend over a month); use columns when each day's own number matters more.

### Visits per Day
Thirty days, made up: the points are drawn (31 or fewer), the area under the line is a faint wash of its colour. `valueLabel` puts the number in words for the tooltip and a screen reader ("3 visits"). Point at the chart for a tooltip and a hairline down to the axis, or Tab to it and use ← → (Home and End for the ends); "Show as a table" opens every number.
```jsx
import { LineChart } from '@nurvus/ui';

// Made up: visits per day, 18 Nov – 17 Dec 2026.
const VISITS = [3, 1, 2, 5, 4, 2, 1, 6, 5, 3, 4, 8, 7, 3, 5, 4, 2, 9, 6, 7, 4, 2, 5, 8, 6, 5, 3, 7, 6, 10];
const data = VISITS.map((value, i) => ({ key: new Date(Date.UTC(2026, 10, 18 + i)).toISOString().slice(0, 10), value }));

<LineChart
  label="Visits per day"
  data={ data }
  valueLabel={ (n) => (n === 1 ? '1 visit' : `${n} visits`) }
  keyName="Day"
  valueName="Visits"
  locale="en-US"
/>
```

### By Hour
Requests by the hour they came in, as a line. `keyLabel` writes a key for each place it goes: `axis` under the chart, `short` in the tooltip and the table, `full` for a screen reader.
```jsx
import { LineChart } from '@nurvus/ui';

// Made up: requests by hour.
const REQUESTS = [14, 12, 3, 0, 5, 7, 2, 0, 4, 2, 24, 1, 0, 8, 12, 7, 1, 16, 2, 5, 2, 14, 0, 3];
const data = REQUESTS.map((value, h) => ({ key: String(h).padStart(2, '0'), value }));
const clock = (h) => `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`;
const hour = (key, form) => (form === 'axis' ? clock(+key) : form === 'short' ? `${clock(+key)} – ${clock((+key + 1) % 24)}` : `from ${clock(+key)} to ${clock((+key + 1) % 24)}`);

<LineChart label="Requests by hour" data={ data } keyLabel={ hour } keyName="Hour" valueName="Requests" valueLabel={ (n) => `${n} requests` } height={ 140 } />
```

### Ninety Days
Three months in the same width: with more than 31 points they are not drawn, only the line, and the point under the pointer or the focus shows. On a phone a press shows the tooltip over the point under the finger, and sliding left or right moves it along; the table has every day.
```jsx
import { LineChart } from '@nurvus/ui';

// Made up: a quiet start, then busier.
const data = Array.from({ length: 90 }, (_, i) => ({
  key: new Date(Date.UTC(2026, 8, 19 + i)).toISOString().slice(0, 10),
  value: Math.max(0, Math.round(2 + i / 12 + 3 * Math.sin(i / 3) + ((i * 7) % 5) - 2)),
}));

<LineChart label="People per day, 90 days" data={ data } valueLabel={ (n) => `${n} people` } valueName="People" locale="en-US" />
```

### People, Bots and Others
More than one line on the one scale (for example people, bots and others each day). `series` names two to four fields of each point; each line takes the theme's chart colours (`--nv-chart-1` to `--nv-chart-4`, chosen for every theme so lines stay apart with full colour vision and the two common colour blindnesses), is named in a legend over the chart and again at its end, and each point says every value. The table has a column for each.
```jsx
import { LineChart } from '@nurvus/ui';

// Made up: 4 – 17 Dec 2026.
const PEOPLE = [3, 5, 4, 8, 6, 2, 1, 7, 9, 6, 5, 8, 10, 7];
const BOTS = [12, 15, 9, 14, 20, 18, 11, 13, 16, 22, 19, 17, 15, 21];
const OTHERS = [2, 1, 3, 2, 4, 1, 0, 2, 3, 1, 2, 4, 3, 2];
const data = PEOPLE.map((people, i) => ({ key: new Date(Date.UTC(2026, 11, 4 + i)).toISOString().slice(0, 10), people, bots: BOTS[i], others: OTHERS[i] }));

<LineChart
  label="People, bots and others per day"
  data={ data }
  series={ [{ dataKey: 'people', name: 'People' }, { dataKey: 'bots', name: 'Bots' }, { dataKey: 'others', name: 'Others' }] }
  locale="en-US"
/>
```

### Just the Line
`area={ false }` leaves the wash out, and `dots={ false }` the points, but for the one under the pointer or the focus (`dots` draws them all, even past 31). `table={ false }` leaves the table out: then give the numbers on the page some other way.
```jsx
import { LineChart } from '@nurvus/ui';

const data = [
  { key: '2026-12-11', value: 12 }, { key: '2026-12-12', value: 18 }, { key: '2026-12-13', value: 9 },
  { key: '2026-12-14', value: 22 }, { key: '2026-12-15', value: 17 }, { key: '2026-12-16', value: 25 },
  { key: '2026-12-17', value: 14 },
];

<LineChart label="Visits per day" data={ data } area={ false } dots={ false } valueLabel={ (n) => `${n} visits` } valueName="Visits" locale="en-US" />
```

### Nothing in This Range
No points: `emptyLabel` says so in the chart's place.
```jsx
import { LineChart } from '@nurvus/ui';

<LineChart label="Visits per day" data={ [] } emptyLabel="No visits in these 7 days" />
```

### In the Dark Theme
The same line in Tokyo Neon, in a [Panel](#/Components/Panel): the line, the wash and the points take the theme's accent.
```jsx
import { LineChart, Panel } from '@nurvus/ui';

const REQUESTS = [14, 12, 3, 0, 5, 7, 2, 0, 4, 2, 24, 1, 0, 8, 12, 7, 1, 16, 2, 5, 2, 14, 0, 3];
const data = REQUESTS.map((value, h) => ({ key: String(h).padStart(2, '0'), value }));

<div data-theme="tokyo-neon" style={ { padding: 16, borderRadius: 12, background: 'var(--nv-bg)', color: 'var(--nv-text)' } }>
  <Panel title="Requests by Hour">
    <LineChart label="Requests by hour" data={ data } keyName="Hour" valueName="Requests" valueLabel={ (n) => `${n} requests` } height={ 140 } />
  </Panel>
</div>
```

### The Tooltip Beside the Pointer
`tooltip="pointer"` puts the tooltip beside the mouse and moves it with it, the number on a line of its own. Use it on a page of several charts read with a mouse, where the eye is already at the pointer. The keyboard and a finger keep the tooltip over the point. `tooltipVariant="surface"` makes the tooltip a raised card of the theme's own surface, where the default bubble would shout over the data. ColumnChart takes both props.
```jsx
import { LineChart } from '@nurvus/ui';

<LineChart label="Visits by hour" tooltip="pointer" tooltipVariant="surface" valueLabel={ (n) => `${n} visits` } data={ [
  { key: '9 AM', value: 3 }, { key: '10 AM', value: 7 }, { key: '11 AM', value: 2 }, { key: '12 PM', value: 5 }, { key: '1 PM', value: 8 }, { key: '2 PM', value: 4 },
] } />
```

### Rules
- **One line in the accent; two to four in the chart colours.** One measure is one line in ColumnChart's colour (the theme's `chart-single`), no legend. Measures of the same kind and size (people, bots and others, all visits a day) can share the chart with `series`: each line in a chart colour, named in a legend and at its end (the names moved apart so they never touch), in forced colours dashed or dotted, so a line is never told by colour alone; no area under them. A fifth folds into Other or goes on a chart of its own. Two measures of a different size (requests and visitors) are still two charts, one under the other, never one chart with two scales.
- **A 2 line, smoothed without overshoot.** The line is 2 wide at any size and curves through every point without going past either point of a stretch: it never bumps over the top or dips under zero where the data does not. The area under it is the same colour at 14%, a wash that carries nothing the line does not.
- **Points when there are few.** Up to 31 points each gets an 8 dot; more, only the line, so 90 days do not turn into beads. The point under the pointer or the focus always shows, 10 across with a ring of the surface, and a hairline down the plot.
- **ColumnChart's scale and words.** Hairlines at whole numbers, a few labels under the chart (each one up to seven; more, the first, the middle and the last), the number in words for every point (a screen reader, the tooltip), and every number in a table, so the tooltip only adds and never gates.
- **One tab stop.** The points are a list named by `label`: Tab reaches it once, ← → move along it, Home and End go to the ends; each point's target is the whole height of the plot and its share of the width.
