# NURVUS stress tests

Components under the heaviest realistic use, in Chrome, Firefox and Safari's engine (WebKit, as a desk window and as
an iPhone 15): does the page ever wait, or warn? The first cover the ImageViewer's lighter copy. They have their own `package.json`, so the package and
the docs build are untouched.

## Run them

Node 18 or newer, from the repo root:

```sh
npm run test:stress     # installs the tests' one package, builds NURVUS if src/ changed, runs every engine
```

Or from `tests/`: `npm ci` once, then `npx playwright test`, `npx playwright test --project=firefox`, `-g "desk-page"`.
Projects: `chrome`, `firefox`, `webkit` (a 1440 × 820 window) and `iphone` (WebKit as an iPhone 15).
`SKIP_BUILD=1` never builds; `NURVUS_STRESS_PORT` moves the tests' server (default 4296). The browsers are
Playwright's: `npx playwright install chromium firefox webkit` if they are missing.

## How a stress test works

1. A test page (`pages/`) shows the component with the biggest inputs it really gets: whole-page screenshots of
   1179 × 28,980 and 2880 × 10,518 px (`support/pictures.mjs` draws them, with fine detail, into `.cache/`). The
   Respawn component is used as is (`dist/respawn.js`); the React one with React from NURVUS's own devDependency.
2. The page is left at rest, then the test does what a person does (here: opens the picture).
3. `watchFrames` times every frame and a timer asking to run every 4 ms. A frame late means the screen stuck; the
   timer late means the page's own code was held up, so a click or a key would wait too.
4. Nothing may wait over `BUDGET`, 50 ms (three frames missed at 60 Hz), and any error on the page fails the test,
   browser notices included (a "ResizeObserver loop" is a fault to fix).
5. **A calibration twin** puts the old way back and expects the wait to return, so a pass means the check can see it.
   A motion with no old, slow way that fails reliably gets the page held up 120 ms on purpose in the middle of it
   (`holdUpOnce`): the check must see that.
6. A change made for speed must look the same: the test compares pixels.

The measurements go in the report beside each test (`longest: frame … ms, timer … ms`).

## What is covered

- `stress/node-map-link-states.spec.mjs` (page `node-map-links.html`, Respawn and React): what a link and a handle
  show, and what a change of links leaves alone. A link's ink read from the canvas at rest (the strong border), under
  the pointer (the muted text colour, 1 wider), under a press (the text colour) and chosen (the accent). A handle under
  the pointer grows to 12, its tooltip says "Drag to Link" (or `linkHandleLabel`) and begins outside the handle's
  target, the map comes to rest with the pointer on it, a press darkens it, and the line pulled from it starts at the
  handle and not at the card's middle; with reduced motion it is 12 at once. A link the app adds is seen part way
  drawn, one it takes away is seen fading, no node moves, and with reduced motion both are at once. A link taken
  away among full cards: the cards are the same elements with the same boxes and opacity in 40 frames after it, and
  the zoom stays; among dots, no pixel away from the link changes by more than a quarter of the range in 30 frames.
  `glowIds`: alpha just outside a lit dot, small card and full card, in the accent, none at a node not named, the
  places, the zoom and the box Fit uses unchanged, and gone again when the ids are. A group inside a group: a slow
  drag of the zoom slider to its low end, a px at a time, never zooms back in, keeps the thumb within 1.5 px of the
  pointer, takes no more than a tenth of the zoom in a px, asks for each step out once (under that group's Fit and
  not far under its line), and holds still while held; dragged back it only zooms in and asks for nothing, and stays
  where it is let go. The minus button steps out once and rests on the outer Fit. 24 wheel events 30 ms apart only
  zoom out, past the line, each step out asked once. A card's tooltip with handles ends
  clear of the top handle's target, the pointer has the handle all the way up from the card, and without handles the
  tooltip is 12 nearer. The row of keys is one line from 1440 down to 480 of map, the hints left are the first ones in
  order, the close button stays, all come back with the room, and the page logs no error. Ten nodes with no link
  beside four linked ones: each nearer its own group's middle, none on another, all on the stage, one island name, and
  a loose node carries four handles.
