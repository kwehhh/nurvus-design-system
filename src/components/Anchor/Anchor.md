Use it beside a long page, at the top right. Rows are links (`<nav>`, "On this page"), so Tab reaches each one and Enter goes there: the page scrolls to the section and focus moves to it. If something above the section changes height on the way (a code editor measuring its lines, a picture arriving), it goes the rest of the way when the scrolling stops, unless you scrolled yourself meanwhile. One row is lit at a time: the section being read, the last one whose heading has reached the top (the last row once the page is scrolled to its end). It carries `aria-current="location"` and its words turn the text colour, with no fill at rest: a short accent bar (14 long, 3 wide) beside it says which row it is, sliding along the rail as you scroll (instantly when the system asks for less motion). The dots at the two ends of the rail stay the line's colour whichever row is being read, the first and the last too: never the accent. A row you pick stays lit while the page scrolls there, even a short section near the end that can't reach the top, until you scroll yourself. A long label wraps to a second line and ends in "…" after two: the full label is the row's tooltip. The row being read keeps the weight of the others: heavier words are wider, so they would move sideways each time the mark changed. Only its colour and the bar change, and no word moves. A row repeats its heading word for word, so it is Title Case as the heading is ([Title](#/Components/Title)). Every row is a ghost [Button](#/Components/Button), the row being read too: no fill at rest, the text at 8% under the pointer and at 14% while pressed, reaching 8 past its words on either side and rounded 8. With keyboard focus (Tab, never after a click or a touch) a row, the row being read or any other, has the 2px accent ring over the accent at 10%, its words in the text colour; with the pointer on it too, the focus wash stays. A row of one line is 28 tall (its 20 line and 4 above and below), of two lines 48; rows are 2 apart, and those 2 belong to neither, as between [Menu](#/Components/Menu)'s items: a click that lands there opens nothing. The rail is drawn from the rows as they are, so it follows a wrapped title. Its golden height is 32, the 20 line × 1.618 = 32.4 ([Proportion](#/Foundations/Proportion)); where a finger uses it, draw 40 and reach 44, as a medium Button. Why: a wash fading out to the right, for the row being read, reads as cut off; a short bar says which row it is. An end dot lit with the first or last row confuses what the accent means, so the dots stay the line's colour. The row being read needs no fill at rest, as a ghost button: the bar already says which row it is. With keyboard focus the accent wash stays under the ring, which is easier on the eyes than the ring alone.

**The heading.** The list is named "On this page" for screen readers (`title`), and that name is not drawn: beside a page the list already says what it is, and a heading over it is one more line to read past. Set `showTitle` to draw it above the list, where the list stands alone or among other lists and needs its label. The heading and its icon are in text-subtle, a step lighter than the rows (text-muted), so it reads as the list's label and not as one more row. It is words people read (13 at 500), so every theme keeps text-subtle 4.5:1 or more on the page for it: `tools/contrast.mjs` checks "anchor heading on bg" in every theme. Apollo White's text-subtle is #646B7B (5.34:1 on white); Tokyo Neon's is #868DAD (5.49:1), as its grey before (#6B728E, 3.78:1) was under 4.5.

### Following the Scroll
Scroll the box on the left: the highlight follows, bending in and out with the levels. Click a row to jump.
```jsx
import { Anchor, Text, Title } from '@nurvus/ui';

const SECTIONS = [
  { id: 'demo-preview', label: 'Preview', level: 1 },
  { id: 'demo-install', label: 'Installation', level: 1 },
  { id: 'demo-usage', label: 'Usage', level: 1 },
  { id: 'demo-anatomy', label: 'Anatomy', level: 2 },
  { id: 'demo-examples', label: 'Examples', level: 1 },
  { id: 'demo-basic', label: 'Basic', level: 2 },
  { id: 'demo-rail', label: 'Icon Rail', level: 2 },
  { id: 'demo-phone', label: 'On a Phone, Where a Long Title Wraps', level: 3 },
  { id: 'demo-api', label: 'API Reference', level: 1 },
];

<div style={ { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 12rem', gap: 24 } }>
  <div id="anchor-demo-box" style={ { height: 280, overflow: 'auto', padding: '0 16px', border: '1px solid var(--nv-border)', borderRadius: 12 } }>
    { SECTIONS.map((s) => (
      <section key={ s.id } style={ { minHeight: 160, paddingTop: 12 } }>
        <Title level={ s.level + 2 } id={ s.id } style={ { scrollMarginTop: 8 } }>{ s.label }</Title>
        <Text tone="muted">The { s.label.toLowerCase() } section.</Text>
      </section>
    )) }
  </div>
  <Anchor
    id="anchor-demo"
    scrollRoot="#anchor-demo-box"
    offset={ 24 }
    updateHash={ false }
    items={ SECTIONS.map((s) => ({ href: `#${s.id}`, label: s.label, level: s.level })) }
  />
</div>
```

### Set by the Page
Set the section yourself with `current` (for a page that tracks it already, or a demo).
```jsx
import { Anchor, Button, Layout } from '@nurvus/ui';

const ITEMS = [
  { href: '#a', label: 'Overview' },
  { href: '#b', label: 'Install', level: 2 },
  { href: '#c', label: 'Configure', level: 2 },
  { href: '#d', label: 'Deploy' },
];

const Controlled = () => {
  const [at, setAt] = React.useState(0);
  return (
    <Layout display="flex" itemSpacing={ 32 } alignItems="flex-start">
      <Anchor id="anchor-set" current={ ITEMS[at].href } items={ ITEMS } onNavigate={ (href, event) => { event.preventDefault(); setAt(ITEMS.findIndex((i) => i.href === href)); } } />
      <Button size="small" type="secondary" onClick={ () => setAt((at + 1) % ITEMS.length) }>Next Section</Button>
    </Layout>
  );
};
<Controlled />
```

```js respawn
import { Anchor, Button, Layout } from '@nurvus/ui/respawn';

const ITEMS = [
  { href: '#a', label: 'Overview' },
  { href: '#b', label: 'Install', level: 2 },
  { href: '#c', label: 'Configure', level: 2 },
  { href: '#d', label: 'Deploy' },
];

// The app says which section is current: a link or Next Section moves it.
let at = 0;
const anchor = Anchor({
  id: 'anchor-set',
  current: ITEMS[at].href,
  items: ITEMS,
  onNavigate: (href, event) => { event.preventDefault(); go(ITEMS.findIndex((i) => i.href === href)); },
});
const go = (next) => { at = next; anchor.update({ current: ITEMS[at].href }); };

document.getElementById('app').append(Layout({
  display: 'flex',
  itemSpacing: 32,
  alignItems: 'flex-start',
  children: [
    anchor,
    Button({ size: 'small', type: 'secondary', onClick: () => go((at + 1) % ITEMS.length), children: 'Next Section' }),
  ],
}));
```

### With Its Heading
`showTitle` draws the list's name above it.
```jsx
import { Anchor } from '@nurvus/ui';

<Anchor
  id="anchor-titled"
  showTitle
  current="#b"
  items={ [
    { href: '#a', label: 'Overview' },
    { href: '#b', label: 'Install', level: 2 },
    { href: '#c', label: 'Deploy' },
  ] }
  onNavigate={ (href, event) => event.preventDefault() }
/>
```

### Filling as You Read, a Dot and Counts
`progress` fills the rail from its start down to where you are. `marker="dot"` makes the marker a dot that rides the rail with the scrolling, part of the way between two rows when you are part of the way through a section. Where the rail follows the scrolling (`progress`, `marker="dot"`), its two end dots are the two ends of the way: at the very top of the page the marker sits on the first dot and comes down to the first row as the first section arrives, and at the very end it sits on the last dot. When the last section is too short to reach the top, the marker goes on to the last dot in one move as the page ends, so it stops once. The first dot takes the fill's colour (it is part of what has been read), and the last is lit once the reading reaches it. `counts` puts a number after a row that has rows under it. Use them beside a long page read from top to bottom, where how far along matters; the plain bar is enough for a short list or one set by the page. When the dot comes to rest somewhere new it glows once, in and out in half a second, so the eye finds where the reading landed; with reduced motion it does not. The glow reaches 7 past the rail, so a parent that scrolls needs 8 of padding at that side, or it cuts the glow.
```jsx
import { Anchor } from '@nurvus/ui';

<Anchor
  id="anchor-progress"
  progress
  marker="dot"
  counts
  current="#c"
  items={ [
    { href: '#a', label: 'Overview' },
    { href: '#b', label: 'Examples' },
    { href: '#c', label: 'Sizes', level: 2 },
    { href: '#d', label: 'Tones', level: 2 },
    { href: '#e', label: 'Props' },
  ] }
  onNavigate={ (href, event) => event.preventDefault() }
/>
```
