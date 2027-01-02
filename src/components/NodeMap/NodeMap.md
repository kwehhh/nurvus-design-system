<!-- lede: A map of things joined by lines, to zoom in and out of: dots far out, cards close up. -->

Use it to show how things an app holds are linked: the notes linked to one another (WordMe.sh's Mesh), the people in a team, the pages of a site. Each thing is a node and each link is a line. Far out the nodes are dots, like bodies in space; closer they get their titles, then become small cards, and closest of all the app's own full cards. Nothing moves by itself: the nodes near the pointer ease away from it and settle back. It is a picture of the whole, for finding a way round; it is not a chart of numbers ([LineChart](#/Components/LineChart), [RadarChart](#/Components/RadarChart)) and not a [WorldMap](#/Components/WorldMap), which is places on the earth. A screen reader hears it as a picture with your sentence, so it always comes with a real list of the same things: see Pair It with a List.

### A Map of Linked Things
`nodes` are the things and `links` the lines, each from one node's `id` to another's. The map places them itself: linked nodes come to rest near one another, and nothing sits on anything else. A link is solid, or dashed with `style: 'dashed'`, and the app says what each means. `color` gives a node the app's own colour, `current` rings the one that is open now, and `faded` draws one that is on its way out. A press on a node calls `onOpen` with its id, and with where the node is drawn at that moment, so a window can grow out of it. Groups with no link between them stand apart as islands, about twice as far from each other as a node is from its neighbour, and Fit shows them all.

The map paints nothing behind itself and has no corner, so it sits on whatever the page has there: a gradient, a picture, a Panel. `surface="ground"` makes it a box of its own, the page's colour with a Panel's corners. The letters of a title are edged with `--node-map-bg`, the page's colour if you set nothing, so that a link behind a title does not run through it: on another ground, set `--node-map-bg` to that ground's colour. The map is drawn on a canvas, which keeps no link to the stylesheet, so it reads the theme's colours again itself when the theme changes: by `setTheme`, by a `data-theme` set anywhere round it, by a class or an inline token on the page's root or body (an app's own dark mode), or by the device going to Dark Mode. It only draws again: nothing is laid out and the view stays where it is.
```jsx
import { NodeMap } from '@nurvus/ui';

<NodeMap
  label="Map of 12 notes and 13 links. The list under it shows the same notes."
  height={ 360 }
  wheelNeedsKey
  nodes={ [
    { id: 'trip', title: 'Trip ideas', color: '#FFD02D', current: true },
    { id: 'lake', title: 'By the lake', color: '#008CFF' },
    { id: 'packing', title: 'Packing list', color: '#FFD02D' },
    { id: 'flight', title: 'Flight details' },
    { id: 'hotel', title: 'Hotel', color: '#00BF6E' },
    { id: 'budget', title: 'Budget', faded: true },
    { id: 'recipes', title: 'Recipes', color: '#FF3C78' },
    { id: 'groceries', title: 'Groceries', color: '#FF3C78' },
    { id: 'garden', title: 'Garden', color: '#00BF6E' },
    { id: 'read', title: 'To read' },
    { id: 'songs', title: 'Songs', color: '#8A4DFF' },
    { id: 'birthdays', title: 'Birthdays', color: '#8A4DFF' },
  ] }
  links={ [
    { from: 'trip', to: 'lake' }, { from: 'trip', to: 'packing' }, { from: 'trip', to: 'flight' }, { from: 'trip', to: 'hotel' },
    { from: 'trip', to: 'budget' }, { from: 'hotel', to: 'budget', style: 'dashed' }, { from: 'lake', to: 'garden', style: 'dashed' },
    { from: 'recipes', to: 'groceries' }, { from: 'groceries', to: 'garden' }, { from: 'read', to: 'songs', style: 'dashed' },
    { from: 'songs', to: 'birthdays' }, { from: 'birthdays', to: 'trip', style: 'dashed' }, { from: 'packing', to: 'flight', style: 'dashed' },
  ] }
  onOpen={ (id) => console.log('open', id) }
/>
```

### A Panel for a Pressed Node
With `panel`, a press opens a small [Panel](#/Components/Panel) beside the node in place of calling `onOpen`: the node's title, and under it what the app gives, a line and a button. It is placed by the window alone, never cut by the map's own edge, and it goes above the node where there is no room under it. Escape, a press anywhere else, or moving the map closes it. `panel` is called with the node and a function that closes the Panel.
```jsx
import { Button, Layout, NodeMap, Text } from '@nurvus/ui';

<NodeMap
  label="Map of 5 notes and 4 links. The list under it shows the same notes."
  height={ 320 }
  wheelNeedsKey
  nodes={ [
    { id: 'trip', title: 'Trip ideas', text: '4 linked', color: '#FFD02D' },
    { id: 'lake', title: 'By the lake', text: '1 linked', color: '#008CFF' },
    { id: 'packing', title: 'Packing list', text: '1 linked' },
    { id: 'flight', title: 'Flight details', text: '1 linked' },
    { id: 'hotel', title: 'Hotel', text: '1 linked', color: '#00BF6E' },
  ] }
  links={ [{ from: 'trip', to: 'lake' }, { from: 'trip', to: 'packing' }, { from: 'trip', to: 'flight' }, { from: 'trip', to: 'hotel' }] }
  panel={ (node, close) => (
    <Layout display="flex" flexDirection="column" itemSpacing={ 8 }>
      <Text variant="caption" tone="muted">{ node.text }</Text>
      <Button size="small" onClick={ () => { console.log('open', node.id); close(); } }>Open</Button>
    </Layout>
  ) }
/>
```

### What Is Drawn Follows the Zoom
A map shows more of each node the closer it is. Under 50% a node is a dot; from 50% it has its title under it; from 150% it is its title in a small card, tinted with the node's colour; and from 300% it is your own full card, if you give `renderNode` (see Full Cards Close Up). A node changes look by growing, never by a jump: its small card grows out of its dot, and your full card out of its small card, over 240 ms, with the size, the corner and the ground easing from one to the other while what it says fades across. On the way at least one of the two looks is whole on every frame, so a node is never missing and its title is never read twice; its neighbours hold still. The same happens when a press or the arrow keys make a node the active card. Titles under dots fade over 160 ms. With less motion asked for the look changes at once. A zoom that rests on a line does not flicker between two: a level is left only 8% under where it begins. This is `nodeStyle="auto"`, the default.

`nodeStyle="dot"` and `nodeStyle="card"` keep one look at every zoom, for a map that is a diagram more than a place to move in. Either way a title wider than 160 is cut by the map, and a node with no room for its title is drawn as a dot. A dot grows with its links, so the nodes many lead to read as the bigger ones and the map shows where it is dense: 4 across with no link to 24 at 16 links or more. `sizeByLinks={ { from: 6, to: 28, links: 8 } }` gives your own sizes, and `curve: 'line'` adds the same for each link where the default, `'root'`, lets the first links count for most; `sizeByLinks={ false }` makes every dot 8. A press reaches the whole of a big dot and a small one keeps its reach of 12, its title sits under it, and a body stays apart from it by its look: pale, with its count, where a node is its own colour with no number.
```jsx
import React from 'react';
import { Layout, NodeMap, SegmentedControl } from '@nurvus/ui';

const NODES = [
  { id: 'trip', title: 'Trip ideas', color: '#FFD02D', current: true },
  { id: 'lake', title: 'By the lake', color: '#008CFF' },
  { id: 'packing', title: 'Packing list', color: '#FFD02D' },
  { id: 'flight', title: 'Flight details' },
  { id: 'hotel', title: 'Hotel', color: '#00BF6E' },
  { id: 'budget', title: 'Budget', faded: true },
  { id: 'landlord', title: 'Things to ask the landlord before signing', color: '#FF3C78' },
  { id: 'keys', title: 'Keys', color: '#8A4DFF' },
];
const LINKS = [
  { from: 'trip', to: 'lake' }, { from: 'trip', to: 'packing' }, { from: 'trip', to: 'flight' }, { from: 'trip', to: 'hotel' },
  { from: 'hotel', to: 'budget', style: 'dashed' }, { from: 'landlord', to: 'keys' }, { from: 'keys', to: 'hotel', style: 'dashed' }, { from: 'packing', to: 'flight', style: 'dashed' },
];

const Looks = () => {
  const [look, setLook] = React.useState('auto');
  return (
    <Layout display="flex" flexDirection="column" itemSpacing={ 8 }>
      <SegmentedControl
        aria-label="How a node is drawn"
        value={ look }
        onChange={ setLook }
        options={ [{ value: 'auto', label: 'By the Zoom' }, { value: 'dot', label: 'Dots' }, { value: 'card', label: 'Cards' }] }
      />
      <NodeMap
        nodeStyle={ look }
        label="Map of 8 notes and 8 links. The setting above changes how a note is drawn."
        height={ 360 }
        wheelNeedsKey
        nodes={ NODES }
        links={ LINKS }
        onOpen={ (id) => console.log('open', id) }
      />
    </Layout>
  );
};
<Looks />
```

```js respawn
import { Layout, NodeMap, SegmentedControl } from '@nurvus/ui/respawn';

const NODES = [
  { id: 'trip', title: 'Trip ideas', color: '#FFD02D', current: true },
  { id: 'lake', title: 'By the lake', color: '#008CFF' },
  { id: 'packing', title: 'Packing list', color: '#FFD02D' },
  { id: 'flight', title: 'Flight details' },
  { id: 'hotel', title: 'Hotel', color: '#00BF6E' },
  { id: 'budget', title: 'Budget', faded: true },
  { id: 'landlord', title: 'Things to ask the landlord before signing', color: '#FF3C78' },
  { id: 'keys', title: 'Keys', color: '#8A4DFF' },
];
const LINKS = [
  { from: 'trip', to: 'lake' }, { from: 'trip', to: 'packing' }, { from: 'trip', to: 'flight' }, { from: 'trip', to: 'hotel' },
  { from: 'hotel', to: 'budget', style: 'dashed' }, { from: 'landlord', to: 'keys' }, { from: 'keys', to: 'hotel', style: 'dashed' }, { from: 'packing', to: 'flight', style: 'dashed' },
];

// update() changes the look in place: the map is not built again, and nothing on it moves.
const map = NodeMap({
  label: 'Map of 8 notes and 8 links. The setting above changes how a note is drawn.',
  height: 360,
  wheelNeedsKey: true,
  nodes: NODES,
  links: LINKS,
  onOpen: (id) => console.log('open', id),
});
let picker = SegmentedControl({
  'aria-label': 'How a node is drawn',
  value: 'auto',
  options: [{ value: 'auto', label: 'By the Zoom' }, { value: 'dot', label: 'Dots' }, { value: 'card', label: 'Cards' }],
  onChange: (look) => {
    picker = picker.update({ value: look });
    map.update({ nodeStyle: look });
  },
});

document.getElementById('app').append(Layout({
  display: 'flex',
  flexDirection: 'column',
  itemSpacing: 8,
  children: [picker, map],
}));
```

### Full Cards Close Up
From 300% the map is a table with the app's own cards laid out on it. `renderNode` gives a node's full card: real elements in the page, placed over the map on their nodes, so a card's own buttons, links and fields work. A card is 240 wide and 320 tall at the most (what is taller is cut), and 12 are in the page at once at the most, the nearest the middle. The map uses the whole of its box for them: it has no padding and no inset of its own, the drawing and the cards' layer are exactly its size, and a card is cut only where the map's own edge is. Room round the map is the page's to give.

No card lies over another. A node whose card would is left as a small card, 8 clear of the full ones, until it is chosen: press it, or go to it with the arrow keys, and it is the active card, whole, and a neighbour gives way. The cards already shown keep their place while the map moves, so nothing swaps under the eye.

One card is the active one: the one the pointer is on, or the one the arrow keys chose. It alone takes presses and the Tab key; the others are pictures until the pointer or the keys reach them, so twelve cards do not put twelve cards' buttons in the Tab order. An arrow key makes the nearest card that way the active one and the view glides to it; Enter calls `onOpen`; Escape steps back out a level. The map draws no frame round what `renderNode` gives, in any state: no edge, no ground, no corner, no shadow and no cut, at rest, under the pointer, active or selected. The card is yours, so give it its own edge and ground (a [Panel](#/Components/Panel), or your list's card) and its own look under the pointer, and it looks on the map as it does in your list, with one border and not two. `renderNode` is told `{ active, selected }`: a selected card marks itself, as it does in your list, because a second mark from the map would be the second border again. The active card is marked by lying over its neighbours, and by the keyboard's ring when the keys chose it, 2 out from the card, the one thing the map draws round a card (on a card that is also selected the ring is on the card's own edge, where your selected mark is, so the two read as one ring and not one inside another); `--node-map-card-radius` gives that ring your card's corner when it is not 8. A press on a card that is not the active one makes it so and brings it to the middle: it chooses the card, and does not open it. So give a card its own way in, a button that says so, as the example's Open does. The nodes hold still here, whatever `drift` and `pointer` say: a card is there to be used.
```jsx
import { Button, Layout, NodeMap, Text } from '@nurvus/ui';

<NodeMap
  label="Map of 6 notes and 5 links. Zoom in to 300% for each note's full card. The list under it shows the same notes."
  height={ 420 }
  wheelNeedsKey
  nodes={ [
    { id: 'trip', title: 'Trip ideas', text: 'Lake house in June, or the coast in September.', color: '#FFD02D', current: true },
    { id: 'lake', title: 'By the lake', text: 'Two cabins, one boat. Ask about the dock.', color: '#008CFF' },
    { id: 'packing', title: 'Packing list', text: 'Boots, charger, the good map.', color: '#FFD02D' },
    { id: 'flight', title: 'Flight details', text: 'Out on the 14th, back on the 21st.' },
    { id: 'hotel', title: 'Hotel', text: 'First night only, near the station.', color: '#00BF6E' },
    { id: 'budget', title: 'Budget', text: 'Half is travel. Keep a tenth spare.', color: '#8A4DFF' },
  ] }
  links={ [{ from: 'trip', to: 'lake' }, { from: 'trip', to: 'packing' }, { from: 'trip', to: 'flight' }, { from: 'trip', to: 'hotel' }, { from: 'hotel', to: 'budget', style: 'dashed' }] }
  onOpen={ (id) => console.log('open', id) }
  renderNode={ (node) => (
    // The card's own edge and ground: the map draws none round it.
    <Layout display="flex" flexDirection="column" itemSpacing={ 8 } style={ { padding: 12, border: '1px solid var(--nv-border-strong)', borderRadius: 8, background: 'var(--nv-surface)' } }>
      <Text variant="label">{ node.title }</Text>
      <Text variant="caption" tone="muted">{ node.text }</Text>
      { /* A press on the card only chooses it: this button is the way into the note. */ }
      <Button size="small" onClick={ () => console.log('open', node.id) }>Open Note</Button>
    </Layout>
  ) }
/>
```

### Nodes Too Near to Tell Apart
Zoomed out, the nodes of a big map lie over one another. Nodes in the same square of a grid 24 wide are drawn as one body with their count, a round 16 across for two and up to 28 for many. The grid is the map's own and its squares halve each time the zoom doubles, so zooming in only ever opens a body and zooming out only joins bodies: nothing regroups, and nothing changes when the map is only moved. A body opens and closes over 240 ms. The arrow keys treat a body as one stop, and a screen reader hears what `clusterLabel` gives for its count. `clusters={ false }` draws every node by itself at every zoom.

A press on a body, or Enter on it, opens it where it is: the map zooms about the body, so its nodes come apart under the pointer and everything round them stays where it was. It zooms only as far as it takes for them to be nodes of their own with the two nearest 16 apart, and never so far that they do not all fit. So a body comes apart whole in one press: a short step for two or three nodes, a long one for a body of very many. `clusterSteps="double"` opens it one step at a time instead, about twice the zoom, to the smaller bodies inside it, and a press on one of those goes on. A body at the map's edge is brought 48 inside it. The nodes that were the body are marked with the wash for a moment, so the eye finds them (`clusterMark="pulse"` rings each once instead, and `"none"` leaves them unmarked), and the keys are on its lead node (the current one, else the one with the most links), which is read out. Escape then goes back to the view the body was opened from. `clusterOpen="middle"` brings a pressed body's nodes to the middle of the map instead.

A body is drawn at the middle of its nodes. On a crowded map the middles of full squares are nearly the squares' own, so the bodies stand in rows; they hardly touch.
```jsx
import { NodeMap } from '@nurvus/ui';

const COLOURS = ['#FFD02D', '#008CFF', '#00BF6E', '#FF3C78', '#8A4DFF'];
const NODES = Array.from({ length: 240 }, (_, i) => ({ id: `n${i}`, title: `Note ${i + 1}`, color: COLOURS[i % 5] }));
const LINKS = NODES.slice(1).map((node, i) => ({ from: node.id, to: NODES[Math.floor(((i * 37) % 97) / 97 * Math.min(i + 1, 12)) + Math.max(0, i + 1 - 12)].id }));

<NodeMap
  label="Map of 240 notes and their links. The list under it shows the same notes."
  height={ 420 }
  wheelNeedsKey
  nodes={ NODES }
  links={ LINKS }
  clusterLabel={ (count) => `${count} notes` }
  onOpen={ (id) => console.log('open', id) }
/>
```

### How Much It Moves
As it comes, nothing on the map moves by itself. `pointer` says how far the nodes near a mouse ease away from it, from 0 (not at all) to 1: the default, 0.5, is 12 at the most, for a node half way out of the 120 round the pointer, and nothing for the node under it, so what is pointed at holds still to be pressed. When the pointer leaves, they settle back. A map that is worked in all day should not move in the corner of the eye, which is why this is the default.

`drift` adds motion of the map's own, from 0 to 1, for a home page or a map that is looked at more than worked in. It is a swell: one slow wave passes through the whole map and a smaller, slower one crosses it, so nodes side by side move together, as floats on water do, and no node wobbles by itself. At `drift` 1 a node goes 16 from its place at the most, and a wave takes 24 seconds to pass; `NODE_MAP_MOTION.ocean` is half that, 8. `NODE_MAP_MOTION` names the settings: `pointer` (the default), `ocean` and `still`, and `calm`, `medium` and `lively`.

A drift is motion that starts by itself and goes on, so a map with one has a Pause button, and stops by itself while the tab is hidden or the map is off the screen. A map with no drift has no Pause button: there is nothing to pause. With less motion asked for nothing moves: the map is one still picture, drawn settled. Under a finger there is no pointer to answer.
```jsx
import React from 'react';
import { Layout, NodeMap, NODE_MAP_MOTION, SegmentedControl } from '@nurvus/ui';

const NODES = Array.from({ length: 16 }, (_, i) => ({ id: `n${i}`, title: `Note ${i + 1}`, color: ['#FFD02D', '#008CFF', '#00BF6E', '#FF3C78'][i % 4] }));
const LINKS = NODES.slice(1).map((node, i) => ({ from: node.id, to: NODES[Math.floor(i / 2)].id, style: i % 3 === 2 ? 'dashed' : 'solid' }));

const Moving = () => {
  const [motion, setMotion] = React.useState('pointer');
  return (
    <Layout display="flex" flexDirection="column" itemSpacing={ 8 }>
      <SegmentedControl
        aria-label="How much it moves"
        value={ motion }
        onChange={ setMotion }
        options={ [{ value: 'still', label: 'Still' }, { value: 'pointer', label: 'Pointer Only' }, { value: 'ocean', label: 'Ocean' }] }
      />
      <NodeMap
        label="Map of 16 notes and 15 links. The setting above changes how much it moves."
        height={ 360 }
        wheelNeedsKey
        nodes={ NODES }
        links={ LINKS }
        drift={ NODE_MAP_MOTION[motion].drift }
        pointer={ NODE_MAP_MOTION[motion].pointer }
      />
    </Layout>
  );
};
<Moving />
```

```js respawn
import { Layout, NodeMap, NODE_MAP_MOTION, SegmentedControl } from '@nurvus/ui/respawn';

const NODES = Array.from({ length: 16 }, (_, i) => ({ id: `n${i}`, title: `Note ${i + 1}`, color: ['#FFD02D', '#008CFF', '#00BF6E', '#FF3C78'][i % 4] }));
const LINKS = NODES.slice(1).map((node, i) => ({ from: node.id, to: NODES[Math.floor(i / 2)].id, style: i % 3 === 2 ? 'dashed' : 'solid' }));

// update() changes the motion in place: the map is not built again, and nothing on it moves.
const map = NodeMap({
  label: 'Map of 16 notes and 15 links. The setting above changes how much it moves.',
  height: 360,
  wheelNeedsKey: true,
  nodes: NODES,
  links: LINKS,
});
let picker = SegmentedControl({
  'aria-label': 'How much it moves',
  value: 'pointer',
  options: [{ value: 'still', label: 'Still' }, { value: 'pointer', label: 'Pointer Only' }, { value: 'ocean', label: 'Ocean' }],
  onChange: (motion) => {
    picker = picker.update({ value: motion });
    map.update({ drift: NODE_MAP_MOTION[motion].drift, pointer: NODE_MAP_MOTION[motion].pointer });
  },
});

document.getElementById('app').append(Layout({
  display: 'flex',
  flexDirection: 'column',
  itemSpacing: 8,
  children: [picker, map],
}));
```

### One Island at a Time
Nodes with a path of links between them are an island, and a map often holds several. `focus` shows only some nodes: give it their ids and the others fade away (`focusOthers="dim"` keeps them at a fifth of their strength, with no title and nothing to press), the links among the ones shown stay, and the view fits them: as close as the room allows, up to the closest zoom (`maxZoom`), because a group of two held at the whole map's 200% sits small in the middle of an empty map; with your full cards the room they take is counted, so both are open and inside the map. Nothing is laid out again: every node keeps its place. Going back out ends on Fit for every node, in the room and in its middle, wherever the map was left before it went in: that view may have been far out or off to a side, and what is wanted on the way out is every group. `nodeMapIsland(links, id)` gives a node's whole island and `nodeMapNeighbours(links, id)` the node with the nodes linked straight to it, so a count of links on your own card can show just those: `onClick={ () => setFocus(nodeMapNeighbours(links, node.id)) }`. Leave `focus` out and the map keeps it itself; `onFocusChange(ids, why)` says each change either way, with `null` for every node again. Zooming out past 80% of a group's Fit steps out of it. A zoom that goes on (the slider, the wheel, two fingers) goes on as a zoom: the others come back under the view where the zoom has it, so the slider's thumb stays under the pointer, the zoom goes through every Fit without a stop, and nothing moves by itself; a view that went to the outer group's Fit in the middle of a drag pulled the thumb away from the pointer, and the drag then fought it. Each step out is asked once, as its line is passed, and zooming back in asks for nothing. One step of the zoom (the minus button, the minus key) steps out and eases to the outer group's Fit, since a step has nowhere of its own to go on to.

That makes two depths, and a third inside the second. Every island; one island; one node of it with what it links to. `nodeMapDepth(links, focus)` names which (`"global"`, `"island"`, `"node"`), and `nodeMapWhere(nodes, links, focus)` gives the name to show for it and the island a step back, for a breadcrumb or an address of your own. The map's bar says where it is: Show All (`showAllLabel`), the island's name when a node is shown, then the name of what is shown, with a chevron between each, so the row reads as steps down and not as three things side by side.

The ways in are yours to turn on. `islandLabels` draws each island's name over it ("Kitchen plan + 8": its most linked node and how many more; `islandLabel` gives your own), to press. `focusControl` puts a small Focus control beside the node under the pointer. `enter="open"` makes a press on a node, while every island is shown, go into its island first and then open the node as `openOn` says (with `openOn="arrive"` the move into the island is the way there: the map makes that one move and opens the node where it is, with no second move closer); `enter="island"` only goes in, and the next press opens. `enterOnZoom` goes into the island in the middle of the view when a zoom passes 150%, the view staying where the zoom has it. From the keys, F shows the node the ring is on with what it links to, and Shift F its island.

The nodes with no link are no island, so they have no name of their own. `looseLabel` gives them one ("Unlinked"), drawn over that group as an island's name is over its island: a press on it shows only them, Shift F on one of them does the same, and the bar says that name while they are what is shown. It needs no `islandLabels`, and shows while every node is shown and at least one node has a link.

Asking for a group always ends on that group's Fit, also when it is the group already shown: a person who has zoomed or moved away and presses its name again means to see all of it. The map's own ways of asking do this by themselves. For a control of your own, `focus` alone cannot say it (the same ids again are no change), so change `focusKey` with it, a number you add to: `onClick={ () => { setFocus(ids); setFocusKey((key) => key + 1); } }`. The same `focus` handed in again with the same `focusKey` moves nothing, so a page that renders again does not pull the view back.

The ways back out are always there: Show All in the bar, Escape (first to the island's own Fit, then a step out), and zooming out a notch past the island's Fit, which is how a person who went in by zooming goes back the same way. A step out from a node and its links is its island, when that is where it was entered from.

While only some nodes are shown the bar says where the map is, each step a way back: Show All, the island, what is shown. A page that shows that trail itself, in its own header, passes `trail={ false }`: the bar then holds only the zoom and Fit and is the same width in every state, so nothing beside it moves as the map goes in and out. Escape and the zoom still step back out and a screen reader is still told what is shown; the page's own trail is then the pointer's way back, so give it one.
```jsx
import React from 'react';
import { NodeMap, nodeMapNeighbours } from '@nurvus/ui';

const NODES = [
  { id: 'kitchen', title: 'Kitchen plan', color: '#FFD02D' },
  { id: 'groceries', title: 'Groceries', color: '#008CFF' },
  { id: 'recipes', title: 'Recipes', color: '#00BF6E' },
  { id: 'cabinets', title: 'Cabinets' },
  { id: 'tiles', title: 'Tiles', color: '#008CFF' },
  { id: 'trip', title: 'Trip ideas', color: '#FF3C78' },
  { id: 'lake', title: 'By the lake', color: '#8A4DFF' },
  { id: 'packing', title: 'Packing list' },
  { id: 'read', title: 'To read', color: '#00BF6E' },
  { id: 'books', title: 'Books', color: '#FF3C78' },
];
const LINKS = [
  { from: 'kitchen', to: 'groceries' }, { from: 'kitchen', to: 'recipes' }, { from: 'kitchen', to: 'cabinets' }, { from: 'cabinets', to: 'tiles' },
  { from: 'trip', to: 'lake' }, { from: 'trip', to: 'packing' }, { from: 'read', to: 'books' },
];

function Islands() {
  const [focus, setFocus] = React.useState(null);
  return (
    <NodeMap
      label="Map of 10 notes in three groups. Press a group's name to see only that group. The list under it shows the same notes."
      height={ 420 }
      wheelNeedsKey
      nodes={ NODES }
      links={ LINKS }
      focus={ focus }
      onFocusChange={ setFocus }
      islandLabels
      enter="island"
      showAllLabel="All Groups"
      focusLabel={ (shown, all) => (shown < all ? `Showing ${shown} of ${all} notes` : `Showing all ${all} notes`) }
      onOpen={ (id) => setFocus(nodeMapNeighbours(LINKS, id)) }
    />
  );
}

<Islands />
```

```js respawn
import { NodeMap, nodeMapNeighbours } from '@nurvus/ui/respawn';

const NODES = [
  { id: 'kitchen', title: 'Kitchen plan', color: '#FFD02D' },
  { id: 'groceries', title: 'Groceries', color: '#008CFF' },
  { id: 'recipes', title: 'Recipes', color: '#00BF6E' },
  { id: 'cabinets', title: 'Cabinets' },
  { id: 'tiles', title: 'Tiles', color: '#008CFF' },
  { id: 'trip', title: 'Trip ideas', color: '#FF3C78' },
  { id: 'lake', title: 'By the lake', color: '#8A4DFF' },
  { id: 'packing', title: 'Packing list' },
  { id: 'read', title: 'To read', color: '#00BF6E' },
  { id: 'books', title: 'Books', color: '#FF3C78' },
];
const LINKS = [
  { from: 'kitchen', to: 'groceries' }, { from: 'kitchen', to: 'recipes' }, { from: 'kitchen', to: 'cabinets' }, { from: 'cabinets', to: 'tiles' },
  { from: 'trip', to: 'lake' }, { from: 'trip', to: 'packing' }, { from: 'read', to: 'books' },
];

// update() changes which nodes are shown in place: the map is not built again and nothing is laid out again.
const map = NodeMap({
  label: 'Map of 10 notes in three groups. Press a group\'s name to see only that group. The list under it shows the same notes.',
  height: 420,
  wheelNeedsKey: true,
  nodes: NODES,
  links: LINKS,
  focus: null,
  islandLabels: true,
  enter: 'island',
  showAllLabel: 'All Groups',
  focusLabel: (shown, all) => (shown < all ? `Showing ${shown} of ${all} notes` : `Showing all ${all} notes`),
  onFocusChange: (focus) => map.update({ focus }),
  onOpen: (id) => map.update({ focus: nodeMapNeighbours(LINKS, id) }),
});

document.getElementById('app').append(map);
```

### Many Nodes
The map lays itself out with its own sums, in slices of 8 ms at the most, so the page is never held: 50 nodes are placed before the first frame, 500 settle within a second, and 2,000 within two. It draws on one canvas, only what is on the stage, and nothing at all while the map is still.

A map that places its own nodes opens from a ball of them, in one motion the eye can follow: the ball's dots come in one after another over half a second on a ball that is already turning in the map's middle (a ball that first appeared and only then began to turn read as two things), it goes on turning for a second and a half while the sums run, then each node leaves in its turn and travels to its place, starting and ending at rest, all there 3.5 seconds after the ball was first shown (a map whose sums take longer than the ball sits opens as soon as they are done). It happens once. `unravel={ { reveal: 300, hold: 1000, stagger: 500, travel: 700 } }` gives your own timing, in ms (`reveal: 0` shows the ball whole at once). A map whose `places` were all given has none, because it is simply where it was left; nor has one with less motion asked for. `unravel={ false }` turns it off.

`unravel="always"` (or `when: 'always'` beside the timing) plays the ball every time the map is shown, saved places or not: the nodes travel from the ball to the places they were saved at. It plays again when the map comes back from being put away (a tab shown again), and whenever `unravelKey` changes, without the map being made again. The ball is a third of the map's shorter side across (`size: 0.5` makes it a half), its dots as big as fill it, so it reads as a ball with 3 nodes and with 2,000 (`dot: 24` makes every dot on it 24 across instead, whatever the count; 16, 24 and 32 keep to the spacing scale, and the ones at the back are still drawn smaller unless `depth` is off). `dot: { from: 4, to: 64 }` sizes each dot on the ball by its node's links instead, so the ball already shows which nodes the others lead to: `from` across with no link, `to` across for the most linked node on the map, and between them by the links' root, the sum `sizeByLinks` uses, so a dot on the ball and a dot on the map grow alike (`links: 10` names the count `to` is reached at, in place of the map's most). Big dots lie over their neighbours, so the smaller ones are drawn over the bigger and none is hidden; a `to` over about a quarter of the ball's width crowds the ball, and no dot is drawn wider than half of it. The ball turns slowly while it sits (`turn: false` holds it still) and the dots at its back are smaller and paler (`depth: false` draws them all alike). A node lands as what it is at that zoom: where the map opens as small cards, each dot grows into its card over the second half of its way, its title coming in last, and full cards come in over the small ones at the very end, so the last frame of the opening is the map at rest and nothing jumps.

Not every title is drawn on a big map. Up to 60 nodes each has its title; over that, 60 at the most, and 40 over 500 nodes: the current node first, then those with the most links, and never one over another. The node under the pointer and the one the keyboard is on always say their title. Zoomed out under 50% a map is dots and bodies alone. A [Loader](#/Components/Loader) shows only when settling passes 200 ms.
```jsx
import { NodeMap } from '@nurvus/ui';

const COLOURS = ['#FFD02D', '#008CFF', '#00BF6E', '#FF3C78', '#8A4DFF'];
const NODES = Array.from({ length: 500 }, (_, i) => ({ id: `n${i}`, title: `Note ${i + 1}`, color: COLOURS[i % 5] }));
// Each note linked to an earlier one, and a dashed link for every fourth.
const LINKS = NODES.slice(1).flatMap((node, i) => [
  { from: node.id, to: NODES[Math.floor(((i * 37) % 97) / 97 * Math.min(i + 1, 24)) + Math.max(0, i + 1 - 24)].id },
  ...(i % 4 === 3 ? [{ from: node.id, to: NODES[(i * 53) % 500].id, style: 'dashed' }] : []),
]);

<NodeMap
  label="Map of 500 notes and their links. The list under it shows the same notes."
  height={ 480 }
  wheelNeedsKey
  nodes={ NODES }
  links={ LINKS }
  onOpen={ (id) => console.log('open', id) }
/>
```

### Saving the Places
A map that is laid out again on every visit puts things somewhere new each time, and what was learned of it is lost. `onPlacesChange` is called with every node's place once new nodes have settled: save it on the device, and hand it back as `places`. Nodes with a place are drawn there at once and never moved; only new nodes are placed, beside what they are linked to. Places are taken by what they say, not by which object holds them: `places` made afresh at every render, or handed straight back from `onPlacesChange`, changes nothing, and neither does a node whose colour or title alone has changed. The map is as it was (its full cards where they are, what is selected still selected) and only that node is drawn again. The places are the map's own measure, px at 100%, so they hold at any size and zoom.
```jsx
import React from 'react';
import { Button, Layout, NodeMap, Text } from '@nurvus/ui';

const FIRST = [
  { id: 'trip', title: 'Trip ideas', color: '#FFD02D' },
  { id: 'lake', title: 'By the lake', color: '#008CFF' },
  { id: 'packing', title: 'Packing list' },
  { id: 'hotel', title: 'Hotel', color: '#00BF6E' },
];

const Saved = () => {
  const [nodes, setNodes] = React.useState(FIRST);
  // An app keeps this on the device; here it lives as long as the page.
  const [places, setPlaces] = React.useState(undefined);
  const links = nodes.slice(1).map((node, i) => ({ from: node.id, to: i < 3 ? 'trip' : nodes[i].id }));
  return (
    <Layout display="flex" flexDirection="column" itemSpacing={ 8 }>
      <Layout display="flex" alignItems="center" itemSpacing={ 8 }>
        <Button size="small" type="secondary" icon="add" onClick={ () => setNodes((all) => [...all, { id: `new${all.length}`, title: `New note ${all.length - 3}`, color: '#FF3C78' }]) }>Add a Note</Button>
        <Text variant="caption" tone="muted">{ places ? `${Object.keys(places).length} places saved` : 'No places saved yet' }</Text>
      </Layout>
      <NodeMap
        label={ `Map of ${nodes.length} notes and ${links.length} links. Add a Note puts one more on it.` }
        height={ 320 }
        wheelNeedsKey
        nodes={ nodes }
        links={ links }
        places={ places }
        onPlacesChange={ setPlaces }
      />
    </Layout>
  );
};
<Saved />
```

```js respawn
import { Button, Layout, NodeMap, Text } from '@nurvus/ui/respawn';

let nodes = [
  { id: 'trip', title: 'Trip ideas', color: '#FFD02D' },
  { id: 'lake', title: 'By the lake', color: '#008CFF' },
  { id: 'packing', title: 'Packing list' },
  { id: 'hotel', title: 'Hotel', color: '#00BF6E' },
];
const linksOf = () => nodes.slice(1).map((node, i) => ({ from: node.id, to: i < 3 ? 'trip' : nodes[i].id }));
const labelOf = () => `Map of ${nodes.length} notes and ${nodes.length - 1} links. Add a Note puts one more on it.`;

// An app keeps the places on the device; here they live as long as the page.
let said = Text({ variant: 'caption', tone: 'muted', children: 'No places saved yet' });
const map = NodeMap({
  label: labelOf(),
  height: 320,
  wheelNeedsKey: true,
  nodes,
  links: linksOf(),
  onPlacesChange: (places) => { said = said.update({ children: `${Object.keys(places).length} places saved` }); },
});

document.getElementById('app').append(Layout({
  display: 'flex',
  flexDirection: 'column',
  itemSpacing: 8,
  children: [
    Layout({
      display: 'flex',
      alignItems: 'center',
      itemSpacing: 8,
      children: [
        Button({
          size: 'small',
          type: 'secondary',
          icon: 'add',
          children: 'Add a Note',
          // update() places the new node only: every other stays where it is.
          onClick: () => {
            nodes = [...nodes, { id: `new${nodes.length}`, title: `New note ${nodes.length - 3}`, color: '#FF3C78' }];
            map.update({ nodes, links: linksOf(), label: labelOf() });
          },
        }),
        said,
      ],
    }),
    map,
  ],
}));
```

### Pair It with a List
A drawing of dots cannot be read by a screen reader, and 2,000 dots cannot be walked one by one with a keyboard. So the map is never the only way in: the app gives the same things as a real list, and a [SegmentedControl](#/Components/SegmentedControl) that picks Map or List. The map's `label` is a sentence that says what is drawn and where the list is. The app owns the switch and the list, because only the app knows what a row of its list holds.
```jsx
import React from 'react';
import { Layout, Link, NodeMap, SegmentedControl, Text } from '@nurvus/ui';

const NODES = [
  { id: 'trip', title: 'Trip ideas', color: '#FFD02D' },
  { id: 'lake', title: 'By the lake', color: '#008CFF' },
  { id: 'packing', title: 'Packing list' },
  { id: 'hotel', title: 'Hotel', color: '#00BF6E' },
];
const LINKS = [{ from: 'trip', to: 'lake' }, { from: 'trip', to: 'packing' }, { from: 'trip', to: 'hotel' }];
const linkedTo = (id) => LINKS.filter((link) => link.from === id || link.to === id).map((link) => NODES.find((node) => node.id === (link.from === id ? link.to : link.from)).title);

const Mesh = () => {
  const [view, setView] = React.useState('map');
  return (
    <Layout display="flex" flexDirection="column" itemSpacing={ 8 }>
      <SegmentedControl aria-label="Show the notes as" value={ view } onChange={ setView } options={ [{ value: 'map', label: 'Map' }, { value: 'list', label: 'List' }] } />
      { view === 'map' ? (
        <NodeMap label="Map of 4 notes and 3 links. The List shows the same notes." height={ 280 } wheelNeedsKey nodes={ NODES } links={ LINKS } onOpen={ (id) => console.log('open', id) } />
      ) : (
        <ul style={ { margin: 0, paddingInlineStart: 24 } }>
          { NODES.map((node) => (
            <li key={ node.id }>
              <Link href={ `#${node.id}` } onClick={ (event) => { event.preventDefault(); console.log('open', node.id); } }>{ node.title }</Link>
              <Text variant="caption" tone="muted">{ ` linked to ${linkedTo(node.id).join(', ')}` }</Text>
            </li>
          )) }
        </ul>
      ) }
    </Layout>
  );
};
<Mesh />
```

```js respawn
import { Layout, Link, NodeMap, SegmentedControl, Text } from '@nurvus/ui/respawn';

