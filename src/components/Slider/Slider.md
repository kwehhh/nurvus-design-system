For where a divider sits across two pictures, how far one fades into the other, a volume: something shown at once as it moves. `label` names it, `min`, `max` and `step` set the range (0 to 100 in steps of 1 if you leave them out), and `onChange(value, event)` hears every move.

### A Value, Marks, Sizes and Disabled
What a Slider can be, at a glance: its value in words above the track; words under the track, with one value marked; the taller size; its label beside it; and one that can't be moved. Each has a section below.
```jsx
import { Layout, Slider } from '@nurvus/ui';

const percent = (v) => `${v}%`;

<Layout display="flex" flexDirection="column" itemSpacing={ 24 } style={ { maxWidth: 360 } }>
  <Slider label="Volume" defaultValue={ 40 } showValue format={ percent } />
  <Slider label="Brightness" defaultValue={ 70 } step={ 10 } marks={ [{ value: 0, label: 'Off' }, { value: 50 }, { value: 100, label: 'Full' }] } marked={ 70 } markedLabel="where it was" showValue format={ percent } />
  <Slider size="medium" label="Zoom, medium" defaultValue={ 200 } min={ 10 } max={ 800 } step={ 10 } showValue format={ percent } />
  <Slider label="Divider" labelPlacement="beside" defaultValue={ 50 } showValue format={ percent } />
  <Slider label="Fade" defaultValue={ 30 } showValue format={ percent } disabled />
</Layout>
```

### Pick a Value
`showValue` puts the value at the right, above the track, and `format` writes it in words ("40%"): what is shown is what a screen reader says. Leave `value` out and it keeps its own, starting at `defaultValue`. From the keyboard: ← and → (or ↓ and ↑) move a step, Page Up and Page Down ten, Home and End go to the ends.
```jsx
import { Slider } from '@nurvus/ui';

<Slider label="Volume" defaultValue={ 40 } showValue format={ (v) => `${v}%` } style={ { maxWidth: 320 } } />
```

### Small and Medium
The row the thumb moves along is a Button's height: 32 at `size="small"` (the default) and 40 at `medium`, so a Slider lines up with the button beside it. The track is a Progress bar's of the same size, 4 and 6; the thumb 16 and 20. On a touch screen the row reaches 44 to the finger, past what is drawn.
```jsx
import { Button, Slider } from '@nurvus/ui';

<div style={ { display: 'grid', gap: 16, maxWidth: 420 } }>
  <div style={ { display: 'flex', alignItems: 'flex-end', gap: 8 } }>
    <Slider label="Zoom" defaultValue={ 100 } min={ 10 } max={ 800 } step={ 10 } showValue format={ (v) => `${v}%` } style={ { flex: 1 } } />
    <Button size="small" type="secondary">Fit</Button>
  </div>
  <div style={ { display: 'flex', alignItems: 'flex-end', gap: 8 } }>
    <Slider size="medium" label="Zoom, medium" defaultValue={ 200 } min={ 10 } max={ 800 } step={ 10 } showValue format={ (v) => `${v}%` } style={ { flex: 1 } } />
    <Button size="medium" type="secondary">Fit</Button>
  </div>
</div>
```

### Disabled
`disabled`: drawn at half strength, and Tab goes past it. Say near it why it can't be moved.
```jsx
import { Slider } from '@nurvus/ui';

<Slider label="Fade" defaultValue={ 30 } showValue format={ (v) => `${v}%` } disabled style={ { maxWidth: 320 } } />
```

