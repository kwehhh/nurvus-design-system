A day, in the calendar the browser already has: an `<input type="date">` in [TextField](#/Components/TextField)'s box. It opens the system's picker (Safari's, Chrome's), takes typing in the reader's own order, and screen readers know it; a hand-made month grid gets none of that right. A click anywhere on the field opens the calendar.

### A day, not a moment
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

### Sizes, and a deadline
For a deadline, set `min` to today: a picker that offers a day in the past is a picker that lies. Sizes and the error are TextField's.
```jsx
import { DateField, Layout } from '@nurvus/ui';

<Layout display="flex" flexDirection="column" itemSpacing={ 16 } style={ { maxWidth: 280 } }>
  <DateField label="Small" size="small" value="" onChange={ () => {} } />
  <DateField label="Large, on a phone's main form" size="large" value="2026-12-24" onChange={ () => {} } />
  <DateField label="Finish by" value="2026-11-02" error="That day has passed. Pick today or later." onChange={ () => {} } />
</Layout>
```
