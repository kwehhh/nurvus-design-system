A day, in the calendar the browser already has: an `<input type="date">` in [TextField](#/Components/TextField)'s box. It opens the system's picker (Safari's, Chrome's), takes typing in the reader's own order, and screen readers know it; a hand-made month grid gets none of that right. A click anywhere on the field opens the calendar. With `calendar`, it opens NURVUS's own instead (below). For a time of day, put a [TimeField](#/Components/TimeField) beside it: the day and the time, each changed without the other.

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

### Our Own Calendar
With `calendar`, a click on the field opens NURVUS's month grid under it, in the theme's colors, instead of the browser's. It is the date picker dialog of the WAI-ARIA Authoring Practices: the arrows move a day or a week, Page Up and Page Down a month (with Shift, a year), Home and End the start and end of the week, Enter or a click takes the day, Escape closes it. Alt+↓ on the field opens it from the keyboard. It opens on the chosen day, or today; days before `min` or after `max` cannot be taken. The field itself is still the browser's: typing works as before, and screen readers still hear a date. On a touch screen the field keeps the system's picker, which is the better one there.
```jsx
import React from 'react';
import { DateField } from '@nurvus/ui';

const today = new Date();
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const Deadline = () => {
  const [day, setDay] = React.useState('');
  return <DateField label="Finish by" calendar value={ day } min={ ymd(today) } onChange={ setDay } style={ { maxWidth: 280 } } />;
};
<Deadline />
```

```js respawn
import { DateField } from '@nurvus/ui/respawn';

const today = new Date();
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// The field keeps the day itself; onChange(day) hands it to the app.
let day = '';
document.getElementById('app').append(DateField({ label: 'Finish by', calendar: true, value: day, min: ymd(today), onChange: (next) => { day = next; }, style: { maxWidth: 280 } }));
```
