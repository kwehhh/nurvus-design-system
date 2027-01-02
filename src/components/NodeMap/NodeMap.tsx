import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Button from '../Button/Button';
import Icon from '../Icon/Icon';
import Kbd from '../Kbd/Kbd';
import Loader from '../Loader/Loader';
import Panel from '../Panel/Panel';
import Slider from '../Slider/Slider';
import Tooltip from '../Tooltip/Tooltip';
import { newFieldId } from '../../fieldId';
import { FLOATS, placeFloat, followFloat } from '../../float';
import { NODE_MAP, NODE_MAP_MOTION, NODE_MAP_LIMITS, nodeMapPercent, nodeMapSliderAt, nodeMapSliderRange, nodeMapSliderScale, nodeMapWhere, nodeMapHints, nodeMapSaid, nodeMapControlsInset, nodeMapLinkSaid, nodeMapLinkKeys } from '../../nodeMap';
import type { NodeMapGlide, NodeMapHint, NodeMapSaidAt, NodeMapFitPadding, NodeMapLinkSaid } from '../../nodeMap';
import type { NodeMapLink, NodeMapNode, NodeMapOpening, NodeMapPlaces } from '../../nodeMap';
import { nodeMapStage } from '../../nodeMapStage';
import type { NodeMapNodeStyle, NodeMapStage, NodeMapStageProps, NodeMapTip } from '../../nodeMapStage';
import { nodeMapHintsRow } from '../../nodeMapHintsRow';
import './NodeMap.scss';

export type { NodeMapNode, NodeMapLink, NodeMapPlaces, NodeMapPlace, NodeMapMotionName } from '../../nodeMap';
export type { NodeMapNodeStyle } from '../../nodeMapStage';
export type { NodeMapDotSizes, NodeMapBallDots, NodeMapUnravelTiming, NodeMapOpening, NodeMapRect, NodeMapHint, NodeMapFitPadding, NodeMapLinkSaid } from '../../nodeMap';
import type { NodeMapDotSizes, NodeMapUnravelTiming } from '../../nodeMap';

