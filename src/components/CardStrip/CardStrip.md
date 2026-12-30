<!-- lede: A row of small cards that slides sideways when they do not fit. -->

Use it for a short run of things that belong to what is open, each one a place to go: the notes linked to a note (WordMe.sh), the files attached to a message, the runs of a job. Every card is the same size, so the row keeps one rhythm whatever the cards say. It is not a [Grid](#/Components/Grid) of [Panels](#/Components/Panel), which wraps onto more rows and holds whole cards with their own controls; and it is not an [ImageViewer](#/Components/ImageViewer)'s strip, which is pictures.

### A Strip of Cards
Each card has a title, and may have a line under it, a tag before that line, and the app's own colour. `after` holds the app's own controls, which follow the last card.
```jsx
import { Button, CardStrip } from '@nurvus/ui';

<CardStrip
  label="Linked notes"
  items={ [
    { id: 'packing', title: 'Packing list', text: 'Passport, charger, the good shoes', current: true },
    { id: 'flight', title: 'Flight details', text: 'Leaves 9:40, gate B22', fill: 'rgba(255, 191, 0, 0.2)' },
    { id: 'hotel', title: 'Hotel', tag: 'Draft', text: 'Two nights near the station', fill: 'rgba(0, 191, 110, 0.16)' },
    { id: 'budget', title: 'Budget', tag: 'In Trash', text: 'Gone in 12 days', faded: true },
  ] }
  onOpen={ (id) => console.log('open', id) }
  after={ <Button type="ghost" tone="accent" size="small" icon="add">Link a Note</Button> }
/>
```

### More Than Fit
Cards that do not fit are not squeezed and do not wrap: the row slides. A finger or a trackpad slides it, and a card always comes to rest with its edge on the line the row starts from. With a mouse, a round arrow shows at an end that has more, and slides the row by the cards that fit. No scrollbar is drawn, because one that came and went with the cards would move what is under the strip.

The strip is as wide as the room it is given, never as wide as its cards, so twenty cards do not make the page wider than the window.
```jsx
import { CardStrip } from '@nurvus/ui';

<CardStrip
  label="Runs of this job"
  items={ Array.from({ length: 20 }, (_, i) => ({ id: `run-${i + 1}`, title: `Run ${i + 1}`, text: i % 3 ? 'Approved' : 'Waiting on you' })) }
  onOpen={ (id) => console.log('open', id) }
/>
```

### Tags and Faded Cards
`tag` puts a small [Tag](#/Components/Tag) before the second line; `tagTone` gives it a status colour. `faded` draws a card that is on its way out: its title in the muted colour and its fill half way to the page. It still opens. A faded card says why with a tag, never by being faded alone.
```jsx
import { CardStrip } from '@nurvus/ui';

<CardStrip
  label="Attached files"
  items={ [
    { id: 'a', title: 'Site plan', tag: 'New', tagTone: 'accent', text: 'PDF, 2 pages' },
    { id: 'b', title: 'Quote', tag: 'Signed', tagTone: 'success', text: 'PDF, 1 page' },
    { id: 'c', title: 'Old quote', tag: 'In Trash', text: 'Gone in 3 days', faded: true },
    { id: 'd', title: 'Photos', text: '14 pictures' },
  ] }
/>
```

### The App's Colours, Where You Are, and Disabled
`fill` gives a card the app's colour in place of the theme's surface, as a Panel's `fill` does: pick one the theme's text reads on in every theme the app offers. The ones here are see-through, so they tint the surface of any theme. `current` marks the one that is open now with a line in the text colour (`aria-current`); it is where you are, not a choice, so it is not the accent. `disabled` draws a card at half strength: it can't be opened or removed, but the arrow keys still reach it, so a screen reader can say what it is.
```jsx
import { CardStrip } from '@nurvus/ui';

<CardStrip
  label="Linked notes"
  items={ [
    { id: 'paper', title: 'Paper', text: 'The theme\'s surface' },
    { id: 'sun', title: 'Sun', text: 'A fill of the app\'s', fill: 'rgba(255, 191, 0, 0.2)' },
    { id: 'sky', title: 'Sky', text: 'Open now', fill: 'rgba(0, 140, 255, 0.16)', current: true },
    { id: 'rose', title: 'Rose', text: 'Can\'t be opened', fill: 'rgba(255, 60, 120, 0.16)', disabled: true },
  ] }
/>
```

### A Long Title
A title is one line. One too long for the card is cut short by the card itself, and the whole title is the card's tooltip. Never cut a title in the data, and never end one with dots of your own: the card does it, and a screen reader then still reads the whole title.
```jsx
import { CardStrip } from '@nurvus/ui';

<CardStrip
  label="Linked notes"
  items={ [
    { id: 'a', title: 'Things to ask the landlord before signing', text: 'Deposit, pets, the boiler, parking for two' },
    { id: 'b', title: 'Keys' },
    { id: 'c', title: 'Moving day', tag: 'Draft' },
  ] }
/>
```

### To the Window's Edge
In a window that has padding (a [Modal](#/Components/Modal) or a [Sheet](#/Components/Sheet) keeps 16, and so does a phone's page), `bleed` is that padding: the strip reaches that far past its own box at each side. The first card still rests on the content's line, under the title above it, while the cards slide under the padding to the window's edge. Without it the cards would be cut 16 short of the edge, at a line nothing else in the window draws.
```jsx
import { CardStrip, Text } from '@nurvus/ui';

<div style={ { maxWidth: 358, padding: 16, overflow: 'hidden', border: '1px solid var(--nv-border)', borderRadius: 12 } }>
  <Text as="p" variant="body" style={ { margin: '0 0 8px' } }>A window with 16 inside</Text>
  <CardStrip
    bleed={ 16 }
    label="Linked notes"
    items={ [
      { id: 'packing', title: 'Packing list', text: 'Passport, charger' },
      { id: 'flight', title: 'Flight details', text: 'Leaves 9:40' },
      { id: 'hotel', title: 'Hotel', text: 'Two nights' },
      { id: 'budget', title: 'Budget', text: 'So far, 840' },
    ] }
  />
</div>
```

### Right to Left
Where the page reads right to left the row starts at the right, the arrows change sides, and ← goes on while → goes back: the keys follow the eye.
```jsx
import { CardStrip } from '@nurvus/ui';

<div dir="rtl">
  <CardStrip
    label="ملاحظات مرتبطة"
    items={ Array.from({ length: 8 }, (_, i) => ({ id: `n${i + 1}`, title: `ملاحظة ${i + 1}`, text: 'سطر واحد من الكلمات' })) }
  />
</div>
```

### Removing a Card with the Keyboard
With `onRemove`, Delete or Backspace on a card asks the app to take it away. Take it out of `items`: the focus moves to the card that takes its place, or to the new last one, so the keyboard never loses its place. It asks nothing, so offer Undo (a [toast](#/Components/ToastHost)). It is a shortcut: a finger has no Delete key, so the app also needs a way to remove that everyone can reach, where the card opens.
```jsx
import React from 'react';
import { Button, CardStrip, Layout } from '@nurvus/ui';

const ALL = [
  { id: 'packing', title: 'Packing list', text: 'Passport, charger' },
  { id: 'flight', title: 'Flight details', text: 'Leaves 9:40' },
  { id: 'hotel', title: 'Hotel', text: 'Two nights' },
  { id: 'budget', title: 'Budget', text: 'So far, 840' },
];

const Linked = () => {
  const [items, setItems] = React.useState(ALL);
  return (
    <Layout display="flex" flexDirection="column" itemSpacing={ 8 }>
      <CardStrip
        label="Linked notes"
        items={ items.map((item, i) => ({ ...item, label: `${item.title}, linked note ${i + 1} of ${items.length}` })) }
        onRemove={ (id) => setItems((list) => list.filter((item) => item.id !== id)) }
        after={ <Button type="ghost" tone="muted" size="small" onClick={ () => setItems(ALL) }>Put Them Back</Button> }
      />
    </Layout>
  );
};
<Linked />
```

```js respawn
import { Button, CardStrip, Layout } from '@nurvus/ui/respawn';

const ALL = [
  { id: 'packing', title: 'Packing list', text: 'Passport, charger' },
  { id: 'flight', title: 'Flight details', text: 'Leaves 9:40' },
  { id: 'hotel', title: 'Hotel', text: 'Two nights' },
  { id: 'budget', title: 'Budget', text: 'So far, 840' },
];

// The app keeps the list; update({ items }) rebuilds the strip, and the focus goes to the card in the removed one's place.
let items = ALL;
const named = () => items.map((item, i) => ({ ...item, label: `${item.title}, linked note ${i + 1} of ${items.length}` }));
let strip = CardStrip({
  label: 'Linked notes',
  items: named(),
  onRemove: (id) => { items = items.filter((item) => item.id !== id); strip = strip.update({ items: named() }); },
  after: Button({ type: 'ghost', tone: 'muted', size: 'small', children: 'Put Them Back', onClick: () => { items = ALL; strip = strip.update({ items: named() }); } }),
});

document.getElementById('app').append(Layout({
  display: 'flex',
  flexDirection: 'column',
  itemSpacing: 8,
  children: strip,
}));
```

### Its Sizes
The numbers are in `metrics.json` (`@nurvus/ui/metrics/card-strip.json`), the one copy the stylesheet, Respawn and React Native read.

- **Card 160 wide**, every one, whatever it says. On a phone 390 wide with 16 at its sides, two cards show whole and the third shows 22 of itself: a cut card is what says there are more, where there are no arrows. At 320, one whole and 120 of the next.
- **8 between** cards: a phone's step between cards, and a desk's between small parts side by side.
- **8 inside** a card on a phone, **12** from 640 wide up (a Panel's small padding). A hairline of 1 round it; corners **8**, a small card's (a Panel's are 12).
- **Two lines of 20**: the title in the caption size at 600, and under it the tag and the words in the muted colour. So a card is **58** tall on a phone and **66** from 640 up. A card with a title alone is as tall as its neighbours, and never under **44**, the least a finger needs.
- **4 from a tag** to the words after it. The tag is the small Tag, 18 tall, so the second line does not move when one card has a tag and the next does not.
- **4 kept round the cards** inside what scrolls, for the focus ring (2 wide, 2 out): a box that scrolls cuts what passes its edge, the ring too. The strip reaches that 4 past its own box on every side, so the cards stand where they would without it. Give it a home with at least 4 of padding (every NURVUS frame has more), or the 4 shows past the window's edge.
- **Arrows**: a small round outline Button, 32, 4 from the strip's own edge, at the row's middle. One that is not showing is not drawn, and takes no room.

### Keys and Screen Readers
A list (`role="list"`) named by `label`, each card a button in a list item: a screen reader says how many there are and where it is ("list, 4 items"), and moves from card to card with its own keys. `label` on an item is what it calls that card, in place of the card's words ("Packing list, linked note 2 of 3").

It is one Tab stop: the card last focused, else the current one, else the first. → goes to the next card and ← to the one before (the other way round right to left), Home and End go to the first and the last; the keys stop at the ends, because going round would fling the row from one end to the other. Enter or Space opens. Delete or Backspace calls `onRemove` (said to screen readers with `aria-keyshortcuts`). A card that gets the focus slides into view whole, its ring too. What `after` holds comes next in the Tab order, each control its own stop.

It is a list of buttons with a moving Tab stop, not a toolbar, a listbox or a grid. A toolbar would lose the count and the place a list gives; a listbox says its items are choices, and these are places to go; a grid would have a screen reader read a table of one row. A list keeps the arrow keys an extra for the keyboard: a screen reader that takes the arrow keys for itself still reaches, reads and opens every card.

The two arrows are for a mouse. They are not Tab stops, because the arrow keys already do their work, and they are not drawn on a touch screen, where a finger slides the row.

With less motion asked for, the arrows move the row at once, and nothing fades.

On a phone (`@nurvus/native`, the same props but the arrows' names): the row slides under a finger and comes to rest on a card; a screen reader moves from card to card, a double tap opens, and `onRemove` is offered as an action of the card ("Remove", `removeLabel`).

### When to Use It, and When Not
- **Use it for a few things that belong to what is open**, up to a few dozen. For hundreds, give a page with a search: nobody slides through two hundred cards.
- **Keep the cards alike.** A title, a line, a tag. A card that needs its own buttons, a picture or three lines is a [Panel](#/Components/Panel) in a Grid.
- **Say what is hidden.** The row shows that it goes on by cutting a card at the edge, so do not size its home to fit a whole number of cards.
- **Do not put the only way to do something in `after`** if the strip may be empty and not drawn: with no cards, draw the control where the strip would be.
- **Do not hide a faded card's reason.** Faded with no tag reads as broken.
- **Do not end a title or a tag with dots.** The card cuts a long title itself.
- **Do not stack two strips** one over the other for two kinds of thing: name each with a heading, or the two rows read as one grid that scrolls in halves.

### Without Script
The classes draw the same strip from plain HTML and the stylesheet alone: `<div class="card-strip nurvus">` holding `<ul role="list" class="card-strip-track">`, each `<li class="card-strip-item">` holding a `<button class="card-strip-card">` with a `card-strip-title` and a `card-strip-line`. It slides, comes to rest on a card, keeps the ring whole and never widens the page with no script at all; set `--card-strip-bleed` on the root for the bleed. Script adds the single Tab stop and the arrow keys (without it every card is a Tab stop, which still works), Delete, and the two arrows: `CardStrip()` from `@nurvus/ui/respawn` is that script.
