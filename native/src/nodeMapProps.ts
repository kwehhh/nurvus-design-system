// The props a native NodeMap takes: the web's, by name. The rules and numbers are here already (shared/nodeMap.ts,
// copied by machine); the part that draws them is not, because it needs a drawing layer this package does not ask an
// app for yet (see the README, "NodeMap"). Kept here so an app that draws the map itself types it as the part will
// be typed, and so the native part, when it comes, changes nothing in the app.
import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import type { NodeMapDotSizes, NodeMapLink, NodeMapNode, NodeMapOpening, NodeMapPlaces, NodeMapUnravelTiming, NodeMapGlide, NodeMapHint, NodeMapSaidAt, NodeMapFitPadding, NodeMapLinkSaid } from './shared/nodeMap';

/** How a node is drawn: by the zoom ("auto": dots, dots with titles, small cards, the app's full cards), or always a dot or a small card. */
export type NodeMapNodeStyle = 'auto' | 'dot' | 'card';

export interface NodeMapProps {
  /** The things on the map. */
  nodes: NodeMapNode[];
  /** The lines between them: each from one node's id to another's, solid or dashed. */
  links?: NodeMapLink[];
  /** What the map is, as a sentence a screen reader hears in place of the drawing. */
  label: string;
  /** How a node is drawn: by the zoom ("auto", the default), or always "dot" or "card". */
  nodeStyle?: NodeMapNodeStyle;
  /** How far the nodes move by themselves, from 0 (the default: nothing moves by itself) to 1. */
  drift?: number;
  /** Nodes too near each other to tell apart are one body with their count. On if you leave it out. */
  clusters?: boolean;
  /** What a screen reader hears for a body of several nodes. */
  clusterLabel?: (count: number) => string;
  /** Where a pressed body opens: "place" (the default), the map zooms about the body where it is, so its nodes come apart under the pointer and what is round them stays where it was; "middle", its nodes are brought to the middle of the map. */
  clusterOpen?: 'place' | 'middle';
  /** How the nodes of a body just opened are marked, so the eye finds them: "wash" (the default), the hover wash for 1.6 s; "pulse", a ring in the accent that grows and fades over 0.6 s; "none". */
  clusterMark?: 'wash' | 'pulse' | 'none';
  /** A pressed body comes apart whole in one press ("whole", the default) or one step at a time, about twice the zoom a press, to the smaller bodies inside it ("double"). */
  clusterSteps?: 'whole' | 'double';
  /** The closest Fit and the first view go: 2 (200%) if you leave it out, so a map of a few nodes fills its room as small cards. 1 keeps it at 100% at the most. */
  fitMax?: number;
  /** What Fit keeps between the outermost thing drawn and the map's edge, in px (`nodeMapFitPad`). 16 if you leave it out; 32, 48 and 64 are the next steps of the spacing scale. Or a number a side, `{ top: 72, bottom: 72 }` (`nodeMapFitPads`), for a map with the app's own controls laid over an edge; a side left out keeps 16. */
  fitPadding?: NodeMapFitPadding;
  /** Links made by hand: the node being used carries round handles at the middle of its sides (`nodeMapHandles`: 8 across, its middle on the node's edge, a 24 target off the node and 12 on it, `nodeMapHandleHit`), and a drag from one to another node asks for a link. Nothing moves while it is dragged. Off if you leave it out. */
  linkHandles?: boolean;
  /** What a handle is called where it can be said (the web's tooltip on a handle under the pointer). A phone has no pointer to rest on one: it is the handle's accessible name there. "Drag to Link" if you leave it out. */
  linkHandleLabel?: string;
  /** The name of the round button that removes the chosen link, shown in its tooltip while the pointer rests on it, and at once when the link was chosen with the keys. "Remove Link" if you leave it out. */
  unlinkLabel?: string;
  /** How the link the pointer is on is drawn, on a map where links can be chosen (`onUnlink`). "solid" (the default): whole, 1 wider, in the muted text colour. "dashes": the same colour and width as dashes, 4 drawn and 4 not, that travel from its first node to its second, one dash and gap every 480 ms, so the link pointed at is told from its neighbours by its motion as well; with less motion asked for the dashes are drawn and do not travel. The chosen link stays whole, in the accent. */
  linkHoverLook?: 'solid' | 'dashes';
  /** The nodes (their ids) that carry a soft aura behind them, in the accent: the notes linked to the one a person is looking at, say. NODE_MAP.glow of blur round a shape NODE_MAP.glowOut wider than the node's own, at NODE_MAP.glowAlpha, easing in and out over NODE_MAP.glowFadeMs (at once with less motion). Nothing is laid out for it and no node moves. */
  glowIds?: string[] | null;
  /** Called with the two ids when the person asks for a link (never a node and itself, nor two that are linked: `nodeMapCanLink`). The map does not change `links`: hand it the new ones. */
  onLink?: (fromId: string, toId: string) => void;
  /** Given, a link can be chosen by a press within 12 of its line (`nodeMapLinkFar`, NODE_MAP.linkReachTouch) and removed with the round button at its middle: called with the link's two ids as you gave them. The map does not change `links`. */
  onUnlink?: (fromId: string, toId: string) => void;
  /** What a screen reader hears as a link is made or removed by hand (`nodeMapLinkSaid` gives the English one). */
  linkLabel?: (said: NodeMapLinkSaid) => string;
  /** What a drag with a mouse does beside moving the map. Left out, nothing: a drag moves the map. "shift": a drag with Shift held draws a box, and the nodes in it are selected. "drag": a drag from an empty spot draws the box, and the map is moved with Space held, the middle button, a drag that starts on a node, or two fingers. A finger always moves the map. */
  dragSelect?: false | 'shift' | 'drag';
  /** Called with the ids of the nodes a box has selected, each time that changes, and with none when a press on an empty spot or Escape lets go of them. */
  onSelection?: (ids: string[]) => void;
  /** What a screen reader hears when the selection changes: `(count) => \`${count} notes selected\``. "3 selected" if you leave it out. */
  selectedLabel?: (count: number) => string;
  /** The ids of the selected nodes, when your app keeps the selection (its own Select All, its own Clear): the map marks exactly these, at every zoom, and `onSelection` tells you what the person picked so you can hand it back. Left out, the map keeps its own. On a phone there is no Shift to hold: the app's own select mode hands the ids in. */
  selectedIds?: string[];
  /** A line for a node's tooltip, under its whole title when the map draws it cut short. A tooltip needs a pointer that rests or a keyboard: on a touch screen none is shown, and the line is yours to show in the node's Panel. */
  nodeTip?: (node: NodeMapNode) => string | undefined;
  /** A row of key hints on the map: `true` for the map's own list (`nodeMapHints` gives it), or your own. Shown only where there is a keyboard or a mouse: never on a touch screen. */
  hints?: boolean | NodeMapHint[];
  /** With `hints`, the row has a button that closes it: called when it is pressed. */
  onHintsDismiss?: () => void;
  /** The hint row's name for a screen reader. "Keys" if you leave it out. */
  hintsLabel?: string;
  /** The name of the button that closes the hints. "Hide Key Hints" if you leave it out. */
  hintsDismissLabel?: string;
  /** Which top corner the hints are in: "end" (the default) or "start". */
  hintsAlign?: 'start' | 'end';
  /** A node that is opened is brought to the middle of what shows: the room inside `fitPadding`, at the zoom the map is at, over 280 ms (at once when less motion is asked for). It opens at once and the view follows; a Panel stays on its node. With `openOn` "arrive" or "second" the node is brought there before it opens, one level closer, with or without this. Off if you leave it out. */
  centerOnOpen?: boolean;
  /** When a pressed node opens. "press" (the default): at once. "arrive": the map first brings it to the middle, one level closer, over 280 ms, and opens it when it is there (at once when less motion is asked for). "second": the first press only brings it there, and a second press on it, or Enter, opens it. */
  openOn?: 'press' | 'arrive' | 'second';
  /** A map that places its own nodes opens from a ball of them, once. On if you leave it out; an object gives its timing in ms, and `dot` the size of every dot on the ball (a number) or of each by its node's links (`{ from: 4, to: 64 }`, `nodeMapBallDotBy`). */
  unravel?: boolean | 'always' | NodeMapUnravelTiming;
  /** The ball plays again each time this changes: give it a number you add to when the map's tab is shown again. Nothing with less motion asked for. */
  unravelKey?: string | number;
  /** Show only these nodes (their ids) and the links among them; null shows every node. Leave it out and the map keeps this itself. `nodeMapIsland(links, id)` and `nodeMapNeighbours(links, id)` give the ids to hand it. */
  focus?: string[] | null;
  /** Called when the person asks for only some nodes ("island", "node"), or for every node again (null, "all"). */
  onFocusChange?: (ids: string[] | null, why: 'island' | 'node' | 'all' | 'zoom') => void;
  /** A press (or Enter) on a node while every island is shown goes into its island first: the others fade away and the view fits the island. "open": the node then opens as `openOn` says. "island": it only goes in, and the next press opens. Left out, a press opens as before, and an island is entered only by its name, the keys or your own `focus`. Inside, zooming out a notch past the island's Fit, Escape, or the bar's Show All goes back out. */
  enter?: 'open' | 'island';
  /** Zooming in past the small cards' level (150%) goes into the island in the middle of the view; the view stays where the zoom has it. Off if you leave it out. */
  enterOnZoom?: boolean;
  /** How the view glides when the map itself moves it (to a pressed node, into a body or an island, and back): "out", quick off the mark, as it was (if you leave it out); "soft", an ease in and out over 420 ms; "spring", a critically damped spring over 520 ms; "distance", the soft curve over 240 to 600 ms by how far it goes. All but "out" zoom and move on one path. */
  glide?: NodeMapGlide;
  /** What becomes of the other nodes while only some are shown: "hide" (the default), they fade away; "dim", they stay at a fifth of their strength, with no title, and cannot be pressed. */
  focusOthers?: 'hide' | 'dim';
  /** A name for the nodes with no link, drawn over that group as an island's name is over its island ("Unlinked"); a press on it shows only them, as a press on an island's name shows only that island, and Shift F on one of them does the same. Shown while every node is shown and at least one node has a link. It needs no `islandLabels`. None if you leave it out. */
  looseLabel?: string;
  /** Change it (a number you add to) to ease the view to Fit for what is shown, whether `focus` has changed or not: for a control of your own that shows a group, pressed again while that group is already the one shown. The map's own ways of asking for a group (an island's name, the Focus control, F) do this by themselves. */
  focusKey?: string | number;
  /** Each island of two nodes or more carries its name over it; a press on the name shows only that island. Off if you leave it out. */
  islandLabels?: boolean;
  /** An island's name, from its hub (the node with the most links) and how many nodes it holds. "Trip ideas + 2" if you leave it out. */
  islandLabel?: (hub: NodeMapNode, count: number) => string;
  /** The node being used carries a small control beside it that shows only it and the nodes linked straight to it. Off if you leave it out. */
  focusControl?: boolean;
  /** That control's word. "Focus" if you leave it out. */
  focusControlLabel?: string;
  /** The button that shows every node again, in the map's controls while only some are shown. "Show All" if you leave it out. */
  showAllLabel?: string;
  /** What a screen reader hears when what is shown changes. "Showing 4 of 22", and "Showing all 22", if you leave it out. */
  focusLabel?: (shown: number, all: number) => string;
  /** What a screen reader hears when the keyboard lands on a node (`nodeMapSaid` gives the English one). */
  keysOnLabel?: (at: NodeMapSaidAt) => string;
  /** The zoom slider and the percent between − and +. On if you leave it out; a map under 480 wide draws neither. */
  zoomSlider?: boolean;
  /** The slider's name for a screen reader. "Zoom" if you leave it out. */
  zoomLabel?: string;
  /** Where the bar is at the map's foot: its corner at the end of the line ("end", the default) or the middle ("center"). */
  controlsAlign?: 'end' | 'center';
  /** How far everything the map floats over its drawing (the key hints, the bar, the Loader) is from the map's edge, in px (`nodeMapControlsInset`). 8 if you leave it out; 16 lines them up with a screen's own margin, and 24 is the next step of the spacing scale. */
  controlsInset?: number;
  /** The closest the map zooms (`nodeMapMaxZoom`): 4 (400%) if you leave it out, 8 at the most. Inside a group Fit goes as close as the room allows up to this. */
  maxZoom?: number;
  /** How wide the links are drawn, in px (`nodeMapLinkWidth`): 1 if you leave it out; 1.5 and 2 are the next. */
  linkWidth?: number;
  /** The bar says where the map is while only some nodes are shown (Show All, the island, what is shown). On if you leave it out; `false` leaves it out, for a screen that shows its own trail: the bar is then one width in every state. */
  trail?: boolean;
  /** What the map is drawn on. "none" (the default): nothing of its own. "ground": the page's colour with a Panel's corners. */
  surface?: 'none' | 'ground';
  /** A dot grows with how many links its node has: 4 to 24 at 16 links, by the root. On if you leave it out; an object gives the sizes; false makes every dot 8. */
  sizeByLinks?: boolean | NodeMapDotSizes;
  /** Your own full card for a node, from 300% zoom. `active`: it is the one being used. `selected`: it is in the selection, and your card marks itself (the map draws no mark on it). A node grows into it from its small card over NODE_MAP.levelMorphMs (nodeMapGrow gives each one's strength on the way). */
  renderNode?: (node: NodeMapNode, state: { active: boolean; selected: boolean }) => ReactNode;
  /** Places the app saved (from onPlacesChange), by node id: only the other nodes are placed. */
  places?: NodeMapPlaces;
  /** Called with every node's place once new nodes have settled. */
  onPlacesChange?: (places: NodeMapPlaces) => void;
  /** Called with a node's id when it is opened, and with where it is drawn then: `rect` (in the window, as getBoundingClientRect gives: its full card, its small card, or the square round its dot) and `by` ("pointer" or "key"), so a window can grow out of the node. */
  onOpen?: (id: string, at: NodeMapOpening) => void;
  /** What a pressed node's small Panel holds, under the node's title. */
  panel?: (node: NodeMapNode, close: () => void) => ReactNode;
  /** What is drawn when there are no nodes: the app's EmptyState. */
  empty?: ReactNode;
  /** How tall the map is, in px. 480 if you leave it out; never under 240. */
  height?: number;
  /** The seed of the start places. */
  seed?: number;
  /** The name of the button that shows every node. "Fit" if you leave it out. */
  fitLabel?: string;
  /** The name of the button that zooms in. */
  zoomInLabel?: string;
  /** The name of the button that zooms out. */
  zoomOutLabel?: string;
  /** The button that stops the drift. */
  pauseLabel?: string;
  /** The same button once the drift is stopped. */
  playLabel?: string;
  /** What the Loader says while a big map settles. */
  settlingLabel?: string;
  /** React Native styles, where the web has className. */
  style?: StyleProp<ViewStyle>;
}