- `stress/node-map-press-and-join.spec.mjs` (page `node-map-links.html`, Respawn and React): the button on a chosen
  link in four themes (its fill read from the canvas at rest, under the pointer and pressed, each different; its cross
  8 then 9.2; its tooltip "Remove Link" clear of it; the link removed), and chosen with the keys (the tooltip at once,
  `unlinkLabel`, the accent ring 15 from its middle). A box drawn with Shift: a dot whose middle is 2 outside it, a
  small card's end, two cards' near ends and a full card's corner are selected; a box clear of a dot selects none. A
  far node linked to an island: its link ends no longer than 1.5 times the island's longest, it is seen on its way in
  5 frames or more with no step over a third of the way, 7 other nodes keep their places, `onPlacesChange` is called
  once with where it came to rest, and a node already near stays. Two islands, with reduced motion: both nodes of the
  smaller move by the same, at once. `centerOnOpen` with no padding and with a padding a side: the pressed node opens
  on the press and rests within 1 px of the middle of the room Fit uses, at the same zoom, by the pointer and by Enter;
  without it nothing moves; with `enter` "open" the one move ends with the node at the middle. A dot's title: the
  pointer on the name has the node, the wash is the same under the name and round the dot, it darkens pressed, a press
  opens the node, and a spot beside the name is nothing. `linkHoverLook` "dashes": about half of the link under the
  pointer is drawn, in the muted text colour, its offset changes and the map draws while it does; it stops off the
  link; the chosen link does not travel; with reduced motion the offset stays 0 and the map rests. `looseLabel`: one
  name over the six nodes with no link, a press asks for them as an island and the bar says the name; with
  `islandLabels` both. A group asked for again: the same `focus` moves nothing, `focusKey` and Shift F each ease back
  to the group's Fit. The button that closes the key hints shows its tooltip under the pointer and on keyboard focus.
- `unit/iconOnlyTooltip.test.ts`: reads src/components for every `<Button icon ... />` with no words and says which are
  not inside a `<Tooltip>`; the ones still without are listed there by file, so a new one fails and a fixed one must be
  taken off the list. React sources and NURVUS's own Button only.
- `stress/divider-center.spec.mjs` (page `divider-center.html`: Respawn, React and React 18; with and without a label,
  solid and dashed, folding or plain, with and without an end; a stepper, a string, and a stepper with long words;
  left to right and right to left): with room the middle is within half a pixel of the row's middle, the rule ends 8
  before it and begins 8 after it, both pieces are hairlines (dashes on both or neither) on the row's middle line, a 32
  button hangs over a row that stays 20 tall, and neither the middle nor the end is inside the separator. From 520
  down to 260 wide: one line at every width, the middle never nearer than 8 to what the label's side or the end holds,
  a control keeps its 32, and the long words are cut from 420 down. Its controls and the end are pressed by
  themselves, come after the fold button in the tab order and stay while the section is folded.
- `stress/node-map-links.spec.mjs` (page `node-map-links.html`: the Respawn NodeMap, with `?react` the React one; six
  notes at places the page gives, and the page as the app that keeps the links): links by hand. Left out, nothing
  changes. A dot under the pointer has two handles and a small card four, each 8 across in the accent (12 under the
  pointer), its middle on the node's edge, read from the canvas; an app's full card has four, on its box's edge and
  drawn over the card. A
  drag from a handle draws a line to the pointer, marks the node it is over, and calls `onLink` once, while the
  zoom, every node's place and the handles stay where they were; let go on an empty spot, on the node it started
  from, on one already linked, or after Escape, nothing is called. With the keys: L, the arrows, Enter, and what is
  read out at each step; Shift L through a node's links, Delete and Backspace. A link answers within 8 of its line
  and not at 10, is drawn 1 wider under the pointer, and its button is at its middle. An app that answers neither
  call keeps its links. A finger (pointer events of a finger, sent to the stage): the node last pressed carries the
  handles and a drag from 10 off a handle's middle links. `fitPadding` with a number a side: the gap at each side of
  what is drawn after Fit (an island's name included) for `{ top: 72, bottom: 72 }`, `{ top: 72 }`,
  `{ left: 48, right: 32 }` and 32, changed while the map is up, and after the Fit button.
- `stress/card-strip.spec.mjs`, round three (the Respawn CardStrip, and with `?react` the React one): `position`, the
  caption that says where the person is among the cards. Off unless asked for, with nothing of it in the strip; "1 of
  20" at rest and "20 of 20" at the end, left to right and right to left, never back a card on the way; it follows
  the keyboard's focus and goes back to the slide when the focus leaves; `onPosition` with no caption, never the same
  pair twice running, never with no cards; the caption as wide at every place of one figure, its end edge still at
  "10 of 20", 12 on a line of 16 in the muted colour, hidden from a screen reader; every card, arrow and `pinned`
  control where it is without it at 320, 700 and 1440, with `bleed`, `after` and `pinned` beside and under; the
  app's own long words on more lines with the page no wider; 200 cards walked end to end with the caption on, the
  Respawn strip's own code never held up over 50 ms (the React strip's time is noted).