### Across Two Pictures
A divider between a before and an after: the after picture is clipped from the divider to its end (`clip-path: inset(0 0 0 50%)`), and a line marks where. The page holds the value (`value` and `onChange`) and moves both as the thumb moves. `hideLabel` would keep "Divider" for screen readers only, where the words round it already say what it sets. To look closely at both, zoomed together, put them in an [ImageViewer](#/Components/ImageViewer) (Two Images, One Zoom).
```jsx
import React from 'react';
import { Slider } from '@nurvus/ui';

// Two pictures of one sign, a little different, drawn here so the example needs nothing from the network.
const sign = (words, board) => `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000">`
  + `<rect width="1600" height="1000" fill="hsl(215 35% 42%)"/>`
  + `<rect x="400" y="300" width="800" height="320" rx="16" fill="${board}"/>`
  + `<text x="800" y="500" font-family="sans-serif" font-size="110" text-anchor="middle" fill="hsl(215 40% 22%)">${words}</text>`
  + `</svg>`,
)}`;
const BEFORE = sign('Open', 'hsl(215 30% 88%)');
const AFTER = sign('Open Late', 'hsl(45 80% 82%)');
const fill = { position: 'absolute', inset: 0, width: '100%', height: '100%' };

function BeforeAndAfter() {
  const [at, setAt] = React.useState(50);
  return (
    <div style={ { maxWidth: 480 } }>
      <div style={ { position: 'relative', aspectRatio: '16 / 10', overflow: 'hidden', borderRadius: 8 } }>
        <img src={ BEFORE } alt="The sign before: Open" style={ fill } />
        <img src={ AFTER } alt="The sign after: Open Late" style={ { ...fill, clipPath: `inset(0 0 0 ${at}%)` } } />
        <div aria-hidden="true" style={ { position: 'absolute', top: 0, bottom: 0, left: `${at}%`, width: 2, marginLeft: -1, background: 'var(--nv-accent)' } } />
      </div>
      <Slider label="Divider" value={ at } onChange={ (v) => setAt(v) } showValue format={ (v) => `${v}%` } style={ { marginTop: 8 } } />
    </div>
  );
}

<BeforeAndAfter />
```

```js respawn
import { Slider, spawn } from '@nurvus/ui/respawn';

// Two pictures of one sign, a little different, drawn here so the example needs nothing from the network.
const sign = (words, board) => `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000">`
  + `<rect width="1600" height="1000" fill="hsl(215 35% 42%)"/>`
  + `<rect x="400" y="300" width="800" height="320" rx="16" fill="${board}"/>`
  + `<text x="800" y="500" font-family="sans-serif" font-size="110" text-anchor="middle" fill="hsl(215 40% 22%)">${words}</text>`
  + `</svg>`,
)}`;
const BEFORE = sign('Open', 'hsl(215 30% 88%)');
const AFTER = sign('Open Late', 'hsl(45 80% 82%)');
const fill = { position: 'absolute', inset: 0, width: '100%', height: '100%' };

// The slider moves itself; onChange moves the after picture's edge and the line with it.
const after = spawn({ tag: 'img', src: AFTER, alt: 'The sign after: Open Late', style: { ...fill, clipPath: 'inset(0 0 0 50%)' } });
const line = spawn({ 'aria-hidden': 'true', style: { position: 'absolute', top: 0, bottom: 0, left: '50%', width: 2, marginLeft: -1, background: 'var(--nv-accent)' } });
document.getElementById('app').append(spawn({
  style: { maxWidth: 480 },
  children: [
    spawn({
      style: { position: 'relative', aspectRatio: '16 / 10', overflow: 'hidden', borderRadius: 8 },
      children: [spawn({ tag: 'img', src: BEFORE, alt: 'The sign before: Open', style: fill }), after, line],
    }),
    Slider({
      label: 'Divider',
      value: 50,
      showValue: true,
      format: (v) => `${v}%`,
      style: { marginTop: 8 },
      onChange: (at) => { after.style.clipPath = `inset(0 0 0 ${at}%)`; line.style.left = `${at}%`; },
    }),
  ],
}));
```

### Label Above or Beside
`labelPlacement="beside"` puts the label on the track's line, the value after it: one row, for a toolbar with no height to spare (Image Diff's beside the photo). Above is the default, and the one to reach for. The track takes what the label and the value leave.
```jsx
import { Slider } from '@nurvus/ui';

<div style={ { display: 'grid', gap: 16, maxWidth: 360 } }>
  <Slider label="Divider" defaultValue={ 50 } showValue format={ (v) => `${v}%` } />
  <Slider label="Divider" labelPlacement="beside" defaultValue={ 50 } showValue format={ (v) => `${v}%` } />
</div>
```

