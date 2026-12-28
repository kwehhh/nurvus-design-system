It is GitHub's contribution graph laid out a month at a time, with [Calendar](#/Components/Calendar)'s marks and words: `marks` by `YYYY-MM-DD` (a `count`, a `tone` of `danger` when one of them is overdue, a `label`), red for overdue only, and a key in the page's words. Calendar shows one month to work in, a count on each day; Heatmap shows several at a glance, so the busy weeks stand out, and a day to choose for what falls on it.

### How Busy the Next Three Months Are
FieldRun's picture, with made-up runs: this month and the next two, each day shaded by how many runs are due (none, 1, 2, 3–4, 5 or more), a red ring where one is overdue (its day passed and nobody has been yet), today ringed. `total` puts each month's count after its name ("27 due"), `legend` the key under the months, here with "Has one overdue" for the red ring. Point at a day for its tooltip, or press it (or Enter) to choose it: the page lists its runs under the months. `today` is fixed so the example always shows overdue days; leave it out and it is the reader's own date.
```jsx
import React from 'react';
import { Heatmap, Text } from '@nurvus/ui';

// Made up: how many runs are due each day, and how many of those are overdue (the day passed, nobody has been yet).
const DUE = {
  '2026-12-03': [1, 1], '2026-12-07': [1, 1], '2026-12-09': [1, 1], '2026-12-10': [1, 1], '2026-12-11': [1, 1],
  '2026-12-12': [2], '2026-12-14': [1, 1], '2026-12-15': [1], '2026-12-16': [3], '2026-12-17': [4], '2026-12-18': [2],
  '2026-12-19': [2], '2026-12-20': [2], '2026-12-21': [1], '2026-12-22': [1], '2026-12-23': [1], '2026-12-29': [1],
  '2026-12-31': [1], '2027-01-05': [1], '2027-01-06': [1], '2027-01-07': [1], '2027-01-08': [1], '2027-01-11': [1],
  '2027-01-12': [2], '2027-01-13': [1], '2027-01-14': [1], '2027-01-15': [1], '2027-01-20': [1], '2027-01-26': [1],
  '2027-01-28': [1], '2027-02-01': [1], '2027-02-02': [1], '2027-02-03': [1], '2027-02-04': [1], '2027-02-05': [1],
  '2027-02-10': [1], '2027-02-17': [1], '2027-02-19': [1], '2027-02-24': [1],
};
const SITES = ['Pylon sign, 165 Glasgow St', 'Channel letters, 88 Monroe Ave', 'Storefront sign, 21 N Main St', 'Window vinyl, 4 Elm Ct', 'Monument sign, 900 Lake Dr', 'Banner, Harbor Market'];
const runs = (n) => (n === 1 ? '1 run' : `${n} runs`);
const marks = Object.fromEntries(Object.entries(DUE).map(([day, [n, late = 0]]) => [day, {
  count: n,
  tone: late ? 'danger' : 'neutral',
  label: `${runs(n)} due${late ? `, ${late} overdue` : ''}`,
}]));
const named = (day) => new Date(day).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });

const HowBusy = () => {
  const [day, setDay] = React.useState(null);
  const n = day && DUE[day] ? DUE[day][0] : 0;
  const list = Array.from({ length: n }, (_, i) => SITES[(Number(day.slice(8)) + i) % SITES.length]);
  return (
    <div>
      <Heatmap
        month="2026-12"
        today="2026-12-15"
        marks={ marks }
        value={ day }
        onChange={ setDay }
        total={ (count) => `${count} due` }
        emptyLabel="nothing due"
        legend={ { danger: 'Has one overdue' } }
      />
      <Text as="p" tone={ day ? undefined : 'muted' } style={ { marginTop: 12 } }>
        { day ? `${named(day)}: ${n ? `${marks[day].label} · ${list.join(' · ')}` : 'nothing due'}` : 'Point at or press a day for its runs.' }
      </Text>
    </div>
  );
};
<HowBusy />
```