- `stress/calendar-months.spec.mjs` (page `calendar-months.html`: the Respawn Calendar, with `?react` the React one):
  a Calendar with `months`. Three months each under its own name, one name ("January – March 2027") and one pair of
  buttons for all, every day drawn once and one tab stop; the arrows, Home and End cross from one month on show into
  the next and nothing else moves; past the first or the last the months move by one; Page Up, Page Down and the
  buttons turn them all, the day in its column; a click in the last month chooses there and the view stays. The
  columns: three of 331 at 1040, two and one at 700, a row at 642 and a column at 641 for two, a column at 311 on a
  393 phone with the page no wider than the window, the week under 309; one month is the markup it was. Its twin:
  with the wrap taken away the page is wider than the window again.
- `stress/pick-list.spec.mjs` (page `pick-list.html`: the Respawn parts, with `?react` the React ones, with
  `?react18` on React 18): a list to pick several from, made of a TextField, Checkboxes with `trailing` and one
  Button, with `pickListOrder`, `pickListShown` and `pickListKey`. Ticked rows first and no row moves as it is
  ticked; Down and Up go from the search through the rows and back, the keyboard staying on a row it ticked; the
  action's words and colour follow the ticks (red when it only removes, Save Changes when it does both) and Enter applies once; a row's Tag is in its
  description before the hint, not in its name, and stays on the first line of a name that wraps; rows 4 apart, the
  search 12 above, a finger's 44; 126 notes draw 50 rows and say so.
- `stress/menu-hold.spec.mjs` (page `menu-hold.html`: the Respawn parts, with `?react` the React ones, with
  `?react18` on React 18): press and hold on a Menu's row (an item's `onHold` and `holdTime`) and on an app's own
  element (`useHold`, `watchHold`). A press follows the link or calls `onSelect` as ever; held, `onHold` runs and the
  press that ends it does neither; no ring before 0.3 s, then a Button's ring, inside a row with the row's corners
  and 3 out round an app's element with its corner + 3, a Button's as it was; moving 10px lets go; a row's own
  `holdTime`; a disabled row is not held; Enter and Space are the press; with less motion asked for the ring is whole
  at once; a mouse's right click keeps the browser's own menu on a link row only; `watchHold`'s return takes the
  hold off again.
- `stress/divider-fold.spec.mjs` (page `divider-fold.html`: the Respawn Divider, with `?react` the React one, with
  `?react18` on React 18): a Divider with `collapsible`. The section's height is read in every frame: it runs to
  nothing and back in about 0.3 s with more than three heights between and no step over half of it; folded it is
  hidden and its button is no Tab stop; Enter and Space work; a second press before it has shut turns it round from
  where it is; the app's own `open` moves it the same way and calls no `onToggle`; the heading's gaps (24, 16, 8, 8,
  16, 12) and a finger's 44. Its twin: with less motion asked for, no height between the two.
