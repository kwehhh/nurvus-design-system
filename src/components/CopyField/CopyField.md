Something to copy, in a read-only field with the copy button inside its right end: a link to send, a code, an address. Use it wherever a value is there to be taken away, so every copy in an app looks and works the same. One press copies all of it, and the button says it worked. With the keyboard on the copy button, only the button shows a focus ring and the box keeps its resting edge, as any [TextField](#/Components/TextField)'s: one ring, on the one control the keys are on.

### A Link to Send
Press the button: its icon turns to a check and its name to Copied for 1.5 seconds, then back. The words can still be selected by hand. `onCopy` is for the app's own part: a toast, a count.
```jsx
import React from 'react';
import { CopyField, Layout } from '@nurvus/ui';

<Layout display="flex" flexDirection="column" itemSpacing={ 16 } style={ { maxWidth: 520 } }>
  <CopyField label="Share link" hint="Anyone with the link can view this note." value="https://wordme.sh/s/7Kq2xW9mPd" copyLabel="Copy the link" />
</Layout>
```

```js respawn
import { CopyField, Layout } from '@nurvus/ui/respawn';

document.getElementById('app').append(Layout({
  display: 'flex',
  flexDirection: 'column',
  itemSpacing: 16,
  style: { maxWidth: '520px' },
  children: CopyField({ label: 'Share link', hint: 'Anyone with the link can view this note.', value: 'https://wordme.sh/s/7Kq2xW9mPd', copyLabel: 'Copy the link' }),
}));
```

### Sizes, and a Long Value
It is a [TextField](#/Components/TextField), so it takes its sizes (32, 40, 48: match the button beside it) and its width. A value longer than the field is cut at the button, never under it; the whole of it is copied.
```jsx
import React from 'react';
import { CopyField, Layout } from '@nurvus/ui';

<Layout display="flex" flexDirection="column" itemSpacing={ 16 } style={ { maxWidth: 360 } }>
  <CopyField size="small" label="Run code" value="FR-2047-KD" />
  <CopyField label="Client photo page" hint="Expires January 7, 2027" value="https://fieldrun.app/r/7Kq2xW9mPd?from=office&utm_source=email-to-the-client" copyLabel="Copy the link" />
  <CopyField size="large" label="API key" value="nv_live_51H8xQ2eZvKYlo2C" copyLabel="Copy the key" />
</Layout>
```

```js respawn
import { CopyField, Layout } from '@nurvus/ui/respawn';

document.getElementById('app').append(Layout({
  display: 'flex',
  flexDirection: 'column',
  itemSpacing: 16,
  style: { maxWidth: '360px' },
  children: [
    CopyField({ size: 'small', label: 'Run code', value: 'FR-2047-KD' }),
    CopyField({ label: 'Client photo page', hint: 'Expires January 7, 2027', value: 'https://fieldrun.app/r/7Kq2xW9mPd?from=office&utm_source=email-to-the-client', copyLabel: 'Copy the link' }),
    CopyField({ size: 'large', label: 'API key', value: 'nv_live_51H8xQ2eZvKYlo2C', copyLabel: 'Copy the key' }),
  ],
}));
```

- **The button is inside the field**, at its right end, so the value and the way to take it are one thing. A button beside the field reads as a second control, and on a phone it wraps under.
- **Its name says what it copies** when a page has several ("Copy the link"); the name is its tooltip too.
- **Copied lasts 1.5 seconds**: long enough to see on a glance back, short enough that a second copy never meets a stale check. Screen readers hear "Copied" once.
- **Say who can open a link** in the hint, in a whole sentence ("Anyone with the link can view this note."), not in the button's tooltip.
- **Read-only, not disabled**: the text keeps its full color, can be selected, and is reached with Tab.

The why and the when: [Copy field](#/Patterns/Copy%20field) under Patterns.