const NODES = [
  { id: 'trip', title: 'Trip ideas', color: '#FFD02D' },
  { id: 'lake', title: 'By the lake', color: '#008CFF' },
  { id: 'packing', title: 'Packing list' },
  { id: 'hotel', title: 'Hotel', color: '#00BF6E' },
];
const LINKS = [{ from: 'trip', to: 'lake' }, { from: 'trip', to: 'packing' }, { from: 'trip', to: 'hotel' }];
const linkedTo = (id) => LINKS.filter((link) => link.from === id || link.to === id).map((link) => NODES.find((node) => node.id === (link.from === id ? link.to : link.from)).title);

const map = () => NodeMap({ label: 'Map of 4 notes and 3 links. The List shows the same notes.', height: 280, wheelNeedsKey: true, nodes: NODES, links: LINKS, onOpen: (id) => console.log('open', id) });
const list = () => {
  const ul = document.createElement('ul');
  ul.style.cssText = 'margin: 0; padding-inline-start: 24px';
  NODES.forEach((node) => {
    const li = document.createElement('li');
    li.append(
      Link({ href: `#${node.id}`, children: node.title, onClick: (event) => { event.preventDefault(); console.log('open', node.id); } }),
      Text({ variant: 'caption', tone: 'muted', children: ` linked to ${linkedTo(node.id).join(', ')}` }),
    );
    ul.append(li);
  });
  return ul;
};