- `stress/window-swap.spec.mjs` (pages `window-swap.html`, the Respawn Modal and Sheet, and `window-swap-react.html`,
  the React ones on the repo's React and on React 18): a window's content swapped by `contentKey`. Every frame is read:
  one dimmed page at 0.3 in all of them, no frame with no content (the panes' opacities add up to one), the box from the
  old size to the new with no step over 45% of the change, about 0.25 s. Then: one pane left, no style of the swap's, the
  keyboard on the window; Esc mid-swap closes and `onClosed` comes once; `swapFrom="start"` and right to left come
  from the other side; four swaps 90 ms apart end on the last; a field the app focused keeps the keyboard and the name is
  in the live line; the pane leaving is inert. Its twins: `swap="none"` and less motion asked for show no frame of a
  swap (the old height, then the new).
- `stress/image-viewer-light.spec.mjs`: each picture opened, its lighter copy made and drawn; Firefox's copy the same
  to the last px as the worker's way; the calibration (Firefox made to use the worker's way: 206–212 ms).
  - Measured, 4 runs each, this Mac: Firefox 14–22 ms; Chrome 38–46 ms (close to the line);
    **WebKit 80–119 ms (as an iPhone, up to 217 ms): known**, from the huge picture's first drawing, not the copy;
    marked `test.fail` until fixed. Chrome the same, smaller (37–58 ms in 10 runs): held to 100 ms
    till then.
- `stress/size-watchers.spec.mjs` (page `size-watchers-react.html`): Anchor and Calendar each make a new size watcher
  when what they show changes, as the ImageViewer did when it warned. What they show and their size changed together 20
  times: 0 ResizeObserver loops in all four browsers, 3 runs each, so they stay as they are. Its twin,
  a watcher that makes what it watches taller each time it is told, warns 62 to 126 times.
- `stress/card-strip.spec.mjs`, round two: no arrow ever over a card's words at 320, 700 and 1440 (and the fourth card,
  "Groceries", read whole beside Next); a `pinned` control in view from one end to the other (under the cards at 320, an
  icon alone beside them); one action drawn on a card (pointed at, focused, always under a finger, 44 to press, the
  title ending before it); a card's menu by keyboard, whole in the window at 320 and 1440, closed by a press elsewhere;
  the focus after an action moves or removes a card; a press on `after` never slides the row.
- `stress/tooltip-beside.spec.mjs` (page `tooltip-beside.html`, the Respawn Tooltip): a column of three buttons at a
  side of the window, each with a Tooltip at its `placement` left or right: 8 from the button's side and centred on
  its height, `align` start and end with the top or the bottom edges level; at the window's top and foot it moves
  along until it is 8 inside; it takes the opposite side only where the one asked for has no room; in a card that
  clips and in a column with a transform it lands in the same place, whole; its way in comes across from the
  button's side (none with less motion), and the pointer can cross the gap onto it.
- `stress/card-strip.spec.mjs` (page `card-strip.html`, the Respawn CardStrip): 20 cards in a window 320 and 390
  wide, with and without `bleed`, left to right and right to left: the page stays as wide as the window, the first
  card on the content's line; one Tab stop whose arrow keys reach every card, each brought into view with its focus
  ring whole; Delete hands the focus to the card in its place; an arrow only at an end with more (none under a
  finger); 200 cards walked end to end with the page's own code never held up over 50 ms. Its twin, the list showing
  what passes its edge, makes the page 3,000 px wider than the window.
