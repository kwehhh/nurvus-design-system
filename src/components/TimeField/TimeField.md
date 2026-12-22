DateField's twin for a time: [TextField](#/Components/TextField)'s box with the browser's own `<input type="time">` in it, as [DateField](#/Components/DateField) holds a day. Where the browser has no picker (Safari and Firefox on a desk) the field still takes typing. The clock sits at the field's start, where DateField has its calendar and TextField its icon, so a day and a time side by side read alike (the first drawing of it, on the decision page, had the clock at the end).

### A Time of Day, Not a Moment
The value is a time of day, `HH:MM` on a 24-hour clock (`09:00`, `21:30`), whatever clock the reader sees: no date and no time zone, so nine in the morning is nine in the morning wherever it is read. An app puts it with a day itself.
```jsx
import React from 'react';
import { TimeField } from '@nurvus/ui';

const Reminder = () => {
  const [time, setTime] = React.useState('');
  return (
    <TimeField
      label="Remind me at"
      hint="We send it to this device."
      value={ time }
      onChange={ setTime }
      style={ { maxWidth: 200 } }
    />
  );
};
<Reminder />
```

```js respawn
import { TimeField } from '@nurvus/ui/respawn';

// The field keeps the time itself; onChange(time) hands it to the app.
let time = '';
document.getElementById('app').append(TimeField({
  label: 'Remind me at',
  hint: 'We send it to this device.',
  value: time,
  onChange: (next) => { time = next; },
  style: { maxWidth: 200 },
}));
```

### The Day and the Time, Side by Side
A reminder is a day and a time: a DateField and a TimeField in one row, 16 apart, each half of it. John picked it for WordMe.sh's reminder (21 Dec 2026): "DateField + a new NURVUS TimeField: two fields side by side, the day and the time. A phone opens its own day and time wheels." Why two and not one field for both: on a phone the day and the time are separate pickers anyway (iPhone and Android), and two fields let "Tomorrow 9am" change one without the other. FieldRun's visit times take the same pair.
```jsx
import React from 'react';
import { DateField, Layout, TimeField } from '@nurvus/ui';

const Remind = () => {
  const [day, setDay] = React.useState('2026-12-22');
  const [time, setTime] = React.useState('09:00');
  return (
    <Layout display="flex" itemSpacing={ 16 } style={ { maxWidth: 440 } }>
      <DateField label="Day" value={ day } onChange={ setDay } style={ { flex: 1 } } />
      <TimeField label="Time" value={ time } onChange={ setTime } style={ { flex: 1 } } />
    </Layout>
  );
};
<Remind />
```

```js respawn
import { DateField, Layout, TimeField } from '@nurvus/ui/respawn';

// Each field keeps its own value; the app hears each change on its own.
let day = '2026-12-22';
let time = '09:00';
document.getElementById('app').append(Layout({
  display: 'flex',
  itemSpacing: 16,
  style: { maxWidth: '440px' },
  children: [
    DateField({ label: 'Day', value: day, onChange: (next) => { day = next; }, style: { flex: 1 } }),
    TimeField({ label: 'Time', value: time, onChange: (next) => { time = next; }, style: { flex: 1 } }),
  ],
}));
```

### Sizes, and an Error
Sizes and the error are TextField's: 32, 40 and 48 tall, the error in words under the field with its icon.
```jsx
import { Layout, TimeField } from '@nurvus/ui';

<Layout display="flex" flexDirection="column" itemSpacing={ 16 } style={ { maxWidth: 240 } }>
  <TimeField label="Small" size="small" value="" onChange={ () => {} } />
  <TimeField label="Large, on a phone's main form" size="large" value="09:00" onChange={ () => {} } />
  <TimeField label="Visit at" value="06:30" min="08:00" error="The office opens at 8:00 AM." onChange={ () => {} } />
</Layout>
```

### Opening Hours, Every Half Hour
`min` and `max` are the first and last times it offers; `step` the minutes between them, counted from `min`. It is 15 if you leave it out (9:00, 9:15, 9:30), as a calendar's own time list offers: fine enough for a reminder or a visit, short enough to pick from. A typed time between two steps is still taken and shown (09:07): the steps are what the picker offers, not a rule. `step` is minutes, not the `<input>`'s seconds: NURVUS writes `step * 60` on it.
```jsx
import React from 'react';
import { TimeField } from '@nurvus/ui';

const Visit = () => {
  const [time, setTime] = React.useState('10:30');
  return <TimeField label="Visit at" hint="Between 8:00 AM and 5:00 PM." min="08:00" max="17:00" step={ 30 } value={ time } onChange={ setTime } style={ { maxWidth: 200 } } />;
};
<Visit />
```

```js respawn
import { TimeField } from '@nurvus/ui/respawn';

// The field keeps the time itself; onChange(time) hands it to the app.
let time = '10:30';
document.getElementById('app').append(TimeField({ label: 'Visit at', hint: 'Between 8:00 AM and 5:00 PM.', min: '08:00', max: '17:00', step: 30, value: time, onChange: (next) => { time = next; }, style: { maxWidth: 200 } }));
```

### On a Phone
In `@nurvus/native` the field is the same box, with the time in the phone's own clock. A press opens NURVUS's list of times in a [Sheet](#/Components/Sheet) named by the label: every `step` minutes from `min` to `max`, each row 44 tall to a finger, the chosen time filled with the accent and in the middle of the seven rows that show (or the time nearest now, when none is chosen). A press on a time takes it and closes the sheet. It is NURVUS's own list, not the system's wheel that John's words picture: the same rule as DateField's month grid on a phone, no extra package with native code for an app to install and build, and the same look on every phone. An app that wants the system's wheel can add `@react-native-community/datetimepicker` itself and keep the same `HH:MM` value.
