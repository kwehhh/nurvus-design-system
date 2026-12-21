From the skills radar on John's site (John, 20 Dec 2026: "lets add the radar chart to NURVUS"). Several scores of one thing, each on its own axis out from the middle, joined into a shape: a person's skills, a product's strengths, how a plan meets each of its goals. The shape shows at a glance where it is strong and where it is thin. `data` is the axes, clockwise from the top, each a `label` and a `value`; `max` is what the outer ring stands for (100 if you leave it out); `label` names the chart. The highest point stands out: its dot bigger, in the warning colour, with a glow, and its label bold with a star. A screen reader hears every axis and its value, the highest one said so, and "Show as a table" opens every number. For a few scores of different things, or to rank them, a [BarList](#/Visualizations/BarList) reads closer. On a page in another language every word the chart shows or says is a prop, and `locale` writes its numbers (the example In Another Language).

### Skills
John's own, from his site: eight axes out of 100, four rings at a quarter each. Creativity is the highest, so it stands out.
```jsx
import { RadarChart } from '@nurvus/ui';

const data = [
  { label: 'React', value: 90 },
  { label: 'TypeScript', value: 78 },
  { label: 'CSS & Motion', value: 95 },
  { label: 'Accessibility', value: 84 },
  { label: 'Design Systems', value: 88 },
  { label: 'Data Viz', value: 70 },
  { label: 'Performance', value: 80 },
  { label: 'Creativity', value: 100 },
];

<RadarChart label="Skills" data={ data } valueLabel={ (n) => `${n} out of 100` } keyName="Skill" valueName="Score" locale="en-US" />
```

### Fewer Axes
Five axes make a pentagon. Made up: a coffee's tasting notes, each out of 5, so `max={ 5 }` and five rings, one for each step; `format` writes the number in the table.
```jsx
import { RadarChart } from '@nurvus/ui';

const data = [
  { label: 'Aroma', value: 4 },
  { label: 'Acidity', value: 3 },
  { label: 'Sweetness', value: 5 },
  { label: 'Body', value: 2 },
  { label: 'Finish', value: 4 },
];

<RadarChart label="Tasting notes" data={ data } max={ 5 } rings={ 5 } size={ 400 } format={ (n) => `${n} of 5` } keyName="Note" valueName="Score" locale="en-US" />
```

### No Highlight
`highlight="none"` when no point should stand out: here a team's answers, where the highest is not the news. Made up: the share who agreed with each, in percent.
```jsx
import { RadarChart } from '@nurvus/ui';

const data = [
  { label: 'Clear goals', value: 72 },
  { label: 'Time to focus', value: 48 },
  { label: 'Good tools', value: 81 },
  { label: 'Room to grow', value: 55 },
  { label: 'Heard in meetings', value: 63 },
  { label: 'Would stay', value: 77 },
];

<RadarChart label="How the team feels" data={ data } highlight="none" format={ (n) => `${n}%` } valueLabel={ (n) => `${n}% agreed` } valueName="Agreed" locale="en-US" />
```

### Nothing to Show
No axes: `emptyLabel` says so in the chart's place.
```jsx
import { RadarChart } from '@nurvus/ui';

<RadarChart label="Skills" data={ [] } emptyLabel="No scores yet" />
```

### In Another Language
A coffee's taste in Japanese, as a Japanese café's card draws it, out of 5 (John, 21 Dec 2026, for johnyagiz.dev in Japanese and Turkish: "perhaps we can also add i18n japanese language support?"). Every word is a prop: `label` and the axes' own labels; `valueLabel`, each value in words for a screen reader; `table`, the words that open the table; `keyName` and `valueName`, its column headings; `highestLabel`, what a screen reader hears after the highest point's value, punctuation and all (", the highest" if you leave it out); `emptyLabel`; and `locale`, the language of the numbers. `lang` tells a screen reader to read it all in Japanese. Japanese, Chinese and Korean have no spaces for a label to wrap at, so a long label breaks mid-word on a narrow phone: keep each to about six characters (アクセシビリティ, eight, breaks at 360 wide).
```jsx
import { RadarChart } from '@nurvus/ui';

const data = [
  { label: '酸味', value: 4 },
  { label: '苦味', value: 2 },
  { label: '甘み', value: 3 },
  { label: 'コク', value: 3 },
  { label: '香り', value: 5 },
];

<RadarChart lang="ja" label="味のバランス" data={ data } max={ 5 } rings={ 5 } valueLabel={ (n) => `5点中${n}点` } table="表で見る" keyName="味" valueName="点数" highestLabel="（最高）" locale="ja" />
```

### Rules
- **One thing, one shape.** A RadarChart is one series, so no legend: the shape's line is the theme's `chart-1` (3:1 or more against the page and a Panel in every theme), its fill `chart-area` at 28%, a wash that carries nothing the line does not (Tokyo Neon a blue of its own, John's pick; every other theme its `chart-1`). Two things to compare are two charts side by side.
- **Three axes or more, in an order that means something.** The first axis is straight up, the rest clockwise, evenly round. Fewer than three make no shape: use a BarList.
- **Rings are guides.** Evenly apart (`rings`, 4 if you leave it out), with the axes, in the text colour at 12% and 16%: they help the eye judge a point, and the numbers themselves are in the list and the table. A value past `max` is drawn on the outer ring, a value under 0 in the middle; their numbers stay their own.
- **The highest, never by colour alone.** With `highlight="max"` (the default) the highest point's dot is bigger (12 across, the others 7), in the warning colour with a glow, and its label bold with a star; a screen reader hears ", the highest" after its value, and its row in the table has the star too. Two points that share the highest both stand out.
- **Readable labels at any width.** The labels are the caption size wherever the chart is, muted text, never a chart colour. Each runs away from the middle from where its axis would reach 118%, and wraps within the room it has. The chart fills its column up to `size` (480 if you leave it out), and the rings are as big as the labels beside them let them be, worked out from the labels' own widths: every label on one line while the rings can take half the width, then wrapped at its spaces, and the rings never under a fifth of it (only under that does a word too long for its room break). No two labels come closer than 4: on a small chart the slanted ones move up or down, clear of the one level with the middle, and the top and bottom ones out past them. On a phone the shape is smaller, never the words.
- **Every number in words.** The drawing is hidden from a screen reader; a list named by `label` says each axis and its value ("React: 90 out of 100", `valueLabel`), and the table under the chart ("Show as a table") holds every number, headed by `keyName` and `valueName`. Leave the table out (`table={ false }`) only where the numbers are on the page already.
- **Still.** Nothing moves: the shape is drawn as it is, so there is nothing to turn off for reduced motion.
