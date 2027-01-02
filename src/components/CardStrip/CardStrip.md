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
Cards that do not fit are not squeezed and do not wrap: the row slides. A finger or a trackpad slides it, and a card always comes to rest with its edge on the line the row starts from. With a mouse, a round arrow shows at an end that has more, and slides the row by the cards that fit. An arrow stands in room of its own at the strip's edge: the cards are cut before it, so it never covers a card's words. No scrollbar is drawn, because one that came and went with the cards would move what is under the strip.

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

### A Control That Stays
`pinned` holds one control of the app's that stays in view while the cards slide: a button that adds a card. It is beside the cards, at the strip's end, 8 from them, and the cards are cut before it, so it never covers a card. What `after` holds slides away with the cards; what `pinned` holds does not.

Where it would leave the cards less than one whole card and 32 of the next (200), it goes under the cards instead, 8 below, and the cards have the whole row again: a button with words in a window 320 wide. An icon alone fits beside the cards there too. Give an icon alone a name (`aria-label`) and a [Tooltip](#/Components/Tooltip).
```jsx
import { Button, CardStrip } from '@nurvus/ui';

<CardStrip
  label="Linked notes"
  items={ Array.from({ length: 12 }, (_, i) => ({ id: `n${i + 1}`, title: ['Weekend plan', 'Packing list', 'Flight details', 'Groceries', 'Budget', 'Hotel'][i % 6], text: i % 2 ? 'Edited today' : 'Edited last week' })) }
  pinned={ <Button type="ghost" tone="accent" size="small" icon="add">Link a Note</Button> }
/>
```

### An Icon That Stays

The control can be an icon alone. Give it a name with `aria-label` and a Tooltip. At 32 wide it stays beside the cards in a strip as narrow as 240.

```jsx
import { Button, CardStrip, Tooltip } from '@nurvus/ui';

<div style={ { maxWidth: 320 } }>
  <CardStrip
    label="Linked notes"
    items={ Array.from({ length: 12 }, (_, i) => ({ id: `n${i + 1}`, title: ['Weekend plan', 'Packing list', 'Flight details', 'Groceries', 'Budget', 'Hotel'][i % 6], text: i % 2 ? 'Edited today' : 'Edited last week' })) }
    pinned={ (
      <Tooltip id="linked-notes-tip" content="Linked Notes" placement="top">
        <Button type="ghost" size="small" icon="sliders" aria-label="Linked Notes" />
      </Tooltip>
    ) }
  />
</div>
```

### One Action on a Card
`actions` on a card is what can be done to it where it is. One action is drawn as its own small button at the card's end: its `icon`, or a cross. A press does it, with nothing to open. Its `label` is its tooltip and, with the card's title, its name ("Remove, Packing list").

With a mouse the button shows on the card under the pointer, and on the card that has the keyboard's focus. Under a finger nothing can point, so it always shows, and takes a press 44 across. The card keeps the button's room whether it shows or not: the title ends before it, and nothing moves when it shows.
```jsx
import React from 'react';
import { CardStrip } from '@nurvus/ui';

const ALL = [
  { id: 'weekend', title: 'Weekend plan', text: 'Edited today' },
  { id: 'packing', title: 'Packing list', text: 'Passport, charger' },
  { id: 'flight', title: 'Flight details', text: 'Leaves 9:40' },
  { id: 'groceries', title: 'Groceries', text: 'Milk, eggs, bread' },
];

const Linked = () => {
  const [items, setItems] = React.useState(ALL);
  const remove = (id) => setItems((list) => list.filter((item) => item.id !== id));
  return (
    <CardStrip
      label="Linked notes"
      items={ items.map((item) => ({ ...item, actions: [{ label: 'Remove', onSelect: () => remove(item.id) }] })) }
      onRemove={ remove }
    />
  );
};
<Linked />
```

```js respawn
import { CardStrip } from '@nurvus/ui/respawn';

let items = [
  { id: 'weekend', title: 'Weekend plan', text: 'Edited today' },
  { id: 'packing', title: 'Packing list', text: 'Passport, charger' },
  { id: 'flight', title: 'Flight details', text: 'Leaves 9:40' },
  { id: 'groceries', title: 'Groceries', text: 'Milk, eggs, bread' },
];

// The app keeps the list; update({ items }) rebuilds the strip, and the focus goes to the card in the removed one's place.
const remove = (id) => { items = items.filter((item) => item.id !== id); strip = strip.update({ items: withActions() }); };
const withActions = () => items.map((item) => ({ ...item, actions: [{ label: 'Remove', onSelect: () => remove(item.id) }] }));
let strip = CardStrip({ label: 'Linked notes', items: withActions(), onRemove: remove });

document.getElementById('app').append(strip);
```

### A Menu on a Card
Two or more `actions` are a menu behind one "more" button at the card's end. Each is a [Menu](#/Components/Menu)'s action: `label`, `onSelect`, and `icon`, `disabled`, `divider`. Choosing one runs it and closes the menu. When it moves the card, the focus stays on that card's button, so it can be moved again; when it removes the card, the focus goes to the card that takes its place.

The menu is fixed to the window, so only the window bounds it: the row that scrolls does not cut it, and neither does a Modal. `menuLabel` names the button ("More"); the card's title is added to it ("More, Packing list").
```jsx
import React from 'react';
import { CardStrip } from '@nurvus/ui';

const ALL = [
  { id: 'weekend', title: 'Weekend plan', text: 'Edited today' },
  { id: 'packing', title: 'Packing list', text: 'Passport, charger' },
  { id: 'flight', title: 'Flight details', text: 'Leaves 9:40' },
  { id: 'groceries', title: 'Groceries', text: 'Milk, eggs, bread' },
];

const Linked = () => {
  const [items, setItems] = React.useState(ALL);
  const remove = (id) => setItems((list) => list.filter((item) => item.id !== id));
  const move = (id, by) => setItems((list) => {
    const at = list.findIndex((item) => item.id === id);
    const next = list.slice();
    next.splice(at + by, 0, next.splice(at, 1)[0]);
    return next;
  });
  return (
    <CardStrip
      label="Linked notes"
      items={ items.map((item, i) => ({
        ...item,
        actions: [
          { label: 'Move Earlier', icon: 'arrow-left', disabled: i === 0, onSelect: () => move(item.id, -1) },
          { label: 'Move Later', icon: 'arrow-right', disabled: i === items.length - 1, onSelect: () => move(item.id, 1) },
          { label: 'Remove', icon: 'close', divider: true, onSelect: () => remove(item.id) },
        ],
      })) }
      onRemove={ remove }
    />
  );
};
<Linked />
```

```js respawn
import { CardStrip } from '@nurvus/ui/respawn';

let items = [
  { id: 'weekend', title: 'Weekend plan', text: 'Edited today' },
  { id: 'packing', title: 'Packing list', text: 'Passport, charger' },
  { id: 'flight', title: 'Flight details', text: 'Leaves 9:40' },
  { id: 'groceries', title: 'Groceries', text: 'Milk, eggs, bread' },
];

// The app keeps the list; update({ items }) rebuilds the strip, and the focus follows the card that moved.
const show = () => { strip = strip.update({ items: withActions() }); };
const remove = (id) => { items = items.filter((item) => item.id !== id); show(); };
const move = (id, by) => {
  const at = items.findIndex((item) => item.id === id);
  const next = items.slice();
  next.splice(at + by, 0, next.splice(at, 1)[0]);
  items = next;
  show();
};
const withActions = () => items.map((item, i) => ({
  ...item,
  actions: [
    { label: 'Move Earlier', icon: 'arrow-left', disabled: i === 0, onSelect: () => move(item.id, -1) },
    { label: 'Move Later', icon: 'arrow-right', disabled: i === items.length - 1, onSelect: () => move(item.id, 1) },
    { label: 'Remove', icon: 'close', divider: true, onSelect: () => remove(item.id) },
  ],
}));
let strip = CardStrip({ label: 'Linked notes', items: withActions(), onRemove: remove });

document.getElementById('app').append(strip);
```

### How Far Along
`position` adds a short caption that says which card the person is at and how many there are: "3 of 12". Use it for a long row where how many more there are matters: a cut card at the edge says there are more, not how many. A row whose cards all fit does not need it.

The card is the one that holds the keyboard's focus. With the focus elsewhere it goes by how far the row is slid: the first card at rest, the last at the end, and every card on the way, so it reaches "12 of 12" even where four cards show at once. The caption is under the cards, 8 below, at their end edge, and moves nothing: the cards, the arrows and a control that stays are where they are without it. Its figures are all one width, so it does not change width from one card to the next.

`positionLabel` gives the caption other words, from the card's place in `items` (0 for the first) and the count. `onPosition` is called with the same two numbers when either changes, with or without `position`, so an app can say it somewhere of its own: in a heading, or beside a title.
```jsx
import React from 'react';
import { CardStrip, Text } from '@nurvus/ui';

const NOTES = ['Weekend plan', 'Packing list', 'Flight details', 'Groceries', 'Budget', 'Hotel'];
const items = Array.from({ length: 12 }, (_, i) => ({ id: `n${i + 1}`, title: NOTES[i % 6], text: i % 2 ? 'Edited today' : 'Edited last week' }));

const Linked = () => {
  const [at, setAt] = React.useState(0);
  return (
    <>
      <Text as="p" variant="caption" tone="muted">{ `Showing ${items[at].title}` }</Text>
      <CardStrip
        label="Linked notes"
        items={ items }
        position
        positionLabel={ (index, count) => `Note ${index + 1} of ${count}` }
        onPosition={ (index) => setAt(index) }
      />
    </>
  );
};
<Linked />
```

```js respawn
import { CardStrip, Text } from '@nurvus/ui/respawn';

const NOTES = ['Weekend plan', 'Packing list', 'Flight details', 'Groceries', 'Budget', 'Hotel'];
const items = Array.from({ length: 12 }, (_, i) => ({ id: `n${i + 1}`, title: NOTES[i % 6], text: i % 2 ? 'Edited today' : 'Edited last week' }));

// onPosition changes the app's own line in place; the strip is not rebuilt.
const line = Text({ as: 'p', variant: 'caption', tone: 'muted', children: `Showing ${items[0].title}` });
const strip = CardStrip({
  label: 'Linked notes',
  items,
  position: true,
  positionLabel: (index, count) => `Note ${index + 1} of ${count}`,
  onPosition: (index) => { line.textContent = `Showing ${items[index].title}`; },
});

document.getElementById('app').append(line, strip);
```

### Its Sizes
The numbers are in `metrics.json` (`@nurvus/ui/metrics/card-strip.json`), the one copy the stylesheet, Respawn and React Native read.

- **Card 160 wide**, every one, whatever it says. On a phone 390 wide with 16 at its sides, two cards show whole and the third shows 22 of itself: a cut card is what says there are more, where there are no arrows. At 320, one whole and 120 of the next.
- **8 between** cards: a phone's step between cards, and a desk's between small parts side by side.
- **8 inside** a card on a phone, **12** from 640 wide up (a Panel's small padding). A hairline of 1 round it; corners **8**, a small card's (a Panel's are 12).
- **Two lines of 20**: the title in the caption size at 600, and under it the tag and the words in the muted colour. So a card is **58** tall on a phone and **66** from 640 up. A card with a title alone is as tall as its neighbours, and never under **44**, the least a finger needs.
- **4 from a tag** to the words after it. The tag is the small Tag, 18 tall, so the second line does not move when one card has a tag and the next does not.
- **4 kept round the cards** inside what scrolls, for the focus ring (2 wide, 2 out): a box that scrolls cuts what passes its edge, the ring too. The strip reaches that 4 past its own box on every side, so the cards stand where they would without it. Give it a home with at least 4 of padding (every NURVUS frame has more), or the 4 shows past the window's edge.
- **Arrows**: a small round outline Button, 32, on the strip's own edge, at the row's middle, with **8** to the card that rests beside it: room of 40 of its own. While an arrow shows, the cards are cut 4 before it, so no card is ever under it; a card comes to rest clear of it. One that is not showing is not drawn, and its room is the cards' again. Nothing moves when an arrow comes or goes.
- **The control that stays**: **8** from the cards, at the row's middle. The cards keep at least **200** beside it (one whole card and 32 of the next); where they would not, it is under them, **8** below.
- **The caption** (`position`): **8** under the cards, on a line of its own, in the smallest size the scale has (hint: 12 on a line of 16) and the muted text colour, ending on the cards' end edge. It is a count read at a glance, so it is a step under the cards' titles (14) and does not vie with them. So a strip with it is 24 taller. Where the control that stays is under the cards, the caption is on that control's line, at its end, and the strip is no taller.
- **A card's own button** (its one action, or "more"): a small round ghost Button, **32**, **4** from the card's end, with **4** from the card's words to it. A card with actions keeps that 40 at its end, so its words are 106 wide from 640 up and 110 on a phone. To a finger the button is **44**, which reaches 2 past the card's end, inside the 8 between cards.

### Keys and Screen Readers
A list (`role="list"`) named by `label`, each card a button in a list item: a screen reader says how many there are and where it is ("list, 4 items"), and moves from card to card with its own keys. `label` on an item is what it calls that card, in place of the card's words ("Packing list, linked note 2 of 3").

It is one Tab stop: the card last focused, else the current one, else the first. → goes to the next card and ← to the one before (the other way round right to left), Home and End go to the first and the last; the keys stop at the ends, because going round would fling the row from one end to the other. Enter or Space opens. Delete or Backspace calls `onRemove` (said to screen readers with `aria-keyshortcuts`). A card that the keyboard reaches slides into view whole, its ring too, clear of the arrows. What `after` holds comes next in the Tab order, each control its own stop, and then what `pinned` holds.

A card's own button (its one action, or "more") is beside the card's button in the same list item, never inside it: a button in a button is not HTML, and a screen reader would hear one control. It is in the same single Tab stop: → from a card is that card's button, and → again is the next card, so the keys go through what is drawn in the order it is drawn, as in a toolbar. ← goes back the same way; Home is the first card and End the last card. On the one action, Enter or Space does it. On "more", Enter, Space or ↓ opens the menu on its first action and ↑ on its last; in the menu ↑ and ↓ move, Enter chooses, and Escape closes it with the focus back on the button (the menu button pattern). Delete and Backspace work on a card's button as on the card. Each button is named with its card ("Remove, Packing list"; "More, Packing list"), so a screen reader that lists the buttons can tell them apart.

A press never slides the row: a control that is cut by the row's end is pressed where it is, and stays there when the focus comes back to it from a window it opened. Only the keyboard's focus slides the row.

It is a list of buttons with a moving Tab stop, not a toolbar, a listbox or a grid. A toolbar would lose the count and the place a list gives; a listbox says its items are choices, and these are places to go; a grid would have a screen reader read a table of one row. A list keeps the arrow keys an extra for the keyboard: a screen reader that takes the arrow keys for itself still reaches, reads and opens every card.

The caption that `position` adds is not read by a screen reader (`aria-hidden`): the list has said the card's place and how many there are already, and saying it again at every card would be noise. Nothing is announced as it changes.

The two arrows are for a mouse. They are not Tab stops, because the arrow keys already do their work, and they are not drawn on a touch screen, where a finger slides the row.

With less motion asked for, the arrows move the row at once, and nothing fades.

On a phone (`@nurvus/native`, the same props but the arrows' names): the row slides under a finger and comes to rest on a card; a screen reader moves from card to card, a double tap opens, and `onRemove` is offered as an action of the card ("Remove", `removeLabel`). A card's own button always shows there, and its menu opens over the screen, under the button.

### When to Use It, and When Not
- **Use it for a few things that belong to what is open**, up to a few dozen. For hundreds, give a page with a search: nobody slides through two hundred cards.
- **Keep the cards alike.** A title, a line, a tag, and at most one small button. A card that needs two buttons side by side, a picture or three lines is a [Panel](#/Components/Panel) in a Grid.
- **One action or a menu, the same on every card.** A strip where some cards have a cross and others have "more" makes the eye check each one.
- **Use `pinned` for the one control that must always be at hand**, and `after` for what belongs at the end of the list. Not both for the same thing.
- **Use `position` for a long row**, where "how many more" is the question. Not on a row of three or four.
- **Say what is hidden.** The row shows that it goes on by cutting a card at the edge, so do not size its home to fit a whole number of cards.
- **Do not put the only way to do something in `after`** if the strip may be empty and not drawn: with no cards, draw the control where the strip would be.
- **Do not hide a faded card's reason.** Faded with no tag reads as broken.
- **Do not end a title or a tag with dots.** The card cuts a long title itself.
- **Do not stack two strips** one over the other for two kinds of thing: name each with a heading, or the two rows read as one grid that scrolls in halves.

### Without Script
The classes draw the same strip from plain HTML and the stylesheet alone: `<div class="card-strip nurvus">` holding `<div class="card-strip-view">`, in it `<div class="card-strip-window">`, in it `<ul role="list" class="card-strip-track">`, each `<li class="card-strip-item">` holding a `<button class="card-strip-card">` with a `card-strip-title` and a `card-strip-line`. It slides, comes to rest on a card, keeps the ring whole and never widens the page with no script at all; set `--card-strip-bleed` on the root for the bleed. A control that stays is a `<div class="card-strip-pinned">` after the view, with `data-pinned="beside"` on the root (`"under"` puts it under the cards). Script adds the single Tab stop and the arrow keys (without it every card is a Tab stop, which still works), Delete, the two arrows, the cards' buttons and menu, and where the control that stays goes: `CardStrip()` from `@nurvus/ui/respawn` is that script.