- `stress/node-map.spec.mjs`, round ten: with `controlsInset` 16 and 24 the key hints, the bar, the Loader and the
  wheel's hint are that far from the map's own box (8 when it is left out), with `hintsAlign="start"`,
  `controlsAlign="center"`, on a map 390 wide, changed on a map that is up, and in the React part; Fit still keeps 16
  clear of the row and the bar. With `unravel.dot` from 4 to 64 a note with no link is 4 across on the ball and the
  most linked 64 (half the ball at the most, on a phone's narrow map), the others by the root between, and where a
  smaller dot's middle lies inside a bigger one the canvas shows the smaller one's colour. Its twin is the dots
  drawn smallest first: the bigger one's colour is then read there, and the check must see it.
- `stress/node-map.spec.mjs`, round eleven: with `trail` false the bar inside an island, and on a node of it, holds
  no Show All, no chevron and no name and is the width it is with every island shown, Escape still steps back out
  and what is shown is still said; changed on a map that is up it leaves the map inside its island; the React part
  the same. As it comes the bar grows with the trail, which is what the check must see. A steady drag of the zoom
  slider from 100% to 400% (a move every 16 ms, read every frame, React with an app's full cards and Respawn): the
  zoom moves in every frame (no stalls, no jumps), the thumb is never behind where it was put, and each place of it
  is reported once. Before: an ease begun again at every place stood still in half the frames, and the thumb,
  written back behind the pointer, made the browser report each place four times. A group of two entered from a
  view far out and off to a side fits to the closest zoom (400%, or past it with `maxZoom` 8) with both full cards
  open, inside the map and in its middle, and Show All and Escape end on every node fitted (the first view's zoom
  and place, and the room there is now if the window changed meanwhile), not on the view the map was left at; the
  React part with an app's 240 by 300 cards. `maxZoom`: +, the slider and the wheel stop at 400% as it comes and at
  800% with 8; 20 is held at 8; brought down on a map that is up the view comes in. `linkWidth`: the ink of a link
  read from the canvas is 1, 1.5 and 2 wide. A node's colour changed with the full cards shown (a new `nodes`
  array, the same places in a new object, the places as the map tells of them, to a tenth): read every frame, the
  card layer and every card stay at full strength and in place, what is selected stays, and only the changed
  node's card is made again (React: none; the cards are rendered with the new colour). Before: places in a new
  object were new places, the map was made again, and its cards were gone.
- `stress/node-map.spec.mjs`, round nine (pages `node-map.html` and `node-map-react.html`): Tab puts the keyboard on
  a node at once with the accent's ring drawn round it (read from the canvas), the stage has no ring in any state, a
  press draws none, and the live line names the node, its island and what Enter does; a full card that is active and
  selected has one ring, on its edge; the bar is one width at every percent; chevrons between the steps of where the
  map is; the stage, the canvas and the cards' layer are 0 px in from the map's box; `fitPadding` 32, 48 and 64 at the
  first view, Fit, an island's Fit and the 0 key; `controlsAlign="center"`; the ball's dots come in as it turns (round eleven: it
  has turned for as long as it has been shown, from its first frame),
  at 16, 24 and 32 with `unravel.dot`; a theme changed by an attribute, a class or an inline token draws the canvas
  in the new colours with the view where it was; and, with the React part and an app's full cards, dragging the slider
  across its range renders each card when it comes and not at every frame. Its twin is the page rendering the map at
  every zoom with a new `renderNode`: every card is then rendered again each time, and the check must see it.
- `stress/node-map.spec.mjs`, round six: Fit and the first view leave 16 between what is drawn and the stage at 3, 19,
  60 and 500 nodes and stay 16 clear of the bar; an island's name, F and Shift F show only some nodes and Show All,
  Escape and zooming out bring the rest back where they were; `enter` goes into an island and then opens the note;
  the ball plays over saved places with "always", on `unravelKey` and when shown again, never with less motion, and
  lands as small cards with no jump; each `glide` only ever brings the node nearer the middle and takes its time; the
  slider follows the zoom and is gone under 480; no ground, no card frame; 2,000 nodes never hold the page.
- `stress/node-map.spec.mjs`, round five: 3 nodes open at 200% as small cards (100% with `?fit=1`); a drag moves the
  map, the page still hears the press, and the stage carries `data-owns-drag`; `?drag=shift` and `?drag=drag` draw a
  box that selects exactly the nodes in it, Escape or a press on an empty spot lets go, Space or the middle button
  moves the map; `?open=arrive` opens a node only once it is in the middle, a level closer, with its rect, and at once
  with less motion; `?open=second` waits for a second press; a full card under the pointer has no edge of its own;
  at 2,000 nodes a body opens a step at a time (`?steps=double`) and a box and an arrival never hold the page.
- `stress/node-map.spec.mjs`, round four: Enter on a body of 500 nodes opens it where it was (its lead within 40 of
  where the body stood), under twice as close, the keys on its lead node, which is read out; Escape goes back to the
  view it was opened from; a press does the same; `?where=middle` brings it to the middle; with less motion it lands
  at once.
- `stress/node-map.spec.mjs`, round three: the ball sits a second and a half and is open in three, and a timing
  of the app's own is kept; no full card lies over another on a 500-node map, as it is opened, dragged and walked
  with the arrow keys (with `?cards=all`, the twin, they do); a press inside a dot grown to 32 by its links opens it,
  and the same press on a plain dot is past its reach.
- `stress/node-map.spec.mjs`, round two (the same page; it keeps round one's map unless asked, `?defaults=1` is the
  part as it comes): nothing moves by itself and nothing is drawn at rest; the swell moves a node a px a frame at the
  most; a fresh map opens from a ball once, in about a second, and saved places and less motion have none; the wheel
  zooms through sizes in between, and a map that needs a key leaves the page its wheel and says so; two presses on an
  empty spot zoom in twice; what is drawn follows the zoom up to the app's full cards, of which one is live (Tab goes
  into it and to no other, Escape hands back, Escape again steps out a level at a time); at 500 nodes the bodies are
  read "N notes", open on Enter and on a press, and change a few times in a slow zoom, never every frame; and 50, 500
  and 2,000 nodes settle, open and zoom from Fit to 400% and back with the page's own code never held up over 50 ms.
