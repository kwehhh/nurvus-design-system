For maps like "Where in the world": visits by country, orders by country. Every country is drawn, and each one in `data` is shaded by its `value`: one hue in five steps, further from the ground the more a place has. Give each place its two-letter code (ISO 3166-1: `US`, `JP`, `GB`). Point at a place, or Tab to the map and use ← →, for its name, its number and its share. For a ranked list of the same numbers, put a [BarList](#/Visualizations/BarList) beside it.

### Visits by Country
Made-up numbers. `valueLabel` puts the number in words for the tooltip and a screen reader, and `rangeLabel` does the same for the key. Singapore and Hong Kong are too small to see at this size, so they get a dot.
```jsx
import { WorldMap } from '@nurvus/ui';

const visits = [
  { code: 'US', value: 31 }, { code: 'GB', value: 9 }, { code: 'CA', value: 6 }, { code: 'DE', value: 5 }, { code: 'JP', value: 3 },
  { code: 'SG', value: 4 }, { code: 'BR', value: 1 }, { code: 'AU', value: 1 }, { code: 'CN', value: 1 }, { code: 'ZA', value: 1 },
  { code: 'FI', value: 1 }, { code: 'HK', value: 1 },
];
const words = (n) => `${n} ${n === 1 ? 'visit' : 'visits'}`;

<WorldMap
  label="Visits by country"
  data={ visits }
  valueLabel={ words }
  rangeLabel={ (from, to) => (to === null ? `${from}+ visits` : to === from ? words(from) : `${from}–${to} visits`) }
  valueName="Visits"
  locale="en-US"
/>
```

A screen reader hears a list named "Visits by country", the largest first: "United States: 31 visits, 48%". The table under the map has the same numbers, with each place's share.

### In a Panel
A map reads best in a card with a title and a line on what is counted. Here the card fades (`variant="gradient"`), as on a page of figures.
```jsx
import { Panel, WorldMap } from '@nurvus/ui';

<Panel variant="gradient" title="Where in the World" subtitle="Visits by country, last 30 days">
  <WorldMap
    label="Visits by country, last 30 days"
    data={ [{ code: 'US', value: 31 }, { code: 'GB', value: 9 }, { code: 'CA', value: 6 }, { code: 'DE', value: 5 }, { code: 'JP', value: 3 }, { code: 'SG', value: 4 }] }
    valueLabel={ (n) => `${n} visits` }
    locale="en-US"
  />
</Panel>
```

### Bigger Numbers and Your Own Steps
The five steps start at 1, 2, 4, 8 and 16 for numbers up to 31, and grow with the largest value after that (1, 100, 200, 400 and 800 for a thousand), so the darkest step is always reached. `steps` sets where each one starts yourself.
```jsx
import { WorldMap } from '@nurvus/ui';

<WorldMap
  label="Orders by country"
  data={ [{ code: 'US', value: 1240 }, { code: 'DE', value: 610 }, { code: 'FR', value: 380 }, { code: 'IN', value: 220 }, { code: 'MX', value: 90 }, { code: 'NG', value: 12 }] }
  steps={ [1, 50, 250, 500, 1000] }
  valueLabel={ (n) => `${n.toLocaleString('en-US')} orders` }
  valueName="Orders"
  table="Show the countries as a table"
  locale="en-US"
/>
```

### Nothing Yet
With no numbers the map is still drawn, all grey, and says so under it.
```jsx
import { WorldMap } from '@nurvus/ui';

<WorldMap label="Visits by country" data={ [] } emptyLabel="No visits in this range" />
```

### In Another Language
The places' names come from the browser's own list of regions, in `locale`. `nameLabel` changes one your way.
```jsx
import { WorldMap } from '@nurvus/ui';

<WorldMap
  label="Besuche nach Land"
  data={ [{ code: 'DE', value: 12 }, { code: 'AT', value: 4 }, { code: 'CH', value: 3 }, { code: 'US', value: 2 }] }
  valueLabel={ (n) => `${n} Besuche` }
  keyName="Land"
  valueName="Besuche"
  table="Als Tabelle zeigen"
  locale="de-DE"
/>
```

### Rules
- **One hue, five steps.** More is further from the ground: darker in a light theme, brighter in a dark one. A place with nothing stays grey.
- **Never colour alone.** The key names the steps, every lit place says its number (tooltip, screen reader), and the table holds them all. Keep the table, or give the numbers beside the map (a BarList).
- **A dot for a country too small to see.** The key says what a dot is when there is one.
- **Counts, not rates.** Big countries draw the eye: say what is counted in the title, and use a BarList when the ranking matters more than the place.
- **The shapes.** Natural Earth's countries (public domain), in the Equal Earth projection, without Antarctica. A place the map has no shape or dot for is named under it ("Not on the map") and stays in the table.