// The app owns the switch: the map and the list take each other's place.
let shown = map();
let picker = SegmentedControl({
  'aria-label': 'Show the notes as',
  value: 'map',
  options: [{ value: 'map', label: 'Map' }, { value: 'list', label: 'List' }],
  onChange: (view) => {
    picker = picker.update({ value: view });
    const next = view === 'map' ? map() : list();
    shown.replaceWith(next);
    shown = next;
  },
});

document.getElementById('app').append(Layout({
  display: 'flex',
  flexDirection: 'column',
  itemSpacing: 8,
  children: [picker, shown],
}));
```

### No Nodes
With no nodes the map draws what `empty` holds in its middle: the app's [EmptyState](#/Components/EmptyState), which says what would be here and how to make the first one. No canvas and no buttons are drawn.
```jsx
import { Button, EmptyState, NodeMap } from '@nurvus/ui';

<NodeMap
  label="Map of your linked notes. There are none yet."
  height={ 280 }
  nodes={ [] }
  empty={ (
    <EmptyState icon="link" title="No linked notes yet" action={ <Button size="small" icon="add">Link a Note</Button> }>
      Link two notes and they show here, joined by a line.
    </EmptyState>
  ) }
/>
```

### Selection, Tooltips and Key Hints
An app that selects notes in its list wants the same notes marked on its map. Here the app keeps the selection: the buttons change it, a box or a Shift press on the map asks for a change, and the map marks what it is given. Rest the pointer on a note for its tooltip.
```jsx
import { Button, Layout, NodeMap, Text } from '@nurvus/ui';