```js respawn
import { Heatmap, Text, spawn } from '@nurvus/ui/respawn';

// Made up: how many runs are due each day, and how many of those are overdue (the day passed, nobody has been yet).
const DUE = {
  '2026-12-03': [1, 1], '2026-12-07': [1, 1], '2026-12-09': [1, 1], '2026-12-10': [1, 1], '2026-12-11': [1, 1],
  '2026-12-12': [2], '2026-12-14': [1, 1], '2026-12-15': [1], '2026-12-16': [3], '2026-12-17': [4], '2026-12-18': [2],
  '2026-12-19': [2], '2026-12-20': [2], '2026-12-21': [1], '2026-12-22': [1], '2026-12-23': [1], '2026-12-29': [1],
  '2026-12-31': [1], '2027-01-05': [1], '2027-01-06': [1], '2027-01-07': [1], '2027-01-08': [1], '2027-01-11': [1],
  '2027-01-12': [2], '2027-01-13': [1], '2027-01-14': [1], '2027-01-15': [1], '2027-01-20': [1], '2027-01-26': [1],
  '2027-01-28': [1], '2027-02-01': [1], '2027-02-02': [1], '2027-02-03': [1], '2027-02-04': [1], '2027-02-05': [1],
  '2027-02-10': [1], '2027-02-17': [1], '2027-02-19': [1], '2027-02-24': [1],
};
const SITES = ['Pylon sign, 165 Glasgow St', 'Channel letters, 88 Monroe Ave', 'Storefront sign, 21 N Main St', 'Window vinyl, 4 Elm Ct', 'Monument sign, 900 Lake Dr', 'Banner, Harbor Market'];
const runs = (n) => (n === 1 ? '1 run' : `${n} runs`);
const marks = Object.fromEntries(Object.entries(DUE).map(([day, [n, late = 0]]) => [day, {
  count: n,
  tone: late ? 'danger' : 'neutral',
  label: `${runs(n)} due${late ? `, ${late} overdue` : ''}`,
}]));
const named = (day) => new Date(day).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });
const words = (day) => {
  const n = day && DUE[day] ? DUE[day][0] : 0;
  const list = Array.from({ length: n }, (_, i) => SITES[(Number(day.slice(8)) + i) % SITES.length]);
  return day ? `${named(day)}: ${n ? `${marks[day].label} · ${list.join(' · ')}` : 'nothing due'}` : 'Point at or press a day for its runs.';
};

// The heatmap keeps the chosen day itself; onChange(day) tells the line under it.
const note = Text({ as: 'p', tone: 'muted', style: { marginTop: 12 }, children: words(null) });
document.getElementById('app').append(spawn({
  tag: 'div',
  children: [
    Heatmap({
      month: '2026-12',
      today: '2026-12-15',
      marks,
      value: null,
      onChange: (day) => note.update({ tone: day ? undefined : 'muted', children: words(day) }),
      total: (count) => `${count} due`,
      emptyLabel: 'nothing due',
      legend: { danger: 'Has one overdue' },
    }),
    note,
  ],
}));
```

### A Busy Quarter, with Overdue Days
A busy office from January to March: weekdays at every shade, weekends quiet, and a few days before today with one overdue. The darkest square is 5 or more, so a week of them reads at once; the red rings sit only on days before today.
```jsx
import { Heatmap } from '@nurvus/ui';

// Made up: today is February 10; a run is overdue only on a day that has passed.
const TODAY = '2027-02-10';
const marks = {};
for (let t = Date.UTC(2027, 0, 1); t < Date.UTC(2027, 3, 1); t += 86400000) {
  const d = new Date(t);
  const day = d.toISOString().slice(0, 10);
  const weekend = d.getUTCDay() === 0 || d.getUTCDay() === 6;
  const n = weekend ? (d.getUTCDate() % 5 === 0 ? 1 : 0) : [1, 2, 3, 5, 4, 6, 8, 2, 3][(d.getUTCDate() * 7 + d.getUTCMonth() * 3) % 9];
  if (!n) continue;
  const late = day < TODAY && d.getUTCDate() % 6 === 0;
  marks[day] = { count: n, tone: late ? 'danger' : 'neutral', label: `${n} ${n === 1 ? 'run' : 'runs'} due${late ? ', 1 overdue' : ''}` };
}

<Heatmap month="2027-01" today={ TODAY } marks={ marks } total={ (count) => `${count} due` } legend={ { danger: 'Has one overdue' } } />
```

### In the Dark Theme
The same months in Tokyo Neon (a theme nests: `data-theme` on any element). In a dark theme the shades go the other way, brighter for more: the accent over the card for 1 and 2, then past it toward the text for 3–4 and 5 or more, each 3:1 or more against the card.
```jsx
import { Heatmap } from '@nurvus/ui';

const DUE = { '2026-12-03': 1, '2026-12-07': 1, '2026-12-09': 1, '2026-12-11': 1, '2026-12-12': 2, '2026-12-15': 1, '2026-12-16': 3, '2026-12-17': 4, '2026-12-18': 2, '2026-12-19': 6, '2026-12-21': 1, '2027-01-06': 1, '2027-01-12': 2, '2027-01-14': 5, '2027-02-03': 1, '2027-02-17': 3 };
const LATE = ['2026-12-03', '2026-12-09', '2026-12-11'];
const marks = Object.fromEntries(Object.entries(DUE).map(([day, n]) => [day, {
  count: n,
  tone: LATE.includes(day) ? 'danger' : 'neutral',
  label: `${n} ${n === 1 ? 'run' : 'runs'} due${LATE.includes(day) ? ', 1 overdue' : ''}`,
}]));

<div data-theme="tokyo-neon" style={ { padding: 16, borderRadius: 12, background: 'var(--nv-bg)', color: 'var(--nv-text)' } }>
  <Heatmap month="2026-12" today="2026-12-15" value="2026-12-17" marks={ marks } total={ (count) => `${count} due` } legend={ { danger: 'Has one overdue', selected: 'Chosen' } } />
</div>
```

