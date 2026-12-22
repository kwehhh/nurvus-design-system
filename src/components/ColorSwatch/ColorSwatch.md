One colour from a few, as round dots: the chosen one carries a tick and a ring in the accent. The app passes the colours, each with its value and its name. Made for WordMe.sh's six note colours (paper, sun, mint, sky, rose, slate), for any short list of named colours: a label's colour, a calendar's. It is not [ThemeSwatch](#/Components/ThemeSwatch), which draws a whole theme (its page, a card and its accent) to pick a theme by.

### A Note's Colour
The dots at the top of an open note. Choosing one changes the note at once; `onChange` gets the colour's value.
```jsx
import React from 'react';
import { ColorSwatch, Layout, Text } from '@nurvus/ui';

const COLOURS = [
  { value: 'paper', name: 'Paper', color: '#FFFFFF' },
  { value: 'sun', name: 'Sun', color: '#FFEFBA' },
  { value: 'mint', name: 'Mint', color: '#D8F7E8' },
  { value: 'sky', name: 'Sky', color: '#D6EEFF' },
  { value: 'rose', name: 'Rose', color: '#FFDEEA' },
  { value: 'slate', name: 'Slate', color: '#F2F4F8' },
];

const NoteColour = () => {
  const [colour, setColour] = React.useState('sun');
  return (
    <Layout display="flex" flexDirection="column" itemSpacing={ 8 }>
      <ColorSwatch label="Note colour" options={ COLOURS } value={ colour } onChange={ setColour } />
      <Text variant="caption" tone="muted">{ COLOURS.find((c) => c.value === colour).name }</Text>
    </Layout>
  );
};
<NoteColour />
```

```js respawn
import { ColorSwatch, Layout, Text } from '@nurvus/ui/respawn';

const COLOURS = [
  { value: 'paper', name: 'Paper', color: '#FFFFFF' },
  { value: 'sun', name: 'Sun', color: '#FFEFBA' },
  { value: 'mint', name: 'Mint', color: '#D8F7E8' },
  { value: 'sky', name: 'Sky', color: '#D6EEFF' },
  { value: 'rose', name: 'Rose', color: '#FFDEEA' },
  { value: 'slate', name: 'Slate', color: '#F2F4F8' },
];

// The group keeps the choice itself; onChange(value) hands it to the app, which names it under the dots.
let name = Text({ variant: 'caption', tone: 'muted', children: 'Sun' });
document.getElementById('app').append(Layout({
  display: 'flex',
  flexDirection: 'column',
  itemSpacing: 8,
  children: [
    ColorSwatch({ label: 'Note colour', options: COLOURS, value: 'sun', onChange: (next) => { name = name.update({ children: COLOURS.find((c) => c.value === next).name }); } }),
    name,
  ],
}));
```

### Marked by More Than Its Colour
The chosen dot has a **tick** and a **ring** in the accent, 2 clear of it. Colour alone would fail anyone who can't tell Sun from Paper, and WordMe.sh's first dots marked the chosen one with a faint ring only, hard to see on Sun. John picked this on 21 Dec 2026 (question 1, B: "round 24px dots, a tick and a ring on the chosen one, 32px to press, a radio group for screen readers. The same part on the phone").

The tick is black or white, whichever stands out more from the dot (dark colours get a white one, below). For a colour NURVUS can't read, a CSS variable of the app's such as `var(--note-sun)`, the tick takes the theme's text colour: the right one for a fill made for the theme's text to read on, as a note's colour is. `ink` on an option sets it yourself.
```jsx
import { ColorSwatch } from '@nurvus/ui';

<ColorSwatch
  label="Label colour"
  defaultValue="violet"
  options={ [
    { value: 'violet', name: 'Violet', color: '#5B3FD9' },
    { value: 'teal', name: 'Teal', color: '#0F766E' },
    { value: 'amber', name: 'Amber', color: '#F5B014' },
    { value: 'ink', name: 'Ink', color: '#1F2329' },
  ] }
/>
```

### Its Sizes
- **Dot 24**, round, the colour edged **1** in the control edge (`--nv-border-strong`, 3:1 on the page and on a card), so a white dot shows on a white card.
- **Ring 2** in the accent, **2 clear** of the dot: the dot, the gap and the ring make **32**, the target to press. Under the pointer the ring shows in the control edge, to say it can be chosen.
- **Tick 16**, in the middle of the dot.
- **4 between** the 32 targets, so the dots are 12 apart. The picture John picked had the targets touching (the dots 8 apart); 4 more keeps the keyboard's focus ring, 2 outside the 32, from covering the next dot.
- **32 on a phone too**, not Apple's 44: John's "32px to press", and WCAG's 24 is met with room. Six of them take 212, so a note's colours fit beside its other tools on a 393-wide phone. Nothing changes size or moves on hover, press or choice.

### Keys and Screen Readers
A radio group (the WAI-ARIA pattern), named by `label`: each dot is a radio named by its colour's name ("Sun, radio button, checked, 2 of 6"), and the name is its tooltip too. It is one Tab stop, on the chosen dot. ← and ↑ go back, → and ↓ go on (round from the last to the first), Home and End go to the first and the last; the choice follows the keys, as radio buttons do. Space or a click chooses.

On a phone (`@nurvus/native`, the same props): a screen reader moves from dot to dot and a double tap chooses; there are no arrow keys to take.