export interface NodeMapProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The things on the map. */
  nodes: NodeMapNode[];
  /** The lines between them: each from one node's id to another's, solid or dashed. */
  links?: NodeMapLink[];
  /** What the map is, as a sentence a screen reader hears in place of the drawing: "Map of 34 notes and 51 links. The List shows the same notes." */
  label: string;
  /** How a node is drawn. "auto" (the default) goes by the zoom: dots far out, dots with their titles from 50%, small cards from 150%, and from 300% your own full cards if you give `renderNode`. "dot" and "card" keep one look at every zoom. */
  nodeStyle?: NodeMapNodeStyle;
  /** How far the nodes move by themselves, from 0 (the default: nothing moves by itself) to 1. `NODE_MAP_MOTION.ocean` is the slow swell, 8 at the most. With a drift the map shows a Pause button. */
  drift?: number;
  /** How far the nodes near a mouse ease away from it, from 0 (not at all) to 1: 0.5 if you leave it out, 12 at the most. Under 0 they lean towards it. A finger does not hover, so a phone has none. */
  pointer?: number;
  /** Nodes too near each other to tell apart at a zoom are drawn as one body with their count; zooming in opens it, and a press on it brings its nodes to the middle, apart. On if you leave it out. */
  clusters?: boolean;
  /** What a screen reader hears for a body of several nodes: `(count) => \`${count} notes\``. "12 items" if you leave it out. */
  clusterLabel?: (count: number) => string;
  /** Where a pressed body opens: "place" (the default), the map zooms about the body where it is, so its nodes come apart under the pointer and what is round them stays where it was; "middle", its nodes are brought to the middle of the map. */
  clusterOpen?: 'place' | 'middle';
  /** How the nodes of a body just opened are marked, so the eye finds them: "wash" (the default), the hover wash for 1.6 s; "pulse", a ring in the accent that grows and fades over 0.6 s; "none". */
  clusterMark?: 'wash' | 'pulse' | 'none';
  /** A pressed body comes apart whole in one press ("whole", the default) or one step at a time, about twice the zoom a press, to the smaller bodies inside it ("double"). */
  clusterSteps?: 'whole' | 'double';
  /** The closest Fit and the first view go with every node shown: 2 (200%) if you leave it out, so a map of a few nodes fills its room as small cards. 1 keeps it at 100% at the most. Inside a group Fit is not held by this: it goes as close as the room allows, up to `maxZoom`. */
  fitMax?: number;
  /** The closest the map zooms: 4 (400%) if you leave it out, and as far as 8 (800%), for a map whose full cards need more room between them than 400% gives. The slider, the + button and key, the wheel and a pinch all stop there. Inside a group Fit goes as close as the room allows up to this, so a group of two fills the map. */
  maxZoom?: number;
  /** How wide the links are drawn, in px: 1 if you leave it out; 1.5 and 2 for a map where the links should carry as far as the nodes do (on a busy ground, or seen from further away). A dashed link keeps its dashes. */
  linkWidth?: number;
  /** What Fit keeps between the outermost thing drawn and the map's edge, in px: the first view, Fit, an island's Fit and the 0 key. 16 if you leave it out; 32, 48 and 64 are the next steps of the spacing scale, for a map that should sit further in from its box. Never more than a quarter of the map's shorter side. Or a number a side, `{ top: 72, bottom: 72 }`, for a map with your own controls laid over an edge (a row of buttons at its top, a bar at its foot): Fit keeps everything drawn, an island's name too, that far from that edge and 16 from a side you leave out; a side is never more than a quarter of the map along it. */
  fitPadding?: NodeMapFitPadding;
  /** Links made by hand. The node under the pointer, the one the keys are on and a lone selected one carry small round handles on the middle of their sides, half on the node and half off (a dot: left and right; a card: all four), 8 across, 12 under the pointer, with a 24 target off the node. The line starts at the handle, and the handle says what it is for in a tooltip (`linkHandleLabel`). A drag from a handle draws a dashed line in the accent to the pointer, the node it would join is ringed, and letting go on that node calls `onLink`; on an empty spot, on the node it started from or on one already linked to it, or with Escape, nothing is called. The map does not move and no node moves while it is dragged. A drag is never the only way: a press on a handle, then a press on the other node; or from the keyboard, L on the node the keys are on, the arrow keys to the other node, Enter. Off if you leave it out. */
  linkHandles?: boolean;
  /** What a link handle's tooltip says while the pointer rests on it. "Drag to Link" if you leave it out. */
  linkHandleLabel?: string;
  /** The name of the round button that removes the chosen link, shown in its tooltip while the pointer rests on it, and at once when the link was chosen with the keys. "Remove Link" if you leave it out. */
  unlinkLabel?: string;
  /** How the link the pointer is on is drawn, on a map where links can be chosen (`onUnlink`). "solid" (the default): whole, 1 wider, in the muted text colour. "dashes": the same colour and width as dashes, 4 drawn and 4 not, that travel from its first node to its second, one dash and gap every 480 ms, so the link pointed at is told from its neighbours by its motion as well; with less motion asked for the dashes are drawn and do not travel. The chosen link stays whole, in the accent. */
  linkHoverLook?: 'solid' | 'dashes';
  /** The nodes (their ids) that carry a soft aura behind them, in the accent, whatever they are drawn as (a dot, a small card, your full card, the body they are in): to show which nodes something on your page is about, while the pointer is on it. It eases in and out over 160 ms (at once when less motion is asked for); nothing is laid out and nothing moves. None if you leave it out. */
  glowIds?: string[] | null;
  /** Called with the two ids when the person asks for a link, from the node it was drawn from to the one it ended on. The map does not change `links`: hand it the new ones. */
  onLink?: (fromId: string, toId: string) => void;
  /** Given, a link can be chosen and removed by hand: it answers the pointer within 8 of its line (12 under a finger) and is drawn 1 wider in the muted text colour under it (pressed, in the text colour); a press chooses it (2 wider, in the accent) and shows a round button at its middle, and that button, Delete or Backspace calls this with the link's two ids as you gave them. From the keyboard, Shift L chooses the links of the node the keys are on, one after the other. The map does not change `links`: hand it the new ones. */
  onUnlink?: (fromId: string, toId: string) => void;
  /** What a screen reader hears as a link is made or removed by hand: it is given what happened (`what`: "from", "to", "linked", "same", "already", "cancelled", "picked", "unlinked", "none"), the two nodes' names, and for a link the keys chose which of its node's links it is (`at` of `count`). In English if you leave it out (`nodeMapLinkSaid`). */
  linkLabel?: (said: NodeMapLinkSaid) => string;
  /** What a drag with a mouse does beside moving the map. Left out, nothing: a drag moves the map. "shift": a drag with Shift held draws a box, and the nodes in it are selected. "drag": a drag from an empty spot draws the box, and the map is moved with Space held, the middle button, a drag that starts on a node, or two fingers. A finger always moves the map. */
  dragSelect?: false | 'shift' | 'drag';
  /** Called with the ids of the nodes a box has selected, each time that changes, and with none when a press on an empty spot or Escape lets go of them. */
  onSelection?: (ids: string[]) => void;
  /** What a screen reader hears when the selection changes: `(count) => \`${count} notes selected\``. "3 selected" if you leave it out. */
  selectedLabel?: (count: number) => string;
  /** The ids of the selected nodes, when your app keeps the selection (its own Select All, its own Clear): the map marks exactly these, at every zoom, and `onSelection` tells you what the person picked so you can hand it back. Left out, the map keeps its own. */
  selectedIds?: string[];
  /** A line for a node's tooltip, under its whole title when the map draws it cut short: "3 links · edited today". The tooltip shows when the pointer rests on a node or the keys are on it; a body's says how many it holds. Nothing: no line. */
  nodeTip?: (node: NodeMapNode) => string | undefined;
  /** A row of key hints in the map's top corner: what a drag, the wheel and the keys do with the props it has. `true` for the map's own list (in English: `nodeMapHints` gives it), or your own list. Always one line: hints that do not fit are left out from the end, and the button that closes the row stays. Not on a touch screen, nor on a map under 480 wide. Fit leaves it clear. */
  hints?: boolean | NodeMapHint[];
  /** With `hints`, the row has a button that closes it: called when it is pressed. Keep the answer and pass `hints={ false }`. */
  onHintsDismiss?: () => void;
  /** The hint row's name for a screen reader. "Keys" if you leave it out. */
  hintsLabel?: string;
  /** The name of the button that closes the hints. "Hide Key Hints" if you leave it out. */
  hintsDismissLabel?: string;
  /** Which top corner the hints are in. "end" (the default): the end of the line, top right in English, away from the Loader a big map shows at the start while it settles. "start": the start of the line, and the Loader goes to the end. */
  hintsAlign?: 'start' | 'end';
  /** When a pressed node opens. "press" (the default): at once. "arrive": the map first brings it to the middle, one level closer, over 280 ms, and opens it when it is there (at once when less motion is asked for). "second": the first press only brings it there, and a second press on it, or Enter, opens it. */
  openOn?: 'press' | 'arrive' | 'second';
  /** A node that is opened is brought to the middle of what shows: the room inside `fitPadding`, at the zoom the map is at, over 280 ms (at once when less motion is asked for). It opens at once and the view follows; a Panel stays on its node. With `openOn` "arrive" or "second" the node is brought there before it opens, one level closer, with or without this. Off if you leave it out. */
  centerOnOpen?: boolean;
  /** A map that places its own nodes opens from a ball of them, once: its dots come in one after another over 0.5 s on a ball that is already turning, it goes on turning for 1.5 s, then the nodes leave in turn and travel to their places, all there after 3.5 s. On if you leave it out; `{ reveal, hold, stagger, travel }` (ms) gives your own timing, and `{ dot: 24 }` makes every dot on the ball that wide (16, 24 and 32 keep to the spacing scale; left out, a dot follows how many there are, 32 at the most). `{ dot: { from: 4, to: 64 } }` sizes each dot by its node's links instead, by the root as `sizeByLinks` does: `from` with none, `to` for the most linked node on the map (or at `links` links, when you give it), the smaller dots drawn over the bigger; a `to` over about a quarter of the ball's width crowds it. Never with saved `places` for every node, and never with less motion asked for. */
  unravel?: boolean | 'always' | NodeMapUnravelTiming;
  /** The ball plays again each time this changes: give it a number you add to when the map's tab is shown again. Nothing with less motion asked for. */
  unravelKey?: string | number;
  /** Show only these nodes (their ids) and the links among them; null shows every node. Leave it out and the map keeps this itself (an island's name, the Focus control, F and Escape change it). `nodeMapIsland(links, id)` and `nodeMapNeighbours(links, id)` give the ids to hand it. */
  focus?: string[] | null;
  /** Change it (a number you add to) to ease the view to Fit for what is shown, whether `focus` has changed or not: for a control of your own that shows a group, pressed again while that group is already the one shown. The map's own ways of asking for a group (an island's name, the Focus control, F) do this by themselves. */
  focusKey?: string | number;
  /** Called when the person asks for only some nodes ("island", "node"), or for every node again (null, "all": the Show All button or Escape). */
  onFocusChange?: (ids: string[] | null, why: 'island' | 'node' | 'all' | 'zoom') => void;
  /** A press (or Enter) on a node while every island is shown goes into its island first: the others fade away and the view fits the island. "open": the node then opens as `openOn` says. "island": it only goes in, and the next press opens. Left out, a press opens as before, and an island is entered only by its name, the keys or your own `focus`. Inside, zooming out a notch past the island's Fit, Escape, or the bar's Show All goes back out. */
  enter?: 'open' | 'island';
  /** Zooming in past the small cards' level (150%) goes into the island in the middle of the view; the view stays where the zoom has it. Off if you leave it out. */
  enterOnZoom?: boolean;
  /** How the view glides when the map itself moves it (to a pressed node, into a body or an island, and back): "out", quick off the mark, as it was (if you leave it out); "soft", an ease in and out over 420 ms; "spring", a critically damped spring over 520 ms; "distance", the soft curve over 240 to 600 ms by how far it goes. All but "out" zoom and move on one path. */
  glide?: NodeMapGlide;
  /** What becomes of the other nodes while only some are shown: "hide" (the default), they fade away; "dim", they stay at a fifth of their strength, with no title, and cannot be pressed. */
  focusOthers?: 'hide' | 'dim';
  /** Each island (nodes with a path of links between them) of two nodes or more carries its name over it; a press on the name shows only that island. Off if you leave it out. */
  islandLabels?: boolean;
  /** An island's name, from its hub (the node with the most links) and how many nodes it holds: `(hub, count) => `${hub.title}, ${count} notes``. "Trip ideas + 2" if you leave it out. */
  islandLabel?: (hub: NodeMapNode, count: number) => string;
  /** A name for the nodes with no link, drawn over that group as an island's name is over its island ("Unlinked"); a press on it shows only them, as a press on an island's name shows only that island, and Shift F on one of them does the same. Shown while every node is shown and at least one node has a link. It needs no `islandLabels`. None if you leave it out. */
  looseLabel?: string;
  /** The node under the pointer, and the one the keys are on, carries a small control beside it that shows only it and the nodes linked straight to it. Off if you leave it out; F does the same from the keyboard either way. */
  focusControl?: boolean;
  /** That control's word. "Focus" if you leave it out. */
  focusControlLabel?: string;
  /** The button that shows every node again, in the map's controls while only some are shown. "Show All" if you leave it out. */
  showAllLabel?: string;
  /** What a screen reader hears when what is shown changes: `(shown, all) => `${shown} of ${all} notes``. "Showing 4 of 22", and "Showing all 22", if you leave it out. */
  focusLabel?: (shown: number, all: number) => string;
  /** What a screen reader hears when the keyboard lands on a node. It is given the node's name (`title`: its `label` or title, or a body's count from `clusterLabel`), its island's name and size while every island is shown (`island`, `count`), whether the keyboard has just come to the map (`first`) and what Enter does there (`enter`: "open", "island", "both" or "body"). If you leave it out: "Cabinets, in Kitchen plan + 8", and on coming to the map what Enter does too ("Enter opens it"), in English (`nodeMapSaid`). */
  keysOnLabel?: (at: NodeMapSaidAt) => string;
  /** The zoom slider and the percent between − and +, as ImageViewer's. On if you leave it out; a map under 480 wide draws neither. */
  zoomSlider?: boolean;
  /** The slider's name for a screen reader. "Zoom" if you leave it out. */
  zoomLabel?: string;
  /** Where the bar is at the map's foot. "end" (the default): its bottom corner at the end of the line. "center": the middle of its foot, for a map that is the whole page, where the corner is far from the eye. */
  controlsAlign?: 'end' | 'center';
  /** The bar says where the map is while only some nodes are shown: Show All, then the island, then what is shown, each a step back. On if you leave it out. `false` leaves all of that out, for an app that shows its own trail elsewhere on the page: the bar then holds only the zoom and Fit and is one width in every state. Escape still steps back out, and a screen reader is still told what is shown; give the page its own way back for a pointer. */
  trail?: boolean;
  /** How far everything the map floats over its drawing is from the map's edge, in px: the key hints, the bar, the Loader and the wheel's hint, all together. 8 if you leave it out; 16 lines them up with a page's own margin when the map fills the page, and 24 is the next step of the spacing scale. Fit keeps clear of the hints and the bar wherever this puts them. */
  controlsInset?: number;
  /** What the map is drawn on. "none" (the default): nothing of its own, so the page shows through and the map has no corner. "ground": the page's colour with a Panel's corners, as a box of its own. Either way set `--node-map-bg` to the colour behind the map when that is not the page's: the titles' letters are edged with it. */
  surface?: 'none' | 'ground';
  /** A dot grows with how many links its node has, so the nodes many lead to read as the bigger ones: 4 across with no link to 24 at 16 links or more, by the links' root. On if you leave it out; `{ from, to, links, curve }` gives your own sizes (`curve` "root" or "line"); `false` makes every dot 8. A press reaches the whole of a big dot, and a small one keeps a reach of 12 (22 under a finger). */
  sizeByLinks?: boolean | NodeMapDotSizes;
  /** Your own full card for a node, drawn in the page over the map from 300% zoom: real elements, so its buttons and fields work. 240 wide, 320 tall at the most, 12 at once at the most. `active`: it is the one the keys or the pointer are on. */
  renderNode?: (node: NodeMapNode, state: { active: boolean; selected: boolean }) => React.ReactNode;
  /** Places the app saved (from `onPlacesChange`), by node id: those nodes are drawn there at once, and only the others are placed. */
  places?: NodeMapPlaces;
  /** Called with every node's place once new nodes have settled: save it on this device and hand it back as `places`. */
  onPlacesChange?: (places: NodeMapPlaces) => void;
  /** Called with a node's id when it is opened, and with where it is drawn then: `rect` (in the window, as getBoundingClientRect gives: its full card, its small card, or the square round its dot) and `by` ("pointer" or "key"), so a window can grow out of the node. */
  onOpen?: (id: string, at: NodeMapOpening) => void;
  /** What a pressed node's small Panel holds, under the node's title: a line and a button ("3 linked", Open). Left out, a press calls onOpen. */
  panel?: (node: NodeMapNode, close: () => void) => React.ReactNode;
  /** What is drawn when there are no nodes: the app's EmptyState. */
  empty?: React.ReactNode;
  /** How tall the map is: a number is px, or any CSS length ("60vh"). 480 if you leave it out; never under 240. */
  height?: number | string;
  /** The wheel zooms only with ⌘, Alt or a pinch, and a plain wheel is the page's: for a map in a page that scrolls. */
  wheelNeedsKey?: boolean;
  /** The seed of the start places: the same nodes and seed give the same map. */
  seed?: number;
  /** The name of the button that shows every node. "Fit" if you leave it out. */
  fitLabel?: string;
  /** The name of the button that zooms in, for screen readers and its tooltip. "Zoom In" if you leave it out. */
  zoomInLabel?: string;
  /** The name of the button that zooms out. "Zoom Out" if you leave it out. */
  zoomOutLabel?: string;
  /** The button that stops the drift. "Pause" if you leave it out. */
  pauseLabel?: string;
  /** The same button once the drift is stopped. "Play" if you leave it out. */
  playLabel?: string;
  /** What the Loader says while a big map settles. "Arranging" if you leave it out. */
  settlingLabel?: string;
  /** What the keys do, read with the map. The map's own sentence if you leave it out, in English, with the keys for links on a map that has `linkHandles` or `onUnlink` (`nodeMapLinkKeys`). */
  keysLabel?: string;
  /** With `wheelNeedsKey`, what the map says the first time a plain wheel is turned over it. "Hold Alt and scroll to zoom" if you leave it out. */
  wheelHintLabel?: string;
  /** Custom class name. */
  className?: string;
}