const NODES = [
  { id: 'kitchen', title: 'Kitchen plan for the house on the hill, first draft', color: '#FFD02D' },
  { id: 'groceries', title: 'Groceries', color: '#008CFF' },
  { id: 'recipes', title: 'Recipes', color: '#00BF6E' },
  { id: 'cabinets', title: 'Cabinets' },
  { id: 'tiles', title: 'Tiles', color: '#008CFF' },
  { id: 'trip', title: 'Trip ideas', color: '#FF3C78' },
  { id: 'lake', title: 'By the lake', color: '#8A4DFF' },
];
const LINKS = [
  { from: 'kitchen', to: 'groceries' }, { from: 'kitchen', to: 'recipes' }, { from: 'kitchen', to: 'cabinets' }, { from: 'cabinets', to: 'tiles' },
  { from: 'trip', to: 'lake' },
];
const links = (id) => LINKS.filter((link) => link.from === id || link.to === id).length;

function Example() {
  const [selected, setSelected] = React.useState(['kitchen', 'cabinets']);
  const [hints, setHints] = React.useState(true);
  return (
    <Layout display="flex" flexDirection="column" itemSpacing={ 8 }>
      <Layout display="flex" itemSpacing={ 8 } alignItems="center">
        <Button size="small" onClick={ () => setSelected(NODES.map((node) => node.id)) }>Select All</Button>
        <Button size="small" type="ghost" onClick={ () => setSelected([]) }>Clear</Button>
        <Text variant="caption" tone="muted">{ selected.length } selected</Text>
      </Layout>
      <NodeMap
        label="Map of 7 notes in two groups. Shift and a press adds a note to the selection. The list under it shows the same notes."
        height={ 420 }
        wheelNeedsKey
        nodes={ NODES }
        links={ LINKS }
        dragSelect="shift"
        selectedIds={ selected }
        onSelection={ setSelected }
        selectedLabel={ (count) => `${count} notes selected` }
        nodeTip={ (node) => `${links(node.id)} links` }
        hints={ hints }
        onHintsDismiss={ () => setHints(false) }
      />
    </Layout>
  );
}