```js respawn
import { Slider, spawn } from '@nurvus/ui/respawn';

document.getElementById('app').append(spawn({
  style: { display: 'grid', gap: 16, maxWidth: 360 },
  children: [
    Slider({ label: 'Divider', defaultValue: 50, showValue: true, format: (v) => `${v}%` }),
    Slider({ label: 'Divider', labelPlacement: 'beside', defaultValue: 50, showValue: true, format: (v) => `${v}%` }),
  ],
}));
```

### Uneven Steps
`steps` gives the values it can take when they are not evenly apart, as spacing's 0 4 8 12 16 24 32 48 64 in the [Spacing Sandbox](#/Foundations/Spacing). They sit evenly along the track, whatever their values; → moves to the next, Page Up and Page Down ten along (here, to the end), and a drag stops only on them. A value between two is taken to the nearer. With it, `min`, `max` and `step` are not used. Screen readers hear the value itself ("16 px"), not its place on the track.
```jsx
import { Slider } from '@nurvus/ui';

<Slider label="Card padding" steps={ [0, 4, 8, 12, 16, 24, 32, 48, 64] } defaultValue={ 16 } marks marked={ 16 } showValue format={ (v) => `${v} px` } style={ { maxWidth: 360 } } />
```

### Marks and a Marked Value
`marks` writes values under the track: `true` puts one at every value it can take (each of `steps`, or every step: for a short range), or give a list of `{ value, label }` for words of your own. `marked` picks out one value, in the accent and bold: the default, or what it is today, so a change is easy to see and to undo. On that value, screen readers hear its name after it, `markedLabel` ("the default" if you leave it out): here "70%, where it was". A marked value that no mark has gets its number under the track.
```jsx
import { Slider } from '@nurvus/ui';

<Slider label="Volume" defaultValue={ 70 } step={ 10 } marks={ [{ value: 0, label: 'Off' }, { value: 50 }, { value: 100, label: 'Full' }] } marked={ 70 } markedLabel="where it was" showValue format={ (v) => `${v}%` } style={ { maxWidth: 360 } } />
```

### Page Up and Page Down
Page Up and Page Down move ten steps, further than an arrow, as the WAI-ARIA slider asks of them. A browser's own range input moves a tenth of the range instead: four years here, and only one step on nine steps. So the Slider moves them itself: from 2026, Page Down goes to 2016, Page Up to the end, 2030 (ten steps, kept inside the ends). Home and End go to the ends.
```jsx
import { Slider } from '@nurvus/ui';

<Slider label="Year" min={ 1990 } max={ 2030 } defaultValue={ 2026 } showValue style={ { maxWidth: 360 } } />
```

### Rules
- **A label, always.** Visible above it (or beside it, `labelPlacement="beside"`), or with `hideLabel` for screen readers only where the words round it say what it sets. With `format`, the words shown are the words read.
- **For a value you can see change.** A slider is for something shown at once (a divider, a fade, a zoom). For an exact number someone types, use a [TextField](#/Components/TextField).
- **Steps only where the values are uneven.** Even values are `min`, `max` and `step`. `steps` is for a scale of its own (spacing, sizes): at most a dozen or so, each wide enough apart on the track to hit. Mark them (`marks`), so what each place means can be read.
- **Seen in every theme.** The thumb and the filled track are accent-fill, 3:1 or more on the page and a card; the rest of the track is border-strong with a tenth of the text in it, 3:1 or more on both too. Marks are text-muted, the marked value accent, both 4.5:1 or more on the page and a card. On keyboard focus the thumb has the 2px accent ring every control has.
- **Sizes come from one place,** its `metrics.json` (in the package, `metrics/slider.json`): change a size there, never in the CSS, so an app that is not on the web can copy it. The marks are 12 on a 16 line, right under the row.
- **In React Native,** the same props and the same drawing (`@nurvus/native`). A press puts the thumb there and a drag moves it, stopping on the steps; a screen reader's swipe up or down moves a step (VoiceOver, TalkBack). A phone has no keys; on the web, through react-native-web, it takes the keys above.