const KEYS = 'Arrow keys move from one to the next, Enter opens, plus and minus zoom, 0 fits, F shows only that one and what it links to, Shift F its island, Escape steps back out.';
const SHOWING = (shown: number, all: number) => (shown < all ? `Showing ${shown} of ${all}` : `Showing all ${all}`);
const TOGETHER = (count: number) => `${count} items`;
const SELECTED = (count: number) => `${count} selected`;
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const PANEL_FLOAT = { gap: NODE_MAP.panelGap, side: 'bottom' as const, align: 'center' as const, cut: false, fixed: true };

/** True while the reader asks for less motion. */
function useReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    const query = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    if (!query) return undefined;
    const read = () => setReduced(query.matches);
    read();
    query.addEventListener?.('change', read);
    return () => query.removeEventListener?.('change', read);
  }, []);
  return reduced;
}

/**
 * The zoom as the bar reads it. The stage tells it on every frame of a zoom, and only the slider and the percent read
 * it: kept beside the component and not in its state, so a zoom does not render the map, nor the app's full cards,
 * once a frame.
 */
interface ZoomStore { at: { scale: number; min: number; max: number; going: number }; tell: Set<() => void>; set: (scale: number, min: number, max: number, going: number) => void }
function newZoomStore(): ZoomStore {
  const store: ZoomStore = {
    at: { scale: 1, min: NODE_MAP_LIMITS.min, max: NODE_MAP_LIMITS.max, going: 1 },
    tell: new Set(),
    set(scale, min, max, going) {
      const was = store.at;
      if (Math.abs(was.scale - scale) < 0.0005 && Math.abs(was.going - going) < 0.0005 && was.min === min && was.max === max) return;
      store.at = { scale, min, max, going };
      store.tell.forEach((each) => each());
    },
  };
  return store;
}
function useZoom(store: ZoomStore): ZoomStore['at'] {
  const [at, setAt] = React.useState(store.at);
  React.useEffect(() => {
    const told = () => setAt(store.at);
    store.tell.add(told);
    told();
    return () => { store.tell.delete(told); };
  }, [store]);
  return at;
}
/**
 * The bar's slider, in step with the zoom. While the map is on its way to where the slider asked, the thumb is where
 * it was put (`going`), not where the map has got to: written back a step behind, it would leave the pointer, and the
 * browser would then report the same place again at the pointer's next move.
 */