<Example />
```

```js respawn
import { Button, Layout, NodeMap, Text } from '@nurvus/ui/respawn';

const NODES = [
  { id: 'kitchen', title: 'Kitchen plan for the house on the hill, first draft', color: '#FFD02D' },
  { id: 'groceries', title: 'Groceries', color: '#008CFF' },
  { id: 'recipes', title: 'Recipes', color: '#00BF6E' },
  { id: 'cabinets', title: 'Cabinets' },
  { id: 'tiles', title: 'Tiles', color: '#008CFF' },
  { id: 'trip', title: 'Trip ideas', color: '#FF3C78' },
  { id: 'lake', title: 'By the lake', color: '#8A4DFF' },
];
const LINKS = [
  { from: 'kitchen', to: 'groceries' }, { from: 'kitchen', to: 'recipes' }, { from: 'kitchen', to: 'cabinets' }, { from: 'cabinets', to: 'tiles' },
  { from: 'trip', to: 'lake' },
];
const links = (id) => LINKS.filter((link) => link.from === id || link.to === id).length;

// The app keeps the selection: update() hands it back to the map, which is not built again.
let count = Text({ variant: 'caption', tone: 'muted', children: '2 selected' });
let map;
const select = (ids) => {
  map = map.update({ selectedIds: ids });
  count = count.update({ children: `${ids.length} selected` });
};
map = NodeMap({
  label: 'Map of 7 notes in two groups. Shift and a press adds a note to the selection. The list under it shows the same notes.',
  height: 420,
  wheelNeedsKey: true,
  nodes: NODES,
  links: LINKS,
  dragSelect: 'shift',
  selectedIds: ['kitchen', 'cabinets'],
  onSelection: select,
  selectedLabel: (picked) => `${picked} notes selected`,
  nodeTip: (node) => `${links(node.id)} links`,
  hints: true,
  onHintsDismiss: () => { map = map.update({ hints: false }); },
});

document.getElementById('app').append(Layout({
  display: 'flex',
  flexDirection: 'column',
  itemSpacing: 8,
  children: [
    Layout({ display: 'flex', itemSpacing: 8, alignItems: 'center', children: [
      Button({ size: 'small', children: 'Select All', onClick: () => select(NODES.map((node) => node.id)) }),
      Button({ size: 'small', type: 'ghost', children: 'Clear', onClick: () => select([]) }),
      count,
    ] }),
    map,
  ],
}));
```

### Links Made by Hand
Where the links are the person's own to make (notes that point at one another, steps that follow one another), `linkHandles` lets them draw one. The node under the pointer, the node the keys are on, and a node selected by itself carry small round handles at the middle of their sides, each with its middle on the node's edge, half on the node and half off, so a handle reads as part of its node and not as a thing beside it: a dot has one left and one right, since its title is under it, and a card has four. Under the pointer a handle grows, a ring beats out from it twice and stops, and a tooltip says what it is for: "Drag to Link", or `linkHandleLabel` in your own words. Pressed, it darkens. A drag from a handle draws a dashed line in the accent from that handle to the pointer; the node it would join gets the accent ring, and letting go there calls `onLink(fromId, toId)`. Let go on an empty spot, on the node it started from or on one it is already linked to, or press Escape, and nothing is called. The map does not move and no node moves while the line is drawn, so the handle stays under the pointer where it was pressed. A drag is not needed either: a press on a handle begins the link, the line follows the pointer, and a press on the other node ends it there.

`onUnlink` makes a link something to choose. It answers the pointer within 8 of its line. Under the pointer it takes the muted text colour and is 1 wider, a small step from a link at rest; pressed, it takes the text colour; chosen, it is the accent and 2 wider. So the three states are three steps, each from the theme's own colours, and the accent is kept for what is chosen. A press chooses it, with a round button at its middle, and that button, Delete or Backspace calls `onUnlink(fromId, toId)` with the two ids as you gave them. A press anywhere else, or Escape, lets go of it. The button is an icon alone, so it says what it does in a tooltip: "Remove Link", or `unlinkLabel` in your own words, while the pointer rests on it, and at once when the link was chosen with the keys (Shift L), where it also carries the keyboard's ring. Under the pointer it takes the hover wash the map's other controls take and its cross grows; pressed, it darkens.

`linkHoverLook="dashes"` draws the link under the pointer as dashes that travel from its first node to its second, in the same colour and width as the whole line it is as it comes, so the link pointed at is told from its neighbours by its motion as well as its colour, which helps where links lie close together. With `prefers-reduced-motion` the dashes are drawn and do not travel. The chosen link stays whole, in the accent. A link you gave `style: "dashed"` is dashes at rest too, so with this on it is told under the pointer by its colour and its motion alone.

The map never changes `links` itself. It says what was asked for, and the app answers by handing in new links: so the app can refuse, ask first, or save before it shows. When `links` changes, a new link is drawn in from its first node over 240 ms and one taken away fades over 160 ms, so the eye is led to what changed; nothing else is drawn again. Every node keeps its place, its size and its look, a full card stays the element it was, and a view at rest stays where it is (a node that loses its last link and leaves the map takes only itself away). One thing moves: a node with no link that is linked to an island far from it, or the smaller of two far islands that are linked (whole, so its own shape stays; of two alike, the one the link was drawn to), eases over 320 ms to where the new link is about as long as the others, because a link across half the map says nothing about what is near what. It moves only when the new link is longer than every link the map had and than one and a half times a link's own length, so a node already that near stays where the person put it. No other node moves. A place you saved for it is overridden, and when it is there `onPlacesChange(places)` tells you every node's place, which is how an app that saves places learns the new one. Taking a link away moves nothing. With `prefers-reduced-motion` a link is there, or gone, at once. A drag is never the only way. With a pointer, a press on a handle and a press on the other node do the same. With the keys on a node, **L** starts a link from it, the arrow keys go to the other node, Enter links the two and Escape cancels; **Shift L** chooses that node's links one after the other, and Delete removes the chosen one. Each step is read out through the live line (`linkLabel` gives your own words), and the keys are in the hint row and in the map's own description of its keys only on a map that has them.
```jsx
import { NodeMap } from '@nurvus/ui';

const NODES = [
  { id: 'kitchen', title: 'Kitchen plan', color: '#FFD02D' },
  { id: 'cabinets', title: 'Cabinets' },
  { id: 'tiles', title: 'Tiles', color: '#008CFF' },
  { id: 'groceries', title: 'Groceries', color: '#00BF6E' },
  { id: 'recipes', title: 'Recipes', color: '#FF3C78' },
  { id: 'budget', title: 'Budget', color: '#8A4DFF' },
];
const LINKS = [{ from: 'kitchen', to: 'cabinets' }, { from: 'cabinets', to: 'tiles' }, { from: 'groceries', to: 'recipes' }];