### Your Own Steps
`steps` says how many a day needs for each shade, lowest first, up to four; the key's words follow them ("1–3", "4–7", "8 or more"), or give your own in `legend.steps`, a word for none and one for each step. With fewer than four, the shades spread so the most is always the darkest.
```jsx
import { Heatmap } from '@nurvus/ui';

const marks = { '2026-12-02': { count: 2 }, '2026-12-08': { count: 5 }, '2026-12-09': { count: 9 }, '2026-12-15': { count: 12 }, '2026-12-22': { count: 4 }, '2027-01-05': { count: 8 } };

<Heatmap month="2026-12" months={ 2 } today="2026-12-15" steps={ [1, 4, 8] } marks={ marks } legend={ { steps: ['None', 'Quiet', 'Busy', 'Packed'] } } />
```

### Rules
- **One hue, the accent, and every shade 3:1.** A day with nothing on it is a quiet square (the text at 8%); then four shades of the theme's accent, lighter to darker in a light theme and darker to brighter in a dark one. The lighter two are the accent over the card (70%, 90%), so they take a Panel's tint as well as the page's; the busier two go past the accent toward the text (20%, 50%). Each is at least 3:1 against the page and against a Panel in every theme, so a day with anything on it always stands out from the card (WCAG 1.4.11), and each step is at least 0.05 lighter or darker than the next (OKLCH; the least is Newsprint's last, 0.051, then Outworld's, 0.053), so neighbours read apart. Measured on this page:

| Shade | Apollo White, page | Apollo White, Panel | Tokyo Neon, page | Tokyo Neon, Panel |
|---|---|---|---|---|
| 1 | 3.30 | 3.10 | 3.59 | 3.48 |
| 2 | 4.98 | 4.52 | 5.10 | 4.86 |
| 3–4 | 7.34 | 6.55 | 7.15 | 6.77 |
| 5 or more | 9.65 | 8.61 | 9.18 | 8.68 |

- **Never colour alone.** Every day says its count in words: its name for a screen reader ("Wednesday, December 17, 2026: 3 runs due, 1 overdue", from `label`) and a tooltip under the pointer or the keyboard's focus, the count first ("3 runs due, 1 overdue · Wed, Dec 17"). Today is a ring and `aria-current`, the chosen day a dot and `aria-selected`, an overdue day a red ring and the words of its `label`.
- **The tooltip stays between the heatmap's own sides.** Over a day in the first or the last column it starts at the heatmap's left edge, or ends at its right one, where centred on the day it would pass it. What holds a heatmap (a scrolling page, a card) may cut what passes its edges, and the window's own sides are further out than that.
- **Red means overdue, and only that.** As Calendar: give `tone: 'danger'` to a day with something overdue on it, its day passed and nothing done on it yet; not to every day that has passed. The ring stands 1 off the square, so it shows on the darkest shade as on none; on today too, it is red.
- **A key, in the page's words.** `legend` puts it under the months, small and quiet, each mark as the days draw it: the shades with their words (from `steps`, or `legend.steps`), the red ring (`danger`; leave it out where nothing is ever overdue), today's ring ("Today") and, with `selected`, the chosen day's dot. Hidden from a screen reader: each day already says its own.
- **Name the month's total.** `total` gets each month's count (its marks added up) and returns the words after its name ("27 due"); a screen reader hears them with the month's grid.
- **The keys, as Calendar's.** One tab stop for all the months, the focused day: the arrows move it a day or a week (across a month's edge into the next), Home and End to the week's ends, Page Up and Down a month (Shift a year), Enter or Space chooses it. It stays within the months on show.
- **On a phone, smaller, side by side.** The months share the width, 16 apart, each day as big as fits up to 28 (and 2 between): on a 393 phone a day is about 12, three months in a row, as GitHub's graph and FieldRun's picture are. Narrower than days of about 11, a month wraps under the others. A day that small is under a finger's 44 and WCAG's 24, so the reach is this: each day's box takes its whole share of the row, the 2 between squares included, so a press always lands on a day; the press shows its tooltip above the finger; sliding left or right moves along the days with it (up and down still scroll the page); letting go chooses the day under the finger, its dot shows, and the page lists what falls on it below (as the first example does).
- **Day names and weekday heads where they fit.** Once a day is 24 or more, the days of the week show over their columns and the month its long name; smaller, "Dec" and no heads (a screen reader always has the long names).
