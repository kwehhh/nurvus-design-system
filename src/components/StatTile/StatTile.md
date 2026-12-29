For numbers like People, Visits, Typical time on the page and Read to the end. One number and what it is, in a tile: how many people came this month, how many visits, how long a page is read. `label` says what it is and `value` is the number; `hint` adds a line on what it counts. With `previous`, the number for the period before, the tile also says how it compares: ▲ or ▼, the change in percent against the period named in `compare`, and what it was then. When the number is the whole story, a tile says it better than a chart with one bar. For how it went day by day, put a [ColumnChart](#/Visualizations/ColumnChart) under the tiles.

A tile is 16 in, as a [Panel](#/Components/Panel); on a phone (under 640 wide) it is 8 in, as a Panel is there, so a number and its line keep the width ([Spacing → On a Phone](#/Foundations/Spacing)).

### A Row of Headline Numbers
Tiles with made-up numbers, in a [Grid](#/Components/Grid): People is the `hero`, the number the page leads with, drawn large. A `value` that is text ("2m 10s") is written as it is.
```jsx
import { Grid, StatTile } from '@nurvus/ui';

// Made up: 18 Nov – 17 Dec 2026, against 19 Oct – 17 Nov.
<Grid columns={ { base: 1, sm: 2, lg: 4 } } gap={ 16 }>
  <StatTile hero label="People" value={ 128 } previous={ 104 } compare="the 30 days before" upIs="good" hint="Different visitors (address + browser)" locale="en-US" />
  <StatTile label="Visits" value={ 171 } previous={ 176 } compare="the 30 days before" upIs="good" hint="The same person within 30 min is one visit" locale="en-US" />
  <StatTile label="Typical time on the page" value="2m 10s" hint="Half the visits stay longer" />
  <StatTile label="Read to the end" value={ 41 } format={ (n) => `${n}%` } hint="Of visits that started reading" locale="en-US" />
</Grid>
```

A screen reader reads the tile in order: "People, 128, Different visitors (address + browser), Up 23% vs the 30 days before, · 104 then". It hears "Up" or "Down" in words where the screen shows the arrow.

### Up Is Good, Up Is Bad
`upIs` says which way is good news, and the arrow takes the theme's success or danger colour. More people is good news (`upIs="good"`), more errors is bad news (`upIs="bad"`), and a number that is neither (`upIs="neutral"`, the default) keeps a muted arrow. The words stay in the text colour; only the arrow is coloured, so the colour never has to carry the news alone.
```jsx
import { Grid, StatTile } from '@nurvus/ui';

<Grid columns={ { base: 1, sm: 3 } } gap={ 16 }>
  <StatTile label="People" value={ 128 } previous={ 104 } compare="last month" upIs="good" locale="en-US" />
  <StatTile label="Server errors" value={ 9 } previous={ 3 } compare="last month" upIs="bad" locale="en-US" />
  <StatTile label="Pages read" value={ 212 } previous={ 240 } compare="last month" locale="en-US" />
</Grid>
```

### When There Is Nothing to Compare With
`previous={ null }` says the period before is not known (the logs start later), and the line says so: `noPrevious`, or "No period before to compare". From none, the tile says "Up from none" rather than a percent it cannot have; the same number says "The same as".
```jsx
import { Grid, StatTile } from '@nurvus/ui';

<Grid columns={ { base: 1, sm: 3 } } gap={ 16 }>
  <StatTile label="People" value={ 7 } previous={ null } locale="en-US" />
  <StatTile label="Shared links" value={ 4 } previous={ 0 } compare="the 7 days before" upIs="good" locale="en-US" />
  <StatTile label="Visits" value={ 13 } previous={ 13 } compare="the 7 days before" upIs="good" locale="en-US" />
</Grid>
```

### In the Dark Theme
The same tiles in Tokyo Neon: the tile is the theme's surface, and the arrows take its success and danger colours.
```jsx
import { Grid, StatTile } from '@nurvus/ui';

<div data-theme="tokyo-neon" style={ { padding: 16, borderRadius: 12, background: 'var(--nv-bg)', color: 'var(--nv-text)' } }>
  <Grid columns={ { base: 1, sm: 2 } } gap={ 16 }>
    <StatTile hero label="People" value={ 128 } previous={ 104 } compare="the 30 days before" upIs="good" locale="en-US" />
    <StatTile label="Server errors" value={ 9 } previous={ 3 } compare="the 30 days before" upIs="bad" locale="en-US" />
  </Grid>
</div>
```

### Gradient
`variant="gradient"` fades the tile from its top to its foot, as a [Panel](#/Components/Panel)'s does: for a page whose panels fade too. One fill on a screen.
```jsx
import { Grid, StatTile } from '@nurvus/ui';

<Grid columns={ { base: 1, sm: 3 } } gap={ 16 }>
  <StatTile variant="gradient" hero label="People" value={ 72 } hint="Different visitors (address + browser)" locale="en-US" />
  <StatTile variant="gradient" label="Visits" value={ 83 } hint="The same person within 30 min is one visit" locale="en-US" />
  <StatTile variant="gradient" label="Typical time on the page" value="29s" hint="Half the visits stay longer" />
</Grid>
```

### Rules
- **The number is the chart.** One number, large, in the page's own sans and semibold: no bar, no gauge. Its digits are the font's own (tabular figures are for numbers in a column), and it wraps rather than leave its tile.
- **One hero at the most.** `hero` draws the number 3rem, for the one number the page leads with. Two heroes compete, so the rest stay 1.875rem.
- **Sentence case, no colon.** The label is a few words in the muted text ("Typical time on the page"); `hint` says what the number counts, when that is not obvious.
- **Against a named period.** The change is in percent, rounded, against the period `compare` names ("the 30 days before", "last month"), with what it was then, muted. Up from none is said in words, not as a percent.
- **The colour is the arrow's alone.** The arrow is the theme's success colour when the number went the good way and its danger colour when it went the bad way, as `upIs` says; muted when neither. The words are the text colour, because Apollo White's green is under 4.5:1 on a tile, but as a shape it needs 3:1, and it has 4.18.
- **Never colour alone.** The arrow's shape (▲ or ▼) says the direction on the screen, and a screen reader hears "Up" or "Down" in words; the arrow itself is hidden from it.