function ZoomSlide({ store, label, onZoom }: { store: ZoomStore; label: string; onZoom: (scale: number) => void }) {
  const at = useZoom(store);
  const limits = { min: at.min, max: at.max };
  const slide = nodeMapSliderRange(limits);
  return (
    <Slider
      className="node-map-zoom"
      label={ label }
      hideLabel
      min={ slide.min }
      max={ slide.max }
      step={ slide.step }
      value={ nodeMapSliderAt(at.going, limits) }
      format={ () => nodeMapPercent(at.going) }
      onChange={ (value) => onZoom(nodeMapSliderScale(value, limits)) }
    />
  );
}
/** The bar's percent, in step with the zoom. */
function ZoomSaid({ store }: { store: ZoomStore }) {
  const at = useZoom(store);
  return <span className="node-map-zoom-said" aria-hidden="true">{ nodeMapPercent(at.scale) }</span>;
}

/**
 * A map of things joined by lines, to zoom in and out of: dots far out, their titles closer, small cards closer
 * still, and from 300% your own full cards. Nothing moves by itself unless you ask for a drift; the nodes near the
 * pointer ease away from it. Nodes too near each other to tell apart are one body with their count. Drag moves it,
 * the wheel or two fingers zoom it, Fit shows all of it, and a press on a node opens it or a small Panel the app fills. It is drawn on one canvas and lays itself out, so 2,000 nodes stay
 * smooth; places can be saved and handed back, so the map is the same on the next visit. To a screen reader it is
 * a picture with your sentence, so pair it with a real list of the same things.
 */
