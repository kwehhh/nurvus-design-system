A month of days in the page, for seeing when things fall: a count under each day that has any (a [Badge](#/Components/Badge), red when one is late), today filled with the accent, and a day to choose, after which the page shows what falls on it. It is [DateField](#/Components/DateField)'s calendar laid out in a page rather than popping up from a field: the same grid, keys and names (the WAI-ARIA date picker's grid), drawn from the same date math (`month.ts`, shared with Respawn and copied by FieldRun).

Colour only where it means something: today filled with the accent, the chosen day on accent-soft, a late day's count in Badge's red; every other count is Badge's quiet neutral (John, 8 Dec 2026: "too much color? … reduce it to just a few critical spots").

### Runs Due This Month
`marks` says what falls on each day, by `YYYY-MM-DD`: a `count`, its `tone` (`danger` when one is late) and a `label` read after the day's name ("Tuesday, December 8, 2026, 2 runs due"). `today` is fixed here so the example always shows a late day; leave it out and it is the reader's own date. Arrows move the day, Page Down turns the month, Enter or a click chooses.
```jsx
import React from 'react';
import { Calendar, Text } from '@nurvus/ui';

const DUE = {
  '2026-12-03': ['Blade sign, 7 Water St'],
  '2026-12-04': ['Pylon sign, 165 Glasgow St', 'Channel letters, 88 Monroe Ave'],
  '2026-12-08': ['Storefront sign, 21 N Main St', 'Window vinyl, 4 Elm Ct'],
  '2026-12-10': ['House, 14 Birch Rd'],
  '2026-12-17': ['Monument sign, 900 Lake Dr'],
  '2026-12-22': ['Banner, Harbor Market'],
};
const TODAY = '2026-12-08';
const marks = Object.fromEntries(Object.entries(DUE).map(([day, runs]) => [day, {
  count: runs.length,
  tone: day < TODAY ? 'danger' : 'neutral',
  label: `${runs.length} ${runs.length === 1 ? 'run' : 'runs'} due${day < TODAY ? ', late' : ''}`,
}]));

const RunsDue = () => {
  const [day, setDay] = React.useState(TODAY);
  const runs = DUE[day] || [];
  return (
    <div style={ { maxWidth: 420 } }>
      <Calendar today={ TODAY } value={ day } onChange={ setDay } marks={ marks } />
      <Text as="p" tone="muted" style={ { marginTop: 8 } }>
        { runs.length ? `${day}: ${runs.join(' · ')}` : `${day}: nothing due` }
      </Text>
    </div>
  );
};
<RunsDue />
```

### One Week
By itself the calendar draws the week only where a month's days would be under 44 (see the rules). `view="week"` draws only the week that holds the focused day at any width; the buttons and the arrows move it a week at a time.
```jsx
import { Calendar } from '@nurvus/ui';

<div style={ { maxWidth: 360 } }>
  <Calendar view="week" today="2026-12-08" marks={ { '2026-12-08': { count: 2, label: '2 runs due' }, '2026-12-10': { count: 1, label: '1 run due' } } } />
</div>
```

### Rules
- **A box for each day.** Hairlines in `--nv-border` round every day, blank ones too, so the month reads as a grid and each count sits in its own box.
- **A count, not a list.** The grid says how many; what they are goes under it, for the chosen day.
- **Red is for late only.** A day with something overdue on it gets `tone: 'danger'`; nothing else is coloured.
- **Name the count.** Give `label` ("2 runs due"): a screen reader hears it after the date, not a bare number.
- **Only the weeks the month has.** A month draws four, five or six rows, as many as its days need, so there is never an empty row; what is under it moves up or down with the month.
- **A month wherever it fits, on a phone too.** John, 15 Dec 2026, of FieldRun's calendar: "on mobile.. do whole month instead of week". By itself (`view="auto"`, the default) the calendar draws the month wherever seven days of a finger's 44 fit: at least 309 wide (7 × 44, and the grid's line), measured as it is laid out and again when its width changes. Narrower, it draws the focused day's week, as a phone did before. On this page a 393 phone's calendar is 311 wide (days of 44), so it has the month; a 375 phone's is 293 and a 360 one's 278, so those have the week. A week's days are a seventh of the width too (40 on the 360 phone): below 309 a day is under 44 either way, the week just has fewer of them. `view="month"` or `view="week"` draws that one at any width.
