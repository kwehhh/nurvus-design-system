<!-- lede: A map of things joined by lines, that drifts gently and answers the pointer. -->

Use it to show how things an app holds are linked: the notes linked to one another (WordMe.sh's Mesh), the people in a team, the pages of a site. Each thing is a node, a dot with its title or a small card, and each link is a line. It is a picture of the whole, for finding a way round; it is not a chart of numbers ([LineChart](#/Components/LineChart), [RadarChart](#/Components/RadarChart)) and not a [WorldMap](#/Components/WorldMap), which is places on the earth. A screen reader hears it as a picture with your sentence, so it always comes with a real list of the same things: see Pair It with a List.

### A Map of Linked Things
`nodes` are the things and `links` the lines, each from one node's `id` to another's. The map places them itself: linked nodes come to rest near one another, and nothing sits on anything else. A link is solid, or dashed with `style: 'dashed'`, and the app says what each means. `color` gives a node the app's own colour, `current` rings the one that is open now, and `faded` draws one that is on its way out. A press on a node calls `onOpen` with its id.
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

### Dots or Small Cards
`nodeStyle="card"` draws each node as its title in a small card, tinted with the node's colour: the title is what is pressed, and a map of a few dozen reads like a board of notes. Dots, the default, take less room, so more of a big map fits. Either way a title wider than 160 is cut by the map, and a node with no room for its title is drawn as a dot.
```jsx
import { NodeMap } from '@nurvus/ui';

<NodeMap
  nodeStyle="card"
  label="Map of 8 notes and 8 links. The list under it shows the same notes."
  height={ 360 }
  wheelNeedsKey
  nodes={ [
    { id: 'trip', title: 'Trip ideas', color: '#FFD02D', current: true },
    { id: 'lake', title: 'By the lake', color: '#008CFF' },
    { id: 'packing', title: 'Packing list', color: '#FFD02D' },
    { id: 'flight', title: 'Flight details' },
    { id: 'hotel', title: 'Hotel', color: '#00BF6E' },
    { id: 'budget', title: 'Budget', faded: true },
    { id: 'landlord', title: 'Things to ask the landlord before signing', color: '#FF3C78' },
    { id: 'keys', title: 'Keys', color: '#8A4DFF' },
  ] }
  links={ [
    { from: 'trip', to: 'lake' }, { from: 'trip', to: 'packing' }, { from: 'trip', to: 'flight' }, { from: 'trip', to: 'hotel' },
    { from: 'hotel', to: 'budget', style: 'dashed' }, { from: 'landlord', to: 'keys' }, { from: 'keys', to: 'hotel', style: 'dashed' }, { from: 'packing', to: 'flight', style: 'dashed' },
  ] }
  onOpen={ (id) => console.log('open', id) }
/>
```

### How Much It Moves
The nodes drift: each wanders slowly round its place, on its own path, and the lines follow. `drift` says how far, from 0 (still) to 1; calm, the default, is 0.25, a node never more than 6 from its place. `pointer` says how far the nodes near a mouse move away from it, from 0 to 1; calm is 6 at the most, for a node half way out of the 120 round the pointer, and nothing for the node under it, so what is pointed at holds still to be pressed. `NODE_MAP_MOTION` names three settings: calm, medium and lively.

The drift has a Pause button, and stops by itself while the tab is hidden or the map is off the screen. With less motion asked for nothing moves: the map is one still picture, drawn settled, and the Pause button is not drawn. Under a finger there is no pointer to answer, only the drift.
```jsx
import React from 'react';
import { Layout, NodeMap, NODE_MAP_MOTION, SegmentedControl } from '@nurvus/ui';

const NODES = Array.from({ length: 16 }, (_, i) => ({ id: `n${i}`, title: `Note ${i + 1}`, color: ['#FFD02D', '#008CFF', '#00BF6E', '#FF3C78'][i % 4] }));
const LINKS = NODES.slice(1).map((node, i) => ({ from: node.id, to: NODES[Math.floor(i / 2)].id, style: i % 3 === 2 ? 'dashed' : 'solid' }));

const Moving = () => {
  const [motion, setMotion] = React.useState('calm');
  return (
    <Layout display="flex" flexDirection="column" itemSpacing={ 8 }>
      <SegmentedControl
        aria-label="How much it moves"
        value={ motion }
        onChange={ setMotion }
        options={ [{ value: 'still', label: 'Still' }, { value: 'calm', label: 'Calm' }, { value: 'medium', label: 'Medium' }, { value: 'lively', label: 'Lively' }] }
      />
      <NodeMap
        label="Map of 16 notes and 15 links. The setting above changes how much it moves."
        height={ 360 }
        wheelNeedsKey
        nodes={ NODES }
        links={ LINKS }
        drift={ motion === 'still' ? 0 : NODE_MAP_MOTION[motion].drift }
        pointer={ motion === 'still' ? 0 : NODE_MAP_MOTION[motion].pointer }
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
  value: 'calm',
  options: [{ value: 'still', label: 'Still' }, { value: 'calm', label: 'Calm' }, { value: 'medium', label: 'Medium' }, { value: 'lively', label: 'Lively' }],
  onChange: (motion) => {
    picker = picker.update({ value: motion });
    map.update({ drift: motion === 'still' ? 0 : NODE_MAP_MOTION[motion].drift, pointer: motion === 'still' ? 0 : NODE_MAP_MOTION[motion].pointer });
  },
});

document.getElementById('app').append(Layout({
  display: 'flex',
  flexDirection: 'column',
  itemSpacing: 8,
  children: [picker, map],
}));
```

### Many Nodes
The map lays itself out with its own sums, in slices of 8 ms at the most, so the page is never held: 50 nodes are placed before the first frame, 500 settle within a second, and 2,000 within two. It draws on one canvas, only what is on the stage, and nothing at all while the map is still.

Not every title is drawn on a big map. Up to 60 nodes each has its title; over that, 60 at the most, and 40 over 500 nodes: the current node first, then those with the most links, and never one over another. The node under the pointer and the one the keyboard is on always say their title. Zoomed out under 50% a map of more than 60 nodes is dots alone. A [Loader](#/Components/Loader) shows only when settling passes 200 ms.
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
A map that is laid out again on every visit puts things somewhere new each time, and what was learned of it is lost. `onPlacesChange` is called with every node's place once new nodes have settled: save it on the device, and hand it back as `places`. Nodes with a place are drawn there at once and never moved; only new nodes are placed, beside what they are linked to. The places are the map's own measure, px at 100%, so they hold at any size and zoom.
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

### Moving, Zooming and Fit
Drag the map to move it, with a mouse or a finger. The wheel zooms about the pointer, and two fingers zoom about their middle, from 10% to 400%; the − and + buttons and keys go 1.5 times further or closer. Fit shows every node again, with 24 round them (16 in a map under 640 wide), and never closer than 100%. A map that has not been moved keeps itself fitted as its box changes size.

In a page that scrolls, `wheelNeedsKey` leaves a plain wheel to the page: the map then zooms with ⌘ or Alt and the wheel, or a pinch. A map that is the whole page takes the wheel itself. Under a finger the map takes the drag, so a page with a map taller than the window needs room beside or under it to scroll the page by.

### Its Sizes
The numbers are in `metrics.json` (`@nurvus/ui/metrics/node-map.json`), the one copy the stylesheet, the canvas, Respawn and React Native read.

- **A dot is 8** across, the current node's **12**, with a ring 2 wide in the text colour round it. A press counts within **12** of a dot's middle with a mouse and **22** under a finger, so a dot is a 44 target.
- **A title is 12 on a 16 line** at 600, **4** under its dot, cut at **160** wide. The page's colour is drawn round its letters, so a link behind a title does not run through it.
- **A card is 24 tall**: the title's line with **4** above and below and **8** at its sides inside a hairline, corners **6**. Its fill is the theme's surface with the node's colour mixed in at **20%**, so the title keeps 4.5 to 1 on any colour in every theme.
- **A link is 1 wide**, in the theme's strong border colour (3 to 1 on the page); a dashed one is **4** drawn and **4** not.
- **The keyboard's ring** is 2 wide and 2 out, in the accent.
- **The map is 480 tall** if the app gives no `height`, never under **240**, with corners **12**, a Panel's.
- **The buttons** are small outline Buttons, **8** from the map's bottom corner and **4** apart.
- **The Panel** is **240** wide at the most and **8** from its node.
- **The layout** makes a link about **72** long at 100% in a small map (longer in a crowded one), and stands nodes **1.5** times further apart across than down, because a title is wider than tall (as far apart across as down in a map taller than it is wide, so a phone held upright uses its height).
- **The motion**: at `drift` 1 a node goes **24** from its place at the most, round in about **12** seconds; at `pointer` 1 a node is moved **24** at the most, within **120** of the pointer, easing over **180** ms. Calm is a quarter of each, medium a half.

### Keys and Screen Readers
The map is a picture (`role="img"`) named by `label`, and the canvas inside it is hidden from screen readers. A drawing of dots has no order to read in and may hold thousands, so a tree, a grid or a list of 2,000 hidden buttons would give a screen reader something slower and worse than the list the app already has. A picture with a sentence that says what it shows and where the list is, is the honest name for it.

The keys are for a keyboard user who sees the map. It is one Tab stop: the arrow keys move a ring to the nearest node that way, starting from the current node or the one nearest the middle, and the map moves to keep it in view. Enter or Space opens the node, + and − zoom about it, 0 fits, and Escape closes the Panel. Each node the ring lands on is read out through a live line: its `label`, or its title. What the keys do is the map's description (`keysLabel`). The Pause, zoom and Fit buttons come next in the Tab order, each a real button with a name.

A Panel opened with Enter takes the focus to its first control and is a dialog named by the node; Escape closes it and hands the focus back to the map, on the same node.

The drift is motion that starts by itself and goes on, so it has a Pause button beside the zoom, and with `prefers-reduced-motion` nothing moves and nothing eases: the map is drawn once, settled. A title on the page and on a tinted card keeps 4.5 to 1, and a link and a dot's ring 3 to 1, in every theme: `tools/contrast.mjs` checks them in the unit tests. Colour is never the only sign: the current node has a ring, a dashed link is dashed, and a faded node needs its reason said in the list or the Panel.

### When to Use It, and When Not
- **Use it for links, not for amounts.** How many, how much and how it changed are charts.
- **Always give the list too.** The map is for seeing the whole; the list is for reading, searching and screen readers.
- **Leave out what has no links**, or offer it behind a switch: a hundred loose dots say nothing and push the linked ones apart.
- **Say what solid and dashed mean** beside the map, in words.
- **Save the places.** A map that moves between visits has to be learned again each time.
- **Keep it calm.** Calm is the default for a reason: a map that is worked in all day should move less than a home page.
- **Do not put the only way to open a thing on the map.** A node is a small target and may have no title drawn.
- **Do not end a title with dots.** The map cuts a long title itself.

### On a Phone
`@nurvus/native` has the map's rules and numbers, copied by machine as every part's are: the layout, the drift, Fit, the zoom, which node a press means, which titles are drawn, and `metrics.json`. It has no `NodeMap` to draw them yet. A phone has no 2D canvas of its own, and drawing 2,000 moving dots with `react-native-svg`, the one drawing library the package asks for, is too slow to ship as the same part; the drawing needs Skia, which the package does not ask an app to install today. Until that is decided, a phone app shows the list, or draws the map itself from the same rules (`nodeMapLayout`, `nodeMapFit`, `nodeMapDrift` and the rest are exported).