function Example() {
  const [links, setLinks] = React.useState(LINKS);
  return (
    <NodeMap
      label="Map of 6 notes and their links. Drag from a note's handle to another note to link them. The list under it shows the same notes."
      height={ 420 }
      wheelNeedsKey
      nodeStyle="card"
      nodes={ NODES }
      links={ links }
      linkHandles
      onLink={ (fromId, toId) => setLinks((was) => [...was, { from: fromId, to: toId }]) }
      onUnlink={ (fromId, toId) => setLinks((was) => was.filter((link) => !(link.from === fromId && link.to === toId))) }
      hints
    />
  );
}

<Example />
```

```js respawn
import { NodeMap } from '@nurvus/ui/respawn';

const NODES = [
  { id: 'kitchen', title: 'Kitchen plan', color: '#FFD02D' },
  { id: 'cabinets', title: 'Cabinets' },
  { id: 'tiles', title: 'Tiles', color: '#008CFF' },
  { id: 'groceries', title: 'Groceries', color: '#00BF6E' },
  { id: 'recipes', title: 'Recipes', color: '#FF3C78' },
  { id: 'budget', title: 'Budget', color: '#8A4DFF' },
];
const LINKS = [{ from: 'kitchen', to: 'cabinets' }, { from: 'cabinets', to: 'tiles' }, { from: 'groceries', to: 'recipes' }];

// The app keeps the links: update() hands the new ones to the map, which is not built again.
let links = LINKS;
let map = NodeMap({
  label: "Map of 6 notes and their links. Drag from a note's handle to another note to link them. The list under it shows the same notes.",
  height: 420,
  wheelNeedsKey: true,
  nodeStyle: 'card',
  nodes: NODES,
  links,
  linkHandles: true,
  onLink: (fromId, toId) => { links = [...links, { from: fromId, to: toId }]; map = map.update({ links }); },
  onUnlink: (fromId, toId) => { links = links.filter((link) => !(link.from === fromId && link.to === toId)); map = map.update({ links }); },
  hints: true,
});

document.getElementById('app').append(map);
```

### Dashes Under the Pointer, a Name for Loose Nodes, the Pressed Node in the Middle
Three things an app turns on. `linkHoverLook="dashes"`: point at a link and its dashes travel. `looseLabel`: the notes with no link have a name to press. `centerOnOpen`: press a note and it comes to the middle. Link Budget to Tiles and it is brought in beside them.
```jsx
import { NodeMap } from '@nurvus/ui';

const NODES = [
  { id: 'kitchen', title: 'Kitchen plan', color: '#FFD02D' },
  { id: 'cabinets', title: 'Cabinets' },
  { id: 'tiles', title: 'Tiles', color: '#008CFF' },
  { id: 'groceries', title: 'Groceries', color: '#00BF6E' },
  { id: 'recipes', title: 'Recipes', color: '#FF3C78' },
  { id: 'budget', title: 'Budget', color: '#8A4DFF' },
];
const LINKS = [{ from: 'kitchen', to: 'cabinets' }, { from: 'cabinets', to: 'tiles' }, { from: 'kitchen', to: 'tiles' }];

function Example() {
  const [links, setLinks] = React.useState(LINKS);
  return (
    <NodeMap
      label="Map of 6 notes and their links. Three are linked and three are not. The list under it shows the same notes."
      height={ 420 }
      wheelNeedsKey
      nodes={ NODES }
      links={ links }
      linkHandles
      linkHoverLook="dashes"
      looseLabel="Unlinked"
      centerOnOpen
      onLink={ (fromId, toId) => setLinks((was) => [...was, { from: fromId, to: toId }]) }
      onUnlink={ (fromId, toId) => setLinks((was) => was.filter((link) => !(link.from === fromId && link.to === toId))) }
    />
  );
}

<Example />
```

```js respawn
import { NodeMap } from '@nurvus/ui/respawn';

const NODES = [
  { id: 'kitchen', title: 'Kitchen plan', color: '#FFD02D' },
  { id: 'cabinets', title: 'Cabinets' },
  { id: 'tiles', title: 'Tiles', color: '#008CFF' },
  { id: 'groceries', title: 'Groceries', color: '#00BF6E' },
  { id: 'recipes', title: 'Recipes', color: '#FF3C78' },
  { id: 'budget', title: 'Budget', color: '#8A4DFF' },
];
const LINKS = [{ from: 'kitchen', to: 'cabinets' }, { from: 'cabinets', to: 'tiles' }, { from: 'kitchen', to: 'tiles' }];

// The app keeps the links: update() hands the new ones to the map, which is not built again.
let links = LINKS;
let map = NodeMap({
  label: 'Map of 6 notes and their links. Three are linked and three are not. The list under it shows the same notes.',
  height: 420,
  wheelNeedsKey: true,
  nodes: NODES,
  links,
  linkHandles: true,
  linkHoverLook: 'dashes',
  looseLabel: 'Unlinked',
  centerOnOpen: true,
  onLink: (fromId, toId) => { links = [...links, { from: fromId, to: toId }]; map = map.update({ links }); },
  onUnlink: (fromId, toId) => { links = links.filter((link) => !(link.from === fromId && link.to === toId)); map = map.update({ links }); },
});

document.getElementById('app').append(map);
```

### Fit Clear of Your Own Controls
An app that lays its own controls over an edge of the map (a row of buttons along its top, a bar along its foot) gives `fitPadding` a number a side, so Fit keeps the drawing clear of that edge without padding the others: `{ top: 72, bottom: 72 }` keeps 72 above and below and 16 at the sides. Everything drawn counts, an island's name too, and the first view, Fit, an island's Fit and the 0 key all keep it. A side you leave out keeps 16, and a side is never more than a quarter of the map along it.
```jsx
import { Button, Layout, NodeMap } from '@nurvus/ui';

const NODES = [
  { id: 'kitchen', title: 'Kitchen plan', color: '#FFD02D' },
  { id: 'cabinets', title: 'Cabinets' },
  { id: 'tiles', title: 'Tiles', color: '#008CFF' },
  { id: 'groceries', title: 'Groceries', color: '#00BF6E' },
  { id: 'recipes', title: 'Recipes', color: '#FF3C78' },
  { id: 'budget', title: 'Budget', color: '#8A4DFF' },
];
const LINKS = [{ from: 'kitchen', to: 'cabinets' }, { from: 'cabinets', to: 'tiles' }, { from: 'groceries', to: 'recipes' }];

<div style={ { position: 'relative' } }>
  <NodeMap
    label="Map of 6 notes in two groups. The list under it shows the same notes."
    height={ 420 }
    wheelNeedsKey
    surface="ground"
    islandLabels
    nodes={ NODES }
    links={ LINKS }
    fitPadding={ { top: 72 } }
  />
  <Layout display="flex" itemSpacing={ 8 } style={ { position: 'absolute', top: 16, left: 16 } }>
    <Button size="small">New Note</Button>
    <Button size="small" type="ghost">Import</Button>
  </Layout>
</div>
```

```js respawn
import { Button, Layout, NodeMap, spawn } from '@nurvus/ui/respawn';

const NODES = [
  { id: 'kitchen', title: 'Kitchen plan', color: '#FFD02D' },
  { id: 'cabinets', title: 'Cabinets' },
  { id: 'tiles', title: 'Tiles', color: '#008CFF' },
  { id: 'groceries', title: 'Groceries', color: '#00BF6E' },
  { id: 'recipes', title: 'Recipes', color: '#FF3C78' },
  { id: 'budget', title: 'Budget', color: '#8A4DFF' },
];
const LINKS = [{ from: 'kitchen', to: 'cabinets' }, { from: 'cabinets', to: 'tiles' }, { from: 'groceries', to: 'recipes' }];

