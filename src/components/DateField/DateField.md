A day: [TextField](#/Components/TextField)'s box with the browser's own `<input type="date">` in it, so typing a day works in the reader's own order (12/24 or 24.12) and screen readers hear a date. A click anywhere on the field opens NURVUS's own month grid under it, in the theme's colours (below), on a desk; on a touch screen the field keeps the system's picker. `calendar={ false }` keeps the browser's calendar on a desk too. For a time of day, put a [TimeField](#/Components/TimeField) beside it: the day and the time, each changed without the other.

### A Day, Not a Moment
The value is a day, `YYYY-MM-DD`, not a moment: no time, no time zone, so it is the same day wherever it is read.
```jsx
import React from 'react';
import { DateField } from '@nurvus/ui';

const today = new Date();
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const Deadline = () => {
  const [day, setDay] = React.useState('');
  return (
    <DateField
      label="Finish by"
      hint="Runners see it on the run."
      value={ day }
      min={ ymd(today) }
      onChange={ setDay }
      style={ { maxWidth: 280 } }
    />
  );
};
<Deadline />
```

```js respawn
import { DateField } from '@nurvus/ui/respawn';

const today = new Date();
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// The field keeps the day itself; onChange(day) hands it to the app.
let day = '';
document.getElementById('app').append(DateField({
  label: 'Finish by',
  hint: 'Runners see it on the run.',
  value: day,
  min: ymd(today),
  onChange: (next) => { day = next; },
  style: { maxWidth: 280 },
}));
```

### Sizes, and a Deadline
For a deadline, set `min` to today: a picker that offers a day in the past is a picker that lies. Sizes and the error are TextField's.
```jsx
import { DateField, Layout } from '@nurvus/ui';

<Layout display="flex" flexDirection="column" itemSpacing={ 16 } style={ { maxWidth: 280 } }>
  <DateField label="Small" size="small" value="" onChange={ () => {} } />
  <DateField label="Large, on a phone's main form" size="large" value="2026-12-24" onChange={ () => {} } />
  <DateField label="Finish by" value="2026-11-02" error="That day has passed. Pick today or later." onChange={ () => {} } />
</Layout>
```

### Its Own Calendar
A click on the field opens NURVUS's month grid, not the browser's calendar. The browser's takes no theme: in a dark theme Chrome draws its own grey box with light-blue days, whatever the theme's colours. NURVUS's is the same in Chrome, Safari and Firefox, in the theme's colours. An app that passes `calendar` already gets the same.

- **Where it opens.** Under the field, 4 below it with the left edges lined up, in [Dropdown](#/Components/Dropdown)'s popup look: the surface, its edge, the shadow. Above the field where there is no room below. It is fixed to the window and in the top layer, so a scrolling pane or a layer drawn later never cuts it off, and it follows the field when the page moves. It stays inside the window (below).
- **What it offers.** Six weeks of the month, so it keeps its height, from the reader's first day of the week (Sunday in the US, Monday in most of Europe). It opens on the chosen day, or today. Today is in the accent and the chosen day filled with it; days before `min` or after `max` cannot be taken, and the month buttons stop there.
- **The keys.** It is the date picker dialog of the WAI-ARIA Authoring Practices. Alt+↓ on the field opens it. The arrows move a day or a week, Page Up and Page Down a month (with Shift, a year), Home and End go to the start and end of the week, Enter or a click takes the day, and Escape closes it. The focus then goes back to the field, and Tab goes round its buttons and the day. A screen reader hears a dialog named by the label, the month, and each day in full. The calendar icon is a button named "Choose a date" that says the field opens a dialog (`aria-haspopup`) and whether it is open (`aria-expanded`), so the calendar is no surprise to someone who cannot see it. It is not a Tab stop: the field stays one stop, and Alt+↓ is the keys' way in. Typing in the field works as before: the calendar is extra.
- **On a touch screen** (a phone, a tablet) the field keeps the system's picker, which is the better one there.
```jsx
import React from 'react';
import { DateField } from '@nurvus/ui';

const today = new Date();
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const Deadline = () => {
  const [day, setDay] = React.useState('');
  return <DateField label="Finish by" value={ day } min={ ymd(today) } onChange={ setDay } style={ { maxWidth: 280 } } />;
};
<Deadline />
```

```js respawn
import { DateField } from '@nurvus/ui/respawn';

const today = new Date();
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// The field keeps the day itself; onChange(day) hands it to the app.
let day = '';
document.getElementById('app').append(DateField({ label: 'Finish by', value: day, min: ymd(today), onChange: (next) => { day = next; }, style: { maxWidth: 280 } }));
```

### It Stays in the Window
A field at the end of a row, or in a narrow window, has less room to its right than the month is wide (278). The calendar then moves left until the whole month shows, 8 from the window's edge, and never starts less than 8 from the left: a month cut off at the edge hides the days someone came to pick, and a window cannot be scrolled sideways to reach them. With room to spare it keeps its left edge on the field's.
```jsx
import React from 'react';
import { DateField, Layout } from '@nurvus/ui';

const Due = () => {
  const [day, setDay] = React.useState('2026-12-24');
  return (
    <Layout display="flex" justifyContent="flex-end">
      <DateField label="Due date" value={ day } onChange={ setDay } style={ { width: 176 } } />
    </Layout>
  );
};
<Due />
```

```js respawn
import { DateField, Layout } from '@nurvus/ui/respawn';

// The field keeps the day itself; onChange(day) hands it to the app.
let day = '2026-12-24';
document.getElementById('app').append(Layout({
  display: 'flex',
  justifyContent: 'flex-end',
  children: DateField({ label: "Due date", value: day, onChange: (next) => { day = next; }, style: { width: 176 } }),
}));
```

### The Browser's Calendar
`calendar={ false }` keeps the browser's own calendar on a desk (Chrome's, Safari's, Firefox's), for an app that wants the system's look there too. It takes only light or dark from the theme (its `color-scheme`), never its colours. The field is the same: typing works, and on a touch screen it is the system's picker either way.
```jsx
import React from 'react';
import { DateField } from '@nurvus/ui';

const Due = () => {
  const [day, setDay] = React.useState('2026-12-24');
  return <DateField label="Due" calendar={ false } value={ day } onChange={ setDay } style={ { maxWidth: 280 } } />;
};
<Due />
```

```js respawn
import { DateField } from '@nurvus/ui/respawn';

// calendar: false, the browser's own calendar. The field keeps the day itself; onChange(day) hands it to the app.
let day = '2026-12-24';
document.getElementById('app').append(DateField({ label: 'Due', calendar: false, value: day, onChange: (next) => { day = next; }, style: { maxWidth: 280 } }));
```
