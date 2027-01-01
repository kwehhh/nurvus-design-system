A month of days in the page, for seeing when things fall: a count under each day that has any (a [Badge](#/Components/Badge), red when one is overdue), today filled with the accent, and a day to choose, after which the page shows what falls on it. It is [DateField](#/Components/DateField)'s calendar laid out in a page rather than popping up from a field: the same grid, keys and names (the WAI-ARIA date picker's grid), drawn from the same date math (`month.ts`, shared with Respawn and copied by FieldRun).

Colour only where it means something: today filled with the accent, the chosen day on accent-soft, an overdue day's count in Badge's red; every other count is Badge's quiet neutral.

### Runs Due This Month
`marks` says what falls on each day, by `YYYY-MM-DD`: a `count`, its `tone` (`danger` when one of them is overdue: its day has passed and nothing has been done on it yet) and a `label` read after the day's name ("Friday, December 4, 2026, 2 runs due, 1 overdue"). The 3rd has passed too, but its one run is done and waiting on review, so it stays grey. `legend` puts a key under the grid in the page's words: here "Due" for the quiet count and "Overdue" for the red one; Today and Selected are the calendar's own. `today` is fixed here so the example always shows an overdue day; leave it out and it is the reader's own date. Arrows move the day, Page Down turns the month, Enter or a click chooses.
```jsx
import React from 'react';
import { Calendar, Text } from '@nurvus/ui';

// What is due on each day, and whether it has been done (photos in, waiting on review).
const DUE = {
  '2026-12-03': [{ name: 'Blade sign, 7 Water St', done: true }],
  '2026-12-04': [{ name: 'Pylon sign, 165 Glasgow St', done: false }, { name: 'Channel letters, 88 Monroe Ave', done: true }],
  '2026-12-08': [{ name: 'Storefront sign, 21 N Main St' }, { name: 'Window vinyl, 4 Elm Ct' }],
  '2026-12-10': [{ name: 'House, 14 Birch Rd' }],
  '2026-12-17': [{ name: 'Monument sign, 900 Lake Dr' }],
  '2026-12-22': [{ name: 'Banner, Harbor Market' }],
};
const TODAY = '2026-12-08';
const marks = Object.fromEntries(Object.entries(DUE).map(([day, runs]) => {
  // Overdue: its day has passed and nothing has been done on it yet. Done and waiting on review is not late.
  const overdue = day < TODAY ? runs.filter((run) => !run.done).length : 0;
  return [day, {
    count: runs.length,
    tone: overdue > 0 ? 'danger' : 'neutral',
    label: `${runs.length} ${runs.length === 1 ? 'run' : 'runs'} due${overdue > 0 ? `, ${overdue} overdue` : ''}`,
  }];
}));

const RunsDue = () => {
  const [day, setDay] = React.useState(TODAY);
  const runs = DUE[day] || [];
  return (
    <div style={ { maxWidth: 420 } }>
      <Calendar today={ TODAY } value={ day } onChange={ setDay } marks={ marks } legend={ { count: 'Due', danger: 'Overdue' } } />
      <Text as="p" tone="muted" style={ { marginTop: 8 } }>
        { runs.length ? `${day}: ${runs.map((run) => run.name).join(' · ')}` : `${day}: nothing due` }
      </Text>
    </div>
  );
};
<RunsDue />
```

```js respawn
import { Calendar, Text, spawn } from '@nurvus/ui/respawn';

// What is due on each day, and whether it has been done (photos in, waiting on review).
const DUE = {
  '2026-12-03': [{ name: 'Blade sign, 7 Water St', done: true }],
  '2026-12-04': [{ name: 'Pylon sign, 165 Glasgow St', done: false }, { name: 'Channel letters, 88 Monroe Ave', done: true }],
  '2026-12-08': [{ name: 'Storefront sign, 21 N Main St' }, { name: 'Window vinyl, 4 Elm Ct' }],
  '2026-12-10': [{ name: 'House, 14 Birch Rd' }],
  '2026-12-17': [{ name: 'Monument sign, 900 Lake Dr' }],
  '2026-12-22': [{ name: 'Banner, Harbor Market' }],
};
const TODAY = '2026-12-08';
const marks = Object.fromEntries(Object.entries(DUE).map(([day, runs]) => {
  // Overdue: its day has passed and nothing has been done on it yet. Done and waiting on review is not late.
  const overdue = day < TODAY ? runs.filter((run) => !run.done).length : 0;
  return [day, {
    count: runs.length,
    tone: overdue > 0 ? 'danger' : 'neutral',
    label: `${runs.length} ${runs.length === 1 ? 'run' : 'runs'} due${overdue > 0 ? `, ${overdue} overdue` : ''}`,
  }];
}));
const said = (day) => {
  const runs = DUE[day] || [];
  return runs.length ? `${day}: ${runs.map((run) => run.name).join(' · ')}` : `${day}: nothing due`;
};

// The calendar keeps the chosen day itself; onChange(day) tells the line under it.
const note = Text({ as: 'p', tone: 'muted', style: { marginTop: 8 }, children: said(TODAY) });
document.getElementById('app').append(spawn({
  tag: 'div',
  style: { maxWidth: 420 },
  children: [
    Calendar({ today: TODAY, value: TODAY, onChange: (day) => note.update({ children: said(day) }), marks, legend: { count: 'Due', danger: 'Overdue' } }),
    note,
  ],
}));
```

### One Week
By itself the calendar draws the week only where a month's days would be under 44 (see the rules). `view="week"` draws only the week that holds the focused day at any width; the buttons and the arrows move it a week at a time.
```jsx
import { Calendar } from '@nurvus/ui';

<div style={ { maxWidth: 360 } }>
  <Calendar view="week" today="2026-12-08" marks={ { '2026-12-08': { count: 2, label: '2 runs due' }, '2026-12-10': { count: 1, label: '1 run due' } } } />
</div>
```

### Two or Three Months
`months` draws two or three months side by side, for seeing this month with the next: the month it opens on first, then the next one or two (1, one month, if you leave it out).

- **One name and one pair of buttons for them all.** The header names the months on show ("December 2026 – January 2027", the range as the reader's language writes it) and keeps `headerExtra` and the two buttons, in the place they have with one month. Each month has its own name over its own grid. The buttons stay together at the top whether the months sit in a row or have wrapped into a column, which a button at each end of the row would not.
- **Equal columns that wrap.** The months share the width, 24 between them. A column is never narrower than a month's seven days of 44 (309): where the next month would not fit it goes onto the next line, so two months need 642 and three 975, and a phone has them in a column. The stylesheet does it, nothing is measured. Narrower than 309 the calendar draws the week, as it does with one month, and a week is one week whatever `months` is.
- **Every day once.** A month's grid draws only its own days (the boxes before its 1st and after its last are blank, as with one month), so no day is on show twice, and there is one tab stop for all the months: the focused day.
- **The arrows walk through them.** An arrow, Home or End moves the day from one month on show into the next and nothing else moves. Past the first or the last month on show, the months move by one, as one month does.
- **Page Up, Page Down and the buttons turn them.** Every month moves on or back by one (with Shift, Page Up and Down by a year), and the focused day goes with them, so it stays in the column it was in.
- **Choosing a day moves nothing.** A click on a day in the second or third month chooses it where it is; the months only move when they are turned, or when the day leaves them.
- **Marks, today and the chosen day** are drawn in whichever month they fall. `onMonthChange` is called with the first month on show, when it changes.
```jsx
import React from 'react';
import { Calendar, SegmentedControl } from '@nurvus/ui';

const marks = {
  '2026-12-08': { count: 2, label: '2 runs due' },
  '2026-12-22': { count: 1, label: '1 run due' },
  '2027-01-05': { count: 3, label: '3 runs due' },
  '2027-01-19': { count: 1, label: '1 run due' },
  '2027-02-02': { count: 2, label: '2 runs due' },
};

const Months = () => {
  const [months, setMonths] = React.useState('2');
  return (
    <Calendar
      months={ Number(months) }
      month="2026-12"
      today="2026-12-08"
      marks={ marks }
      legend={ { count: 'Due' } }
      headerExtra={ (
        <SegmentedControl
          size="small"
          label="Months on show"
          value={ months }
          onChange={ setMonths }
          options={ [{ value: '1', label: '1' }, { value: '2', label: '2' }, { value: '3', label: '3' }] }
        />
      ) }
    />
  );
};
<Months />
```

```js respawn
import { Calendar, SegmentedControl } from '@nurvus/ui/respawn';

const marks = {
  '2026-12-08': { count: 2, label: '2 runs due' },
  '2026-12-22': { count: 1, label: '1 run due' },
  '2027-01-05': { count: 3, label: '3 runs due' },
  '2027-01-19': { count: 1, label: '1 run due' },
  '2027-02-02': { count: 2, label: '2 runs due' },
};

// December 2026 and January 2027 to begin with. The switch in the header makes the calendar again with one, two or
// three months; the calendar keeps the focused day and the chosen one itself.
let months = '2';
const make = () => Calendar({
  months: Number(months),
  month: '2026-12',
  today: '2026-12-08',
  marks,
  legend: { count: 'Due' },
  headerExtra: SegmentedControl({
    size: 'small',
    label: 'Months on show',
    value: months,
    onChange: (next) => { months = next; const now = make(); calendar.replaceWith(now); calendar = now; },
    options: [{ value: '1', label: '1' }, { value: '2', label: '2' }, { value: '3', label: '3' }],
  }),
});
let calendar = make();
document.getElementById('app').append(calendar);
```

### Rules
- **A switch of views goes in the header** (`headerExtra`), between the month's name and the two buttons: what changes the view belongs beside what steps it, not on a row of its own. The name keeps the room that is left, on one line.
- **A box for each day.** Hairlines in `--nv-border` round every day, blank ones too, so the month reads as a grid and each count sits in its own box.
- **A count, not a list.** The grid says how many; what they are goes under it, for the chosen day.
- **Red means overdue, and only that.** Give `tone: 'danger'` to a day with something overdue on it: its day has passed and nothing has been done on it yet. Not to every day that has passed with something on it: a thing done and waiting on someone (in FieldRun, a run whose photos are in, waiting on review) is not overdue, and its day stays grey. Red on every passed day with something on it makes a day of runs waiting on review read as overdue. The count is still everything due that day; nothing else is coloured.
- **Name the count.** Give `label` ("2 runs due"; with one overdue, "2 runs due, 1 overdue"): a screen reader hears it after the date, not a bare number, and hears what the red means.
- **A key, in the page's words.** Give `legend` and a row under the grid shows each mark as the grid draws it, then its word: the quiet count (`count`, "Due"), the red one (`danger`, "Overdue"), today's filled day ("Today") and the chosen day ("Selected"). The counts' words are yours, since only the page knows what it counts; leave `danger` out where nothing is ever overdue. It is small and quiet (12, the muted text), and hidden from a screen reader, since each day already says its marks.
- **The grey under the pointer is not a mark.** A day under the pointer is washed `--nv-surface-hover`, to show it can be chosen. It follows the pointer and says nothing about the day, so it has no place in the key.
- **Only the weeks the month has.** A month draws four, five or six rows, as many as its days need, so there is never an empty row; what is under it moves up or down with the month.
- **A month wherever it fits, on a phone too.** By itself (`view="auto"`, the default) the calendar draws the month wherever seven days of a finger's 44 fit: at least 309 wide (7 × 44, and the grid's line), measured as it is laid out and again when its width changes. Narrower, it draws the focused day's week. On this page a 393 phone's calendar is 311 wide (days of 44), so it has the month; a 375 phone's is 293 and a 360 one's 278, so those have the week. A week's days are a seventh of the width too (40 on the 360 phone): below 309 a day is under 44 either way, the week just has fewer of them. `view="month"` or `view="week"` draws that one at any width.