document.getElementById('app').append(spawn({
  style: { position: 'relative' },
  children: [
    NodeMap({
      label: 'Map of 6 notes in two groups. The list under it shows the same notes.',
      height: 420,
      wheelNeedsKey: true,
      surface: 'ground',
      islandLabels: true,
      nodes: NODES,
      links: LINKS,
      fitPadding: { top: 72 },
    }),
    Layout({
      display: 'flex',
      itemSpacing: 8,
      style: { position: 'absolute', top: '16px', left: '16px' },
      children: [Button({ size: 'small', children: 'New Note' }), Button({ size: 'small', type: 'ghost', children: 'Import' })],
    }),
  ],
}));
```

### Moving, Zooming and Fit
Drag the map to move it, with a mouse or a finger. The wheel or a trackpad pinch zooms about the pointer, and two fingers zoom about their middle, from 10% to 400%. `maxZoom` moves the closest zoom, as far as 8 (800%), for a map whose full cards need more room between them than 400% gives; the slider, +, the wheel and a pinch all stop there. The wheel's zoom follows over 70 ms, so a mouse wheel's notches are one smooth move and not steps. Two presses on an empty spot, one soon after the other, zoom in twice as close about that spot. The − and + buttons and keys go 1.5 times further or closer, eased. Fit shows every node again, with exactly 16 between the outermost thing drawn (a dot's edge, a title, a small card, an island's name) and the map's edge on the side that binds, and in the middle on the other; it also keeps 16 clear of the bar in the corner, by leaving the bar's height out of its room when anything would come that near. `fitPadding` gives another distance from the edge, for a map that should sit further in from its box: 32, 48 and 64 are the next steps of the spacing scale. The first view, Fit, an island's Fit and the 0 key all keep it; it is never more than a quarter of the map's shorter side, so a small map keeps room to draw in. Given as a number a side (`{ top: 72, bottom: 72 }`) it keeps that much at those sides and 16 at the others, for a map with the app's own controls over an edge. Between − and + the bar has a slider, along tenths of a doubling as [ImageViewer](#/Components/ImageViewer)'s in steps of a quarter of one, and the zoom as a percent. The zoom follows the slider's thumb as it follows the wheel, over the same 70 ms, so a drag is one smooth move: each place of the thumb only moves where the zoom is going and no ease begins again, and the thumb stays under the pointer while the map catches up; `zoomSlider={ false }` takes both away, and a map under 480 wide draws neither, so the bar stays in its corner. The percent is as wide as its widest value whatever it says, so the bar is one width at every zoom and its buttons hold still under the pointer. `controlsAlign="center"` puts the bar in the middle of the map's foot, for a map that is the whole page, where the corner is far from the eye. A map of a few nodes goes in as far as 200%, so three nodes are small cards that fill the map and not specks in its middle; it stops there, short of the full cards, where a press chooses a card. `fitMax={ 1 }` keeps Fit at 100% at the most. That limit is the whole map's: inside a group Fit goes as close as the room allows, up to `maxZoom`. A map that has not been moved keeps itself fitted as its box changes size.

A drag that begins on the map is the map's. The map takes hold of the pointer, so the drag goes on outside its edge, and it selects no text. It does not swallow the press: the page still hears it, so a menu that closes on a press outside it still closes. An app with a drag of its own on the page, a box that selects cards, must leave alone a press that begins inside `[data-owns-drag]`, which the map carries: `if (event.target.closest('[data-owns-drag]')) return`.

`dragSelect` gives the map a box of its own. With `"shift"` a drag still moves the map, and a drag with Shift held draws a box: every node the box touches is selected (any part of its dot, its small card or its full card in the box, not its middle alone, since a box drawn over a card that did not take it reads as broken), and ⌘ or Ctrl adds to them. With `"drag"` a drag from an empty spot draws the box, and the map is moved with Space held, the middle button, a drag that starts on a node, or two fingers. `onSelection` is called with their ids each time they change; a press on an empty spot or Escape lets go of them. With either, a press on a node with Shift, ⌘ or Ctrl held adds it to the selection or takes it out (a body: every node in it), and never opens it; a plain press opens, as always, so the two do not clash. A finger always moves the map, and the box is a mouse's alone, so give the same choice another way: the list beside the map.

`selectedIds` is for an app that keeps the selection itself, because its own Select All, its own Clear and its list change it too. The map then marks exactly those ids, at every zoom (a dot, a small card, a body that holds one, and your full card through `selected`), and `onSelection` tells you what the person picked so you can hand it back. Leave it out and the map keeps its own.

`nodeTip` gives a node's tooltip a line of yours ("3 links"). The tooltip is a [Tooltip](#/Components/Tooltip)'s own bubble: it shows when the pointer has rested on a node for 300 ms, or at once when the keys are on it, with the whole title when the map has cut it and your line under that; a body's says how many it holds. A node whose title is drawn whole and has no line shows none, since it would only repeat what is there. It is bound by the window alone, never cut by the map's edge; it is not shown on a touch screen, while the map is dragged or glides, or over a full card, which says its own. Over a card that carries link handles it begins clear of the top handle, so it is never between the pointer and a handle.

`glowIds` lights a set of nodes: each node named has a soft aura behind it in the accent, whatever it is drawn as (a dot, a small card, your full card, the body it is in). It is for what belongs with the thing a person is pointing at somewhere else on the page: rest on a note's "3 links" in your list and hand the map those three ids. It eases in and out, changes no node's place or size and is no part of Fit, so it can come and go as a pointer moves. It is a second sign beside `selectedIds` and the current node's ring, not a selection: nothing is told to a screen reader, so say the same thing where the pointer is (the count is already "3 links").

`hints` puts a row of key hints in the map's top corner at the end of the line (top right in English), as [Kbd](#/Components/Kbd) key caps: what a drag, the wheel and the keys do with the props the map has, so "Shift + Drag Select" is there only with `dragSelect="shift"` and "Alt + Scroll" only with `wheelNeedsKey`. `true` gives the map's own list in English (`nodeMapHints(options)` returns it); an app in another language gives its own list. The row is one line at every width: the hints that do not fit are left out from the end, the first ones being the ones a person needs first, and they come back when there is room (an app's own `max-width` on `.node-map-hints` is room it has taken, and is counted). A screen reader is told every key whatever the row shows. With `onHintsDismiss` the row has a button that closes it: keep the answer and pass `hints={ false }`. The row is not drawn on a touch screen, where there are no keys to press, nor on a map under 480 wide; Fit keeps 16 clear of it as it does of the bar. The Loader a big map shows while it settles is at the start of the top, so the two never share a corner; `hintsAlign="start"` swaps them.

`controlsInset` is how far everything the map floats over its drawing is from the map's edge: the key hints, the bar, the Loader and the wheel's hint, all together, so they always share their lines. It is **8** as it comes, which suits a map in a box of its own. A map that fills its page edge to edge takes `controlsInset={ 16 }`, so the row and the bar line up with the page's own 16 margin; **24** is the next step of the spacing scale. Fit keeps clear of the row and the bar wherever this puts them, `controlsAlign="center"` and `hintsAlign` keep to it, and neither the row nor the bar is ever wider than the map less the inset at each side.

`glide` says how the view moves when the map itself moves it: to a pressed node, into a body, into an island and back out. As it comes (`"out"`) it is quick off the mark, CSS's ease-out. `"soft"` eases in and out over 420 ms; `"spring"` is a critically damped spring over 520 ms, which lands softest and never overshoots; `"distance"` is the soft curve for as long as the way is, 240 ms for a short hop to 600 ms for the longest. All but `"out"` zoom and move on one path, the zoom by ratio and the middle with it, so the view never zooms first and moves after. The − and + buttons, the wheel and a drag are the person's own moves and stay as they are.

`openOn` says when a pressed node opens. As it comes, at once. With `"arrive"` the map first brings the node to its middle, one level closer (dots to titles, titles to small cards, small cards to your full cards), over 280 ms, and calls `onOpen` when it is there; at once when less motion is asked for. With `"second"` the first press only brings it there, and a second press on it, or Enter, opens it. `centerOnOpen` is for a map where a press opens at once and the node should still end in the middle: the node opens on the press and the view eases to put it at the middle at the zoom the map is at, over 280 ms, a Panel staying on its node. The middle is the middle of the room Fit uses, so with a `fitPadding` a side it is clear of what that side holds. With `enter="open"` the one move into the island ends with the pressed node at the middle. Either way `onOpen` is given `{ rect, by }`: `rect` is where the node is drawn in the window (what `getBoundingClientRect` gives: its full card, its small card, or the square round its dot), and `by` is `"pointer"` or `"key"`.

A map that is the main thing on its page takes a plain wheel. In a page that scrolls past it, `wheelNeedsKey` leaves a plain wheel to the page: the map then zooms with ⌘ or Alt and the wheel, or a pinch, and the first time a plain wheel is turned over it the map says so (`wheelHintLabel`) for a moment. Under a finger the map takes the drag, so a page with a map taller than the window needs room beside or under it to scroll the page by.

### Its Sizes
The numbers are in `metrics.json` (`@nurvus/ui/metrics/node-map.json`), the one copy the stylesheet, the canvas, Respawn and React Native read.

- **A dot is 4** across with no link and grows with the root of its links to **24** at 16 or more (or the sizes you give it; **8** with `sizeByLinks={ false }`), the current node's **12** at the least, with a ring 2 wide in the text colour round it. Under the pointer it has a round wash **24** across in the theme's hover colour, darker while pressed; a card's fill turns to the same wash. A press counts within **12** of a dot's middle with a mouse and **22** under a finger, so the smallest dot is a 24 target with a mouse and a 44 one under a finger; a dot bigger than that answers over the whole of itself.
- **A title is 12 on a 16 line** at 600, **4** under its dot, cut at **160** wide. It answers the pointer as its dot does, in a box one line tall and **4** wider than its words at each side: a press on the name is a press on the node, and the wash under the pointer lies under the dot and its name as one shape. The page's colour is drawn round its letters, so a link behind a title does not run through it.
- **A card is 24 tall**: the title's line with **4** above and below and **8** at its sides inside a hairline, corners **6**. Its fill is the theme's surface with the node's colour mixed in at **20%**, so the title keeps 4.5 to 1 on any colour in every theme.
- **A link is 1 wide** (or `linkWidth`: **1.5**, **2**), in the theme's strong border colour (3 to 1 on the page); a dashed one is **4** drawn and **4** not, at any width.
- **A link handle** (`linkHandles`) is a round **8** across in the accent with a hairline of the page round it, its middle on the node's edge (a small card's, a full card's; for a dot, the edge of its 24 wash), and covers no title. Under the pointer it grows to **12** over **120** ms and a ring beats **6** out from it, twice, a beat **1,200** ms; pressed, the text colour is laid over it at **24%**. Off the node a press counts within **12** of its middle, a 24 target; on the node only within **6**, where it is drawn, so a small card's own middle stays the card's. A full card's handles are drawn over the card. A link being drawn is dashed **4** and **4** in the accent and starts at the handle it was pulled from. With `onUnlink` a link answers within **8** of its line (**12** under a finger); under the pointer it is the muted text colour and **1** wider, pressed the text colour, and chosen the accent and **2** wider; the button at its middle is a round **24** with a cross of **8**. A link that arrives is drawn in over **240** ms and one that leaves fades over **160** ms.
- **The keyboard's ring** is 2 wide and 2 out, in the accent, round the node the keys are on; round a full card that is also selected it is **0** out, on the card's own edge. The map itself has none.
- **The map is 480 tall** if the app gives no `height`, never under **240**; with `surface="ground"` its corners are **12**, a Panel's.
- **The bar** is **8** from the map's bottom corner (or `controlsInset`: **16**, **24**; the key hints, the Loader and the wheel's hint move with it): small ghost Buttons **4** apart and **4** in from its hairline, corners **14** (a small Button's 10 and the 4), the slider **128** wide, the chevron between the steps of where the map is **16**. Under **480** of map there is no slider and no percent.
- **An island's name** is **24** tall, **8** over its topmost node, with round ends. The others fade over **240** ms, to **20%** when dimmed. Zooming out past **80%** of an island's Fit goes back out. The nodes with no link take a name the same way (`looseLabel`).
- **The Panel** is **240** wide at the most and **8** from its node.
- **A full card** is **240** wide and **320** tall at the most, with no frame from the map; **12** at once at the most, each **8** clear of the others.
- **A body** is **16** across for two nodes and grows with the root of its count to **28**; its number is **11**. Its grid is **24** wide at 100%, so 17 to 34 on the screen at any zoom. Pressed, it opens until its two nearest nodes are **16** apart, with **48** between its nodes and the map's edge, and they are marked for **1,600** ms (a pulse ring grows **12** over **600** ms).
- **Fit** keeps **16** (or `fitPadding`: **32**, **48**, **64**, or a number a side) and goes as close as **200%** with every node shown, and inside a group as close as the room allows, up to the closest zoom (**400%**, or `maxZoom`, **800%** at the most); a node that `openOn` brings to the middle travels for **280** ms (**420** soft, **520** as a spring, **240** to **600** by distance).
- **The levels** begin at **50%**, **150%** and **300%** and are left **8%** under. A node grows from one look to the next over **240** ms; a title under a dot fades over **160** ms.
- **The key hints** are **8** from the map's top corner at the end of the line, in the bar's look: each a key cap and a word **4** apart, the hints **12** apart. Fit keeps **16** clear of the row. The row is always one line: hints that do not fit the room are left out from the end, and the button that closes it stays. Under **480** of map, and on a touch screen, there is none.
- **A node's tooltip** waits **300** ms, a Tooltip's own wait, and sits over the middle of its node; over a card that carries link handles it begins **12** further out, clear of the top handle and its whole target. A handle's own tooltip begins outside the handle's whole target.
- **The aura** of a node in `glowIds` is the accent at **45%**, a blur of **16** round a shape **4** wider than the node's own, under the links and the nodes; it eases in and out over **160** ms.
- **The ball** a map opens from is a **third** of its shorter side across, never under **96**, its dots **0.4** of the way to the next and **32** at the most, the back ones at **35%** strength (or every dot **16**, **24** or **32** with `unravel.dot`; or each by its links, **4** to **64** by the root, with `unravel.dot` as `{ from, to }`, where a biggest dot over a **quarter** of the ball crowds it and none is wider than **half** of it). Its dots come in over **500** ms, each over **0.4** of that and growing from **0.4** of its size, the ball turning from its first frame; it goes on turning for **1,500** ms, its nodes leave over **600** ms and each travels for **900** ms.
- **The layout** makes a link about **72** long at 100% in a small map (longer in a crowded one), and stands nodes **1.5** times further apart across than down, because a title is wider than tall (as far apart across as down in a map taller than it is wide, so a phone held upright uses its height). Nodes with no path of links between them push each other **5** times as hard. The nodes with no link at all are one loose group: they push each other as the nodes of one island do and each is drawn to the group's middle, so they rest together beside the islands, none on another and none among the linked nodes; they take no island's name, and carry link handles as any node does. Each an island by itself, they would stand in a wide ring round the map and press the linked nodes together.
- **The motion**: at `pointer` 1 a node is moved **24** at the most, within **120** of the pointer, easing over **240** ms; the default is half that. At `drift` 1 the swell takes a node **16** from its place at the most, a wave **640** long passing in **24** seconds.

### Keys and Screen Readers
The map is a picture (`role="img"`) named by `label`, and the canvas inside it is hidden from screen readers. A drawing of dots has no order to read in and may hold thousands, so a tree, a grid or a list of 2,000 hidden buttons would give a screen reader something slower and worse than the list the app already has. A picture with a sentence that says what it shows and where the list is, is the honest name for it.

The keys are for a keyboard user who sees the map. It is one Tab stop, and Tab puts the keyboard on a node at once: the node it was last on, else the current node, else the one nearest the middle of what shows. That node has the ring, and the arrow keys move the ring to the nearest node that way; the map moves to keep it in view. The map itself has no ring, in any state: a ring round the whole map says only that the focus is somewhere in it, and the ring on the node says where, which is what a focus indicator is for. A press with a pointer draws no ring anywhere; the next key the map answers brings it back. Enter or Space opens the node (with `dragSelect="drag"` Space is the key held to move the map, and Enter alone opens), + and − zoom about it, 0 fits, F shows only the node the ring is on with what it links to and Shift F its whole island, and Escape closes the Panel, sends a tooltip away, lets go of what is selected, then steps back out a level at a time (from the full cards to the small ones, to 100%, to Fit) and at Fit is the page's; inside an island it first goes back to the island's Fit and then a step out. On a map with `linkHandles`, L starts a link from the node the ring is on, the arrow keys choose the other node (each is read out: "Link Cabinets to Tiles", or why it can't be), Enter links them and Escape cancels; with `onUnlink`, Shift L chooses that node's links one after the other ("Link from Cabinets to Tiles, 1 of 2") and Delete or Backspace asks for the chosen one to be removed. Escape lets go of a link being drawn, then of a chosen link, before anything else. A body of several nodes is one stop: Enter opens it where it is and puts the ring on its lead node, which is read out, and Escape goes back to where it was opened from. Each node the ring lands on is read out through a live line: its `label`, or its title (for a body what `clusterLabel` gives, "12 notes"), and, while every island is shown, the island it is in ("Cabinets, in Kitchen plan + 8"). When the keyboard has just come to the map the line also says what Enter does there, once and not at every arrow: "Enter opens it", "Enter shows only its group" with `enter="island"`, "Enter shows only its group and opens it" with `enter="open"`, "Enter shows them apart" on a body. `keysOnLabel` gives your own words for all of it, in your language and with your own nouns ("Cabinets, in Kitchen plan, 9 notes"). What is selected is read out the same way (`selectedLabel`, "3 selected"), whether a box, a Shift press or the app's own Select All changed it; the box and the Shift press have no keys, so they are never the only way to select. A node's tooltip is for the eye: it is hidden from screen readers, because the live line has already read the node's whole title, and what `nodeTip` adds belongs in the node's `label` too when it matters. The row of key hints is a list named `hintsLabel` ("Keys") that says in sight what `keysLabel` says to a screen reader; its close button is named `hintsDismissLabel`. When what is shown changes the live line says so (`focusLabel`: "Showing 5 of 19", "Showing all 19"). What the keys do is the map's description (`keysLabel`). The bar comes next in the Tab order: Show All and the island's name while only some nodes are shown, Pause, −, the slider (a real range input named `zoomLabel`, its value read as a percent; the arrow keys move it a tenth of a doubling), +, and Fit, each with a name. An island's name and the Focus control are drawn on the canvas for a pointer; F and Shift F are their keys, so neither is the only way.

A Panel opened with Enter takes the focus to its first control and is a dialog named by the node; Escape closes it and hands the focus back to the map, on the same node.

The full cards are real elements, so they are not inside the picture: they are a layer beside it, each a group named by its node. The map is still one Tab stop. Every card but the active one is `inert`, so after the map the Tab key meets the active card's own controls and then the map's buttons, never twelve cards' worth; the arrow keys, on the map, choose which card that is, and Escape inside a card hands the keys back to the map on that card's node. The live line reads each card the arrows reach.

A drift is motion that starts by itself and goes on, so a map with one has a Pause button beside the zoom; the ball a map opens from is over in three and a half seconds and plays once each time the map is shown. With `prefers-reduced-motion` nothing moves and nothing eases: there is no ball, no drift and no push, a zoom lands at once, and the map is drawn once, settled. A title on the page and on a tinted card keeps 4.5 to 1, and a link and a dot's ring 3 to 1, in every theme: `tools/contrast.mjs` checks them in the unit tests. Colour is never the only sign: the current node has a ring, a dashed link is dashed, and a faded node needs its reason said in the list or the Panel.

### When to Use It, and When Not
- **Use it for links, not for amounts.** How many, how much and how it changed are charts.
- **Always give the list too.** The map is for seeing the whole; the list is for reading, searching and screen readers.
- **Leave out what has no links**, or offer it behind a switch: a hundred loose dots say nothing and push the linked ones apart.
- **Say what solid and dashed mean** beside the map, in words.
- **Save the places.** A map that moves between visits has to be learned again each time.
- **Leave the drift off where people work.** Nothing moving by itself is the default for a reason: a map that is worked in all day should hold still, and a home page may have the swell.
- **Give a full card its own way to open the thing.** Close up, a press on a card chooses it; its own button opens it.
- **Do not put the only way to open a thing on the map.** A node is a small target and may have no title drawn.
- **Do not end a title with dots.** The map cuts a long title itself.
- **Answer `onLink` and `onUnlink` yourself.** The map asks and changes nothing, so a link shows only when the app hands it in; give the list the same two actions, since a handle is a small target.

### On a Phone
`@nurvus/native` has the map's rules and numbers, copied by machine as every part's are: the layout, the swell, the pointer's push, Fit, the zoom, the levels, the bodies, the ball, which node a press means, which titles are drawn, how a node grows from one look to the next (`nodeMapCardIn`, `nodeMapGrow`), the list of key hints (`nodeMapHints`), and `metrics.json`. Its props carry `selectedIds`, `nodeTip`, `hints`, `linkHandles`, `linkHandleLabel`, `glowIds`, `onLink`, `onUnlink` and a `fitPadding` a side as the web's do, with the rules for them (`nodeMapHandles`, `nodeMapHandleAt`, `nodeMapHandleHit`, `nodeMapHandlePulse`, `nodeMapCanLink`, `nodeMapLinkFar`, `nodeMapLinkChanges`, `nodeMapLinkReveal`, `nodeMapHintsFit`, `nodeMapFitPads`); a phone has no pointer to rest and no keys, so it shows no tooltip and no hints, and selects through the app's own select mode. It carries `unlinkLabel`, `linkHoverLook`, `looseLabel`, `focusKey` and `centerOnOpen` too, with their rules (`nodeMapMiddle`, `nodeMapLoose`, `nodeMapLinkMarch`, `nodeMapBoxTouches`, `nodeMapTitleBox`, `nodeMapPullIn`, `nodeMapLinkLong`): a finger has no hover, so on a phone the dashes and the tooltip are for a pointer that is plugged in. It has no `NodeMap` to draw them yet. A phone has no 2D canvas of its own, and drawing 2,000 moving dots with `react-native-svg`, the one drawing library the package asks for, is too slow to ship as the same part; the drawing needs Skia, which the package does not ask an app to install today. Until that is decided, a phone app shows the list, or draws the map itself from the same rules (`nodeMapLayout`, `nodeMapFit`, `nodeMapLevel`, `nodeMapClusters` and the rest are exported).