- `stress/node-map.spec.mjs` (page `node-map.html`, the Respawn NodeMap): 60 nodes in a window 320, 390 and 1440
  wide leave the page as wide as the window; nothing is drawn while the map is still, and a drift stops under Pause,
  off the screen and with less motion asked for; one Tab stop whose arrows reach a node, read it out and open it; a
  press, a drag, the wheel about the pointer and Fit; the pointer pushes the nodes near it and not the one under it,
  and nothing under a finger; a pressed node's Panel whole in the window. 500 nodes settle in 57 to 81 ms and 2,000 in
  413 to 759 ms with the page's own code never held up over 50 ms (26 at the most, on a quiet machine), then drift with the longest frame 10 to 20 ms.
  Its twin, the whole layout in one go, holds the page 377 to 535 ms.
  Round seven: a level change grows (a dot into its small card, a small card into the app's full card, and back)
  with the node never missing and never drawn twice on any frame, and at once with less motion; a full card's
  holder has no edge, ground, corner or shadow by computed style at rest, under the pointer, active and selected,
  and the ring alone with the keys; the first painted frame of a map asked to open from the ball every time is the
  ball (the painted box is read from the canvas), saved places or not; the row of key hints says what the props
  allow, is 16 clear of what Fit draws, is gone on a touch screen and under 480, and can be closed; a node's tooltip
  shows after the wait or at once with the keys, with the whole title when cut and the app's line, not while
  dragging, gone with Escape, inside the window; `selectedIds` marks what the app gives, a Shift or ⌘ press adds or
  removes and never opens; 2,000 nodes all selected with the tooltip never hold the page.

## Known, to be found out

Found by these tests: WebKit waited whenever it drew a huge picture's full pixels for
the first time. Zooming in is fixed (above). **Opening one is not**: WebKit 100–160 ms, Chrome 42–57 ms. WebKit opens a
picture on the page's own thread when it is in a layer's very first drawing, which is the viewer and a picture from
the cache appearing together; a picture that arrives from the network after the viewer is drawn may not meet it.
Opening it first (decode()) made it worse. Marked `test.fail` (WebKit) and held to 100 ms (Chrome).

- `stress/image-viewer-motion.spec.mjs`: each picture zoomed in and out (the wheel; on a phone the buttons, to 800%
  and back to Fit), panned at 100% (60 moves), and its window resized 5 times (not on a phone): no wait over 50 ms;
  each with its held-up twin (121–192 ms seen). And at Fit and at 25%, no huge picture drawn 8× smaller without a
  layer of its own (`hugeShownSmall`); its twin puts one on the page small and the audit must find it.
  - Measured: Chrome and Firefox 11–37 ms in all of them. WebKit waited (the jump to 100% 97–173 ms, the
    desk page zoomed by wheel 59–66 ms, as an iPhone to 800% 118–136 ms) until the photo took over from its copy only
    once opened out of the way: now 19–29 ms; as an iPhone on the 28,980 px page 54–59 ms, held to 100 ms till found out.
  - At 100% and still the picture itself is drawn, and at Fit its copy again.
- `stress/image-viewer-size-watch.spec.mjs` (React): the layers changed 20 times as a row comes and goes under the
  photo (Image Diff's Highlight on a phone): no "ResizeObserver loop". Before the one size watcher:
  Firefox 20 in 20, Chrome 4 in 20; after: 0 in all four. The calibration makes a new watcher at each change from the
  page and sees them again (Firefox 20, Chrome 4); WebKit gives none on this page even so, and skips it.

Timings are this Mac's (Apple silicon). Another machine (GitHub's Linux runners) needs its own measured budget
before these run there.