export default function NodeMap({
  nodes = [],
  links = [],
  label,
  nodeStyle = 'auto',
  drift = NODE_MAP_MOTION.pointer.drift,
  pointer = NODE_MAP_MOTION.pointer.pointer,
  clusters = true,
  clusterLabel = TOGETHER,
  clusterOpen,
  clusterMark,
  clusterSteps,
  fitMax,
  maxZoom,
  linkWidth,
  fitPadding,
  linkHandles = false,
  linkHandleLabel = 'Drag to Link',
  unlinkLabel = 'Remove Link',
  linkHoverLook = 'solid',
  looseLabel,
  focusKey,
  centerOnOpen = false,
  glowIds,
  onLink,
  onUnlink,
  linkLabel = nodeMapLinkSaid,
  dragSelect,
  onSelection,
  selectedLabel = SELECTED,
  selectedIds,
  nodeTip,
  hints = false,
  onHintsDismiss,
  hintsLabel = 'Keys',
  hintsDismissLabel = 'Hide Key Hints',
  hintsAlign = NODE_MAP.hintsAlign,
  controlsAlign = NODE_MAP.controlsAlign,
  trail = NODE_MAP.controlsTrail,
  controlsInset,
  openOn,
  unravel = true,
  unravelKey,
  focus,
  onFocusChange,
  focusOthers,
  islandLabels,
  islandLabel,
  focusControl,
  focusControlLabel,
  enter,
  enterOnZoom,
  glide,
  showAllLabel = 'Show All',
  focusLabel = SHOWING,
  keysOnLabel = nodeMapSaid,
  zoomSlider = true,
  zoomLabel = 'Zoom',
  surface = 'none',
  sizeByLinks = true,
  renderNode,
  places,
  onPlacesChange,
  onOpen,
  panel,
  empty,
  height,
  wheelNeedsKey = false,
  seed,
  fitLabel = 'Fit',
  zoomInLabel = 'Zoom In',
  zoomOutLabel = 'Zoom Out',
  pauseLabel = 'Pause',
  playLabel = 'Play',
  settlingLabel = 'Arranging',
  keysLabel,
  wheelHintLabel = 'Hold Alt and scroll to zoom',
  className,
  style,
  ...restProps
}: NodeMapProps) {
  const stageEl = React.useRef<HTMLDivElement>(null);
  const canvasEl = React.useRef<HTMLCanvasElement>(null);
  const anchorEl = React.useRef<HTMLSpanElement>(null);
  const panelEl = React.useRef<HTMLDivElement>(null);
  const cardsEl = React.useRef<HTMLDivElement>(null);
  const overEl = React.useRef<HTMLCanvasElement>(null);
  const stage = React.useRef<NodeMapStage | null>(null);
  const made = React.useRef('');
  if (!made.current) made.current = newFieldId('node-map');
  const [paused, setPaused] = React.useState(false);
  const [settling, setSettling] = React.useState(false);
  const [live, setLive] = React.useState('');
  const [open, setOpen] = React.useState<{ id: string; by: 'pointer' | 'key' } | null>(null);
  const [cards, setCards] = React.useState<{ ids: string[]; active: string | null }>({ ids: [], active: null });
  const [hint, setHint] = React.useState(false);
  const tipEl = React.useRef<HTMLSpanElement>(null);
  const bubbleEl = React.useRef<HTMLSpanElement>(null);
  const [tip, setTip] = React.useState<NodeMapTip | null>(null);
  // What the last tooltip said, kept while it leaves so its words do not go before it does.
  const tipLines = React.useRef<string[]>([]);
  const [ownPicked, setOwnPicked] = React.useState<string[]>([]);
  const pickedIds = selectedIds !== undefined ? selectedIds : ownPicked;
  const [ownFocus, setOwnFocus] = React.useState<string[] | null>(null);
  const zoomStore = React.useRef<ZoomStore | null>(null);
  if (!zoomStore.current) zoomStore.current = newZoomStore();
  // Only these are shown: the app's list, or the map's own when the app gives none. Counted among the nodes there are.
  const shown = focus !== undefined ? focus : ownFocus;
  const shownCount = shown && shown.length ? nodes.reduce((count, node) => count + (shown.includes(node.id) ? 1 : 0), 0) : 0;
  const only = shownCount > 0 && shownCount < nodes.length;
  // Where that is, for the bar: the island's or the node's name, and the island a step back from a node.
  const where = only && trail ? nodeMapWhere(nodes, links, shown, islandLabel, looseLabel) : null;
  const toFocus = (ids: string[] | null, why: 'island' | 'all') => { if (focus === undefined) setOwnFocus(ids); onFocusChange?.(ids, why); };
  const reduced = useReducedMotion();
  const openNode = open ? nodes.find((node) => node.id === open.id) : undefined;
  const held = panel && openNode ? openNode.id : null;
  const has = nodes.length > 0;

  // The newest props, for the stage's calls: it is made once and told of changes, never made again.
  const latest = React.useRef({ onOpen, onPlacesChange, panel, clusterLabel, onSelection, selectedLabel, onFocusChange, focus, focusLabel, selectedIds, keysOnLabel, onLink, onUnlink, linkLabel });
  latest.current = { onOpen, onPlacesChange, panel, clusterLabel, onSelection, selectedLabel, onFocusChange, focus, focusLabel, selectedIds, keysOnLabel, onLink, onUnlink, linkLabel };
  const close = React.useCallback((refocus: boolean) => {
    setOpen(null);
    if (refocus) stage.current?.refocus();
  }, []);

  const stageProps: NodeMapStageProps = {
    nodes, links, nodeStyle, drift, pointer, clusters, clusterOpen, clusterMark, clusterSteps, fitMax, maxZoom, linkWidth, fitPadding, controlsInset, dragSelect, openOn, unravel, unravelKey, focus: only ? shown : null, focusOthers, islandLabels, islandLabel, focusControl, focusControlLabel, enter, enterOnZoom, glide, sizeByLinks, full: !!renderNode, places, seed, wheelNeedsKey, paused, held, selected: selectedIds, hints: !!hints, hintsAlign, linkHandles, glow: glowIds, linkHover: linkHoverLook, looseLabel, focusKey, centerOnOpen,
    // Links by hand: the app is told what was asked for, and the live line says what happened.
    onLink: (from, to) => latest.current.onLink?.(from, to),
    onUnlink: onUnlink ? (from, to) => latest.current.onUnlink?.(from, to) : undefined,
    onLinkSay: (said) => setLive(latest.current.linkLabel(said)),
    onFocus: (ids, why) => { if (latest.current.focus === undefined) setOwnFocus(ids); latest.current.onFocusChange?.(ids, why); },
    onZoom: (scale, limits, _fit, going) => zoomStore.current?.set(scale, limits.min, limits.max, going),
    onPress: (id, by, rect) => {
      if (id === null) { setOpen(null); return; }
      if (latest.current.panel) setOpen((was) => (was && was.id === id ? null : { id, by }));
      else latest.current.onOpen?.(id, { rect: rect || { x: 0, y: 0, width: 0, height: 0 }, by });
    },
    onSelect: (ids) => { if (latest.current.selectedIds === undefined) { setOwnPicked(ids); setLive(latest.current.selectedLabel(ids.length)); } latest.current.onSelection?.(ids); },
    onTip: setTip,
    onFocusNode: (node, together, at) => { if (node) setLive(latest.current.keysOnLabel({ title: together > 1 ? latest.current.clusterLabel(together) : node.label || node.title, island: at ? at.island : null, count: at ? at.count : 0, together, first: !!at && at.first, enter: at ? at.enter : 'open' })); },
    onSettling: setSettling,
    onPlacesChange: (all) => latest.current.onPlacesChange?.(all),
    onMove: () => setOpen(null),
    onCards: (ids, active) => setCards({ ids, active }),
    onHint: () => setHint(true),
  };

  // The stage: made when there is a canvas (there are nodes), told of every change after.
  React.useLayoutEffect(() => {
    if (!has || !stageEl.current || !canvasEl.current) return undefined;
    const made = nodeMapStage(stageEl.current, canvasEl.current, anchorEl.current, stageProps, cardsEl.current, overEl.current);
    stage.current = made;
    return () => { made.destroy(); stage.current = null; setSettling(false); setCards({ ids: [], active: null }); };
  }, [has]);
  React.useLayoutEffect(() => { stage.current?.update(stageProps); });
  // The full cards React has just made are measured and put on their nodes before they are painted.
  // What is shown has changed: said for a screen reader. Not the first time: the map's own sentence says what it is.
  const said = React.useRef<string | null>(null);
  React.useEffect(() => {
    const now = `${only ? shownCount : nodes.length}/${nodes.length}`;
    if (said.current !== null && said.current !== now && (only || said.current.split('/')[0] !== said.current.split('/')[1])) setLive(latest.current.focusLabel(only ? shownCount : nodes.length, nodes.length));
    said.current = now;
  }, [only, shownCount, nodes.length]);
  // A selection the app keeps: said when it changes (its own Select All too). Not the first time.
  const pickedSaid = React.useRef<number | null>(null);
  const pickedCount = selectedIds ? selectedIds.length : -1;
  React.useEffect(() => {
    if (pickedCount < 0) { pickedSaid.current = null; return; }
    if (pickedSaid.current !== null && pickedSaid.current !== pickedCount) setLive(latest.current.selectedLabel(pickedCount));
    pickedSaid.current = pickedCount;
  }, [pickedCount]);
  // The tooltip: a Tooltip's own bubble, placed by the one placer over the node's box and bound by the window alone.
  const tipSays = tip ? (tip.unlink ? [unlinkLabel] : tip.handle ? [linkHandleLabel] : tip.together > 1 ? [clusterLabel(tip.together)] : [tip.cut ? tip.node.title : '', nodeTip ? nodeTip(tip.node) || '' : ''].filter(Boolean)) : [];
  if (tipSays.length) tipLines.current = tipSays;
  const tipOpen = tipSays.length > 0;
  React.useLayoutEffect(() => {
    if (!tipOpen) return undefined;
    const rules = { ...FLOATS.tooltip, side: 'top' as const, align: 'center' as const, fixed: true };
    placeFloat(tipEl.current, bubbleEl.current, rules);
    return followFloat(tipEl.current, bubbleEl.current, rules);
  }, [tipOpen, tip && tip.x, tip && tip.y, tip && tip.width, tip && tip.height, tipSays.join('\n')]);
  // The row of key hints stays on one line: the hints that do not fit are left out from its end (nodeMapHintsRow).
  const hintsEl = React.useRef<HTMLUListElement>(null);
  const hintsRoomEl = React.useRef<HTMLSpanElement>(null);
  const hintsList = hints ? (hints === true ? nodeMapHints({ dragSelect, wheelNeedsKey, linkHandles, unlink: !!onUnlink }) : hints) : null;
  const hintsKey = hintsList ? `${JSON.stringify(hintsList)}|${onHintsDismiss ? 1 : 0}|${hintsAlign}` : '';
  React.useLayoutEffect(() => {
    if (!hintsKey || !hintsEl.current) return undefined;
    const row = nodeMapHintsRow(hintsEl.current, hintsRoomEl.current);
    return row.destroy;
  }, [hintsKey, has]);
  // The wheel's hint goes after a moment.
  React.useEffect(() => {
    if (!hint) return undefined;
    const timer = setTimeout(() => setHint(false), NODE_MAP.hintShowMs);
    return () => clearTimeout(timer);
  }, [hint]);

  // The Panel: beside its node, bound by the window alone, and followed while it is open. Opened with a key, the
  // focus goes into it; Escape closes it and hands the focus back to the map; a press anywhere else closes it.
  React.useLayoutEffect(() => {
    if (!held) return undefined;
    placeFloat(anchorEl.current, panelEl.current, PANEL_FLOAT);
    return followFloat(anchorEl.current, panelEl.current, PANEL_FLOAT);
  }, [held]);
  React.useEffect(() => {
    if (!held) return undefined;
    if (open && open.by === 'key') (panelEl.current?.querySelector<HTMLElement>(FOCUSABLE) || panelEl.current)?.focus();
    const away = (event: PointerEvent) => {
      const at = event.target as Node;
      if (panelEl.current?.contains(at) || stageEl.current?.contains(at)) return;
      setOpen(null);
    };
    document.addEventListener('pointerdown', away, true);
    return () => document.removeEventListener('pointerdown', away, true);
  }, [held]);

  const drifts = drift > 0 && !reduced;
  // The map's own lengths, for its stylesheet: its height, and how far in its hints and its bar are (in rem, as the stylesheet's own 8 is).
  const inset = controlsInset === undefined ? null : nodeMapControlsInset(controlsInset);
  const own: Record<string, string> = {};
  if (height !== undefined) own['--node-map-height'] = typeof height === 'number' ? `${height}px` : height;
  if (inset !== null) own['--node-map-inset'] = `${+(inset / 16).toFixed(4)}rem`;
  // The app's full cards. Which notes are full cards changes many times on the way through a zoom, and an app's card
  // is the dearest thing the map asks a page to render, so a card whose node, state and renderNode are as they were
  // is not rendered again: the element it gave last time is handed back to React, which then leaves it alone.
  const kept = React.useRef(new Map<string, { node: NodeMapNode; active: boolean; selected: boolean; render: unknown; content: React.ReactNode }>());
  const cardEls = React.useMemo(() => {
    const all = kept.current;
    if (!renderNode) { all.clear(); return null; }
    const byId = new Map(nodes.map((node) => [node.id, node] as const));
    const next = new Map<string, { node: NodeMapNode; active: boolean; selected: boolean; render: unknown; content: React.ReactNode }>();
    const out: React.ReactNode[] = [];
    cards.ids.forEach((id) => {
      const node = byId.get(id);
      if (!node) return;
      const active = id === cards.active;
      const selected = pickedIds.includes(id);
      const had = all.get(id);
      const card = had && had.node === node && had.active === active && had.selected === selected && had.render === renderNode ? had : { node, active, selected, render: renderNode, content: renderNode(node, { active, selected }) };
      next.set(id, card);
      out.push(<div key={ id } className="node-map-card" data-node={ id } role="group" aria-label={ node.label || node.title }>{ card.content }</div>);
    });
    kept.current = next;
    return out;
  }, [cards, renderNode, nodes, pickedIds]);
  // The full cards React has just made are measured and put on their nodes before they are painted.
  React.useLayoutEffect(() => { stage.current?.cards(); }, [cardEls]);
  return (
    <div
      className={ classNames(className, 'node-map', CONSTANT.CLASS_PREFIX) }
      data-surface={ surface === 'ground' ? 'ground' : undefined }
      data-hints={ hintsAlign === 'start' ? 'start' : undefined }
      data-controls={ controlsAlign === 'center' ? 'center' : undefined }
      data-trail={ trail ? undefined : 'false' }
      style={ height === undefined && inset === null ? style : { ...own, ...style } as React.CSSProperties }
      { ...restProps }
    >
      { !has ? <div className="node-map-empty">{ empty }</div> : (
        <React.Fragment>
          <div ref={ stageEl } className="node-map-stage" tabIndex={ 0 } role="img" aria-label={ label } aria-describedby={ `${made.current}-keys` }>
            <canvas ref={ canvasEl } className="node-map-canvas" aria-hidden="true" />
            <span ref={ anchorEl } className="node-map-anchor" hidden />
          </div>
          <div ref={ cardsEl } className="node-map-cards">
            { cardEls }
          </div>
          <canvas ref={ overEl } className="node-map-over" aria-hidden="true" />
          <p id={ `${made.current}-keys` } className="node-map-keys">{ keysLabel !== undefined ? keysLabel : [KEYS, nodeMapLinkKeys({ linkHandles, unlink: !!onUnlink })].filter(Boolean).join(' ') }</p>
          <p className="node-map-live" aria-live="polite">{ live }</p>
          <p className="node-map-hint" aria-hidden="true" hidden={ !hint }>{ wheelHintLabel }</p>
          <span
            ref={ tipEl }
            className={ classNames('node-map-tip', 'tooltip', CONSTANT.CLASS_PREFIX) }
            aria-hidden="true"
            data-open={ tipOpen }
            data-fixed="true"
            data-placement="top"
            data-align="center"
            data-for={ tip && tip.unlink ? 'unlink' : tip && tip.handle ? 'handle' : undefined }
            style={ tip ? { left: tip.x, top: tip.y, width: tip.width, height: tip.height } : undefined }
          >
            <span ref={ bubbleEl } className="tooltip-bubble" role="tooltip" onPointerEnter={ () => stage.current?.tipHold(true) } onPointerLeave={ () => stage.current?.tipHold(false) }>
              <span className="tooltip-text">{ tipLines.current.map((line, at) => <span key={ at } className="node-map-tip-line">{ line }</span>) }</span>
            </span>
          </span>
          { hintsList ? (
            <ul ref={ hintsEl } className="node-map-hints" aria-label={ hintsLabel }>
              { hintsList.map((each, at) => (
                <li key={ at } className="node-map-hints-item"><Kbd keys={ each.keys } /><span className="node-map-hints-label">{ each.label }</span></li>
              )) }
              { onHintsDismiss ? <li className="node-map-hints-item" data-keep="true"><Tooltip id={ `${made.current}-hide` } content={ hintsDismissLabel } placement="bottom"><Button htmlType="button" type="ghost" tone="muted" size="small" icon="close" aria-label={ hintsDismissLabel } onClick={ onHintsDismiss } /></Tooltip></li> : null }
            </ul>
          ) : null }
          { hintsList ? <span ref={ hintsRoomEl } className="node-map-hints" data-room="true" aria-hidden="true" /> : null }
          <div className="node-map-settling" hidden={ !settling }><Loader size={ 24 } label={ settlingLabel } /></div>
          <div className="node-map-controls">
            { trail ? <Button htmlType="button" type="ghost" size="small" hidden={ !only } onClick={ () => toFocus(null, 'all') }>{ showAllLabel }</Button> : null }
            { where && where.island ? <Icon name="chevron-right" size={ NODE_MAP.stepIcon } className="node-map-step" data-to="back" /> : null }
            { where && where.island ? <Button htmlType="button" type="ghost" size="small" className="node-map-back" onClick={ () => toFocus(where.island, 'island') }>{ where.islandName }</Button> : null }
            { where && where.name ? <Icon name="chevron-right" size={ NODE_MAP.stepIcon } className="node-map-step" data-to="where" /> : null }
            { where && where.name ? <span className="node-map-where">{ where.name }</span> : null }
            <Button htmlType="button" type="ghost" size="small" hidden={ !drifts } onClick={ () => setPaused((was) => !was) }>{ paused ? playLabel : pauseLabel }</Button>
            <Tooltip id={ `${made.current}-out` } content={ zoomOutLabel } placement="top">
              <Button htmlType="button" type="ghost" tone="muted" size="small" icon="zoom-out" aria-label={ zoomOutLabel } onClick={ () => stage.current?.zoom(-1) } />
            </Tooltip>
            { zoomSlider ? <ZoomSlide store={ zoomStore.current } label={ zoomLabel } onZoom={ (scale) => { const store = zoomStore.current; if (store) store.set(store.at.scale, store.at.min, store.at.max, scale); stage.current?.zoomTo(scale); } } /> : null }
            <Tooltip id={ `${made.current}-in` } content={ zoomInLabel } placement="top">
              <Button htmlType="button" type="ghost" tone="muted" size="small" icon="zoom-in" aria-label={ zoomInLabel } onClick={ () => stage.current?.zoom(1) } />
            </Tooltip>
            { zoomSlider ? <ZoomSaid store={ zoomStore.current } /> : null }
            <Button htmlType="button" type="ghost" size="small" onClick={ () => stage.current?.fit() }>{ fitLabel }</Button>
          </div>
          { held && openNode && panel ? (
            <div
              ref={ panelEl }
              className="node-map-panel"
              role="dialog"
              aria-label={ openNode.label || openNode.title }
              tabIndex={ -1 }
              onKeyDown={ (event) => { if (event.key === 'Escape') { event.stopPropagation(); close(true); } } }
            >
              <Panel title={ openNode.title } titleSize="small" titleLevel={ 3 } padding="small" variant="outline">
                { panel(openNode, () => close(open ? open.by === 'key' : false)) }
              </Panel>
            </div>
          ) : null }
        </React.Fragment>
      ) }
    </div>
  );
}
