DateField's twin for a time: [TextField](#/Components/TextField)'s box with the browser's own `<input type="time">` in it, as [DateField](#/Components/DateField) holds a day, so typing a time works in every browser and screen readers hear a time. The clock at the field's start opens NURVUS's own list of times, in the theme's colours (below). It sits where DateField has its calendar and TextField its icon, so a day and a time side by side read alike (the first drawing of it, on the decision page, had the clock at the end).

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

### Its Own List of Times
The clock is a button: it opens NURVUS's list of times, not the browser's. The browser's popup takes no theme: in a dark theme Chrome drew its own grey box with light-blue cells, whatever the theme's colours (John, 21 Dec 2026: "how come the colours are weird? I'm looking at a dark theme"). Safari and Firefox on a desk had no list at all. NURVUS's list is the same in all three, in the theme's colours, and the same list the phone app opens (John's pick 3A for the phone, the same day: "NURVUS's list in a Sheet"). The browser's own small button is hidden, so the clock is the one way in.

- **Where it opens.** From 640 wide (`isAtLeast('sm')`) it drops under the field, at least as wide as it, in a [Select](#/Components/Select)'s popup look: the surface, its edge, the shadow. Under 640 it rises in a [Sheet](#/Components/Sheet) named by the field's label, 12 inside, as the phone app's does. On a touch screen a press anywhere on the field opens it, as on the phone; with a mouse, a click on the time types.
- **What it offers.** Every `step` minutes from `min` to `max`, seven rows at a time (36 tall, 44 to a finger), with the chosen time filled with the accent and in the middle, or the time nearest now when none is chosen. A typed time between two steps (09:07) is in the list too, so it can be seen and kept.
- **How it writes a time.** In the reader's own clock, as the phone app writes it: "9:00 AM" in the US, "9:00" in most of Europe. The field itself is drawn by the browser, which puts a zero in front ("09:00 AM") and gives a page no way to change it. Chrome and Safari draw the field in the computer's own clock, so on a Mac set to 24-hour time an American page's field says 14:30 where its language says 2:30 PM: the list measures the field's clock as it opens, and writes 14:30 too.
- **The keys.** Alt+↓ on the field opens it from the keyboard (the browser's own key for its picker). ↑ ↓ move, Page Up and Page Down by seven, Home and End go to the ends, typing a time's first figures finds it, Enter takes one, Escape closes it; the focus goes back to the field. Tab leaves it and closes it. A screen reader hears a list of times named by the field, each time, and which is chosen. Typing in the field stays the first way: the list is extra.

### Collisions
From 640 wide the list of times stays inside the window, by the rules every floating part keeps ([How Floating Parts Are Placed](#/Patterns/Grow%20from%20the%20button#floating-parts)), and they need no prop:

- **Shift.** Where it would pass the left or right side of the window, it moves along until it ends 8 inside.
- **Flip.** Where under the field has no room for its seven rows, 8 from the foot of the window, and above has more, it opens above the field, 4 from it.
- **Room.** In a window too short for seven rows on either side, it is cut to the room on the side it took, never under 120, and scrolls as it always does.

It is placed as it opens, and again while it is open in any frame the field has moved: the window changes size, the page or a pane the field is in scrolls. It is fixed to the window, above the page, so a scrolling pane does not clip it. Under 640 wide it is in a Sheet, which has its own place, so there is nothing to keep inside. Press the button to put four fields at the sides of the window, two under the header and two at the foot, then open each from its clock.
```jsx
import React from 'react';
import { Button, TimeField, Layout } from '@nurvus/ui';

const Demo = () => {
  const [sides, setSides] = React.useState(false);
  const [values, setValues] = React.useState(['09:00', '09:00', '09:00', '09:00']);
  const at = (place) => (sides ? { position: 'fixed', zIndex: 1200, ...place } : undefined);
  const field = (n, label, place) => (
    <span id={ `edge-time-${n}` } style={ at(place) }>
      <TimeField label={ label } size="small" value={ values[n - 1] } onChange={ (next) => setValues(values.map((was, i) => (i === n - 1 ? next : was))) } style={ { width: 176 } } />
    </span>
  );
  return (
    <Layout display="flex" itemSpacing={ 16 } style={ { flexWrap: 'wrap', alignItems: 'flex-end' } }>
      <Button size="small" type="secondary" onClick={ () => setSides(!sides) }>
        { sides ? 'Put them back' : 'Put them at the sides' }
      </Button>
      { field(1, 'Left Side', { top: 72, left: 8 }) }
      { field(2, 'Right Side', { top: 72, right: 8 }) }
      { field(3, 'Bottom Left', { bottom: 8, left: 8 }) }
      { field(4, 'Bottom Right', { bottom: 8, right: 8 }) }
    </Layout>
  );
};

<Demo />
```

```js respawn
import { Button, TimeField, Layout, spawn } from '@nurvus/ui/respawn';

// Each field sits in a span: fixed at a side of the window while they are out, in the row otherwise.
const places = [{ top: 72, left: 8 }, { top: 72, right: 8 }, { bottom: 8, left: 8 }, { bottom: 8, right: 8 }];
const labels = ['Left Side', 'Right Side', 'Bottom Left', 'Bottom Right'];
const spans = labels.map((label, i) => spawn({
  tag: 'span',
  id: `edge-time-${i + 1}`,
  children: TimeField({ label, size: 'small', value: '09:00', style: { width: 176 } }),
}));

let sides = false;
let toggle = Button({ size: 'small', type: 'secondary', onClick: move, children: 'Put them at the sides' });
function move() {
  sides = !sides;
  spans.forEach((span, i) => {
    span.removeAttribute('style');
    if (sides) Object.assign(span.style, { position: 'fixed', zIndex: 1200 }, Object.fromEntries(Object.entries(places[i]).map(([side, px]) => [side, `${px}px`])));
  });
  toggle = toggle.update({ children: sides ? 'Put them back' : 'Put them at the sides' });
}

document.getElementById('app').append(Layout({
  display: 'flex',
  itemSpacing: 16,
  style: { flexWrap: 'wrap', alignItems: 'flex-end' },
  children: [toggle, ...spans],
}));
```

### On a Phone
In `@nurvus/native` the field is the same box, with the time in the phone's own clock, written as its list writes it ("9:00 AM", no zero in front: the box said "09:00 AM" over the list's "9:00 AM" until 21 Dec 2026). A press opens NURVUS's list of times in a [Sheet](#/Components/Sheet) named by the label: every `step` minutes from `min` to `max`, each row 44 tall to a finger, the chosen time filled with the accent and in the middle of the seven rows that show (or the time nearest now, when none is chosen). A press on a time takes it and closes the sheet. It is NURVUS's own list, not the system's wheel that John's words picture: the same rule as DateField's month grid on a phone, no extra package with native code for an app to install and build, and the same look on every phone. An app that wants the system's wheel can add `@react-native-community/datetimepicker` itself and keep the same `HH:MM` value.
