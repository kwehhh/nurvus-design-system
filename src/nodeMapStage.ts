// NodeMap's stage: the one drawing of the map on a 2D canvas, and its pointer, wheel and keys, shared by the React
// and the Respawn NodeMap (no React here). The sums are src/nodeMap.ts; this file is the browser's part: it draws,
// and it listens.
//
// What it costs: nothing while the map is still. A frame is asked for only while something moves (the layout
// settling, the ball opening, a drift, the pointer's push easing, a zoom easing, one level fading into the next, a
// body opening), and each frame draws only what is on the stage: every link of one look in one path, every dot of one
// colour in one path, and titles up to the cap. The drift stops while the tab is hidden or the map is off the screen,
// and with prefers-reduced-motion nothing moves at all: the map is drawn once, settled.
//
// What is drawn follows the zoom (nodeStyle "auto"): dots far out, dots with titles, small cards, and, when the app
// gives renderNode, its own full cards as real elements over the canvas (the wrappers make them; this file says
// which, and puts them in their places). Nodes too near each other to tell apart at a zoom are one body with their
// count (nodeMapClusters).
import {
  NODE_MAP, nodeMapCardIn, nodeMapGrow, nodeMapLayout, nodeMapApart, nodeMapSwell, nodeMapPush, nodeMapFollow, nodeMapLimits, nodeMapMaxZoom, nodeMapLinkWidth, nodeMapZoomAt,
  nodeMapStepZoom, nodeMapPinch, nodeMapNearest, nodeMapKey, nodeMapMove, nodeMapTitleCap, nodeMapTitleOrder, nodeMapTitles, nodeMapLevel, nodeMapStepOut,
  nodeMapClusterStep, nodeMapClusterCell, nodeMapClusters, nodeMapClusterSize, nodeMapClusterCount, nodeMapOpenCluster, nodeMapDotSize, nodeMapBall,
  nodeMapBallSize, nodeMapBallDot, nodeMapBallDotBy, nodeMapBallTurned, nodeMapReveal, nodeMapRevealSize, nodeMapEase, nodeMapGlideMs, nodeMapGlideView, nodeMapMorph, nodeMapUnravel, nodeMapUnravelMs, nodeMapUnravelTiming, nodeMapUnravelLook, nodeMapFitTight, nodeMapIslands, nodeMapIsland, nodeMapNeighbours,
  nodeMapFitPads, nodeMapHandles, nodeMapHandleHit, nodeMapCanLink, nodeMapLinkFar, nodeMapLinkKey, nodeMapNextLink, nodeMapLinkName, nodeMapLinkChanges, nodeMapLinkReveal, nodeMapHandlePulse,
  nodeMapMiddle, nodeMapBoxTouches, nodeMapTitleBox, nodeMapLinkMarch, nodeMapPullIn, nodeMapLinkLong,
} from './nodeMap';
import type { NodeMapInsets, NodeMapGlide, NodeMapRect, NodeMapBox, NodeMapClusters, NodeMapDotSizes, NodeMapLayout, NodeMapUnravelTiming, NodeMapLink, NodeMapNode, NodeMapPlaces, NodeMapView, NodeMapFitPadding, NodeMapHandle, NodeMapLinkSaid } from './nodeMap';
import { easeOut, pinchOf, wheelScale } from './imageViewer';
import { THEME_CHANGE_EVENT } from './theme';

/**
 * How a node is drawn: by the zoom ("auto": dots far out, dots with titles, small cards, and the app's own full
 * cards when it gives renderNode), always a dot with its title under it, or always its title in a small card.
 */
export type NodeMapNodeStyle = 'auto' | 'dot' | 'card';
/** Where a body is drawn: at the middle of its nodes, or on its lead node (the current one, else the one with the most links). */
/**
 * Which nodes are full cards at the closest level: those with room ("apart": no card over another; one with no room
 * stays a small card), the active one alone ("active"), or the 12 nearest the middle whether they overlap or not ("all").
 */

export interface NodeMapStageProps {
  nodes: NodeMapNode[];
  links: NodeMapLink[];
  nodeStyle: NodeMapNodeStyle;
  /** 0 (still) to 1. */
  drift: number;
  /** 0 (none) to 1; under 0 the nodes lean towards the pointer. */
  pointer: number;
  /** Nodes too near each other to tell apart are one body with their count. On if left out. */
  clusters?: boolean;
  /** A pressed body opens where it is ("place", if left out) or is brought to the middle of the map ("middle"). */
  clusterOpen?: 'place' | 'middle';
  /** How the nodes of a body just opened are marked: "wash" (if left out), "pulse" (a ring that grows and fades), "none". */
  clusterMark?: 'wash' | 'pulse' | 'none';
  /** A pressed body comes apart whole ("whole", if left out) or one grid at a time, about twice the zoom a press ("double"). */
  clusterSteps?: 'whole' | 'double';
  /** The closest Fit and the first view go on a map of a few nodes. NODE_MAP.fitMax (2) if left out. */
  fitMax?: number;
  /** The closest the map zooms (nodeMapMaxZoom): NODE_MAP.zoomMax (4) if left out, 8 at the most. Inside a group Fit goes as far as this. */
  maxZoom?: number;
  /** How wide the links are drawn, in px (nodeMapLinkWidth). NODE_MAP.lineWidth (1) if left out. */
  linkWidth?: number;
  /** What Fit, the first view and an island's Fit keep between the outermost thing drawn and the map's edge, in px: one number for every side, or a number a side (a side left out keeps 16). NODE_MAP.fit (16) if left out. */
  fitPadding?: NodeMapFitPadding;
  /** The node under the pointer, the one the keys are on and a lone selected one carry link handles: a drag from one to another node asks for a link (onLink), and so does L, the arrow keys and Enter. */
  linkHandles?: boolean;
  /** The person asked for a link from one node to another (their ids): by a drag from a handle, or with the keys. Never for a node and itself, nor for two that are linked. The map changes nothing: the app hands in new links. */
  onLink?: (from: string, to: string) => void;
  /** Given: a link can be chosen (a press on it, or Shift L) and the person can ask for it to be removed (the button at its middle, Delete or Backspace), with its two ids as the app gave them. The map changes nothing. */
  onUnlink?: (from: string, to: string) => void;
  /** The nodes (their ids) that carry a soft aura behind them, in the accent: it comes and goes over NODE_MAP.glowFadeMs. Nothing is laid out and nothing moves. None if left out. */
  glow?: string[] | null;
  /** How the link the pointer is on is drawn: "solid" (if left out), or "dashes" that travel along it (still with less motion asked for). */
  linkHover?: 'solid' | 'dashes';
  /** The nodes with no link carry this name over them, as an island carries its own: a press on it shows only them. None if left out. */
  looseLabel?: string;
  /** What has happened to a link made or taken away by hand, for the live line. */
  onLinkSay?: (said: NodeMapLinkSaid) => void;
  /** How far the key hints and the bar are from the map's edge, in px. The stylesheet places them; the stage is told so that a view at rest on Fit is fitted again when it changes. */
  controlsInset?: number;
  /** What a drag with a mouse does beside moving the map: false (if left out) nothing; "shift": with Shift held it draws a box that selects; "drag": on an empty spot it draws the box, and Space held, the middle button or a drag from a node moves the map. */
  dragSelect?: false | 'shift' | 'drag';
  /** A pressed node opens at once ("press", if left out); or the map first brings it to the middle, one level closer, and opens it when it is there ("arrive"); or the first press only does that and a second opens it ("second"). */
  openOn?: 'press' | 'arrive' | 'second';
  /** A node that is opened is brought to the middle of the room Fit uses, at the zoom the map is at. Off if left out. */
  centerOnOpen?: boolean;
  /** The nodes a box has selected (their ids), each time it changes; none: an empty list. */
  onSelect?: (ids: string[]) => void;
  /** A map that places its own nodes opens from a ball. On if left out; "always": each time it is shown, saved places or not; an object gives its timing and look. */
  unravel?: boolean | 'always' | NodeMapUnravelTiming;
  /** The ball plays again when this changes (an app's tab shown again). */
  unravelKey?: string | number;
  /** Only these nodes (their ids) and the links among them are shown; null or none: every node. */
  focus?: string[] | null;
  /** The view eases to Fit for what is shown each time this changes, whether `focus` has changed or not. */
  focusKey?: string | number;
  /** What becomes of the others while only some are shown: "hide" (if left out) or "dim" (drawn at NODE_MAP.focusDim, not to be pressed). */
  focusOthers?: 'hide' | 'dim';
  /** The person asked for only these nodes (an island's name, the Focus control, F), or for every node again (null: Escape). */
  onFocus?: (ids: string[] | null, why: 'island' | 'node' | 'all' | 'zoom') => void;
  /** A press on a node while every island is shown goes into its island first: "open" then opens the node, "island" only goes in. */
  enter?: 'open' | 'island';
  /** Zooming in past the small cards' level goes into the island in the middle of the view. */
  enterOnZoom?: boolean;
  /** How the view glides when the map itself moves it: "out" (as it comes), "soft", "spring", "distance". */
  glide?: NodeMapGlide;
  /** Each island of two nodes or more carries its name over it, to press: only that island is shown. */
  islandLabels?: boolean;
  /** An island's name: from its hub and how many nodes it holds. "Trip ideas + 2" if left out. */
  islandLabel?: (hub: NodeMapNode, count: number) => string;
  /** The node under the pointer, or the one the keys are on, carries a small control that shows only it and what it links to. */
  focusControl?: boolean;
  /** That control's word. "Focus" if left out. */
  focusControlLabel?: string;
  /**
   * The zoom has changed: the scale, its limits, whether the map is at Fit, and `going`: the zoom the slider last asked
   * for while the map is on its way there (the scale itself otherwise). For the bar: its slider shows `going`, so the
   * thumb stays where the pointer has it, and its percent the scale.
   */
  onZoom?: (scale: number, limits: { min: number; max: number }, fit: boolean, going: number) => void;
  /** A dot grows with its links, 4 to 24 at 16 links, if left out or true; the sizes to use; false: every dot is 8. */
  sizeByLinks?: boolean | NodeMapDotSizes;
  /** The app draws full cards (renderNode): the closest level is on. */
  full?: boolean;
  places?: NodeMapPlaces | null;
  seed?: number;
  /** A plain wheel is the page's: the map zooms with ⌘, Alt or a pinch only. */
  wheelNeedsKey?: boolean;
  /** The drift is stopped (the map's own Pause). */
  paused?: boolean;
  /** The node whose Panel is open: the drift holds while it is, and the anchor stays on it. */
  held?: string | null;
  /** A node was pressed (its id), or a spot with no node (null): with the pointer, or with Enter on the focused node. */
  onPress?: (id: string | null, by: 'pointer' | 'key', rect?: NodeMapRect) => void;
  /**
   * The keyboard moved to a node (for the live line), or left the map (null). `together`: how many nodes the body it is
   * in holds (1: itself). `at`: its island's name and size while every island is shown (null and 0 otherwise), whether
   * the keyboard has just come to the map (`first`), and what Enter does there.
   */
  onFocusNode?: (node: NodeMapNode | null, together: number, at?: { island: string | null; count: number; first: boolean; enter: 'open' | 'island' | 'both' | 'body' }) => void;
  /** Settling has passed NODE_MAP.loaderAfter (true), or is over (false). */
  onSettling?: (settling: boolean) => void;
  /** New nodes were placed: every node's place. */
  onPlacesChange?: (places: NodeMapPlaces) => void;
  /** The person moved or zoomed the map, or pressed Escape on it with nothing to step out of. */
  onMove?: (why: 'view' | 'leave') => void;
  /** Which nodes are drawn as the app's full cards now (ids), and which of them is the active one. */
  onCards?: (ids: string[], active: string | null) => void;
  /** A plain wheel was turned over a map that zooms with a key only: the first time, so the hint can show. */
  onHint?: () => void;
  /** The nodes that are selected (their ids), when the app keeps the selection: the map marks these and only tells of what the person picks (onSelect). Left out, the map keeps its own. */
  selected?: string[] | null;
  /** The node a tooltip is for (the pointer has rested on it, or the keys are on it), and where it is drawn on the stage; null: none. */
  onTip?: (tip: NodeMapTip | null) => void;
  /** The map carries its row of key hints (it is left clear by Fit). */
  hints?: boolean;
  /** Which end of the map's top the row of key hints is at: Fit is found again when it changes. */
  hintsAlign?: 'start' | 'end';
}

/**
 * What a tooltip is for: the node, how many nodes the body it is in holds (1: itself), whether its title is drawn cut
 * short, by what it was reached, and its box on the stage. `handle`: it is for one of the node's link handles (the side
 * it is on), and the box is the handle's: the tooltip then names the handle, not the node. The box of a node that
 * carries link handles reaches NODE_MAP.tipClear over it, so the tooltip is clear of its top handle. `unlink`: it is
 * for the button that removes the chosen link (the box is the button's, `node` the link's first node): the tooltip
 * then names the button.
 */
export interface NodeMapTip { id: string; node: NodeMapNode; together: number; cut: boolean; by: 'pointer' | 'key'; x: number; y: number; width: number; height: number; handle?: NodeMapHandle['side']; unlink?: boolean }

export interface NodeMapStage {
  /** New props: the map is laid out again only when its nodes or links have changed, and then only new nodes move. */
  update(props: NodeMapStageProps): void;
  /** Every node on the stage, eased. */
  fit(): void;
  /** 1.5 times closer (1) or further (-1), about the focused node, or the middle. */
  zoom(direction: 1 | -1): void;
  /** To this zoom, about the focused node or the middle: for the slider. */
  zoomTo(scale: number): void;
  /** The ball again, the nodes travelling to where they are: for a tab shown again. Nothing with less motion asked for. */
  replay(): void;
  /** The pointer is on the tooltip itself (true) or has left it (false): it stays while it is, so it can be read and pointed at. */
  tipHold(held: boolean): void;
  /** Puts the focus on the map with the ring on the node the keyboard was on: for a Panel a key closed. */
  refocus(): void;
  /** The full cards have been made or changed: they are measured and put in their places. */
  cards(): void;
  /** Where every node is now, by id: to hand to a new stage, so nothing moves. */
  places(): NodeMapPlaces;
  /** Stops everything and lets go of the page. */
  destroy(): void;
}

const reducedQuery = () => (typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null);
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const signature = (nodes: NodeMapNode[], links: NodeMapLink[]) => `${nodes.map((node) => node.id).join('\u0001')}\u0000${links.map((link) => `${link.from}\u0001${link.to}`).join('\u0002')}`;
const TAU = Math.PI * 2;
const inOut = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2);
// What ends a title cut at NODE_MAP.titleMax: a canvas has no text-overflow, so the map writes the mark CSS would. The
// title itself is never changed, and is read whole from the live line.
const CUT = String.fromCharCode(8230);
// What is still drawn past the stage's edge, in px: a node just off it keeps its link and its title's start.
const OFF = 96;
// What in a full card is the app's own to press: a press that starts there is never a drag of the map.
const OWN = 'a[href], button, input, select, textarea, label, summary, [contenteditable], [tabindex]:not([tabindex="-1"])';

/**
 * Draws a NodeMap on `canvas` inside `stage` (the element that takes the pointer and the keys) and keeps it drawn.
 * `anchor`, an empty element inside the stage, is kept on the node the keyboard is on or whose Panel is open, so a
 * Panel can be placed beside it (src/float.ts) and a test can find a node. `layer`, beside the stage and over it,
 * holds the app's full cards (elements with data-node, made by the wrapper): the stage puts each on its node. `over`,
 * a second canvas over that layer, is where the link handles of a full card are drawn: they lie on the card's edge,
 * half on the card, and the first canvas is under the cards. It takes no pointer and is clear at every other time.
 */
export function nodeMapStage(stage: HTMLElement, canvas: HTMLCanvasElement, anchor: HTMLElement | null, first: NodeMapStageProps, layer: HTMLElement | null = null, over: HTMLCanvasElement | null = null): NodeMapStage {
  const ctx = canvas.getContext('2d');
  const overCtx = over ? over.getContext('2d') : null;
  let overDrawn = false;
  // `given` is what the app handed over; `props` is what the map works on: the same, or with only the nodes in focus.
  let given = first;
  let props = first;
  // Every node's place before only some were shown, and the view then: both come back with "show all".
  let whole: NodeMapPlaces | null = null;
  // Going back out: the whole map's Fit, where the view is sent; it rests there, fitted, unless the person moves it on the way.
  let outTo: NodeMapView | null = null;
  // A full card's size has been measured while the view rests on Fit: Fit is found again for it.
  let refit = false;
  // Fit is being found for nodes other than the ones on the map (the whole map, before it is made whole): no card's measured size is theirs.
  let guessFull = false;
  // Waiting for the map to settle before only some are shown (their places must be final).
  let narrowLater = false;
  // The nodes out of focus, as they were drawn: faded away, or kept dim under the rest.
  let beneath: { x: Float64Array; y: Float64Array; r: Float32Array; color: string[]; faded: Uint8Array; old: Uint8Array; lx: Float64Array; ly: Float64Array; lold: Uint8Array; count: number; links: number } | null = null;
  // Going back out: the others come back under the ones shown, and the map is made whole when they are there.
  let leaving = false;
  // The ids shown before a narrower look (an island before one of its nodes and what it links to): one step back goes there.
  let outer: string[] | null = null;
  // A node pressed while every island was shown: opened once its island has been entered.
  let pendingOpen: { id: string; by: 'pointer' | 'key' } | null = null;
  // How strongly the full cards show: held back while the ball opens, so each node lands as a small card first.
  // How much of the full cards the ball's opening lets show: none on the ball, the last 0.15 of the opening.
  let openEnd = 1;
  let beneathK = 0;
  let refocusing = false;
  let isNarrow = false;
  // The ball is due once for a map that asks for it "always": at first, and whenever it is shown again.
  let ballDue = true;
  let everSized = false;
  // The islands of two nodes or more, and their names as drawn; the one under the pointer or pressed.
  let islands: { rows: number[]; hub: number }[] = [];
  let chips: { at: number; x: number; y: number; w: number; text: string }[] = [];
  let chipOver = -1;
  let chipDown = -1;
  // The Focus control: the node it is beside, its box, and whether the pointer is on it.
  let pill: { i: number; x: number; y: number; w: number } | null = null;
  let pillOver = false;
  let pillDown = false;
  let zoomSaid = '';
  let layout: NodeMapLayout = nodeMapLayout([], []);
  let made = '';
  let givenPlaces: NodeMapPlaces | null | undefined;
  let n = 0;
  let sx = new Float32Array(0);
  let sy = new Float32Array(0);
  let ox = new Float32Array(0);
  let oy = new Float32Array(0);
  let rad = new Float32Array(0);
  let titledDot = new Uint8Array(0);
  let titledCard = new Uint8Array(0);
  let order: number[] = [];
  let dotTitles: number[] = [];
  let cardTitles: number[] = [];
  let groups: { color: string; faded: boolean; rows: number[] }[] = [];
  let linkLooks: Uint8Array = new Uint8Array(0);
  let view: NodeMapView = { scale: 1, x: 0, y: 0 };
  let fitted = true;
  let fitScale = 1;
  let width = 0;
  let height = 0;
  let ratio = 1;
  let colors = { text: '#000', muted: '#666', line: '#888', surface: '#fff', accent: '#00f', bg: '#fff', border: '#ccc', hover: '#eee' };
  let family = 'sans-serif';
  let font = `${NODE_MAP.titleWeight} ${NODE_MAP.titleSize}px sans-serif`;
  const cut = new Map<string, { text: string; width: number }>();
  let pointerAt: { x: number; y: number } | null = null;
  // The pointer's push: `pushed` while any node is on its way to where the pointer has it (or back), `away` while any
  // node is off its place at all, so the nodes go back when the pointer leaves after they have come to rest.
  let pushed = false;
  let away = false;
  let hover = -1;
  let pressed = -1;
  let focus = -1;
  let focusShown = false;
  let seconds = 0;
  let last = 0;
  let frame = 0;
  let dirty = true;
  let titlesDirty = true;
  let onScreen = true;
  let settleFrom = 0;
  let settlingSaid = false;
  let tween: { from: NodeMapView; to: NodeMapView; at: number; ms: number; kind?: NodeMapGlide } | null = null;
  // The wheel's zoom: where it is going, and the point of the map that stays under the pointer on the way.
  // `slide`: asked for by the slider, which is told where it is going (onZoom's `going`) and follows over its own time.
  let zoomTo: { scale: number; px: number; py: number; mx: number; my: number; slide?: boolean } | null = null;
  let hinted = false;
  let dead = false;
  // The timer for the slice between two frames while the map settles; -1 once it has run and the frame has yet to see it.
  let between = 0;
  let wanted = false;
  let drawn = 0;
  let ticking = false;
  let asked = false;
  // What is drawn by the zoom: the level, and how far each look has faded in (0 to 1).
  let level = 1;
  let titleMix = 1;
  let cardMix = 0;
  let fullMix = 0;
  // The bodies: which grid they were found on, what they are, where each node is drawn from (its own place, or its
  // body's middle), and where it was before the grid last changed, to ease from.
  let step: number | undefined;
  let bodies: NodeMapClusters | null = null;
  let ax = new Float64Array(0);
  let ay = new Float64Array(0);
  let pax = new Float64Array(0);
  let pay = new Float64Array(0);
  let bodyK = 1;
  let gone: { x: number; y: number; size: number }[] = [];
  let kept = new Set<number>();
  // The ball a fresh map opens from: 'ball' while the sums run, 'open' while the nodes travel, '' when there is none.
  // The nodes of the body opened last, marked until `markUntil`, and the view it was opened from, for Escape.
  let marked: number[] = [];
  let markUntil = 0;
  let openedFrom: { from: NodeMapView; to: NodeMapView } | null = null;
  let markAs: 'wash' | 'pulse' = 'wash';
  // A box drawn to select (dragSelect), what it has selected, and the Space key held to move the map instead.
  let band: { x0: number; y0: number; x1: number; y1: number } | null = null;
  let picked = new Set<number>();
  // How far each node is on its way to being the app's full card, 0 to 1 (a card with no element yet waits at 0), and
  // the nodes that have a card on the page: the full ones and the ones still leaving.
  let domK = new Float32Array(0);
  let domLive: number[] = [];
  // The nodes that have just come back from beneath (every node shown again), and how far their titles and small
  // cards have come in, 0 to 1: they came back as dots, so these grow out of the dots and do not appear at once.
  let came: Uint8Array | null = null;
  let cameK = 1;
  const domEl = new Set<number>();
  // The tooltip: the node it is for, whether it shows, the wait before it does, and the one Escape sent away.
  let tipFor = -1;
  let tipShown = false;
  let tipTimer = 0;
  let tipQuiet = -1;
  let tipHeld = false;
  let tipSaid = '';
  let spaceHeld = false;
  // openOn: the node on its way to the middle that opens when it is there, and the node a first press chose.
  let arriving: { i: number; by: 'pointer' | 'key' } | null = null;
  let chosen = -1;
  let radMost = NODE_MAP.dot / 2;
  let opening: '' | 'ball' | 'open' = '';
  let openMs = 0;
  // How long the ball has turned, in ms: from when it is first shown, its dots coming in as it turns.
  let turnedMs = 0;
  // The app's full cards: which rows, each one's size, and what was last told to the wrapper.
  let domRows: number[] = [];
  let dom = new Uint8Array(0);
  const domSize = new Map<number, { w: number; h: number }>();
  let told = '';
  let lastEmpty: { x: number; y: number; at: number } | null = null;
  // Links by hand. The handles as drawn (their node, each one's middle) and the one the pointer is on; the node last
  // pressed with a finger, which has no hover to show them by; the link being drawn (from a node, by a drag or by the
  // keys, to where the pointer is or the node that would take it); the link the pointer is on, the one chosen (its
  // row among the layout's links, and its ids, so it is found again when the map is made again), and the button at
  // its middle that takes it away.
  let handles: { i: number; list: NodeMapHandle[] } | null = null;
  let handleOver = -1;
  let handleOn = -1;
  let linking: { from: number; by: 'pointer' | 'key'; x: number; y: number; to: number; id: number; side: number; x0: number; y0: number; far: boolean; held: boolean } | null = null;
  let linkOver = -1;
  let linkSel = -1;
  let linkIds: { from: string; to: string } | null = null;
  let unlinkAt: { x: number; y: number } | null = null;
  let unlinkOver = false;
  let unlinkDown = false;
  // The link a press began on (it is drawn pressed until the press ends).
  let linkDown = -1;
  // Each node's row by its id, and each link row's name (the same whichever end it was drawn from).
  let rowOf = new Map<string, number>();
  let linkNames: string[] = [];
  // Links that have just appeared (by name: how far each is drawn in, 0 to 1) and links that have just been taken
  // away (their two nodes, where those were in the map's own measure, how they were drawn, and how far gone, 0 to 1).
  const linkFresh = new Map<string, number>();
  let linkGhosts: { from: string; to: string; ax: number; ay: number; bx: number; by: number; look: number; k: number }[] = [];
  // The nodes that glow (glow), by id: how far each one's aura has come in, 0 to 1.
  const glowK = new Map<string, number>();
  let glowWant = new Set<string>();
  // The handle under the pointer: since when, and how far it has grown to its size there, 0 to 1.
  let handleSince = 0;
  let handleK = 0;
  // The tooltip is for this handle of its node (-1: for the node).
  let tipHandle = -1;
  // A zoom has passed the line a group is stepped out of at, and the app has been asked once: not again until the
  // zoom has been back over that line, or what is shown has changed.
  let outAsked = false;
  // Until when the view is to stay where a zoom has it while what is shown changes (the zoom asked for the change).
  let keepUntil = 0;
  // The nodes with no link, as rows: the loose group, which looseLabel names.
  let looseRows: number[] = [];
  // Whether the chosen link was chosen with the keys (its button then carries the keyboard's ring and its tooltip).
  let linkByKeys = false;
  // Since when the pointer has been on the link it is on (its dashes travel from then).
  let linkOverSince = 0;
  // Nodes a new link is bringing in: each one's row, where it was and where it goes (the map's own measure), and how far, 0 to 1.
  let travel: { rows: number[]; fx: number[]; fy: number[]; tx: number[]; ty: number[]; k: number } | null = null;
  // The app is to be told every node's place at the next picture (a link has brought nodes in).
  let placesDue = false;
  let keysOn = false;
  const still = reducedQuery();
  const reduced = () => !!still && still.matches;

  const tall = () => width > 0 && height > width;
  const limits = () => nodeMapLimits(fitScale, nodeMapMaxZoom(props.maxZoom));
  /** True while only some of the app's nodes are shown. */
  const narrowed = () => isNarrow;
  const CHIP_TALL = NODE_MAP.titleLine + 2 * NODE_MAP.cardPaddingY;
  /** The islands' names show: asked for, every node shown, and more than one group to tell apart. */
  const chipsOn = () => !!props.islandLabels && !narrowed() && islands.length > 0 && (islands.length > 1 || islands[0].rows.length < n);
  /** The loose group's name shows: given, every node shown, and at least one node that is linked to tell it apart from. */
  const looseOn = () => !!props.looseLabel && !narrowed() && looseRows.length > 0 && looseRows.length < n;
  /** The groups that carry a name now: the islands (their place in `islands`), then the loose group (islands.length). */
  const named = (): { at: number; rows: number[] }[] => {
    const out: { at: number; rows: number[] }[] = [];
    if (chipsOn()) islands.forEach((island, at) => out.push({ at, rows: island.rows }));
    if (looseOn()) out.push({ at: islands.length, rows: looseRows });
    return out;
  };
  /** The rows of the group a name is for. */
  const chipRows = (at: number): number[] | null => (at >= 0 && at < islands.length ? islands[at].rows : at === islands.length && looseRows.length ? looseRows : null);
  const chipText = (at: number) => { if (at >= islands.length) return props.looseLabel || ''; const hub = props.nodes[islands[at].hub]; return props.islandLabel ? props.islandLabel(hub, islands[at].rows.length) : `${hub.title} + ${islands[at].rows.length - 1}`; };
  /** The middle of the room Fit uses: where the map brings a node it opens. */
  const middle = () => nodeMapMiddle(width, height, props.fitPadding);
  /** How far over its topmost node's middle an island's name begins. */
  const chipLift = (row: number) => Math.max(CHIP_TALL / 2, rad[row] + NODE_MAP.borderWidth) + NODE_MAP.chipGap;
  /** The controls' box on the stage (they lie over its corner): Fit keeps clear of it. */
  function controlsBox(what = '.node-map-controls'): { left: number; top: number; right: number; bottom: number } | null {
    const el = stage.parentElement ? stage.parentElement.querySelector(what) : null;
    if (!el) return null;
    const a = el.getBoundingClientRect();
    const b = stage.getBoundingClientRect();
    if (!(a.width > 0) || !(a.height > 0)) return null;
    return { left: a.left - b.left, top: a.top - b.top, right: a.right - b.left, bottom: a.bottom - b.top };
  }
  /**
   * Fit: everything drawn, with NODE_MAP.fit (16, or the app's fitPadding) between the outermost of it and the stage's
   * edge on the axis that binds, and 16 clear of the controls and the key hints. What is drawn depends on the zoom (titles, small cards, bodies, which titles
   * have room), so it is found, then found again for what would be drawn there. `quick`: dots only, for the frames
   * while the map is still settling.
   */
  /** The level to hold from, for a view at rest on Fit: titles, as a map is when it is first drawn. So titles stay
   *  down to their line less the slack, and small cards begin at their line. */
  const REST = 1;
  function fitView(quick = false): NodeMapView {
    if (!n || !width || !height) return { scale: 1, x: width / 2 || 0, y: height / 2 || 0 };
    const style = props.nodeStyle;
    const auto = style !== 'dot' && style !== 'card';
    const wide = (i: number) => titleOf(props.nodes[i].title).width;
    const nodeExtent = (i: number, scale: number, titled: Uint8Array | null): readonly [number, number, number, number] => {
      // The level that zoom has at rest (see levelNow), so Fit is the same whatever came before.
      const lv = auto ? nodeMapLevel(scale, REST, !!props.full) : 0;
      // From the full cards' level a node takes the room of the app's own card: its measured size, or, before it has
      // been made, a card as wide as they come and as tall as the ones measured so far.
      if (lv === 3) { const box = guessFull ? undefined : domSize.get(i); const w = (box && box.w > 0 ? box.w : Math.min(NODE_MAP.fullWidth, width)) / 2; const h = (box && box.h > 0 ? box.h : fullGuess()) / 2; return [w, w, h, h]; }
      const named = !quick && (!titled || !!titled[i]);
      if (named && (style === 'card' || (auto && lv >= 2))) { const w = Math.round(wide(i) + 2 * NODE_MAP.cardPaddingX) / 2; return [w, w, CHIP_TALL / 2, CHIP_TALL / 2]; }
      // The current node's ring is 2 wide, 2 out; any other dot has its hairline.
      const r = rad[i] + (props.nodes[i].current ? NODE_MAP.ringOut + NODE_MAP.ring : NODE_MAP.borderWidth / 2);
      if (named && (style === 'dot' || lv === 1)) { const w = Math.max(r, wide(i) / 2); return [w, w, r, Math.max(r, rad[i] + NODE_MAP.titleGap + NODE_MAP.titleLine)]; }
      return [r, r, r, r];
    };
    type Things = { X: number[]; Y: number[]; E: ((scale: number) => readonly [number, number, number, number])[] };
    const things = (titled: Uint8Array | null, grouped: NodeMapClusters | null): Things => {
      const out: Things = { X: [], Y: [], E: [] };
      for (let i = 0; i < n; i += 1) {
        const b = grouped ? grouped.of[i] : -1;
        if (grouped && grouped.size[b] > 1) {
          if (grouped.lead[b] !== i) continue;
          const r = nodeMapClusterSize(grouped.size[b]) / 2 + (props.nodes[i].current ? NODE_MAP.ring : NODE_MAP.borderWidth) / 2;
          out.X.push(grouped.x[b]); out.Y.push(grouped.y[b]); out.E.push(() => [r, r, r, r]);
          continue;
        }
        out.X.push(layout.x[i]); out.Y.push(layout.y[i]); out.E.push((scale) => nodeExtent(i, scale, titled));
      }
      // An island's name: over its topmost node, in the middle of the island.
      if (!quick) {
        named().forEach(({ at, rows }) => {
          let left = Infinity; let right = -Infinity; let top = rows[0];
          rows.forEach((i) => { if (layout.x[i] < left) left = layout.x[i]; if (layout.x[i] > right) right = layout.x[i]; if (layout.y[i] < layout.y[top]) top = i; });
          const w = Math.round(titleOf(chipText(at)).width + 2 * NODE_MAP.cardPaddingX) / 2;
          const up = chipLift(top) + CHIP_TALL;
          out.X.push((left + right) / 2); out.Y.push(layout.y[top]); out.E.push(() => [w, w, up, 0]);
        });
      }
      return out;
    };
    const keep: NodeMapInsets = nodeMapFitPads(props.fitPadding, width, height);
    let all = things(null, null);
    // How close Fit may go. The whole map: fitMax (200%), short of the full cards. Inside a group: as close as the
    // room allows, up to the closest zoom there is, so a group of a few nodes fills the map and does not sit small in
    // its middle. Never past the closest zoom.
    const closest = nodeMapMaxZoom(props.maxZoom);
    const most = narrowed() ? closest : Math.min(closest, props.fitMax !== undefined && props.fitMax > 0 && Number.isFinite(props.fitMax) ? props.fitMax : NODE_MAP.fitMax);
    const run = () => nodeMapFitTight(all.X, all.Y, all.X.length, width, height, (i, scale) => all.E[i](scale), most, keep);
    let to = run();
    if (quick) return to;
    const cap = nodeMapTitleCap(n);
    // Which titles have room depends on the view, and the view on the titles: found again until the two agree. Past the
    // first go a title once counted stays counted, so the view only ever backs away and it settles: nothing drawn is
    // nearer the edge than 16 (a hair more than 16 when a title that was counted has no room in the end).
    const ever = new Uint8Array(n);
    const agree = () => {
    let before = '';
    for (let pass = 0; pass < 12; pass += 1) {
      const grouped = props.clusters !== false && n > 1 ? nodeMapClusters(layout.x, layout.y, n, nodeMapClusterCell(nodeMapClusterStep(to.scale)), order) : null;
      const rx = new Float32Array(n);
      const ry = new Float32Array(n);
      for (let i = 0; i < n; i += 1) { rx[i] = layout.x[i] * to.scale + to.x; ry[i] = layout.y[i] * to.scale + to.y; }
      const alone = grouped ? order.filter((i) => grouped.size[grouped.of[i]] === 1) : order;
      const lv = auto ? nodeMapLevel(to.scale, REST, !!props.full) : 0;
      const titled = new Uint8Array(n);
      if (style === 'card' || (auto && lv >= 2)) nodeMapTitles(alone, rx, ry, auto ? 1 : to.scale, width, height, cap, wide, true).forEach((i) => { titled[i] = 1; });
      else if (style === 'dot' || lv === 1) nodeMapTitles(alone, rx, ry, auto ? 1 : to.scale, width, height, cap, wide, false).forEach((i) => { titled[i] = 1; });
      if (pass >= 1) for (let i = 0; i < n; i += 1) { if (titled[i]) ever[i] = 1; else if (ever[i]) titled[i] = 1; }
      const now = `${grouped ? grouped.count : 0}:${titled.join('')}`;
      if (now === before) break;
      before = now;
      all = things(titled, grouped);
      to = run();
    }
    };
    agree();
    // The controls lie over the stage's corner: when anything would come within 16 of them, the room Fit uses ends 16 over them.
    const controls = controlsBox();
    if (controls) {
      const near = NODE_MAP.fit;
      let under = false;
      for (let i = 0; i < all.X.length && !under; i += 1) {
        const e = all.E[i](to.scale);
        const x = all.X[i] * to.scale + to.x;
        const y = all.Y[i] * to.scale + to.y;
        under = x + e[1] > controls.left - near && x - e[0] < controls.right + near && y + e[3] > controls.top - near && y - e[2] < controls.bottom + near;
      }
      if (under) { keep.bottom = Math.max(keep.bottom, height - controls.top + near); to = run(); agree(); }
    }
    // The row of key hints lies over the stage's top: the same, from the top.
    const hints = props.hints ? controlsBox('.node-map-hints') : null;
    if (hints) {
      const near = NODE_MAP.fit;
      let under = false;
      for (let i = 0; i < all.X.length && !under; i += 1) {
        const e = all.E[i](to.scale);
        const x = all.X[i] * to.scale + to.x;
        const y = all.Y[i] * to.scale + to.y;
        under = x + e[1] > hints.left - near && x - e[0] < hints.right + near && y + e[3] > hints.top - near && y - e[2] < hints.bottom + near;
      }
      if (under) { keep.top = Math.max(keep.top, hints.bottom + near); to = run(); agree(); }
    }
    return to;
  }
  /** How tall a full card not yet measured is taken to be: as the ones that have been, 160 before any has. */
  function fullGuess(): number {
    let sum = 0; let seen = 0;
    domSize.forEach((box) => { if (box.h > 0) { sum += box.h; seen += 1; } });
    return seen ? sum / seen : 160;
  }
  /**
   * Fit for every node of the app's, found while only some are on the map: where the view goes on the way back out.
   * The whole map is put in the stage's place for the one sum (its nodes each where they were, their sizes, their
   * order, their islands) and the narrowed one is put back.
   */
  function fitOfAll(): NodeMapView {
    const was = { props, layout, n, rad, order, islands, isNarrow, radMost, looseRows };
    const places: NodeMapPlaces = { ...(given.places || {}), ...(whole || {}), ...api.places() };
    props = { ...given, places };
    layout = nodeMapLayout(props.nodes, props.links, { places, seed: props.seed });
    n = props.nodes.length;
    rad = new Float32Array(n);
    for (let i = 0; i < n; i += 1) rad[i] = Math.max(props.nodes[i].current ? NODE_MAP.dotCurrent : 0, nodeMapDotSize(layout.degree[i], props.sizeByLinks === undefined ? true : props.sizeByLinks)) / 2;
    order = nodeMapTitleOrder(layout.degree, n, (i) => !!props.nodes[i].current);
    islands = nodeMapIslands(layout.island, layout.degree, n);
    looseRows = [];
    for (let i = 0; i < n; i += 1) if (layout.degree[i] === 0) looseRows.push(i);
    isNarrow = false;
    guessFull = true;
    const to = fitView();
    guessFull = false;
    ({ props, layout, n, rad, order, islands, isNarrow, radMost, looseRows } = was);
    return to;
  }
  /** What is drawn at this zoom. A level holds on a little past its line on the way out. At rest on Fit it is held
   *  from titles (REST), whatever the view came from: Fit shows, and leaves room for, the same each time, and a map
   *  that fits a hair under the titles' line keeps its titles. */
  const levelNow = () => nodeMapLevel(view.scale, fitted && !tween && !opening ? REST : level, !!props.full);
  const drifting = () => props.drift > 0 && !props.paused && !props.held && !reduced() && !document.hidden && onScreen && layout.done && fullMix < 1 && !linking;
  const say = (name: string, value: string) => { if (stage.getAttribute(name) !== value) stage.setAttribute(name, value); };
  /**
   * The keyboard is on the map, or a pointer is: `data-keys` on the stage, which the stylesheet hangs the stage's own
   * ring and a full card's ring on. True when the focus comes by the keyboard and when a key the map answers is
   * pressed; false at a press on the map and when the focus leaves. A browser's own :focus-visible stays on after a
   * press on a map that already has the focus, and is on in a page the app focused from script, so it is not the sign.
   */
  const byKeys = (keys: boolean) => { if (keysOn !== keys) { keysOn = keys; dirty = true; } say('data-keys', keys ? 'true' : 'false'); };
  /** How many nodes the body node `i` is in holds: 1 when it is by itself. */
  const together = (i: number) => (bodies && i >= 0 && i < n ? bodies.size[bodies.of[i]] : 1);
  const bodyKey = (lead: number, size: number) => lead * 8192 + Math.min(size, 8191);

  /** The theme's colours and the map's typeface, as the canvas's own CSS resolves them (NodeMap.scss). */
  function look(): void {
    const style = getComputedStyle(canvas);
    colors = {
      text: style.color,
      line: style.borderTopColor,
      muted: style.borderRightColor,
      surface: style.borderBottomColor,
      accent: style.borderLeftColor,
      bg: style.outlineColor,
      border: style.textDecorationColor,
      hover: style.caretColor,
    };
    family = style.fontFamily;
    const next = `${NODE_MAP.titleWeight} ${NODE_MAP.titleSize}px ${family}`;
    if (next !== font) { font = next; cut.clear(); }
    dirty = true;
    titlesDirty = true;
  }

  /** A title as it is drawn: whole, or cut to NODE_MAP.titleMax with an ellipsis the map adds. */
  function titleOf(text: string): { text: string; width: number } {
    const had = cut.get(text);
    if (had) return had;
    let out = { text, width: 0 };
    if (ctx) {
      ctx.font = font;
      const whole = ctx.measureText(text).width;
      if (whole <= NODE_MAP.titleMax) out = { text, width: whole };
      else {
        let low = 0;
        let high = text.length;
        while (low < high) {
          const mid = (low + high + 1) >> 1;
          if (ctx.measureText(`${text.slice(0, mid).trimEnd()}${CUT}`).width <= NODE_MAP.titleMax) low = mid; else high = mid - 1;
        }
        const short = `${text.slice(0, low).trimEnd()}${CUT}`;
        out = { text: short, width: ctx.measureText(short).width };
      }
    }
    cut.set(text, out);
    return out;
  }

  /**
   * Finds the bodies for the zoom as it is. `eased`: the nodes travel from where they are drawn to where they now
   * belong (a body opening or closing); not eased, they are there at once.
   */
  function gather(eased: boolean): void {
    const on = props.clusters !== false && n > 1;
    const k = inOut(bodyK);
    if (pax.length !== n) { pax = new Float64Array(n); pay = new Float64Array(n); ax = new Float64Array(n); ay = new Float64Array(n); eased = false; }
    const was = bodies;
    // Where each node is drawn now: where it travels from.
    if (eased) for (let i = 0; i < n; i += 1) { pax[i] += (ax[i] - pax[i]) * k; pay[i] += (ay[i] - pay[i]) * k; }
    step = on ? nodeMapClusterStep(view.scale, step) : undefined;
    bodies = on ? nodeMapClusters(layout.x, layout.y, n, nodeMapClusterCell(step as number), order) : null;
    for (let i = 0; i < n; i += 1) {
      const b = bodies ? bodies.of[i] : -1;
      const one = b < 0 || bodies!.size[b] === 1;
      ax[i] = one ? layout.x[i] : bodies!.x[b];
      ay[i] = one ? layout.y[i] : bodies!.y[b];
    }
    gone = [];
    kept = new Set<number>();
    if (eased && !reduced()) {
      // A body that holds the same nodes as before stays as it is; the others fade out where they were.
      const next = new Set<number>();
      if (bodies) for (let b = 0; b < bodies.count; b += 1) if (bodies.size[b] > 1) next.add(bodyKey(bodies.lead[b], bodies.size[b]));
      if (was) {
        for (let b = 0; b < was.count; b += 1) {
          if (was.size[b] < 2) continue;
          const key = bodyKey(was.lead[b], was.size[b]);
          if (next.has(key)) kept.add(key); else gone.push({ x: was.x[b], y: was.y[b], size: was.size[b] });
        }
      }
      bodyK = 0;
    } else {
      bodyK = 1;
      pax.set(ax);
      pay.set(ay);
    }
    let many = 0;
    if (bodies) for (let b = 0; b < bodies.count; b += 1) if (bodies.size[b] > 1) many += 1;
    say('data-bodies', String(many));
    dirty = true;
    titlesDirty = true;
  }

  /** The layout for the props' nodes and links: what is on the map keeps its place, and only new nodes are placed. */
  /** These places say nothing new: each node's is the one it was given before, or where the node is now; and none given before is left out. */
  function samePlaces(next: NodeMapPlaces | null | undefined): boolean {
    if (!made) return false;
    // Places are told to a tenth (layout.places()), so one handed back is within 0.05 of where its node is.
    const near = (a: number, b: number) => Math.abs(a - b) <= 0.051;
    for (let i = 0; i < n; i += 1) {
      const id = layout.ids[i];
      const now = next ? next[id] : undefined;
      const was = givenPlaces ? givenPlaces[id] : undefined;
      if (!now) { if (was) return false; continue; }
      if (was && near(now.x, was.x) && near(now.y, was.y)) continue;
      if (near(now.x, layout.x[i]) && near(now.y, layout.y[i])) continue;
      // A node a new link is bringing in: where it is going is its place.
      const at = travel ? travel.rows.indexOf(i) : -1;
      if (at >= 0 && travel && near(now.x, travel.tx[at]) && near(now.y, travel.ty[at])) continue;
      return false;
    }
    return true;
  }

  function build(): void {
    let fitNew = false;
    const sig = signature(props.nodes, props.links);
    // New places are places that differ, not another object holding the same ones: an app that makes its `places`
    // afresh at every render (or hands back what onPlacesChange gave it) has changed nothing, and a map made again
    // for it would take its full cards away and drop what is selected, for a change of one node's colour.
    // (With other nodes or links the map is made again whatever they say, and the places handed in are then used.)
    const placesChanged = props.places !== givenPlaces && (sig !== made || !samePlaces(props.places));
    if (!placesChanged && made) givenPlaces = props.places;
    const focusId = focus >= 0 && focus < n ? layout.ids[focus] : null;
    let fresh = false;
    // A view at rest on Fit whose map has lost nodes or changed links, and gained none: it stays where it is.
    let fitKept = false;
    if (sig !== made || placesChanged) {
      // Nodes a link was bringing in when the map is made again: each is at its place for the sums, and goes on
      // from where it is drawn.
      const mid = new Map<string, { x: number; y: number }>();
      if (travel) {
        const t = travel;
        t.rows.forEach((j, at) => { if (j < n) { mid.set(layout.ids[j], { x: layout.x[j], y: layout.y[j] }); layout.x[j] = t.tx[at]; layout.y[j] = t.ty[at]; } });
        travel = null;
      }
      const known: NodeMapPlaces = { ...(made ? layout.places() : {}), ...(placesChanged && props.places ? props.places : {}) };
      // Exact places for what is drawn now, so a rebuild moves nothing by a tenth of a px: a place handed in that is
      // where its node already is (places are told to a tenth) is that node's own place, not a new one.
      if (made) for (let i = 0; i < n; i += 1) {
        const given_ = placesChanged && props.places ? props.places[layout.ids[i]] : undefined;
        if (!given_ || (Math.abs(given_.x - layout.x[i]) <= 0.051 && Math.abs(given_.y - layout.y[i]) <= 0.051)) known[layout.ids[i]] = { x: layout.x[i], y: layout.y[i] };
      }
      // What each node that stays carries over to the map made again, by its id: how far it is to the app's full card
      // and that card's size, where the pointer has pushed it, and whether it is the one under the pointer, pressed
      // or selected. A map whose links change, or that a node leaves, is then the same picture but for that.
      const old = made ? { ids: layout.ids, n, domK, dom, ox, oy, hover, pressed, handleOn, picked, rows: domRows, live: domLive, size: new Map(domSize), els: new Set(domEl), island: layout.island, names: new Set(linkNames) } : null;
      givenPlaces = props.places;
      made = sig;
      picked = new Set();
      arriving = null;
      chosen = -1;
      // A map taller than it is wide (a phone held upright) stands its nodes as far apart across as down, so it uses the
      // height it has. Only a map that places every node itself: saved places keep the shape they were saved in.
      layout = nodeMapLayout(props.nodes, props.links, { places: known, seed: props.seed, aspect: tall() && !Object.keys(known).length ? NODE_MAP.aspectTall : undefined });
      n = props.nodes.length;
      sx = new Float32Array(n);
      sy = new Float32Array(n);
      ox = new Float32Array(n);
      oy = new Float32Array(n);
      rad = new Float32Array(n);
      titledDot = new Uint8Array(n);
      titledCard = new Uint8Array(n);
      dom = new Uint8Array(n);
      domK = new Float32Array(n);
      came = null;
      cameK = 1;
      domLive = [];
      domEl.clear();
      domRows = [];
      domSize.clear();
      dotTitles = [];
      cardTitles = [];
      pushed = false;
      away = false;
      hover = -1;
      pressed = -1;
      // A link being drawn, and what the pointer was on, were rows of the map as it was.
      if (linking) endLinking(false);
      handles = null;
      handleOver = -1;
      handleOn = -1;
      linkOver = -1;
      linkDown = -1;
      rowOf = new Map();
      for (let i = 0; i < n; i += 1) rowOf.set(layout.ids[i], i);
      let stayed = 0;
      if (old) {
        const to = (i: number): number => { const row = i >= 0 && i < old.n ? rowOf.get(old.ids[i]) : undefined; return row === undefined ? -1 : row; };
        for (let i = 0; i < old.n; i += 1) {
          const j = to(i);
          if (j < 0) continue;
          stayed += 1;
          domK[j] = old.domK[i];
          dom[j] = old.dom[i];
          ox[j] = old.ox[i];
          oy[j] = old.oy[i];
          if (ox[j] !== 0 || oy[j] !== 0) { away = true; pushed = true; }
          const box = old.size.get(i);
          if (box) domSize.set(j, box);
          if (old.els.has(i)) domEl.add(j);
        }
        const rows = (list: number[]) => list.map(to).filter((j) => j >= 0).sort((a, b) => a - b);
        domRows = rows(old.rows);
        domLive = rows(old.live);
        hover = to(old.hover);
        pressed = to(old.pressed);
        handleOn = to(old.handleOn);
        // The map's own selection stays on the nodes that stay; the app is told when one of them has left.
        if (!kept_() && old.picked.size) {
          picked = new Set(rows([...old.picked]));
          if (picked.size !== old.picked.size) props.onSelect?.([...picked].map((i) => layout.ids[i]));
        }
      }
      focus = focusId === null ? -1 : layout.ids.indexOf(focusId);
      fresh = true;
      // A link made between a node with no link and an island, or between two islands: the smaller side (of two
      // alike, the one the link was drawn to) is brought, as one, to where that link is about as long as the others
      // (nodeMapPullIn). No other node moves. It eases there (below); the app is told the places when it has.
      const starts = new Map<number, { x: number; y: number }>();
      mid.forEach((place, id) => { const j = rowOf.get(id); if (j !== undefined) starts.set(j, place); });
      if (old && !refocusing && layout.placing === 0 && width > 0 && drawn > 0 && !opening) {
        const added: [number, number][] = [];
        for (let l = 0; l < layout.from.length; l += 1) if (!old.names.has(nodeMapLinkName(layout.ids[layout.from[l]], layout.ids[layout.to[l]]))) added.push([layout.from[l], layout.to[l]]);
        if (added.length > 0 && added.length <= NODE_MAP.linkPullMost) {
          const wasRow = new Map<string, number>();
          for (let i = 0; i < old.n; i += 1) wasRow.set(old.ids[i], i);
          // Each island as it was, as rows of the map as it is.
          const sides = new Map<number, number[]>();
          for (let j = 0; j < n; j += 1) { const o = wasRow.get(layout.ids[j]); if (o === undefined) continue; const key = old.island[o]; const list = sides.get(key); if (list) list.push(j); else sides.set(key, [j]); }
          const gone = new Set<number>();
          const was: [number, number][] = [];
          for (let l = 0; l < layout.from.length; l += 1) if (old.names.has(nodeMapLinkName(layout.ids[layout.from[l]], layout.ids[layout.to[l]]))) was.push([layout.from[l], layout.to[l]]);
          added.forEach(([a, b]) => {
            const oa = wasRow.get(layout.ids[a]);
            const ob = wasRow.get(layout.ids[b]);
            if (oa === undefined || ob === undefined || old.island[oa] === old.island[ob] || gone.has(a) || gone.has(b)) return;
            const A = sides.get(old.island[oa]) || [a];
            const B = sides.get(old.island[ob]) || [b];
            const rows = A.length < B.length ? A : B;
            const inRows = new Set(rows);
            const ties = added.filter(([from, to]) => inRows.has(from) !== inRows.has(to)).map(([from, to]) => (inRows.has(from) ? [from, to] as const : [to, from] as const));
            // Already as near as the map's own links are long: it stays where the person put it.
            if (!nodeMapLinkLong(layout.x, layout.y, ties, was, { aspect: layout.aspect })) return;
            const by = nodeMapPullIn(layout.x, layout.y, n, rows, ties, { group: layout.island, degree: layout.degree, aspect: layout.aspect });
            if (Math.hypot(by.dx, by.dy) < 0.5) return;
            rows.forEach((j) => { if (!starts.has(j)) starts.set(j, { x: layout.x[j], y: layout.y[j] }); layout.x[j] += by.dx; layout.y[j] += by.dy; gone.add(j); });
          });
        }
      }
      if (starts.size) {
        const next = { rows: [] as number[], fx: [] as number[], fy: [] as number[], tx: [] as number[], ty: [] as number[], k: 0 };
        starts.forEach((from, j) => {
          if (Math.hypot(from.x - layout.x[j], from.y - layout.y[j]) <= 0.05) return;
          next.rows.push(j); next.fx.push(from.x); next.fy.push(from.y); next.tx.push(layout.x[j]); next.ty.push(layout.y[j]);
        });
        if (next.rows.length) {
          // With less motion asked for it is there at once; the app is told at the next picture either way.
          if (reduced()) placesDue = true;
          else { travel = next; next.rows.forEach((j, at) => { layout.x[j] = next.fx[at]; layout.y[j] = next.fy[at]; }); }
        }
      }
      if (!layout.done) {
        settleFrom = now();
        settlingSaid = false;
      }
      // A map that places every node itself opens from a ball; one whose places were given, or with only some new
      // nodes, is simply there. With less motion asked for nothing is seen to move into place at all.
      // Asked for "always", it also opens from the ball the first time it is made, saved places or not (and again when
      // it is shown again: replay). Never because only some nodes are shown, or all of them again.
      opening = props.unravel !== false && !reduced() && n > 1 && !refocusing && (layout.placing === n || (ballDue && nodeMapUnravelLook(props.unravel).when === 'always')) ? 'ball' : '';
      if (!refocusing) ballDue = false;
      openMs = 0;
      turnedMs = 0;
      islands = nodeMapIslands(layout.island, layout.degree, n);
      looseRows = [];
      for (let i = 0; i < n; i += 1) if (layout.degree[i] === 0) looseRows.push(i);
      chips = [];
      pill = null;
      chipOver = -1;
      chipDown = -1;
      say('data-unravel', String(opening !== ''));
      // Fit is found again for a map that is new or has new nodes: they must be seen. One that only lost nodes or
      // changed its links keeps its view (below), so nothing but what left is seen to change.
      fitNew = fitted && width > 0 && (!old || stayed < n || refocusing || !!opening);
      fitKept = fitted && width > 0 && !fitNew;
    }
    order = nodeMapTitleOrder(layout.degree, n, (i) => !!props.nodes[i].current);
    radMost = NODE_MAP.dot / 2;
    for (let i = 0; i < n; i += 1) {
      rad[i] = Math.max(props.nodes[i].current ? NODE_MAP.dotCurrent : 0, nodeMapDotSize(layout.degree[i], props.sizeByLinks === undefined ? true : props.sizeByLinks)) / 2;
      if (rad[i] > radMost) radMost = rad[i];
    }
    // Fit, once the dots have their sizes and the titles their order: a map given its places is fitted here and not again.
    if (fitNew) { view = fitView(); fitScale = view.scale; }
    // What is left would be drawn a good deal bigger (most of the map has gone, as a search leaves it): the view
    // eases to its Fit. Otherwise it stays, and is still taken to rest on Fit.
    if (fitKept) {
      const to = fitView();
      fitScale = to.scale;
      if (to.scale > view.scale * 1.25) { moved(to, true, NODE_MAP.focusFadeMs); fitted = true; }
    }
    if (kept_()) syncPicked();
    // Dots of one colour are one path: the rows by colour, the faded ones apart.
    const by = new Map<string, { color: string; faded: boolean; rows: number[] }>();
    props.nodes.forEach((node, i) => {
      const key = `${node.faded ? 1 : 0}${node.color || ''}`;
      let group = by.get(key);
      if (!group) { group = { color: node.color || '', faded: !!node.faded, rows: [] }; by.set(key, group); }
      group.rows.push(i);
    });
    groups = [...by.values()];
    // A link's look: 0 solid, 1 dashed, and 2 more when a node at one of its ends is faded.
    linkLooks = new Uint8Array(layout.from.length);
    for (let l = 0; l < layout.from.length; l += 1) {
      const link = props.links[layout.linkOf[l]];
      const faded = props.nodes[layout.from[l]].faded || props.nodes[layout.to[l]].faded;
      linkLooks[l] = (link && link.style === 'dashed' ? 1 : 0) + (faded ? 2 : 0);
    }
    linkNames = [];
    for (let l = 0; l < layout.from.length; l += 1) linkNames.push(nodeMapLinkName(layout.ids[layout.from[l]], layout.ids[layout.to[l]]));
    // The chosen link, found again among the links there are now: gone when the app has taken it away.
    linkSel = -1;
    if (linkIds && props.onUnlink) for (let l = 0; l < layout.from.length && linkSel < 0; l += 1) { const link = props.links[layout.linkOf[l]]; if (link && link.from === linkIds.from && link.to === linkIds.to) linkSel = l; }
    if (linkSel < 0) { linkIds = null; unlinkAt = null; unlinkOver = false; unlinkDown = false; }
    say('data-nodes', String(n));
    say('data-settled', String(layout.done));
    if (fresh || (props.clusters !== false) !== !!bodies) gather(false);
    dirty = true;
    titlesDirty = true;
  }

  function size(): void {
    const box = stage.getBoundingClientRect();
    const w = Math.round(stage.clientWidth || box.width);
    const h = Math.round(stage.clientHeight || box.height);
    const r = Math.min(2, window.devicePixelRatio || 1);
    if (w === width && h === height && r === ratio) return;
    // Made before it was in the page (Respawn): its colours can be read only now.
    if (!width && w) look();
    const firstSize = !width && w > 0;
    // Shown again (it had no size while its tab was put away): a map that asks for the ball "always" opens from it again.
    const again = firstSize && everSized;
    if (w > 0) everSized = true;
    width = w;
    height = h;
    ratio = r;
    say('data-narrow', String(w > 0 && w < NODE_MAP.narrow));
    // The first size: a map that turns out taller than wide, with nothing placed yet, is laid out again for that shape.
    if (firstSize && tall() && n > 0 && layout.placing === n && layout.pass === 0) { made = ''; givenPlaces = undefined; build(); }
    canvas.width = Math.max(1, Math.round(w * r));
    canvas.height = Math.max(1, Math.round(h * r));
    if (over) { over.width = canvas.width; over.height = canvas.height; overDrawn = false; }
    if (fitted) {
      view = fitView(); fitScale = view.scale; tween = null; zoomTo = null;
      // A new size is a new Fit: the bodies are found for it at once, with nothing to ease from.
      if (layout.done) { step = undefined; gather(false); }
    } else fitScale = fitView().scale;
    dirty = true;
    titlesDirty = true;
    if (again && nodeMapUnravelLook(props.unravel).when === 'always') api.replay();
    wake();
  }

  /** How much of the way from the ball's opening the full cards may show: none on the ball, the last 0.15 of the opening, then all. */
  const openFull = () => (opening ? openEnd : 1);
  /** How far node `i` is from its small card (0) to the app's full card (1), eased: its size, its corner and what it holds go by this. */
  const fullOn = (i: number) => (i < domK.length && domK[i] > 0 ? inOut(domK[i]) * openFull() : 0);
  const cardIn = nodeMapCardIn;
  /** The full cards on their way in or out move a step. True while any is on its way. */
  function stepFull(ms: number): boolean {
    const want = !!props.full && level === 3;
    const by = reduced() || !drawn ? 1 : (ms || 16) / NODE_MAP.levelMorphMs;
    let moving = false;
    const live: number[] = [];
    const seen = (i: number) => {
      if (i >= n) return;
      const to = want && dom[i] ? 1 : 0;
      const from = domK[i];
      // A card the page has not made yet waits: the small card stays whole until there is something to grow into.
      let next = from;
      if (to > from) { if (domEl.has(i)) next = Math.min(1, from + by); }
      else if (to < from) next = Math.max(0, from - by);
      if (next !== from) { domK[i] = next; dirty = true; }
      if (next !== to) moving = true;
      if (next > 0 || to > 0) live.push(i);
    };
    const had = new Set<number>();
    domRows.forEach((i) => { had.add(i); seen(i); });
    domLive.forEach((i) => { if (!had.has(i)) seen(i); });
    live.sort((a, b) => a - b);
    if (live.length !== domLive.length || live.some((i, at) => domLive[at] !== i)) { domLive = live; titlesDirty = true; dirty = true; }
    return moving;
  }
  /** True when node `i` is drawn as the app's own card. */
  const asFull = (i: number) => fullMix > 0 && !!dom[i];
  /** True when node `i` is drawn as a small card (wholly or fading in). */
  const asCard = (i: number) => cardMix > 0 && !!titledCard[i];
  /** The box of the small card of node `i`: left, top, width, height. */
  function cardBox(i: number): [number, number, number, number] {
    const w = Math.round(titleOf(props.nodes[i].title).width + 2 * NODE_MAP.cardPaddingX);
    const h = NODE_MAP.titleLine + 2 * NODE_MAP.cardPaddingY;
    return [Math.round(sx[i] - w / 2), Math.round(sy[i] - h / 2), w, h];
  }

  /** Whether a box drawn to select touches node `i` as it is drawn now: its body's round, the app's full card, its small card, or its dot. */
  function touched(box: { left: number; top: number; right: number; bottom: number }, i: number): boolean {
    const [halfW, halfH, round] = shapeOf(i);
    return nodeMapBoxTouches(box, sx[i], sy[i], halfW, halfH, round);
  }
  /** Node `i` as it is drawn now, about its middle: half its width, half its height, and whether it is a round. */
  function shapeOf(i: number): [number, number, boolean] {
    const size = together(i);
    if (size > 1) { const r = nodeMapClusterSize(size) / 2; return [r, r, true]; }
    const full = dom[i] && fullMix > 0.5 ? domSize.get(i) : undefined;
    if (full && full.w > 0 && full.h > 0) return [full.w / 2, full.h / 2, false];
    if (asCard(i) && cardMix > 0.5) { const [, , w, h] = cardBox(i); return [w / 2, h / 2, false]; }
    const r = rad[i] + NODE_MAP.borderWidth / 2;
    return [r, r, true];
  }

  /** The node at a spot of the stage: a full card or a small card it is inside, else the nearest dot or body within reach, else the dot whose title it is on. -1 for none. */
  function hit(x: number, y: number, reach: number): number {
    if (fullMix > 0.5) {
      for (let k = 0; k < domRows.length; k += 1) {
        const i = domRows[k];
        const box = domSize.get(i);
        if (box && Math.abs(x - sx[i]) <= box.w / 2 && Math.abs(y - sy[i]) <= box.h / 2) return i;
      }
    }
    if (cardMix > 0.5) {
      for (let k = cardTitles.length - 1; k >= 0; k -= 1) {
        const [left, top, w, h] = cardBox(cardTitles[k]);
        if (x >= left && x <= left + w && y >= top && y <= top + h) return cardTitles[k];
      }
    }
    const over = nodeMapNearest(sx, sy, n, x, y, Math.max(reach, NODE_MAP.clusterBodyMax / 2, radMost));
    if (over >= 0) {
      const far = Math.hypot(sx[over] - x, sy[over] - y);
      const size = together(over);
      if (far <= Math.max(reach, size > 1 ? nodeMapClusterSize(size) / 2 : rad[over])) return over;
    }
    // A dot's title under it is the node too: a press on the name is a press on the node. The dots come first, so a
    // title that runs under another node's dot leaves that dot its own.
    const onName = (i: number) => { const box = titleBox(i); return !!box && x >= box.left && x <= box.left + box.width && y >= box.top && y <= box.top + box.height; };
    if (onName(hover)) return hover;
    if (focusShown && onName(focus)) return focus;
    if (titleMix > 0.5) for (let k = dotTitles.length - 1; k >= 0; k -= 1) if (onName(dotTitles[k])) return dotTitles[k];
    return -1;
  }
  /** The box of node `i`'s title under its dot, as it answers the pointer (nodeMapTitleBox); null when it is drawn as anything but a dot with its title. */
  function titleBox(i: number): { left: number; top: number; width: number; height: number } | null {
    if (i < 0 || i >= n || opening || together(i) > 1 || cardMix > 0.5 || (dom[i] && fullMix > 0.5)) return null;
    // The node under the pointer and the one the keys are on always say their title; the others when the level has titles.
    if (!(i === hover || (focusShown && i === focus) || (titledDot[i] && titleMix > 0.5))) return null;
    return nodeMapTitleBox(sx[i], sy[i], rad[i], titleOf(props.nodes[i].title).width);
  }

  /** Which nodes are the app's full cards: single nodes on the stage, the nearest the middle first, NODE_MAP.fullMost at the most, and the active one always. */
  function pickFull(): void {
    const want = !!props.full && level === 3;
    if (!want) {
      if (fullMix <= 0 && domRows.length && !domLive.length) { domRows = []; dom.fill(0); }
      return;
    }
    const rows: number[] = [];
    const halfW = NODE_MAP.fullWidth / 2;
    const halfH = NODE_MAP.fullMaxHeight / 2;
    for (let i = 0; i < n; i += 1) {
      if (together(i) > 1) continue;
      const x = layout.x[i] * view.scale + view.x;
      const y = layout.y[i] * view.scale + view.y;
      if (x < -halfW || x > width + halfW || y < -halfH || y > height + halfH) continue;
      rows.push(i);
    }
    const middle = (i: number) => Math.hypot(layout.x[i] * view.scale + view.x - width / 2, layout.y[i] * view.scale + view.y - height / 2);
    // The active card first, always; then, so nothing changes under the eye as the map moves, the cards already
    // shown; then the nearest the middle.
    const far = (i: number) => middle(i) - (i === focus ? 2e6 : dom[i] ? 1e6 : 0);
    rows.sort((a, b) => far(a) - far(b) || a - b);
    {
      // A card not yet measured is taken to be as tall as the ones that have been (160 before any has).
      let sum = 0; let seen = 0;
      domSize.forEach((box) => { if (box.h > 0) { sum += box.h; seen += 1; } });
      const guess = seen ? sum / seen : 160;
      const boxes: NodeMapBox[] = rows.map((i) => { const box = domSize.get(i); return { x: layout.x[i] * view.scale + view.x, y: layout.y[i] * view.scale + view.y, w: box && box.w > 0 ? box.w : Math.min(NODE_MAP.fullWidth, width), h: box && box.h > 0 ? box.h : guess }; });
      const keep = nodeMapApart(boxes).map((b) => rows[b]);
      rows.length = 0;
      keep.forEach((i) => rows.push(i));
    }
    // In the order of the nodes, so the page's own order (and the Tab key's) does not change as the map moves.
    rows.sort((a, b) => a - b);
    domRows = rows;
    dom.fill(0);
    rows.forEach((i) => { dom[i] = 1; });
  }

  /** Tells the wrapper which full cards to make, when that has changed. */
  function tell(): void {
    // The full ones, and those still on their way out.
    const rows = domLive.length ? [...new Set([...domRows, ...domLive])].sort((a, b) => a - b) : domRows;
    const ids = rows.map((i) => layout.ids[i]);
    const active = focus >= 0 && focus < n && dom[focus] ? layout.ids[focus] : null;
    const next = `${ids.join('\u0001')}\u0000${active}`;
    if (next === told) return;
    told = next;
    say('data-cards', String(ids.length));
    props.onCards?.(ids, active);
  }

  /** The full cards, each on its node; the active one alone takes the keys and the pointer. */
  function placeCards(measure: boolean): void {
    if (!layer) return;
    // The layer is there while any card is; each card comes and goes by itself (below).
    const shown = domLive.length && openFull() > 0 ? '1' : '0';
    domEl.clear();
    // Nothing written while it is not shown (the stylesheet has it clear), so the layer at rest is as it was made.
    if (shown === '0') { if (layer.style.opacity) { layer.style.removeProperty('opacity'); if (!layer.getAttribute('style')) layer.removeAttribute('style'); } }
    else if (layer.style.opacity !== shown) layer.style.opacity = shown;
    const cards = layer.children;
    for (let c = 0; c < cards.length; c += 1) {
      const el = cards[c] as HTMLElement;
      const i = el.dataset.node === undefined ? -1 : layout.ids.indexOf(el.dataset.node);
      if (i < 0) continue;
      domEl.add(i);
      // On its way from a small card: it grows from that card's box and what it holds comes in over the first half.
      const on = fullOn(i);
      let grow = '';
      const size = domSize.get(i);
      if (on < 1 && size && size.w > 0 && size.h > 0) { const [, , w0, h0] = cardBox(i); grow = ` scale(${Math.round((w0 + (size.w - w0) * on) / size.w * 1000) / 1000}, ${Math.round((h0 + (size.h - h0) * on) / size.h * 1000) / 1000})`; }
      const to = `translate(${Math.round(sx[i])}px, ${Math.round(sy[i])}px) translate(-50%, -50%)${grow}`;
      if (el.style.transform !== to) el.style.transform = to;
      const clear = on >= 1 ? '' : String(Math.round(nodeMapGrow(on).full * 100) / 100);
      if (el.style.opacity !== clear) { if (clear) el.style.opacity = clear; else el.style.removeProperty('opacity'); }
      const active = i === focus && !!dom[i];
      if (el.hasAttribute('inert') === active) el.toggleAttribute('inert', !active);
      if ((el.dataset.active === 'true') !== active) el.dataset.active = String(active);
      if ((el.dataset.selected === 'true') !== picked.has(i)) { if (picked.has(i)) el.dataset.selected = 'true'; else delete el.dataset.selected; }
      if (measure) {
        const had = domSize.get(i);
        const w = el.offsetWidth; const h = el.offsetHeight;
        if (!had || had.w !== w || had.h !== h) { domSize.set(i, { w, h }); titlesDirty = true; dirty = true; if (fitted) { refit = true; wake(); } }
      }
    }
  }

  /** Where the anchor goes: the node the Panel is open on, else the one the keyboard is on. */
  function place(): void {
    placeCards(false);
    if (!anchor) return;
    const heldAt = props.held ? layout.ids.indexOf(props.held) : -1;
    const at = heldAt >= 0 ? heldAt : focus;
    if (at < 0 || at >= n) { if (!anchor.hidden) anchor.hidden = true; return; }
    const size = together(at);
    let room = { w: 2 * rad[at], h: 2 * rad[at] };
    let under = 0;
    if (size > 1) room = { w: nodeMapClusterSize(size), h: nodeMapClusterSize(size) };
    else if (asCard(at) && cardMix > 0.5) { const [, , w, h] = cardBox(at); room = { w, h }; }
    // A dot's box takes its title in, so a Panel under it does not lie over the title.
    else if (titledDot[at] && titleMix > 0.5) under = NODE_MAP.titleGap + NODE_MAP.titleLine;
    const left = `${Math.round(sx[at] - room.w / 2)}px`;
    const top = `${Math.round(sy[at] - room.h / 2)}px`;
    room.h += under;
    const spotAt = `${Math.round(sx[at])},${Math.round(sy[at])}`;
    if (anchor.dataset.at !== spotAt) anchor.dataset.at = spotAt;
    if (anchor.hidden) anchor.hidden = false;
    if (anchor.style.left !== left) anchor.style.left = left;
    if (anchor.style.top !== top) anchor.style.top = top;
    if (anchor.style.width !== `${Math.round(room.w)}px`) anchor.style.width = `${Math.round(room.w)}px`;
    if (anchor.style.height !== `${Math.round(room.h)}px`) anchor.style.height = `${Math.round(room.h)}px`;
    if (anchor.dataset.node !== layout.ids[at]) anchor.dataset.node = layout.ids[at];
    if (anchor.dataset.together !== String(size)) anchor.dataset.together = String(size);
  }

  function rounded(x: number, y: number, w: number, h: number, r: number): void {
    if (!ctx) return;
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /** Which titles and which small cards are drawn, from where the nodes rest (never from where a drift has them, so none comes and goes as two pass). */
  function pickTitles(): void {
    titlesDirty = false;
    titledDot.fill(0);
    titledCard.fill(0);
    dotTitles = [];
    cardTitles = [];
    const rx = new Float32Array(n);
    const ry = new Float32Array(n);
    for (let i = 0; i < n; i += 1) { rx[i] = ax[i] * view.scale + view.x; ry[i] = ay[i] * view.scale + view.y; }
    const alone = bodies ? order.filter((i) => bodies!.size[bodies!.of[i]] === 1) : order;
    const wide = (i: number) => titleOf(props.nodes[i].title).width;
    const style = props.nodeStyle;
    const auto = style !== 'dot' && style !== 'card';
    // By the zoom, a level says whether there are titles at all; a map that is always dots keeps its own rule (none
    // zoomed out under 50% on a map of more than 60).
    if (style === 'dot' || (auto && (level >= 1 || titleMix > 0) && (level < 2 || cardMix < 1))) {
      dotTitles = nodeMapTitles(alone, rx, ry, auto ? 1 : view.scale, width, height, nodeMapTitleCap(n), wide, false);
    }
    if (style === 'card' || (auto && (level >= 2 || cardMix > 0))) {
      cardTitles = nodeMapTitles(alone, rx, ry, auto ? 1 : view.scale, width, height, nodeMapTitleCap(n), wide, true);
    }
    dotTitles.forEach((i) => { titledDot[i] = 1; });
    cardTitles.forEach((i) => { titledCard[i] = 1; });
    pickFull();
    say('data-titles', String(cardMix > 0.5 ? cardTitles.length : titleMix > 0.5 ? dotTitles.length : 0));
  }

  /** The name a node is said by: its label, else its title. */
  const nameOf = (i: number) => (i >= 0 && i < n ? props.nodes[i].label || props.nodes[i].title : '');
  const idsOf = (l: number) => props.links[layout.linkOf[l]];
  /** True when node `i` is drawn as a small card now: it has its title's card, or it is the one the pointer or the keys are on, which always says its title. */
  const cardNow = (i: number) => cardMix > 0.5 && !(dom[i] && fullMix > 0.5) && (!!titledCard[i] || i === hover || (focusShown && i === focus));
  /** How far node `i`'s edges are from its middle as it is drawn now, and whether it is a card (four handles) or a dot (two). */
  function edgeOf(i: number): { w: number; h: number; card: boolean } {
    const full = dom[i] && fullMix > 0.5 ? domSize.get(i) : undefined;
    if (full && full.w > 0 && full.h > 0) return { w: full.w / 2, h: full.h / 2, card: true };
    if (cardNow(i)) { const [, , w, h] = cardBox(i); return { w: w / 2, h: h / 2, card: true }; }
    // A dot's edge, for its handles, is the edge of the round wash the pointer lights under it (24 across, more for a
    // big dot), so a handle never lies on the wash or on the current node's ring.
    const r = Math.max(NODE_MAP.hover / 2, rad[i] + NODE_MAP.ringOut + NODE_MAP.ring);
    return { w: r, h: r, card: false };
  }
  /** The node that carries the link handles now: the one a link is being dragged from, else the one under the pointer, the one the keys are on, the one last pressed with a finger, a lone selected one. -1: none. */
  function handleNode(): number {
    if (!props.linkHandles || opening || !layout.done || n < 2 || band || pinch || (drag && drag.moved)) return -1;
    if (linking) return linking.by === 'pointer' ? linking.from : -1;
    const ok = (i: number) => i >= 0 && i < n && together(i) === 1;
    if (ok(hover)) return hover;
    if (focusShown && ok(focus)) return focus;
    if (ok(handleOn)) return handleOn;
    if (picked.size === 1) { const [only] = [...picked]; if (ok(only)) return only; }
    return -1;
  }
  /** The handle at a spot of the stage: its place among the handles drawn, when the spot is nearer its middle than its node's. -1: none. */
  function handleAt(x: number, y: number): number {
    if (!handles || linking) return -1;
    // A handle lies on its node's edge: off the node it answers within its reach, on the node only where it is drawn.
    const edge = edgeOf(handles.i);
    const k = nodeMapHandleHit(handles.list, x, y, { x: sx[handles.i], y: sy[handles.i], halfW: edge.w, halfH: edge.h, round: !edge.card });
    if (k < 0) return -1;
    const h = handles.list[k];
    return Math.hypot(h.x - x, h.y - y) <= Math.hypot(sx[handles.i] - x, sy[handles.i] - y) ? k : -1;
  }
  /** The link at a spot of the stage, within `reach` of its line: its row among the layout's links, the nearest. -1: none, and none where links can't be chosen. */
  function linkAt(x: number, y: number, reach: number): number {
    if (!props.onUnlink || opening || !layout.done) return -1;
    let best = -1;
    let least = reach;
    for (let l = 0; l < layout.from.length; l += 1) {
      const a = layout.from[l];
      const b = layout.to[l];
      if (a === b || (bodies && bodies.of[a] === bodies.of[b])) continue;
      const far = nodeMapLinkFar(sx[a], sy[a], sx[b], sy[b], x, y);
      if (far <= least) { least = far; best = l; }
    }
    return best;
  }
  /** True on the button at the middle of the chosen link. */
  const onUnlinkAt = (x: number, y: number): boolean => !!unlinkAt && Math.hypot(unlinkAt.x - x, unlinkAt.y - y) <= NODE_MAP.unlink / 2;
  /** A link is chosen (its row), or none is (-1). */
  function pickLink(l: number, keys = false): void {
    linkSel = l;
    linkByKeys = l >= 0 && keys;
    const link = l >= 0 ? idsOf(l) : null;
    linkIds = link ? { from: link.from, to: link.to } : null;
    if (l < 0) { unlinkAt = null; unlinkOver = false; unlinkDown = false; }
    dirty = true;
    wake();
  }
  /** The chosen link is asked to be removed: the app is told its two ids as it gave them, and takes it out of `links`. */
  function unlink(by: 'pointer' | 'key'): void {
    if (linkSel < 0 || !props.onUnlink) return;
    const link = idsOf(linkSel);
    if (!link) return;
    props.onLinkSay?.({ what: 'unlinked', from: nameOf(layout.from[linkSel]), to: nameOf(layout.to[linkSel]), at: 0, count: 0, by });
    props.onUnlink(link.from, link.to);
  }
  /** Whether a link from the node it is being drawn from may end on node `i`. */
  function canEnd(i: number): 'ok' | 'same' | 'linked' | 'no' {
    if (!linking || i < 0 || i >= n || together(i) > 1) return 'no';
    return nodeMapCanLink(given.links, layout.ids[linking.from], layout.ids[i]);
  }
  // A press anywhere off the map lets go of a link that was begun by a press on its handle.
  const onLinkAway = (event: PointerEvent) => { const at = event.target as Node | null; if (linking && !(at && (stage.contains(at) || (layer && layer.contains(at))))) endLinking(false); };
  const onLinkEscape = (event: KeyboardEvent) => { if (event.key === 'Escape' && linking) { event.preventDefault(); event.stopPropagation(); endLinking(false); } };
  /** A link begins at node `i`: dragged from its handle `side`, or with L. Nothing moves while it is drawn: the drift holds and the nodes stay where the pointer had them. */
  function startLinking(i: number, by: 'pointer' | 'key', at: { x: number; y: number }, id = -1, side = -1): void {
    linking = { from: i, by, x: at.x, y: at.y, to: -1, id, side, x0: at.x, y0: at.y, far: false, held: by === 'pointer' };
    if (linkSel >= 0) pickLink(-1);
    linkOver = -1;
    say('data-linking', by);
    if (by === 'pointer') { document.addEventListener('keydown', onLinkEscape, true); document.addEventListener('pointerdown', onLinkAway, true); }
    else props.onLinkSay?.({ what: 'from', from: nameOf(i), to: '', at: 0, count: 0, by });
    dirty = true;
    wake();
  }
  /** The link being drawn ends: `done`, on the node that takes it (the app is told); else it is let go of and nothing is called. */
  function endLinking(done: boolean): void {
    const was = linking;
    if (!was) return;
    linking = null;
    document.removeEventListener('keydown', onLinkEscape, true);
    document.removeEventListener('pointerdown', onLinkAway, true);
    say('data-linking', 'false');
    say('data-link-target', '');
    if (was.by === 'pointer' && was.id >= 0) takers.forEach((el) => { try { el.releasePointerCapture(was.id); } catch { /* already let go */ } });
    const to = was.to;
    if (done && to >= 0 && to < n && was.from < n) {
      props.onLinkSay?.({ what: 'linked', from: nameOf(was.from), to: nameOf(to), at: 0, count: 0, by: was.by });
      props.onLink?.(layout.ids[was.from], layout.ids[to]);
    } else props.onLinkSay?.({ what: 'cancelled', from: nameOf(was.from), to: '', at: 0, count: 0, by: was.by });
    dirty = true;
    wake();
  }

  function draw(): void {
    dirty = false;
    if (!ctx || !width || !height) return;
    const ctx_ = ctx;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    // With less motion asked for, nothing is drawn until it is settled: one still picture.
    if (reduced() && !layout.done) return;
    const strength = reduced() ? 0 : props.drift * (1 - fullMix);
    const k = inOut(bodyK);
    const timing = nodeMapUnravelTiming(props.unravel);
    // How far the ball has opened as a whole, from when the first node leaves it: links and bodies come in with it.
    const openK = opening === 'ball' ? 0 : opening === 'open' ? Math.min(1, Math.max(0, (openMs - timing.reveal - timing.hold) / (timing.stagger + timing.travel))) : 1;
    const ballLook = nodeMapUnravelLook(props.unravel);
    const ballWide = nodeMapBallSize(n, width, height, ballLook.size);
    const ball = ballWide / 2;
    const ballDot = nodeMapBallDot(n, ballWide, ballLook.dot) / 2;
    // The ball's dots by their links: each node's own size there, the most linked the biggest.
    const ballBy = opening ? ballLook.dots : null;
    let mostLinks = 0;
    if (ballBy) for (let i = 0; i < n; i += 1) mostLinks = Math.max(mostLinks, layout.degree[i]);
    // The ball turns from when it is first shown, unless it is asked to hold still: its dots come in on a ball that is
    // already turning, so the reveal and the turn are one motion.
    const turned = ballLook.turn ? turnedMs / 1000 : 0;
    // How far each dot has come in on the ball (they come one after another, as it turns): whole once the reveal is over.
    const revealing = !!opening && openMs < timing.reveal;
    const shown = (i: number) => (revealing ? nodeMapReveal(i, n, openMs, props.unravel) : 1);
    const front = (i: number) => (ballLook.depth ? (nodeMapBall(i, n, turned).z + 1) / 2 : 1);
    for (let i = 0; i < n; i += 1) {
      const mx = k >= 1 ? ax[i] : pax[i] + (ax[i] - pax[i]) * k;
      const my = k >= 1 ? ay[i] : pay[i] + (ay[i] - pay[i]) * k;
      let x = mx * view.scale + view.x;
      let y = my * view.scale + view.y;
      if (strength > 0) { const d = nodeMapSwell(ax[i], ay[i], seconds, strength); x += d.x; y += d.y; }
      x += ox[i];
      y += oy[i];
      if (opening) {
        const p = opening === 'ball' ? 0 : nodeMapUnravel(i, n, openMs, props.unravel);
        if (p < 1) {
          const on = nodeMapBall(i, n, turned);
          // A little wider at the front than at the back, so it reads as a ball; its outline (z 0) is the ball's own size.
          const near = ballLook.depth ? 1 + 0.2 * on.z : 1;
          x = (width / 2 + on.x * ball * near) * (1 - p) + x * p;
          y = (height / 2 + on.y * ball * near) * (1 - p) + y * p;
        }
      }
      sx[i] = x;
      sy[i] = y;
    }
    // The nodes out of focus: fading away ("hide"), or kept dim under the rest ("dim"). Dots and lines only: they say no
    // title and take no press.
    if (beneath && beneath.count) {
      const end = props.focusOthers === 'dim' ? NODE_MAP.focusDim : 0;
      const u = beneath;
      // Those that have just gone out fade to where the others already are; going back out, all come back together.
      for (const old of [1, 0]) {
        const alpha = leaving ? end + (1 - end) * inOut(beneathK) : old ? end : 1 + (end - 1) * inOut(beneathK);
        if (alpha <= 0.004) continue;
        ctx.lineWidth = nodeMapLinkWidth(props.linkWidth);
        ctx.strokeStyle = colors.line;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        for (let l = 0; l < u.links; l += 1) { if (u.lold[l] !== old) continue; ctx.moveTo(u.lx[2 * l] * view.scale + view.x, u.ly[2 * l] * view.scale + view.y); ctx.lineTo(u.lx[2 * l + 1] * view.scale + view.x, u.ly[2 * l + 1] * view.scale + view.y); }
        ctx.stroke();
        for (let i = 0; i < u.count; i += 1) {
          if (u.old[i] !== old) continue;
          const x = u.x[i] * view.scale + view.x;
          const y = u.y[i] * view.scale + view.y;
          if (x < -OFF || x > width + OFF || y < -OFF || y > height + OFF) continue;
          ctx.beginPath();
          ctx.arc(x, y, u.r[i], 0, TAU);
          ctx.fillStyle = colors.muted;
          if (u.color[i]) ctx.fillStyle = u.color[i];
          ctx.globalAlpha = alpha * (u.faded[i] ? NODE_MAP.fadedAlpha : 1);
          ctx.fill();
          ctx.globalAlpha = alpha;
          ctx.lineWidth = NODE_MAP.borderWidth;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    }
    const was = level;
    level = levelNow();
    if (level !== was) titlesDirty = true;
    // A big map names nothing until it has settled: which titles fit changes every frame until then, and working that
    // out for 2,000 nodes each frame takes the time the sums need.
    if (titlesDirty && (layout.done || n <= NODE_MAP.titlesUpTo)) pickTitles();
    say('data-level', String(level));
    const on = (i: number) => sx[i] > -OFF && sx[i] < width + OFF && sy[i] > -OFF && sy[i] < height + OFF;
    const many = (i: number) => !!bodies && bodies.size[bodies.of[i]] > 1;

    // The aura behind the nodes that glow (glow): under the links and the nodes, in the accent, NODE_MAP.glow out
    // from a shape NODE_MAP.glowOut wider than each one's own (its dot, its small card, the app's full card, the body it is in), by how far it
    // has come in. A blur round the shape, so it has no edge of its own; nothing is laid out for it.
    if (glowK.size && !opening) {
      const done = new Set<number>();
      ctx.save();
      ctx.shadowColor = colors.accent;
      ctx.shadowBlur = NODE_MAP.glow * ratio;
      ctx.fillStyle = colors.accent;
      glowK.forEach((gk, id) => {
        const i = rowOf.get(id);
        if (i === undefined || i >= n || !on(i) || gk <= 0) return;
        const key = many(i) && bodies ? -1 - bodies.of[i] : i;
        if (done.has(key)) return;
        done.add(key);
        ctx.globalAlpha = NODE_MAP.glowAlpha * inOut(gk);
        ctx.beginPath();
        const out = NODE_MAP.glowOut;
        if (many(i)) ctx.arc(sx[i], sy[i], nodeMapClusterSize(together(i)) / 2 + out, 0, TAU);
        else {
          const full = dom[i] && fullOn(i) > 0.5 ? domSize.get(i) : undefined;
          if (full && full.w > 0 && full.h > 0) rounded(sx[i] - full.w / 2 - out, sy[i] - full.h / 2 - out, full.w + 2 * out, full.h + 2 * out, NODE_MAP.fullRadius + out);
          else if (cardMix > 0.5 && (titledCard[i] || i === hover || (focusShown && i === focus))) { const [left, top, w, h] = cardBox(i); rounded(left - out, top - out, w + 2 * out, h + 2 * out, NODE_MAP.cardRadius + out); }
          else ctx.arc(sx[i], sy[i], Math.max(rad[i], NODE_MAP.dot / 2) + out, 0, TAU);
        }
        ctx.fill();
      });
      ctx.restore();
      ctx.globalAlpha = 1;
    }
    // Links: every link of one look in one path. A link inside one body has no length and is not drawn.
    // linkHover "dashes": the link the pointer is on (not the chosen one, which is the accent and whole) is dashes that travel.
    const dashed_ = props.linkHover === 'dashes' && props.onUnlink && openK >= 1 && linkOver >= 0 && linkOver !== linkSel && linkOver < layout.from.length ? linkOver : -1;
    ctx.lineWidth = nodeMapLinkWidth(props.linkWidth);
    ctx.strokeStyle = colors.line;
    for (let lookAt = 0; lookAt < 4 && openK > 0; lookAt += 1) {
      let any = false;
      ctx.beginPath();
      for (let l = 0; l < linkLooks.length; l += 1) {
        if (linkLooks[l] !== lookAt) continue;
        // One that is being drawn in is drawn by itself, below.
        if (linkFresh.size && linkFresh.has(linkNames[l])) continue;
        // The one the pointer is on, drawn as dashes: its line at rest would show between them.
        if (l === dashed_) continue;
        const a = layout.from[l];
        const b = layout.to[l];
        if (k >= 1 && bodies && bodies.of[a] === bodies.of[b]) continue;
        // Both ends off the same side: none of it shows.
        if ((sx[a] < 0 && sx[b] < 0) || (sx[a] > width && sx[b] > width) || (sy[a] < 0 && sy[b] < 0) || (sy[a] > height && sy[b] > height)) continue;
        ctx.moveTo(sx[a], sy[a]);
        ctx.lineTo(sx[b], sy[b]);
        any = true;
      }
      if (!any) continue;
      ctx.setLineDash(lookAt & 1 ? [NODE_MAP.dash, NODE_MAP.dashGap] : []);
      // A round end shows on a dash alone; on a whole line it is under the node, and thousands of them cost a frame.
      ctx.lineCap = lookAt & 1 ? 'round' : 'butt';
      ctx.globalAlpha = (lookAt & 2 ? NODE_MAP.fadedAlpha : 1) * openK * openK;
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    // A link that has just appeared is drawn in from its first node, and one just taken away fades where it was.
    if ((linkFresh.size || linkGhosts.length) && openK >= 1) {
      const one = (x0: number, y0: number, x1: number, y1: number, look: number, alpha: number) => {
        if (alpha <= 0) return;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.setLineDash(look & 1 ? [NODE_MAP.dash, NODE_MAP.dashGap] : []);
        ctx.lineCap = look & 1 ? 'round' : 'butt';
        ctx.globalAlpha = (look & 2 ? NODE_MAP.fadedAlpha : 1) * alpha;
        ctx.stroke();
      };
      if (linkFresh.size) for (let l = 0; l < linkLooks.length; l += 1) {
        const fk = linkFresh.get(linkNames[l]);
        if (fk === undefined) continue;
        const a = layout.from[l];
        const b = layout.to[l];
        if (bodies && bodies.of[a] === bodies.of[b]) continue;
        const way = nodeMapLinkReveal(fk);
        one(sx[a], sy[a], sx[a] + (sx[b] - sx[a]) * way.length, sy[a] + (sy[b] - sy[a]) * way.length, linkLooks[l], way.alpha);
      }
      linkGhosts.forEach((ghost) => {
        const a = rowOf.get(ghost.from);
        const b = rowOf.get(ghost.to);
        // Where its nodes are now; one that has left the map keeps the place it had.
        const x0 = a !== undefined && a < n ? sx[a] : ghost.ax * view.scale + view.x;
        const y0 = a !== undefined && a < n ? sy[a] : ghost.ay * view.scale + view.y;
        const x1 = b !== undefined && b < n ? sx[b] : ghost.bx * view.scale + view.x;
        const y1 = b !== undefined && b < n ? sy[b] : ghost.by * view.scale + view.y;
        one(x0, y0, x1, y1, ghost.look, 1 - inOut(ghost.k));
      });
      ctx.setLineDash([]);
      ctx.lineCap = 'butt';
      ctx.globalAlpha = 1;
    }
    // The link the pointer is on and the chosen one, each drawn again a little wider. Under the pointer: the muted
    // text colour, NODE_MAP.linkGrowOver wider, a step up from a link at rest (the strong border colour); pressed:
    // the text colour; chosen: the accent, NODE_MAP.linkGrow wider.
    if (props.onUnlink && openK >= 1 && (linkOver >= 0 || linkSel >= 0)) {
      const strong = (l: number, color: string, grow: number) => {
        if (l < 0 || l >= layout.from.length) return;
        ctx.beginPath();
        ctx.moveTo(sx[layout.from[l]], sy[layout.from[l]]);
        ctx.lineTo(sx[layout.to[l]], sy[layout.to[l]]);
        const march = l === dashed_;
        ctx.setLineDash(march || linkLooks[l] & 1 ? [NODE_MAP.dash, NODE_MAP.dashGap] : []);
        // The dashes travel from the link's first node to its second; with less motion asked for they are still.
        ctx.lineDashOffset = march && !reduced() ? nodeMapLinkMarch(now() - linkOverSince) : 0;
        ctx.lineCap = march ? 'butt' : 'round';
        ctx.lineWidth = nodeMapLinkWidth(props.linkWidth) + grow;
        ctx.strokeStyle = color;
        ctx.stroke();
        ctx.lineDashOffset = 0;
      };
      if (linkOver !== linkSel) strong(linkOver, linkDown === linkOver ? colors.text : colors.muted, NODE_MAP.linkGrowOver);
      strong(linkSel, colors.accent, NODE_MAP.linkGrow);
      ctx.setLineDash([]);
      ctx.lineCap = 'butt';
    }
    // A link being drawn: a real link's line, dashed and in the accent while it is not one yet, from its node to the
    // pointer, or to the middle of the node that would take it.
    if (linking && linking.from < n) {
      const end = linking.to >= 0 && linking.to < n ? { x: sx[linking.to], y: sy[linking.to] } : linking.by === 'pointer' ? { x: linking.x, y: linking.y } : null;
      // Pulled from a handle, the line starts at that handle; begun with the keys, at the node's middle.
      let from = { x: sx[linking.from], y: sy[linking.from] };
      if (linking.by === 'pointer' && linking.side >= 0) {
        const edge = edgeOf(linking.from);
        const pulled = nodeMapHandles(from.x, from.y, edge.w, edge.h, edge.card ? 4 : 2)[linking.side];
        if (pulled) from = { x: pulled.x, y: pulled.y };
      }
      if (end) {
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(end.x, end.y);
        ctx.setLineDash([NODE_MAP.dash, NODE_MAP.dashGap]);
        ctx.lineCap = 'round';
        ctx.lineWidth = nodeMapLinkWidth(props.linkWidth);
        ctx.strokeStyle = colors.accent;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.lineCap = 'butt';
      }
    }

    // The nodes of a body just opened are marked with the same wash, so the eye finds them: whole for the first half
    // of NODE_MAP.clusterMarkMs, then fading (with less motion asked for it is there, then gone).
    if (marked.length) {
      const left = markUntil - now();
      if (left <= 0) { marked = []; titlesDirty = true; }
      else {
        // "pulse": a ring that grows NODE_MAP.clusterPulse and fades over NODE_MAP.clusterPulseMs (with less motion asked for, a ring that is there, then gone).
        const gone = markAs === 'pulse' ? 1 - left / NODE_MAP.clusterPulseMs : 0;
        ctx.globalAlpha = reduced() ? 1 : markAs === 'pulse' ? Math.max(0, 1 - gone) : Math.min(1, (2 * left) / NODE_MAP.clusterMarkMs);
        ctx.fillStyle = colors.hover;
        ctx.strokeStyle = colors.accent;
        ctx.lineWidth = NODE_MAP.ring;
        marked.forEach((i) => {
          if (i >= n || asFull(i) || (asCard(i) && cardMix > 0.5)) return;
          const size = together(i);
          const r = Math.max(NODE_MAP.hover / 2, (size > 1 ? nodeMapClusterSize(size) / 2 : rad[i]) + NODE_MAP.ringOut + NODE_MAP.ring);
          ctx.beginPath();
          ctx.arc(sx[i], sy[i], markAs === 'pulse' ? r + (reduced() ? 0 : NODE_MAP.clusterPulse * gone) : r, 0, TAU);
          if (markAs === 'pulse') ctx.stroke(); else ctx.fill();
        });
        ctx.globalAlpha = 1;
      }
    }

    // The wash under what the pointer is on, and a darker one while it is pressed: a dot's is a round 24 across.
    const washed = pressed >= 0 ? pressed : hover;
    if (washed >= 0 && washed < n && !asFull(washed) && !(asCard(washed) && cardMix > 0.5)) {
      const size = together(washed);
      const r = Math.max(NODE_MAP.hover / 2, (size > 1 ? nodeMapClusterSize(size) / 2 : rad[washed]) + NODE_MAP.ringOut + NODE_MAP.ring);
      ctx.beginPath();
      ctx.arc(sx[washed], sy[washed], r, 0, TAU);
      // And under its title, which answers the pointer as the dot does: one shape, so the two read as one thing.
      const name = titleBox(washed);
      if (name) rounded(name.left, name.top, name.width, name.height, Math.min(NODE_MAP.cardRadius, name.height / 2));
      ctx.fillStyle = colors.hover;
      ctx.fill();
      if (pressed >= 0) { ctx.fillStyle = colors.text; ctx.globalAlpha = NODE_MAP.pressAlpha; ctx.fill(); ctx.globalAlpha = 1; }
    }

    // How strongly each node's dot is drawn: not at all inside a body or under its own card, and part of the way
    // while one look fades into the next.
    // A node's way from its dot to its small card: by the ball's opening, and by the level's own change (the same morph).
    const back = (i: number) => (came && came[i] ? inOut(cameK) : 1);
    const cardM = (i: number) => Math.min(morphOf(i), inOut(cardMix), back(i));
    const morphOf = (i: number) => (opening === 'ball' ? 0 : opening === 'open' ? nodeMapMorph(nodeMapUnravel(i, n, openMs, props.unravel)) : 1);
    // The full cards come in over the last 0.15 of the ball's opening, over the small cards the nodes landed as.
    openEnd = opening === 'ball' ? 0 : opening === 'open' ? Math.min(1, Math.max(0, (openK - 0.85) / 0.15)) : 1;
    const dotAlpha = (i: number): number => {
      let a = 1;
      if (many(i)) a = k >= 1 ? 0 : 1 - k;
      // On the ball a dot at the back is paler (NODE_MAP.unravelDepth), and comes to full strength as it travels.
      if (opening === 'open') { const p = nodeMapUnravel(i, n, openMs, props.unravel); a = many(i) ? 1 - p : p >= 1 ? 1 : NODE_MAP.unravelDepth + (1 - NODE_MAP.unravelDepth) * Math.max(p, front(i)); }
      if (opening === 'ball') a = NODE_MAP.unravelDepth + (1 - NODE_MAP.unravelDepth) * front(i);
      // Coming in on the ball: from nothing to its strength there.
      if (revealing) a *= shown(i);
      // A node that lands as a small card is a dot on the ball and grows into its card over the second half of its way.
      if (titledCard[i]) a *= 1 - cardIn(cardM(i));
      if (fullOn(i) > 0) a *= nodeMapGrow(fullOn(i)).title;
      return a;
    };
    const plain = k >= 1 && !opening && (cardMix === 0 || cardMix === 1) && (fullMix === 0 || fullMix === 1) && cameK >= 1 && !domLive.some((i) => domK[i] > 0 && domK[i] < 1);
    // A dot's radius: its own, and on the ball one that fills the ball (nodeMapBallDot), smaller at the back, easing to its own as it travels.
    const dotR = (i: number) => {
      if (!opening) return rad[i];
      const p = opening === 'ball' ? 0 : nodeMapUnravel(i, n, openMs, props.unravel);
      if (p >= 1) return rad[i];
      // A size the app gave for the ball's dots is every dot's there; left out, a dot is never under its own size.
      const big = ballBy ? nodeMapBallDotBy(layout.degree[i], ballBy, mostLinks, ballWide) / 2 : ballLook.dot ? ballDot : Math.max(rad[i], ballDot);
      return (big + (rad[i] - big) * p) * (0.7 + 0.3 * Math.max(p, front(i))) * (revealing ? nodeMapRevealSize(shown(i)) : 1);
    };
    // Dots: every dot of one colour in one path, then every dot's edge in one more.
    const paths = (alpha: number, pick: (i: number) => boolean) => {
      groups.forEach((group) => {
        let any = false;
        ctx.beginPath();
        group.rows.forEach((i) => {
          if (!on(i) || !pick(i)) return;
          const r = dotR(i);
          ctx.moveTo(sx[i] + r, sy[i]);
          ctx.arc(sx[i], sy[i], r, 0, TAU);
          any = true;
        });
        if (!any) return;
        ctx.fillStyle = colors.muted;
        // A colour the browser can't read leaves the muted one.
        if (group.color) ctx.fillStyle = group.color;
        ctx.globalAlpha = (group.faded ? NODE_MAP.fadedAlpha : 1) * alpha;
        ctx.fill();
      });
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      for (let i = 0; i < n; i += 1) {
        if (!on(i) || !pick(i)) continue;
        const r = dotR(i);
        ctx.moveTo(sx[i] + r, sy[i]);
        ctx.arc(sx[i], sy[i], r, 0, TAU);
      }
      ctx.lineWidth = NODE_MAP.borderWidth;
      ctx.strokeStyle = colors.line;
      ctx.stroke();
      ctx.globalAlpha = 1;
    };
    if (plain) paths(1, (i) => dotAlpha(i) === 1);
    else if (ballBy) {
      // The ball's dots by their links: big dots lie over their neighbours, so the dots are drawn one at a time, the
      // biggest first and the smallest last, and none is hidden under a bigger one.
      const byId = new Map<number, { color: string; faded: boolean }>();
      groups.forEach((group) => group.rows.forEach((i) => byId.set(i, group)));
      const rows: number[] = [];
      const wide = new Float32Array(n);
      for (let i = 0; i < n; i += 1) { if (on(i) && dotAlpha(i) > 0) { rows.push(i); wide[i] = dotR(i); } }
      rows.sort((a, b) => wide[b] - wide[a] || a - b);
      ctx.lineWidth = NODE_MAP.borderWidth;
      ctx.strokeStyle = colors.line;
      rows.forEach((i) => {
        const group = byId.get(i);
        const a = dotAlpha(i);
        ctx.beginPath();
        ctx.arc(sx[i], sy[i], wide[i], 0, TAU);
        ctx.fillStyle = colors.muted;
        if (group && group.color) ctx.fillStyle = group.color;
        ctx.globalAlpha = (group && group.faded ? NODE_MAP.fadedAlpha : 1) * a;
        ctx.fill();
        ctx.globalAlpha = a;
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
    } else {
      // While something fades: the dots by how strongly each is drawn, a path a strength (a few at the most).
      const levels = new Map<number, Uint8Array>();
      for (let i = 0; i < n; i += 1) {
        const a = Math.round(dotAlpha(i) * 50) / 50;
        if (a <= 0) continue;
        let rows = levels.get(a);
        if (!rows) { rows = new Uint8Array(n); levels.set(a, rows); }
        rows[i] = 1;
      }
      levels.forEach((rows, a) => paths(a, (i) => !!rows[i]));
    }

    // Bodies: nodes too near each other to tell apart, as one round with their count. One that has just formed fades
    // in as its nodes arrive; one that has just opened fades out where it was.
    const countFont = `${NODE_MAP.titleWeight} ${NODE_MAP.clusterCountSize}px ${family}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // Every body of one strength and one edge in one path (hundreds of them, one at a time, cost a frame): the
    // rounds, then their edges, then the counts.
    const sets = new Map<number, { x: number[]; y: number[]; size: number[]; faded: boolean[] }>();
    const body = (x: number, y: number, size: number, alpha: number, current: boolean, faded: boolean) => {
      if (alpha <= 0 || x < -OFF || x > width + OFF || y < -OFF || y > height + OFF) return;
      const key = Math.round(alpha * 50) * 2 + (current ? 1 : 0);
      if (key < 2) return;
      let set = sets.get(key);
      if (!set) { set = { x: [], y: [], size: [], faded: [] }; sets.set(key, set); }
      set.x.push(x); set.y.push(y); set.size.push(size); set.faded.push(faded);
    };
    const drawBodies = () => {
      ctx.font = countFont;
      sets.forEach((set, key) => {
        const current = (key & 1) === 1;
        ctx.globalAlpha = (key >> 1) / 50;
        ctx.beginPath();
        for (let b = 0; b < set.x.length; b += 1) { const r = nodeMapClusterSize(set.size[b]) / 2; ctx.moveTo(set.x[b] + r, set.y[b]); ctx.arc(set.x[b], set.y[b], r, 0, TAU); }
        ctx.fillStyle = colors.surface;
        ctx.fill();
        ctx.lineWidth = current ? NODE_MAP.ring : NODE_MAP.borderWidth;
        ctx.strokeStyle = current ? colors.text : colors.line;
        ctx.stroke();
        for (const faded of [false, true]) {
          ctx.fillStyle = faded ? colors.muted : colors.text;
          for (let b = 0; b < set.x.length; b += 1) if (set.faded[b] === faded) ctx.fillText(nodeMapClusterCount(set.size[b]), set.x[b], set.y[b] + 0.5);
        }
      });
      ctx.globalAlpha = 1;
    };
    if (k < 1) gone.forEach((old) => body(old.x * view.scale + view.x, old.y * view.scale + view.y, old.size, 1 - k, false, false));
    if (bodies && opening !== 'ball') {
      for (let b = 0; b < bodies.count; b += 1) {
        const size = bodies.size[b];
        if (size < 2) continue;
        const lead = bodies.lead[b];
        const alpha = opening === 'open' ? openK * openK * openK : k >= 1 || kept.has(bodyKey(lead, size)) ? 1 : k;
        // The current node is its body's lead (it comes first in the order), and a body is faded only when its lead is.
        body(sx[lead], sy[lead], size, alpha, !!props.nodes[lead].current, !!props.nodes[lead].faded);
      }
    }
    drawBodies();

    // Titles, and cards.
    ctx.font = font;
    ctx.lineJoin = 'round';
    const cardTall = NODE_MAP.titleLine + 2 * NODE_MAP.cardPaddingY;
    // While the ball opens a node says its title only over the last of its own way (the last 0.15 of it): a title on
    // a node still travelling would lie over the others'.
    const arrived = (i: number) => { if (opening === 'ball') return 0; if (opening !== 'open') return 1; const p = nodeMapUnravel(i, n, openMs, props.unravel); return p <= 0.85 ? 0 : (p - 0.85) / 0.15; };
    const under = (i: number, alpha: number) => {
      if (!on(i) || alpha <= 0) return;
      const node = props.nodes[i];
      const t = titleOf(node.title);
      const y = sy[i] + rad[i] + NODE_MAP.titleGap + NODE_MAP.titleLine / 2;
      ctx.globalAlpha = alpha;
      // The page's colour round the letters, so a link that runs behind a title does not run through it.
      ctx.lineWidth = 3;
      ctx.strokeStyle = colors.bg;
      ctx.strokeText(t.text, sx[i], y);
      ctx.fillStyle = node.faded ? colors.muted : colors.text;
      ctx.fillText(t.text, sx[i], y);
      ctx.globalAlpha = 1;
    };
    const small = (i: number, strength: number, m = 1, grow = 0) => {
      if (!on(i) || strength <= 0 || m <= 0) return;
      const node = props.nodes[i];
      const t = titleOf(node.title);
      let [left, top, w] = cardBox(i);
      let cardTall = NODE_MAP.titleLine + 2 * NODE_MAP.cardPaddingY;
      let corner = NODE_MAP.cardRadius;
      // On its way from the ball: from its dot's round to its card's box, its title coming in last.
      if (m < 1) {
        const r = dotR(i);
        const mw = 2 * r + (w - 2 * r) * m;
        const mh = 2 * r + (cardTall - 2 * r) * m;
        left = sx[i] - mw / 2; top = sy[i] - mh / 2; w = mw; cardTall = mh;
        corner = Math.min(mh / 2 - 0.5, r + (NODE_MAP.cardRadius - r) * m);
      }
      // On its way to the app's full card: to that card's size and corner, its own title going as the card's comes.
      const full = grow > 0 ? domSize.get(i) : undefined;
      if (full && full.w > 0 && full.h > 0) {
        const gw = w + (full.w - w) * grow;
        const gh = cardTall + (full.h - cardTall) * grow;
        left = sx[i] - gw / 2; top = sy[i] - gh / 2; w = gw; cardTall = gh;
        corner = NODE_MAP.cardRadius + (NODE_MAP.fullRadius - NODE_MAP.cardRadius) * grow;
      }
      const alpha = strength * cardIn(m);
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      rounded(left + 0.5, top + 0.5, w - 1, cardTall - 1, corner);
      ctx.fillStyle = i === hover || i === pressed || (markAs === 'wash' && marked.length > 0 && marked.includes(i)) ? colors.hover : colors.surface;
      ctx.fill();
      if (node.color) {
        ctx.fillStyle = 'transparent';
        ctx.fillStyle = node.color;
        ctx.globalAlpha = alpha * NODE_MAP.tint * (node.faded ? NODE_MAP.fadedAlpha : 1);
        ctx.fill();
        ctx.globalAlpha = alpha;
      }
      if (i === pressed) { ctx.fillStyle = colors.text; ctx.globalAlpha = alpha * NODE_MAP.pressAlpha; ctx.fill(); ctx.globalAlpha = alpha; }
      ctx.lineWidth = node.current ? NODE_MAP.ring : NODE_MAP.borderWidth;
      ctx.strokeStyle = node.current ? colors.text : colors.line;
      if (node.current) { ctx.beginPath(); rounded(left + 1, top + 1, w - 2, cardTall - 2, Math.max(0, corner - 1)); }
      ctx.stroke();
      ctx.fillStyle = node.faded ? colors.muted : colors.text;
      ctx.globalAlpha = alpha * Math.min(1, Math.max(0, (m - 0.6) / 0.4)) * nodeMapGrow(grow).title;
      if (ctx.globalAlpha > 0) ctx.fillText(t.text, left + w / 2, top + cardTall / 2 + 0.5);
      ctx.globalAlpha = 1;
    };
    // Under the app's full card as it comes: whole for the first half of the way (the card comes in over it), gone by the end.
    const fullOf = (i: number) => nodeMapGrow(fullOn(i)).small;
    if (cardMix < 1) dotTitles.forEach((i) => under(i, titleMix * arrived(i) * back(i) * (titledCard[i] ? 1 - inOut(cardMix) : 1) * nodeMapGrow(fullOn(i)).title));
    if (cardMix > 0) cardTitles.forEach((i) => small(i, fullOf(i), cardM(i), fullOn(i)));
    // A node with no small card of its own (no room for its title) grows into its full card from one all the same.
    domLive.forEach((i) => { const f = fullOn(i); if (f > 0 && f < 1 && !(cardMix > 0 && titledCard[i])) small(i, fullOf(i), 1, f); });
    // The node under the pointer and the one the keyboard is on say their title whatever the level and the cap.
    const also = (i: number) => {
      if (i < 0 || i >= n || many(i) || asFull(i) || opening) return;
      if (cardMix > 0.5) { if (!titledCard[i]) small(i, 1); } else if (!(titledDot[i] && titleMix >= 1)) under(i, 1);
    };
    also(hover);
    if (focusShown && focus !== hover) also(focus);

    // Where you are: a ring in the text colour round the current node's dot (a card and a body have their edge in it).
    ctx.beginPath();
    let ringed = false;
    for (let i = 0; i < n; i += 1) {
      if (!props.nodes[i].current || !on(i) || many(i) || opening || (asCard(i) && cardMix > 0.5) || (dom[i] && fullMix > 0.5)) continue;
      ctx.moveTo(sx[i] + rad[i] + NODE_MAP.ringOut + 1, sy[i]);
      ctx.arc(sx[i], sy[i], rad[i] + NODE_MAP.ringOut + 1, 0, TAU);
      ringed = true;
    }
    if (ringed) { ctx.lineWidth = NODE_MAP.ring; ctx.strokeStyle = colors.text; ctx.stroke(); }
    // The islands' names: a round-ended label over each island of two nodes or more, to press.
    chips = [];
    if ((chipsOn() || looseOn()) && !opening && layout.done && fullMix < 0.5) {
      ctx.font = font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      named().forEach(({ at, rows }) => {
        let left = Infinity; let right = -Infinity; let top = rows[0];
        rows.forEach((i) => { if (layout.x[i] < left) left = layout.x[i]; if (layout.x[i] > right) right = layout.x[i]; if (layout.y[i] < layout.y[top]) top = i; });
        const t = titleOf(chipText(at));
        const w = Math.round(t.width + 2 * NODE_MAP.cardPaddingX);
        const x = Math.round(((left + right) / 2) * view.scale + view.x - w / 2);
        const y = Math.round(layout.y[top] * view.scale + view.y - chipLift(top) - CHIP_TALL);
        if (x + w < 0 || x > width || y + CHIP_TALL < 0 || y > height) return;
        ctx.beginPath();
        rounded(x + 0.5, y + 0.5, w - 1, CHIP_TALL - 1, CHIP_TALL / 2 - 0.5);
        ctx.fillStyle = chipOver === at || chipDown === at ? colors.hover : colors.surface;
        ctx.fill();
        if (chipDown === at) { ctx.fillStyle = colors.text; ctx.globalAlpha = NODE_MAP.pressAlpha; ctx.fill(); ctx.globalAlpha = 1; }
        ctx.lineWidth = NODE_MAP.borderWidth;
        ctx.strokeStyle = colors.line;
        ctx.stroke();
        ctx.fillStyle = colors.muted;
        ctx.fillText(t.text, x + w / 2, y + CHIP_TALL / 2 + 0.5);
        chips.push({ at, x, y, w, text: t.text });
      });
    }
    // The Focus control: beside the node the pointer is on, or the one the keys are on.
    pill = null;
    const beside = props.focusControl ? (hover >= 0 ? hover : focusShown ? focus : -1) : -1;
    if (beside >= 0 && beside < n && n > 1 && !many(beside) && !opening && !(dom[beside] && fullMix > 0.5)) {
      const t = titleOf(props.focusControlLabel || 'Focus');
      const w = Math.round(t.width + 2 * NODE_MAP.cardPaddingX);
      const half = asCard(beside) && cardMix > 0.5 ? cardBox(beside)[2] / 2 : Math.max(NODE_MAP.hover / 2, rad[beside] + NODE_MAP.ringOut + NODE_MAP.ring);
      // Past the node's link handle when it carries them, so neither lies on the other.
      const past = handleNode() === beside ? Math.max(half, edgeOf(beside).w + NODE_MAP.handleOut + NODE_MAP.handleReach) : half;
      const x = Math.round(sx[beside] + past + NODE_MAP.controlsGap);
      const y = Math.round(sy[beside] - CHIP_TALL / 2);
      ctx.font = font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.beginPath();
      rounded(x + 0.5, y + 0.5, w - 1, CHIP_TALL - 1, NODE_MAP.cardRadius);
      ctx.fillStyle = pillOver ? colors.hover : colors.surface;
      ctx.fill();
      if (pillDown) { ctx.fillStyle = colors.text; ctx.globalAlpha = NODE_MAP.pressAlpha; ctx.fill(); ctx.globalAlpha = 1; }
      ctx.lineWidth = NODE_MAP.borderWidth;
      ctx.strokeStyle = colors.accent;
      ctx.stroke();
      ctx.fillStyle = colors.text;
      ctx.fillText(t.text, x + w / 2, y + CHIP_TALL / 2 + 0.5);
      pill = { i: beside, x, y, w };
    }
    // What a box has selected: each node in a tint of the accent with a hairline of it round (a full card has its own, in the page).
    if (picked.size) {
      ctx.fillStyle = colors.accent;
      ctx.strokeStyle = colors.accent;
      ctx.lineWidth = NODE_MAP.lineWidth;
      const done = new Set<number>();
      // One path for them all, filled and stroked once: a box over 2,000 nodes is then two calls, not 4,000.
      ctx.beginPath();
      picked.forEach((i) => {
        if (i >= n || !on(i) || (dom[i] && fullMix > 0.5)) return;
        const size = together(i);
        const key = size > 1 && bodies ? -1 - bodies.of[i] : i;
        if (done.has(key)) return;
        done.add(key);
        if (size === 1 && asCard(i) && cardMix > 0.5) {
          const [left, top, w] = cardBox(i);
          rounded(left - NODE_MAP.ringOut + 0.5, top - NODE_MAP.ringOut + 0.5, w + 2 * NODE_MAP.ringOut - 1, cardTall + 2 * NODE_MAP.ringOut - 1, NODE_MAP.cardRadius + NODE_MAP.ringOut);
        } else {
          const r = Math.max(NODE_MAP.hover / 2, (size > 1 ? nodeMapClusterSize(size) / 2 : rad[i]) + NODE_MAP.ringOut + NODE_MAP.ring);
          ctx.moveTo(sx[i] + r, sy[i]);
          ctx.arc(sx[i], sy[i], r, 0, TAU);
        }
      });
      ctx.globalAlpha = NODE_MAP.tint;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.stroke();
    }
    if (band) {
      const left = Math.min(band.x0, band.x1); const top = Math.min(band.y0, band.y1);
      ctx.fillStyle = colors.accent;
      ctx.strokeStyle = colors.accent;
      ctx.lineWidth = NODE_MAP.lineWidth;
      // Half the tint: the names under the box stay easy to read while it is drawn.
      ctx.globalAlpha = NODE_MAP.tint / 2;
      ctx.fillRect(left, top, Math.abs(band.x1 - band.x0), Math.abs(band.y1 - band.y0));
      ctx.globalAlpha = 1;
      ctx.strokeRect(Math.round(left) + 0.5, Math.round(top) + 0.5, Math.round(Math.abs(band.x1 - band.x0)), Math.round(Math.abs(band.y1 - band.y0)));
    }
    // The keyboard's ring: 2 wide, 2 out, in the accent. A full card has its own, in the page.
    const ring = (i: number) => {
      const node = props.nodes[i];
      ctx.beginPath();
      const out = NODE_MAP.ringOut + NODE_MAP.ring / 2;
      const full = dom[i] && fullMix > 0.5 ? domSize.get(i) : undefined;
      if (full) rounded(sx[i] - full.w / 2 - out, sy[i] - full.h / 2 - out, full.w + 2 * out, full.h + 2 * out, NODE_MAP.fullRadius + out);
      else if (!many(i) && cardMix > 0.5) {
        const [left, top, w] = cardBox(i);
        rounded(left - out, top - out, w + 2 * out, cardTall + 2 * out, NODE_MAP.cardRadius + out);
      } else {
        // Clear of the current node's own ring.
        const size = together(i);
        const r = (size > 1 ? nodeMapClusterSize(size) / 2 + (node.current ? NODE_MAP.ring / 2 : 0) : node.current ? rad[i] + NODE_MAP.ringOut + NODE_MAP.ring : rad[i]) + out;
        ctx.moveTo(sx[i] + r, sy[i]);
        ctx.arc(sx[i], sy[i], r, 0, TAU);
      }
      ctx.lineWidth = NODE_MAP.ring;
      ctx.strokeStyle = colors.accent;
      ctx.stroke();
    };
    const ringed_ = focusShown && focus >= 0 && focus < n && !(dom[focus] && fullMix > 0.5) ? focus : -1;
    if (ringed_ >= 0) ring(ringed_);
    // The node a link being drawn would join: the same ring, so it reads as the one chosen.
    const target = linking && linking.to >= 0 && linking.to < n ? linking.to : -1;
    if (target >= 0 && target !== ringed_) ring(target);
    say('data-link-target', target >= 0 ? layout.ids[target] : '');
    // The link handles: a round 8 at the middle of the node's sides, 12 across under the pointer and while it is dragged.
    const carries = handleNode();
    handles = null;
    if (overCtx && overDrawn) { overCtx.setTransform(ratio, 0, 0, ratio, 0, 0); overCtx.clearRect(0, 0, width, height); overDrawn = false; }
    if (carries >= 0 && on(carries)) {
      const edge = edgeOf(carries);
      handles = { i: carries, list: nodeMapHandles(sx[carries], sy[carries], edge.w, edge.h, edge.card ? 4 : 2) };
      // An app's full card is an element over this canvas: its handles are drawn on the canvas over the cards.
      const onCard = !!overCtx && !!dom[carries] && fullMix > 0.5;
      const ctx = onCard && overCtx ? overCtx : ctx_;
      if (onCard) { ctx.setTransform(ratio, 0, 0, ratio, 0, 0); overDrawn = true; }
      handles.list.forEach((handle, at) => {
        // Pulled: its link is being drawn (pressed, and until the link ends). Over: the pointer is on it.
        const pulled = !!linking && at === linking.side;
        const over = !linking && at === handleOver;
        const grown = pulled ? 1 : over ? inOut(handleK) : 0;
        // Under the pointer a ring grows out of it and fades, so it reads as the thing to pull.
        if (over && !reduced()) {
          const beat = nodeMapHandlePulse(now() - handleSince);
          if (beat.alpha > 0 && now() - handleSince < NODE_MAP.handlePulseMs * 1.6) {
            ctx.beginPath();
            ctx.arc(handle.x, handle.y, NODE_MAP.handleOver / 2 + beat.out, 0, TAU);
            ctx.globalAlpha = beat.alpha;
            ctx.lineWidth = NODE_MAP.ring;
            ctx.strokeStyle = colors.accent;
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }
        ctx.beginPath();
        ctx.arc(handle.x, handle.y, (NODE_MAP.handle + (NODE_MAP.handleOver - NODE_MAP.handle) * grown) / 2, 0, TAU);
        ctx.fillStyle = colors.accent;
        ctx.fill();
        // Pressed, and while its link is pulled: the text colour laid over it.
        if (pulled) { ctx.fillStyle = colors.text; ctx.globalAlpha = NODE_MAP.handlePress; ctx.fill(); ctx.globalAlpha = 1; }
        // The page's colour round it, so it stands off the node's edge, a link or a title that runs under it.
        ctx.lineWidth = NODE_MAP.borderWidth;
        ctx.strokeStyle = colors.bg;
        ctx.stroke();
      });
    }
    if (handleOver >= 0 && (!handles || handleOver >= handles.list.length)) handleOver = -1;
    say('data-handles', handles ? layout.ids[handles.i] : '');
    // The button that takes the chosen link away: a round 24 at the link's middle, a cross of 8 in it.
    unlinkAt = null;
    if (props.onUnlink && linkSel >= 0 && linkSel < layout.from.length && !linking && !opening) {
      const a = layout.from[linkSel];
      const b = layout.to[linkSel];
      const x = Math.round((sx[a] + sx[b]) / 2);
      const y = Math.round((sy[a] + sy[b]) / 2);
      const r = NODE_MAP.unlink / 2;
      // At rest the surface; under the pointer the wash the map's other controls take, its cross a little bigger (as a
      // ghost Button's icon grows); pressed, the text colour laid over that. Chosen with the keys, the keyboard's ring.
      ctx.beginPath();
      ctx.arc(x, y, r - 0.5, 0, TAU);
      ctx.fillStyle = colors.surface;
      ctx.fill();
      if (unlinkOver || unlinkDown) { ctx.fillStyle = colors.hover; ctx.fill(); }
      if (unlinkDown) { ctx.fillStyle = colors.text; ctx.globalAlpha = NODE_MAP.pressAlpha; ctx.fill(); ctx.globalAlpha = 1; }
      ctx.lineWidth = NODE_MAP.borderWidth;
      ctx.strokeStyle = colors.accent;
      ctx.stroke();
      if (linkByKeys && keysOn) {
        ctx.beginPath();
        ctx.arc(x, y, r + NODE_MAP.ringOut + NODE_MAP.ring / 2, 0, TAU);
        ctx.lineWidth = NODE_MAP.ring;
        ctx.strokeStyle = colors.accent;
        ctx.stroke();
      }
      const c = (unlinkOver || unlinkDown ? NODE_MAP.unlinkOverIcon : NODE_MAP.unlinkIcon) / 2;
      ctx.beginPath();
      ctx.moveTo(x - c, y - c); ctx.lineTo(x + c, y + c);
      ctx.moveTo(x + c, y - c); ctx.lineTo(x - c, y + c);
      ctx.lineCap = 'round';
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = colors.text;
      ctx.stroke();
      ctx.lineCap = 'butt';
      unlinkAt = { x, y };
    }
    // For tests and measuring: the handles drawn (their node, each one's middle), the link being drawn, the link the
    // pointer is on and the chosen one (their ids), and the middle of the button that takes it away.
    (stage as HTMLElement & { nodeMapLinks?: () => unknown }).nodeMapLinks = () => ({
      handlesOn: handles ? layout.ids[handles.i] : null,
      handles: handles ? handles.list.map((handle) => [handle.side, handle.x, handle.y]) : [],
      handleOver,
      handlesOver: overDrawn,
      handleLook: handles && handleOver >= 0 ? [NODE_MAP.handle + (NODE_MAP.handleOver - NODE_MAP.handle) * inOut(handleK), nodeMapHandlePulse(now() - handleSince).out] : null,
      down: linkDown >= 0 && idsOf(linkDown) ? [idsOf(linkDown).from, idsOf(linkDown).to] : null,
      fresh: [...linkFresh.entries()].map(([name, fk]) => [name.split('\u0001')[0], name.split('\u0001')[1], fk]),
      ghosts: linkGhosts.map((ghost) => [ghost.from, ghost.to, ghost.k]),
      glow: [...glowK.entries()],
      linking: linking ? { from: layout.ids[linking.from], by: linking.by, to: linking.to >= 0 ? layout.ids[linking.to] : null } : null,
      over: linkOver >= 0 && idsOf(linkOver) ? [idsOf(linkOver).from, idsOf(linkOver).to] : null,
      picked: linkIds ? [linkIds.from, linkIds.to] : null,
      button: unlinkAt ? [unlinkAt.x, unlinkAt.y] : null,
      buttonLook: unlinkAt ? { over: unlinkOver, down: unlinkDown, ring: linkByKeys && keysOn, icon: unlinkOver || unlinkDown ? NODE_MAP.unlinkOverIcon : NODE_MAP.unlinkIcon } : null,
      march: dashed_ >= 0 ? [dashed_, reduced() ? 0 : nodeMapLinkMarch(now() - linkOverSince)] : null,
      travel: travel ? travel.rows.map((j) => layout.ids[j]) : [],
      nameBox: (() => { const box = titleBox(hover); return box ? [box.left, box.top, box.width, box.height] : null; })(),
    });
    place();
    tell();
    drawn += 1;
    // How many times it has drawn: a number on the stage element for a test to read, not an attribute, which would
    // change every frame of a drift.
    (stage as HTMLElement & { nodeMapDrawn?: number }).nodeMapDrawn = drawn;
    // For tests and measuring: where a node's own place is on the stage now (not its body's), and the view.
    (stage as HTMLElement & { nodeMapSpot?: (id: string) => number[] | null }).nodeMapSpot = (id) => {
      const i = layout.ids.indexOf(id);
      return i < 0 ? null : [layout.x[i] * view.scale + view.x, layout.y[i] * view.scale + view.y, layout.x[i], layout.y[i]];
    };
    // For tests and measuring: the box of everything drawn now (dots with their edges, titles, small cards, bodies, the
    // islands' names), as left, top, right, bottom on the stage, then the stage's width and height; with `each`, every
    // thing's own box after those six, four numbers a thing.
    (stage as HTMLElement & { nodeMapDrawnBox?: (each?: boolean) => number[] }).nodeMapDrawnBox = (each) => {
      let left = Infinity; let top = Infinity; let right = -Infinity; let bottom = -Infinity;
      const boxes: number[] = [];
      const add = (l: number, t: number, r: number, b: number) => { if (l < left) left = l; if (t < top) top = t; if (r > right) right = r; if (b > bottom) bottom = b; if (each) boxes.push(l, t, r, b); };
      for (let i = 0; i < n; i += 1) {
        if (many(i)) {
          if (!bodies || bodies.lead[bodies.of[i]] !== i) continue;
          const r = nodeMapClusterSize(bodies.size[bodies.of[i]]) / 2 + (props.nodes[i].current ? NODE_MAP.ring : NODE_MAP.borderWidth) / 2;
          add(sx[i] - r, sy[i] - r, sx[i] + r, sy[i] + r);
        } else if (!opening && titledCard[i] && cardMix > 0.5) {
          const [l, t, w, h] = cardBox(i);
          add(l, t, l + w, t + h);
        } else {
          const r = rad[i] + (props.nodes[i].current ? NODE_MAP.ringOut + NODE_MAP.ring : NODE_MAP.borderWidth / 2);
          add(sx[i] - r, sy[i] - r, sx[i] + r, sy[i] + r);
          if (!opening && titledDot[i] && titleMix > 0.5) { const w = titleOf(props.nodes[i].title).width / 2; add(sx[i] - w, sy[i], sx[i] + w, sy[i] + rad[i] + NODE_MAP.titleGap + NODE_MAP.titleLine); }
        }
      }
      chips.forEach((chip) => add(chip.x, chip.y, chip.x + chip.w, chip.y + CHIP_TALL));
      return [left, top, right, bottom, width, height, ...boxes];
    };
    // And where the islands' names and the Focus control are, to press them.
    (stage as HTMLElement & { nodeMapNames?: () => { text: string; x: number; y: number; count: number; loose: boolean }[] }).nodeMapNames = () => chips.filter((chip) => chipRows(chip.at)).map((chip) => ({ text: chip.text, x: chip.x + chip.w / 2, y: chip.y + CHIP_TALL / 2, count: (chipRows(chip.at) as number[]).length, loose: chip.at >= islands.length }));
    // How a node is drawn now, for tests: its dot's strength, its small card's strength and how far that has grown
    // from the dot, how far it is to the app's full card, and that card's own strength on the page.
    (stage as HTMLElement & { nodeMapLook?: (id: string) => number[] | null }).nodeMapLook = (id) => {
      const i = layout.ids.indexOf(id);
      if (i < 0) return null;
      const f = fullOn(i);
      const m = titledCard[i] ? cardM(i) : 0;
      const el = layer ? layer.querySelector<HTMLElement>(`[data-node="${id.replace(/"/g, '\\"')}"]`) : null;
      return [dotAlpha(i), cardMix > 0 && titledCard[i] ? cardIn(m) * nodeMapGrow(f).small : f > 0 && f < 1 ? nodeMapGrow(f).small : 0, m, f, el ? (el.style.opacity === '' ? 1 : Number(el.style.opacity)) : 0];
    };
    // The ball, for tests: how wide its biggest and smallest dots are drawn now, how far its first and last dots have
    // come in, how far it has turned (seconds), and how long it has been up (ms). null when there is none.
    (stage as HTMLElement & { nodeMapBallNow?: () => number[] | null }).nodeMapBallNow = () => {
      if (!opening || !n) return null;
      let most = 0;
      let least = Infinity;
      for (let i = 0; i < n; i += 1) { const wide = 2 * dotR(i); most = Math.max(most, wide); least = Math.min(least, wide); }
      return [most, least, shown(0), shown(n - 1), turned, openMs];
    };
    // For tests: how wide one node's dot is drawn on the ball now, by its id, and where its middle is on the stage.
    // null when there is no ball or no such node.
    (stage as HTMLElement & { nodeMapBallDotOf?: (id: string) => number[] | null }).nodeMapBallDotOf = (id) => {
      const i = layout.ids.indexOf(id);
      return !opening || i < 0 || i >= n ? null : [2 * dotR(i), sx[i], sy[i]];
    };
    (stage as HTMLElement & { nodeMapShape?: (id: string) => [number, number, boolean] | null }).nodeMapShape = (id) => { const i = rowOf.get(id); return i === undefined ? null : shapeOf(i); };
    (stage as HTMLElement & { nodeMapPicked?: () => string[] }).nodeMapPicked = () => [...picked].filter((i) => i < n).sort((a, b) => a - b).map((i) => layout.ids[i]);
    (stage as HTMLElement & { nodeMapControl?: () => number[] | null }).nodeMapControl = () => (pill ? [pill.x + pill.w / 2, pill.y + CHIP_TALL / 2] : null);
    say('data-zoom', String(Math.round(view.scale * 100)));
    // The node the keyboard's ring is on now ('' for none): the ring is drawn on the canvas, so this is how a test knows.
    say('data-ring', focusShown && focus >= 0 && focus < n ? layout.ids[focus] : '');
    // For the slider: the zoom, its limits, and whether this is Fit.
    const lim = limits();
    const going = zoomTo && zoomTo.slide ? zoomTo.scale : view.scale;
    const zoomNow = `${Math.round(view.scale * 1000)}|${lim.min}|${lim.max}|${fitted ? 1 : 0}|${Math.round(going * 1000)}`;
    if (zoomNow !== zoomSaid) { zoomSaid = zoomNow; props.onZoom?.(view.scale, lim, fitted, going); }
  }

  /** One look fades into the next: each mix goes to where the level has it, over NODE_MAP.levelFadeMs. True while any is on its way. */
  function fade(ms: number): boolean {
    const style = props.nodeStyle;
    const auto = style !== 'dot' && style !== 'card';
    const to = { title: auto ? (level >= 1 ? 1 : 0) : 1, card: auto ? (level >= 2 ? 1 : 0) : style === 'card' ? 1 : 0, full: props.full && level === 3 ? 1 : 0 };
    const by = reduced() || !drawn ? 1 : (ms || 16) / NODE_MAP.levelFadeMs;
    // A title fades; a card grows out of its dot and into the app's card, which takes a little longer (levelMorphMs).
    const slow = reduced() || !drawn ? 1 : (ms || 16) / NODE_MAP.levelMorphMs;
    const go = (from: number, target: number, step = by) => (from < target ? Math.min(target, from + step) : Math.max(target, from - step));
    const next = { title: go(titleMix, to.title), card: go(cardMix, to.card, slow), full: go(fullMix, to.full, slow) };
    const changed = next.title !== titleMix || next.card !== cardMix || next.full !== fullMix;
    if (changed) {
      const ended = (next.card === 0 && cardMix > 0) || (next.full === 0 && fullMix > 0) || (next.title === 0 && titleMix > 0);
      titleMix = next.title;
      cardMix = next.card;
      fullMix = next.full;
      dirty = true;
      // What has faded out is let go of (its titles are not worked out any more, its cards leave the page).
      if (ended) titlesDirty = true;
    }
    return titleMix !== to.title || cardMix !== to.card || fullMix !== to.full;
  }

  function tick(at: number): void {
    frame = 0;
    if (dead) return;
    // A frame is being worked out: what asks for one meanwhile (an app told of the zoom that sets its state at once,
    // and so hands the map new props inside this frame) is given this one's next, not a second loop beside it.
    ticking = true;
    asked = false;
    const ms = last ? Math.min(50, at - last) : 0;
    last = at;
    // Nothing is placed before the map has a size: its shape decides how it is laid out.
    if ((!layout.done && width > 0) || between) {
      // A slice in the frame and one more between this frame and the next (a timer, so a press or a key waiting is
      // answered first): the sums get most of the time and the page is given back every slice.
      if (!layout.done) layout.step(NODE_MAP.slice, now);
      if (between) { clearTimeout(between); between = 0; }
      if (!layout.done) between = setTimeout(() => { between = -1; if (!dead && !layout.done) layout.step(NODE_MAP.slice, now); }, 0) as unknown as number;
      if (fitted) { view = fitView(!layout.done); fitScale = view.scale; if (layout.done && !opening) level = nodeMapLevel(view.scale, REST, !!props.full); }
      // The bodies follow the places as they settle (not while the ball hides them: once, when it opens).
      if (!opening || layout.done) { step = undefined; gather(false); }
      dirty = true;
      titlesDirty = true;
      if (layout.done) {
        say('data-settled', 'true');
        if (settlingSaid) { settlingSaid = false; props.onSettling?.(false); }
        props.onPlacesChange?.(layout.places());
      } else if (!settlingSaid && now() - settleFrom > NODE_MAP.loaderAfter) {
        settlingSaid = true;
        props.onSettling?.(true);
      }
    }
    // Only some nodes were asked for before the map had settled: now it has.
    if (narrowLater && layout.done && !opening && width > 0) { narrowLater = false; api.update(given); }
    if (beneath && beneathK < 1) { beneathK = reduced() ? 1 : Math.min(1, beneathK + (ms || 16) / NODE_MAP.focusFadeMs); dirty = true; }
    if (leaving && (!beneath || beneathK >= 1) && !tween) wholeAgain();
    // A node pressed while every island was shown: its island is in view now, so it opens as openOn says.
    if (pendingOpen && isNarrow && !leaving && !narrowLater && !tween) { const p = pendingOpen; pendingOpen = null; const i = layout.ids.indexOf(p.id); if (i >= 0) {
        focus = i;
        // "arrive": the move into its island was the way there, so it opens where it is, with no second move closer.
        if (props.openOn === 'arrive') { chosen = i; fire(i, p.by); } else open(i, p.by);
      }
    }
    // The ball: it turns while the sums run, and opens once they are done and the map has a size.
    if (opening) {
      if (reduced()) opening = '';
      else {
        seconds += ms / 1000;
        // The ball's dots come in, then it sits for its hold, the sums running meanwhile: a map that needs longer for
        // its sums opens as soon as they are done. It turns all the while (turnedMs), from its first frame.
        const timing = nodeMapUnravelTiming(props.unravel);
        const was = openMs;
        if (opening === 'ball') { openMs = Math.min(openMs + ms, timing.reveal + timing.hold); if (layout.done && width > 0) opening = 'open'; }
        else { openMs += ms; if (openMs >= nodeMapUnravelMs(props.unravel)) opening = ''; }
        // Past the hold with the sums still running, it goes on turning with the clock.
        turnedMs += openMs > was ? nodeMapBallTurned(openMs, props.unravel) - nodeMapBallTurned(was, props.unravel) : ms;
      }
      if (!opening) { say('data-unravel', 'false'); titlesDirty = true; }
      dirty = true;
    }
    // A full card has turned out another size than Fit took it to be: a view at rest on Fit is fitted to it, eased.
    if (refit && !tween && !zoomTo && !drag && !pinch) {
      refit = false;
      if (fitted && layout.done && !opening && !leaving && width > 0) {
        const to = fitView();
        if (Math.abs(to.scale / view.scale - 1) > 0.001 || Math.abs(to.x - view.x) > 0.5 || Math.abs(to.y - view.y) > 0.5) { fitScale = to.scale; moved(to, true, NODE_MAP.easeMs); fitted = true; }
      }
    }
    if (tween) {
      const t = reduced() ? 1 : (at - tween.at) / tween.ms;
      const k = tween.kind && tween.kind !== 'out' ? nodeMapEase(tween.kind, t) : easeOut(t);
      // Its own journeys, when not as they come, go on one path (the zoom by ratio, the middle with it).
      view = tween.kind && tween.kind !== 'out' ? nodeMapGlideView(tween.from, tween.to, k, width, height)
        : { scale: tween.from.scale + (tween.to.scale - tween.from.scale) * k, x: tween.from.x + (tween.to.x - tween.from.x) * k, y: tween.from.y + (tween.to.y - tween.from.y) * k };
      if (t >= 1) { view = tween.to; tween = null; }
      dirty = true;
      titlesDirty = true;
    }
    if (zoomTo) {
      // The wheel's zoom follows where the wheel has asked for, so a mouse wheel's notches are one smooth move. The
      // slider's does the same: each new place of its thumb only moves where the zoom is going, and nothing starts again.
      let scale = Math.exp(nodeMapFollow(Math.log(view.scale), Math.log(zoomTo.scale), ms || 16, zoomTo.slide ? NODE_MAP.slideEase : NODE_MAP.wheelEase));
      const there = Math.abs(scale / zoomTo.scale - 1) < 0.002;
      if (there) scale = zoomTo.scale;
      view = { scale, x: zoomTo.px - zoomTo.mx * scale, y: zoomTo.py - zoomTo.my * scale };
      if (there) zoomTo = null;
      dirty = true;
      titlesDirty = true;
    }
    // The grid the bodies are found on follows the zoom: when it changes, they open or close, eased.
    if (layout.done && !opening && props.clusters !== false && n > 1 && nodeMapClusterStep(view.scale, step) !== step) gather(true);
    if (bodyK < 1) { bodyK = Math.min(1, bodyK + (ms || 16) / NODE_MAP.clusterOpenMs); dirty = true; if (bodyK >= 1) { gone = []; kept.clear(); titlesDirty = true; } }
    const lv = levelNow();
    if (lv !== level) { level = lv; titlesDirty = true; dirty = true; }
    const fading = fade(ms);
    if (cameK < 1) { cameK = Math.min(1, cameK + (ms || 16) / NODE_MAP.levelMorphMs); dirty = true; if (cameK >= 1) came = null; }
    const growing = stepFull(ms);
    const moving = drifting();
    if (moving && !opening) { seconds += ms / 1000; dirty = true; }
    // The pointer's push: each node follows where the pointer would have it, and goes back when it has left. The full
    // cards hold still under the pointer: they are there to be used.
    const pushes = !!pointerAt && props.pointer !== 0 && !reduced() && !props.held && !opening && !(props.full && level === 3);
    // While a link is dragged from a handle the nodes stay where the pointer had them: the node it starts from must not move under the line.
    if ((pushes || pushed || away) && !(linking && linking.by === 'pointer')) {
      let any = false;
      let off = false;
      for (let i = 0; i < n; i += 1) {
        let tx = 0;
        let ty = 0;
        if (pushes && pointerAt) {
          const p = nodeMapPush(sx[i] - ox[i], sy[i] - oy[i], pointerAt.x, pointerAt.y, props.pointer);
          tx = p.x;
          ty = p.y;
        }
        if (ox[i] !== tx || oy[i] !== ty) {
          let nx = nodeMapFollow(ox[i], tx, ms || 16);
          let ny = nodeMapFollow(oy[i], ty, ms || 16);
          if (Math.abs(nx - tx) < 0.05 && Math.abs(ny - ty) < 0.05) { nx = tx; ny = ty; } else any = true;
          ox[i] = nx;
          oy[i] = ny;
          dirty = true;
        }
        if (ox[i] !== 0 || oy[i] !== 0) off = true;
      }
      pushed = any;
      away = off;
    }
    // Nodes a new link is bringing in ease to their places; the bodies and the titles follow them.
    if (travel) {
      const t = travel;
      t.k = reduced() ? 1 : Math.min(1, t.k + (ms || 16) / NODE_MAP.linkPullMs);
      const e = inOut(t.k);
      t.rows.forEach((j, at) => { if (j < n) { layout.x[j] = t.fx[at] + (t.tx[at] - t.fx[at]) * e; layout.y[j] = t.fy[at] + (t.ty[at] - t.fy[at]) * e; } });
      gather(false);
      if (t.k >= 1) {
        travel = null;
        placesDue = true;
        // A view at rest on Fit stays, as it does when links change, unless what is there now would be drawn a good deal bigger.
        if (width > 0) { const to = fitView(); fitScale = to.scale; if (fitted && !tween && !zoomTo && to.scale > view.scale * 1.25) { moved(to, true, NODE_MAP.focusFadeMs); fitted = true; } }
      }
    }
    // Links on their way in and out, the auras, and the handle under the pointer.
    const step_ = (over: number) => (reduced() ? 1 : (ms || 16) / over);
    let linksMoving = false;
    if (linkFresh.size) {
      linkFresh.forEach((fk, name) => { const next = fk + step_(NODE_MAP.linkRevealMs); if (next >= 1) linkFresh.delete(name); else linkFresh.set(name, next); });
      linksMoving = linkFresh.size > 0;
      dirty = true;
    }
    if (linkGhosts.length) {
      linkGhosts.forEach((ghost) => { ghost.k += step_(NODE_MAP.linkFadeMs); });
      linkGhosts = linkGhosts.filter((ghost) => ghost.k < 1);
      linksMoving = linksMoving || linkGhosts.length > 0;
      dirty = true;
    }
    let glowing = false;
    if (glowK.size) {
      glowK.forEach((gk, id) => {
        const to = glowWant.has(id) ? 1 : 0;
        if (gk === to) return;
        const next = to > gk ? Math.min(1, gk + step_(NODE_MAP.glowFadeMs)) : Math.max(0, gk - step_(NODE_MAP.glowFadeMs));
        if (next <= 0 && to === 0) glowK.delete(id); else glowK.set(id, next);
        if (next !== to) glowing = true;
        dirty = true;
      });
    }
    // The handle under the pointer grows to its size there, and its ring beats twice; then it is still.
    let handling = false;
    if (handleOver >= 0 && handles && !linking) {
      if (handleK < 1) { handleK = Math.min(1, handleK + step_(NODE_MAP.handleOverMs)); dirty = true; }
      handling = !reduced() && now() - handleSince < NODE_MAP.handlePulseMs * 1.6;
      if (handling) dirty = true;
    }
    const marking = marked.length > 0;
    if (marking) dirty = true;
    // The dashes of the link the pointer is on travel while it is on it.
    const marching = props.linkHover === 'dashes' && !!props.onUnlink && linkOver >= 0 && linkOver !== linkSel && !reduced() && !opening;
    if (marching) dirty = true;
    if (dirty) draw();
    tipCheck();
    // openOn "arrive": the node has come to the middle (the picture above has it there), so it opens now.
    if (arriving && !tween) { const a = arriving; arriving = null; if (a.i < n) fire(a.i, a.by, true); }
    if (placesDue && !travel && layout.done) { placesDue = false; props.onPlacesChange?.(layout.places()); }
    const more = !!travel || marching || linksMoving || glowing || handling || marking || leaving || !!pendingOpen || (!!beneath && beneathK < 1) || (!layout.done && width > 0) || between !== 0 || !!tween || !!zoomTo || moving || pushed || fading || growing || cameK < 1 || bodyK < 1 || !!opening;
    say('data-running', String(more || asked));
    ticking = false;
    if (more || asked) frame = requestAnimationFrame(tick); else last = 0;
  }

  /** Asks for a frame if none is coming. */
  function wake(): void {
    if (ticking) { asked = true; return; }
    if (dead || frame) return;
    // Said at once, so what reads the stage never takes a frame that is on its way for stillness.
    say('data-running', 'true');
    frame = requestAnimationFrame(tick);
  }

  /** `own`: a journey the map itself makes (to a pressed node, into a body or an island, back out), which goes as `glide` says. */
  function moved(to: NodeMapView, eased = false, ms: number = NODE_MAP.easeMs, own = false): void {
    arriving = null;
    fitted = false;
    zoomTo = null;
    if (eased && !reduced()) tween = own ? { from: view, to, at: now(), ms: nodeMapGlideMs(props.glide, view, to, width, height, ms), kind: props.glide || 'out' } : { from: view, to, at: now(), ms };
    else { view = to; tween = null; }
    dirty = true;
    titlesDirty = true;
    wake();
  }

  /** The focused node is brought onto the stage when a key has moved to one that is off it; among the full cards the view glides to it. */
  function reveal(i: number): void {
    const from = tween ? tween.to : view;
    if (props.full && level === 3) {
      const mid = middle();
      const to = { scale: from.scale, x: mid.x - layout.x[i] * from.scale, y: mid.y - layout.y[i] * from.scale };
      if (Math.abs(to.x - from.x) > 0.5 || Math.abs(to.y - from.y) > 0.5) { moved(to, true, NODE_MAP.glideMs, true); props.onMove?.('view'); }
      return;
    }
    // On Fit every node is on the stage, 16 from its edge at the nearest: the keys go round them and the map stays put.
    if (fitted && !tween) return;
    const inset = 48;
    const x = ax[i] * from.scale + from.x;
    const y = ay[i] * from.scale + from.y;
    const dx = x < inset ? inset - x : x > width - inset ? width - inset - x : 0;
    const dy = y < inset ? inset - y : y > height - inset ? height - inset - y : 0;
    if (dx || dy) { moved({ scale: from.scale, x: from.x + dx, y: from.y + dy }, true); props.onMove?.('view'); }
  }

  /** The node a tooltip is wanted for now, and by what: the one the pointer rests on, else the one the keys are on. None while the map is dragged, zoomed or glides, opens from its ball, or the node is the app's full card (which says its own). */
  function tipWant(): { i: number; by: 'pointer' | 'key'; handle?: number } | null {
    if (!props.onTip || drag || pinch || tween || zoomTo || opening || band || !layout.done || linking) return null;
    // The button that removes the chosen link (handle -2): under the pointer, and while the pointer is on its
    // tooltip; chosen with the keys, at once, as a button the keyboard is on shows its own.
    const button = linkSel >= 0 && linkSel < layout.from.length && unlinkAt ? layout.from[linkSel] : -1;
    if (button >= 0 && (unlinkOver || (tipHeld && tipShown && tipHandle === -2))) return { i: button, by: 'pointer', handle: -2 };
    if (unlinkOver) return null;
    if (button >= 0 && linkByKeys && keysOn && !pointerAt && document.activeElement === stage) return { i: button, by: 'key', handle: -2 };
    // The pointer has gone onto a handle's tooltip: it stays.
    if (tipHeld && tipShown && tipHandle >= 0 && tipFor >= 0 && tipFor < n) return { i: tipFor, by: 'pointer', handle: tipHandle };
    // On a link handle: the tooltip is the handle's, and says what it is for.
    if (handleOver >= 0) return pointerAt && handles && handleOver < handles.list.length ? { i: handles.i, by: 'pointer', handle: handleOver } : null;
    const ok = (i: number) => i >= 0 && i < n && !(fullOn(i) > 0);
    // The pointer has gone onto the tooltip: it stays, for the node it was for.
    if (tipHeld && tipShown && tipHandle < 0 && ok(tipFor)) return { i: tipFor, by: 'pointer' };
    if (pointerAt && ok(hover) && chipOver < 0 && !pillOver) return { i: hover, by: 'pointer' };
    if (focusShown && ok(focus) && document.activeElement === stage) return { i: focus, by: 'key' };
    return null;
  }
  /** The tooltip follows what it is wanted for: at once by the keys, after NODE_MAP.tipDelayMs of the pointer resting; it moves with its node and goes when the node is left. */
  function tipCheck(): void {
    if (!props.onTip) return;
    const want = tipWant();
    const ofHandle = want && want.handle !== undefined ? want.handle : -1;
    const to = want && (ofHandle !== -1 || want.i !== tipQuiet) ? want.i : -1;
    if (!want) tipQuiet = -1;
    const send = () => {
      const i = tipFor;
      if (i < 0 || i >= n) return;
      const size = together(i);
      let box: [number, number, number, number];
      const grip = tipHandle >= 0 && handles && handles.i === i ? handles.list[tipHandle] : undefined;
      if (tipHandle >= 0 && !grip) return;
      // The button on the chosen link: its own round, so the tooltip begins outside all that answers a press on it.
      if (tipHandle === -2) {
        if (!unlinkAt) return;
        const r = NODE_MAP.unlink / 2;
        const said = `unlink|${unlinkAt.x},${unlinkAt.y}`;
        if (said === tipSaid) return;
        tipSaid = said;
        tipShown = true;
        props.onTip?.({ id: layout.ids[i], node: props.nodes[i], together: 1, cut: false, by: want ? want.by : 'pointer', x: Math.round(unlinkAt.x - r), y: Math.round(unlinkAt.y - r), width: 2 * r, height: 2 * r, unlink: true });
        return;
      }
      // A handle's: the whole of what answers a press on it, so the tooltip is never on the handle's own target.
      if (grip) box = [grip.x - NODE_MAP.handleReach, grip.y - NODE_MAP.handleReach, 2 * NODE_MAP.handleReach, 2 * NODE_MAP.handleReach];
      else if (size > 1) { const r = nodeMapClusterSize(size) / 2; box = [sx[i] - r, sy[i] - r, 2 * r, 2 * r]; }
      else if (asCard(i) && cardMix > 0.5) box = cardBox(i);
      else { const r = rad[i] + NODE_MAP.ringOut; box = [sx[i] - r, sy[i] - r, 2 * r, 2 * r]; }
      // A card that carries link handles has one on its top edge: the tooltip begins a handle's reach further up, so
      // it never lies on that handle nor on the pointer's way to it.
      if (!grip && handles && handles.i === i && handles.list.length > 2) { box[1] -= NODE_MAP.tipClear; box[3] += NODE_MAP.tipClear; }
      const node = props.nodes[i];
      const said = `${i}|${box.map((v) => Math.round(v)).join(',')}|${size}|${tipHandle}`;
      if (said === tipSaid) return;
      tipSaid = said;
      tipShown = true;
      props.onTip?.({ id: layout.ids[i], node, together: size, cut: titleOf(node.title).text !== node.title, by: want ? want.by : 'pointer', x: Math.round(box[0]), y: Math.round(box[1]), width: Math.round(box[2]), height: Math.round(box[3]), ...(grip ? { handle: grip.side } : null) });
    };
    if (to !== tipFor || ofHandle !== tipHandle) {
      if (tipTimer) { clearTimeout(tipTimer); tipTimer = 0; }
      if (tipShown) { tipShown = false; tipSaid = ''; props.onTip(null); }
      tipFor = to;
      tipHandle = to >= 0 ? ofHandle : -1;
      if (to >= 0 && want) {
        if (want.by === 'key') send();
        else tipTimer = setTimeout(() => { tipTimer = 0; const still_ = tipWant(); if (!dead && tipFor === to && still_ && (still_.handle === undefined ? -1 : still_.handle) === tipHandle) send(); }, NODE_MAP.tipDelayMs) as unknown as number;
      }
    } else if (tipShown) send();
  }

  function focusOn(i: number, shown: boolean): void {
    const was = focus;
    focus = i;
    focusShown = shown;
    dirty = true;
    titlesDirty = true;
    // The keys have gone to another node: a chosen link is let go of.
    if (i !== was && linkSel >= 0) pickLink(-1);
    // While a link is drawn with the keys, the node they land on is the one it would join: that is what is said.
    if (linking && linking.by === 'key' && shown && i >= 0) {
      const can = canEnd(i);
      linking.to = can === 'ok' ? i : -1;
      if (can === 'no') props.onFocusNode?.(props.nodes[i], together(i), saidAt(i, together(i), false));
      else props.onLinkSay?.({ what: can === 'ok' ? 'to' : can === 'same' ? 'same' : 'already', from: nameOf(linking.from), to: can === 'same' ? '' : nameOf(i), at: 0, count: 0, by: 'key' });
    } else if (shown && i >= 0 && i !== was) props.onFocusNode?.(props.nodes[i], together(i), saidAt(i, together(i), false));
    if (shown && i >= 0) reveal(i);
    wake();
  }

  /**
   * A body is opened: the map zooms about it where it is (or brings its nodes to the middle), only as far as it takes
   * to tell them apart, and they are marked for a moment. The keys (and a screen reader) go to its lead node: the current one, else the one with the
   * most links. `keys`: opened with the keyboard, so the ring shows. Escape next goes back to the view it was opened from.
   */
  function openBody(i: number, keys: boolean): void {
    if (!bodies) return;
    const b = bodies.of[i];
    const rows: number[] = [];
    for (let r = 0; r < n; r += 1) if (bodies.of[r] === b) rows.push(r);
    const from = tween ? tween.to : view;
    const to = nodeMapOpenCluster(layout.x, layout.y, rows, from, width, height, limits(), step, props.clusterOpen === 'middle' ? 'middle' : 'place', props.clusterSteps === 'double' ? 'double' : 'whole');
    const lead = bodies.lead[b];
    moved(to, true, NODE_MAP.clusterOpenMs, true);
    openedFrom = { from, to };
    markAs = props.clusterMark === 'pulse' ? 'pulse' : 'wash';
    marked = props.clusterMark === 'none' ? [] : rows;
    // The pulse begins when the body has come apart.
    markUntil = now() + (markAs === 'pulse' ? NODE_MAP.clusterOpenMs + NODE_MAP.clusterPulseMs : NODE_MAP.clusterMarkMs);
    focus = lead;
    focusShown = keys;
    dirty = true;
    titlesDirty = true;
    // What the keys are on once it has opened: the lead by itself, or, from a body of many, the smaller body it is in.
    const cell = nodeMapClusterCell(nodeMapClusterStep(to.scale, step));
    const square = (r: number) => `${Math.floor(layout.x[r] / cell)},${Math.floor(layout.y[r] / cell)}`;
    const mine = square(lead);
    const leadWith = rows.filter((r) => square(r) === mine).length;
    props.onFocusNode?.(props.nodes[lead], leadWith, saidAt(lead, leadWith, false));
    props.onMove?.('view');
    wake();
  }

  /**
   * Where node `i` is drawn in the window now: its full card, its small card, or the square round its dot. `ahead`
   * (a node the map has just come to) gives the small card it is turning into, while that is still fading in.
   */
  function rectOf(i: number, ahead = false): NodeMapRect {
    const box = stage.getBoundingClientRect();
    if (layer && dom[i] && fullMix > 0.5) {
      const cards = layer.children;
      for (let c = 0; c < cards.length; c += 1) {
        const el = cards[c] as HTMLElement;
        if (el.dataset.node === layout.ids[i]) { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; }
      }
    }
    if (together(i) === 1 && ((asCard(i) && cardMix > 0.5) || (ahead && level >= 2 && props.nodeStyle !== 'dot'))) { const [left, top, w, h] = cardBox(i); return { x: box.left + left, y: box.top + top, width: w, height: h }; }
    const r = rad[i] || NODE_MAP.dot / 2;
    return { x: box.left + sx[i] - r, y: box.top + sy[i] - r, width: 2 * r, height: 2 * r };
  }
  /** Node `i` is opened: the app is told, with where it is drawn. */
  function fire(i: number, by: 'pointer' | 'key', ahead = false): void {
    props.onPress?.(layout.ids[i], by, rectOf(i, ahead));
  }
  /**
   * openOn "arrive" and "second": node `i` is brought to the middle of the map, one level closer (dots to titles,
   * titles to small cards, small cards to the app's full cards when it has them), over NODE_MAP.openMs. With `by` it
   * opens when it is there; at once when it is there already, or less motion is asked for.
   */
  function approach(i: number, by: 'pointer' | 'key' | null): void {
    const from = tween ? tween.to : view;
    const next = from.scale < NODE_MAP.levelTitles ? NODE_MAP.levelTitles : from.scale < NODE_MAP.levelCards ? NODE_MAP.levelCards : props.full && from.scale < NODE_MAP.levelFull ? NODE_MAP.levelFull : 0;
    const scale = Math.min(limits().max, Math.max(from.scale, next * 1.02));
    const mid = middle();
    const to = { scale, x: mid.x - layout.x[i] * scale, y: mid.y - layout.y[i] * scale };
    focus = i;
    dirty = true;
    titlesDirty = true;
    const there = Math.abs(to.scale - from.scale) < 0.0005 && Math.abs(to.x - from.x) < 0.5 && Math.abs(to.y - from.y) < 0.5;
    if (there) { if (by) fire(i, by); wake(); return; }
    moved(to, true, NODE_MAP.openMs, true);
    props.onMove?.('view');
    if (by) arriving = { i, by };
    wake();
  }
  /**
   * centerOnOpen: the node just opened is brought to the middle of the room Fit uses, at the zoom the map is at, over
   * NODE_MAP.openMs. The app is not told of a move: what it opened on the node (a Panel) stays open and follows it.
   */
  function center(i: number): void {
    if (!props.centerOnOpen || !width || i < 0 || i >= n) return;
    const from = tween ? tween.to : view;
    const mid = middle();
    const to = { scale: from.scale, x: mid.x - layout.x[i] * from.scale, y: mid.y - layout.y[i] * from.scale };
    if (Math.abs(to.x - from.x) < 0.5 && Math.abs(to.y - from.y) < 0.5) return;
    moved(to, true, NODE_MAP.openMs, true);
  }
  /** A node is pressed or Enter is on it: what openOn says. */
  function open(i: number, by: 'pointer' | 'key'): void {
    const how = props.openOn || 'press';
    if (how === 'press' || (how === 'second' && (chosen === i || by === 'key'))) { fire(i, by); center(i); return; }
    chosen = i;
    approach(i, how === 'arrive' ? by : null);
  }
  /** True when the app keeps the selection (`selected`): the map marks what it is given and only tells of what is picked. */
  const kept_ = () => Array.isArray(given.selected);
  /** The selection the app gave, as rows of this map. */
  function syncPicked(): void {
    const next = new Set<number>();
    const list = given.selected || [];
    // Many at once (an app's Select All on 2,000): each id is looked up in one pass, not one search each.
    if (list.length > 8) { const row = new Map<string, number>(); for (let i = 0; i < n; i += 1) row.set(layout.ids[i], i); list.forEach((id) => { const i = row.get(id); if (i !== undefined) next.add(i); }); }
    else list.forEach((id) => { const i = layout.ids.indexOf(id); if (i >= 0) next.add(i); });
    if (next.size !== picked.size || [...next].some((i) => !picked.has(i))) { picked = next; dirty = true; }
  }
  /** The person picked these: the map's own selection changes; an app that keeps it is told and hands it back. */
  function choose(next: Set<number>): void {
    const ids: string[] = [];
    next.forEach((i) => { if (i < n) ids.push(layout.ids[i]); });
    if (!kept_()) { picked = next; dirty = true; }
    props.onSelect?.(ids);
  }
  function unpick(): boolean {
    if (!picked.size) return false;
    choose(new Set());
    wake();
    return true;
  }

  // The pointer: one finger or a held mouse button moves the map, two fingers zoom it, a press that did not move is a
  // press on what is under it. A mouse that only hovers pushes the nodes near it; a finger never hovers.
  const fingers = new Map<number, { x: number; y: number }>();
  let drag: { x: number; y: number; from: NodeMapView; moved: boolean; touch: boolean; box?: Set<number> } | null = null;
  let pinch: { from: NodeMapView; start: { x: number; y: number; distance: number } } | null = null;
  const spot = (event: PointerEvent | WheelEvent) => { const box = stage.getBoundingClientRect(); return { x: event.clientX - box.left, y: event.clientY - box.top }; };
  const twoFingers = () => { const [a, b] = [...fingers.values()]; return pinchOf(a, b); };
  /** True when a press began on something of the app's own inside a full card: its button, its field. */
  const own = (event: Event) => {
    const at = event.target as Element | null;
    if (!layer || !at || !layer.contains(at) || typeof at.closest !== 'function') return false;
    const found = at.closest(OWN);
    return !!found && layer.contains(found) && found !== layer;
  };
  const press = (to: number) => { if (pressed !== to) { pressed = to; dirty = true; } };

  /** Where the keyboard is, for what is said of node `i`: its island while every island is shown, and what Enter does there. */
  function saidAt(i: number, with_: number, first: boolean): { island: string | null; count: number; first: boolean; enter: 'open' | 'island' | 'both' | 'body' } {
    const at = narrowed() ? -1 : islandOf(i);
    const goesIn = at >= 0 && !!props.enter && !!props.onFocus;
    return { island: at >= 0 ? chipText(at) : null, count: at >= 0 ? islands[at].rows.length : 0, first, enter: with_ > 1 ? 'body' : goesIn ? (props.enter === 'open' ? 'both' : 'island') : 'open' };
  }
  /**
   * The person asks for only these nodes (null: every node). Asked for the ones that are shown already, the view
   * eases to their Fit all the same: asking for a group always ends on that group's Fit. `keep`: asked by a zoom, so
   * the view stays where the zoom has it while what is shown changes.
   */
  function askFocus(ids: string[] | null, why: 'island' | 'node' | 'all' | 'zoom', keep = false): void {
    keepUntil = keep ? now() + 1000 : 0;
    if (!keep && ids && isNarrow && !leaving && ids.length === n && ids.every((id) => rowOf.has(id))) toFit();
    props.onFocus?.(ids, why);
  }
  /** The view eases to Fit for what is shown, as the map's own journey (`glide`), and rests on it. */
  function toFit(): void {
    if (!width) return;
    const to = fitView();
    fitScale = to.scale;
    moved(to, true, NODE_MAP.focusFadeMs, true);
    fitted = true;
    props.onMove?.('view');
  }
  /** One step back out: from a node and what it links to, to its island when it was entered from there; else to every node. `keep`: by a zoom, which goes on. */
  function back(keep = false): void {
    pendingOpen = null;
    askFocus(outer, outer ? 'island' : 'all', keep);
  }
  /** The island of two nodes or more that node `i` is in, when it is not the whole map: its place in `islands`, or -1. */
  function islandOf(i: number): number {
    if (i < 0 || i >= n) return -1;
    const at = islands.findIndex((island) => layout.island[island.rows[0]] === layout.island[i]);
    return at >= 0 && islands[at].rows.length < n ? at : -1;
  }
  /** A press or Enter on a node while every island is shown: with `enter`, its island is entered first. True when it was. */
  function tryEnter(i: number, by: 'pointer' | 'key'): boolean {
    if (!props.enter || !props.onFocus || isNarrow || narrowLater) return false;
    const at = islandOf(i);
    if (at < 0) return false;
    pendingOpen = props.enter === 'open' ? { id: layout.ids[i], by } : null;
    askFocus(islands[at].rows.map((row) => layout.ids[row]), 'island');
    wake();
    return true;
  }
  /**
   * A zoom the person asks for, to `scale` about a spot of the stage. Inside a group, out past its Fit by a notch
   * (NODE_MAP.focusOut of it) is one step back out. A zoom that goes on (the slider, the wheel, two fingers) steps
   * out and goes on as a zoom: the view stays where the zoom has it, so the slider's thumb stays under the pointer
   * and nothing moves by itself; false. One step of the zoom (`step`: the button, the key) steps out and eases to
   * the outer group's Fit: true, and the zoom is not made. The app is asked once each time the zoom passes the line.
   * With enterOnZoom, in past the small cards' level goes into the island nearest that spot, the view staying where
   * the zoom has it.
   */
  function zoomAsked(scale: number, x: number, y: number, step = false): boolean {
    const from = tween ? tween.to : view;
    if (isNarrow) {
      if (!(scale < fitScale * NODE_MAP.focusOut)) { outAsked = false; return false; }
      if (leaving || !props.onFocus || !(scale < from.scale) || outAsked) return false;
      outAsked = true;
      back(!step);
      return step;
    }
    if (!props.enterOnZoom || !props.onFocus || narrowLater || !layout.done || !(from.scale < NODE_MAP.levelCards) || !(scale >= NODE_MAP.levelCards)) return false;
    const mx = (x - from.x) / from.scale;
    const my = (y - from.y) / from.scale;
    let near = -1;
    let least = Infinity;
    for (let i = 0; i < n; i += 1) { const d = (layout.x[i] - mx) ** 2 + (layout.y[i] - my) ** 2; if (d < least) { least = d; near = i; } }
    const at = islandOf(near);
    if (at < 0) return false;
    askFocus(islands[at].rows.map((row) => layout.ids[row]), 'zoom', true);
    return false;
  }
  /** Every node again, once the others have come back under the ones shown: the map is made whole, each where it was. */
  function wholeAgain(): void {
    leaving = false;
    isNarrow = false;
    outer = null;
    const sent = outTo;
    outTo = null;
    const at = view;
    const stayed = new Set(props.nodes.map((node) => node.id));
    props = { ...given, places: { ...(given.places || {}), ...(whole || {}), ...api.places() } };
    refocusing = true;
    build();
    refocusing = false;
    if (!reduced() && stayed.size < n) { came = new Uint8Array(n); for (let i = 0; i < n; i += 1) if (!stayed.has(layout.ids[i])) came[i] = 1; cameK = 0; }
    beneath = null;
    whole = null;
    view = at;
    const fit = fitView();
    fitScale = fit.scale;
    // The view was sent to the whole map's Fit and is there: it rests on Fit, every node in the room and in its
    // middle, wherever the map was before it went in. Moved by the person on the way, it stays where they have it.
    if (sent && Math.abs(at.scale / sent.scale - 1) < 0.002 && Math.abs(at.x - sent.x) < 1 && Math.abs(at.y - sent.y) < 1) { view = fit; fitted = true; }
    dirty = true;
    titlesDirty = true;
  }

  /** The island's name at a spot of the stage: its place in `islands`, or -1. */
  const chipAt = (x: number, y: number): number => {
    for (let c = chips.length - 1; c >= 0; c -= 1) { const chip = chips[c]; if (x >= chip.x && x <= chip.x + chip.w && y >= chip.y && y <= chip.y + CHIP_TALL) return chip.at; }
    return -1;
  };
  /** True on the Focus control, and on the 4 between it and its node, so the pointer can cross to it. */
  const onPill = (x: number, y: number): boolean => !!pill && x >= pill.x - NODE_MAP.controlsGap && x <= pill.x + pill.w && y >= pill.y && y <= pill.y + CHIP_TALL;
  /** The nodes out of focus as they are drawn under the rest: from the app's nodes and every node's place. */
  function captureBeneath(ids: Set<string>, were: Set<string> | null = null): void {
    if (!whole) { beneath = null; return; }
    const places = whole;
    const degree = new Map<string, number>();
    given.links.forEach((link) => { if (link.from === link.to || !places[link.from] || !places[link.to]) return; degree.set(link.from, (degree.get(link.from) || 0) + 1); degree.set(link.to, (degree.get(link.to) || 0) + 1); });
    const off = given.nodes.filter((node) => !ids.has(node.id) && places[node.id]);
    const lines = given.links.filter((link) => link.from !== link.to && places[link.from] && places[link.to] && !(ids.has(link.from) && ids.has(link.to)));
    const out = { x: new Float64Array(off.length), y: new Float64Array(off.length), r: new Float32Array(off.length), color: off.map((node) => node.color || ''), faded: new Uint8Array(off.length), old: new Uint8Array(off.length), lx: new Float64Array(2 * lines.length), ly: new Float64Array(2 * lines.length), lold: new Uint8Array(lines.length), count: off.length, links: lines.length };
    off.forEach((node, i) => {
      out.x[i] = places[node.id].x;
      out.y[i] = places[node.id].y;
      out.r[i] = Math.max(node.current ? NODE_MAP.dotCurrent : 0, nodeMapDotSize(degree.get(node.id) || 0, given.sizeByLinks === undefined ? true : given.sizeByLinks)) / 2;
      out.faded[i] = node.faded ? 1 : 0;
      // Out already before this change (`were`: those that were shown).
      out.old[i] = were && !were.has(node.id) ? 1 : 0;
    });
    lines.forEach((link, l) => {
      out.lold[l] = were && !(were.has(link.from) && were.has(link.to)) ? 1 : 0; out.lx[2 * l] = places[link.from].x; out.ly[2 * l] = places[link.from].y; out.lx[2 * l + 1] = places[link.to].x; out.ly[2 * l + 1] = places[link.to].y; });
    beneath = out;
    beneathK = 0;
  }
  /** What the map works on: the app's nodes, or only those in focus (with the links among them), each where it was. */
  function working(next: NodeMapStageProps): NodeMapStageProps | null {
    const ids = next.focus && next.focus.length ? new Set(next.focus) : null;
    if (!ids) return null;
    const nodes = next.nodes.filter((node) => ids.has(node.id));
    if (!nodes.length || nodes.length === next.nodes.length) return null;
    return { ...next, nodes, links: next.links.filter((link) => ids.has(link.from) && ids.has(link.to)), places: whole };
  }

  const onDown = (event: PointerEvent) => {
    const select = props.dragSelect || false;
    // The middle button moves the map where a plain drag draws the box.
    // (A mouse is whatever is not a finger or a pen: some engines leave the kind empty for a made-up press.)
    const mouse = event.pointerType !== 'touch' && event.pointerType !== 'pen';
    const middle = mouse && event.button === 1 && select === 'drag';
    if (mouse && event.button !== 0 && !middle) return;
    if (own(event)) return;
    // A link is being dragged: another finger or button is not the map's. One begun by a press on its handle alone
    // (no drag) is waiting for its other node: this press is the one that ends it, on a node or not.
    if (linking && linking.by === 'pointer') {
      if (!linking.held && !middle) {
        const at = spot(event);
        linking.held = true;
        linking.far = true;
        linking.id = event.pointerId;
        linking.x = at.x;
        linking.y = at.y;
        const over = hit(at.x, at.y, event.pointerType === 'touch' ? NODE_MAP.reachTouch : NODE_MAP.reach);
        linking.to = canEnd(over) === 'ok' ? over : -1;
        try { (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId); } catch { /* a pointer that is already gone */ }
        dirty = true;
        wake();
      }
      return;
    }
    // A press ends a link begun with the keys.
    if (linking) endLinking(false);
    if (middle) event.preventDefault();
    // A press on a link handle begins a link: the map is not moved, and no node is pressed.
    if (!middle && fingers.size === 0) {
      const at = spot(event);
      const k = handleAt(at.x, at.y);
      if (k >= 0 && handles) {
        byKeys(false);
        if (focusShown) { focusShown = false; props.onFocusNode?.(null, 0); }
        arriving = null;
        try { (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId); } catch { /* a pointer that is already gone */ }
        pointerAt = null;
        hover = -1;
        handleOver = -1;
        say('data-handle', 'false');
        startLinking(handles.i, 'pointer', at, event.pointerId, k);
        return;
      }
    }
    // A press on the map: the keyboard's rings go, the stage's and the one on the node the keys were on.
    byKeys(false);
    if (focusShown) { focusShown = false; dirty = true; props.onFocusNode?.(null, 0); }
    arriving = null;
    const at = spot(event);
    fingers.set(event.pointerId, at);
    try { (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId); } catch { /* a pointer that is already gone */ }
    if (fingers.size === 1) {
      unlinkDown = onUnlinkAt(at.x, at.y);
      chipDown = unlinkDown ? -1 : chipAt(at.x, at.y);
      pillDown = !unlinkDown && chipDown < 0 && onPill(at.x, at.y);
      if (chipDown >= 0 || pillDown || unlinkDown) dirty = true;
      drag = { x: at.x, y: at.y, from: view, moved: false, touch: event.pointerType === 'touch' };
      zoomTo = null;
      const under = chipDown >= 0 || pillDown || unlinkDown ? -1 : hit(at.x, at.y, drag.touch ? NODE_MAP.reachTouch : NODE_MAP.reach);
      // A press on a link, where no node is: it is drawn pressed until the press ends.
      linkDown = chipDown >= 0 || pillDown || unlinkDown || under >= 0 ? -1 : linkAt(at.x, at.y, drag.touch ? NODE_MAP.linkReachTouch : NODE_MAP.linkReach);
      if (linkDown >= 0) { if (linkOver !== linkDown) linkOverSince = now(); linkOver = linkDown; dirty = true; }
      // A box, with a mouse only (a finger has no key to hold, and moves the map): with Shift ("shift"), or from an
      // empty spot with Space not held ("drag"). Shift, ⌘ or Ctrl adds to what is selected ("shift": ⌘ or Ctrl).
      if (mouse && event.button === 0 && ((select === 'shift' && event.shiftKey) || (select === 'drag' && under < 0 && !spaceHeld))) {
        drag.box = new Set(event.metaKey || event.ctrlKey || (select === 'drag' && event.shiftKey) ? picked : []);
      }
      press(drag.box ? -1 : under);
    } else if (fingers.size === 2) { tween = null; zoomTo = null; pinch = { from: view, start: twoFingers() }; if (drag) drag.moved = true; press(-1); }
    pointerAt = null;
    wake();
  };
  const onMove = (event: PointerEvent) => {
    const at = spot(event);
    if (linking && linking.by === 'pointer') {
      if (linking.held && event.pointerId !== linking.id) return;
      if (!linking.held && event.pointerType === 'touch') return;
      if (!linking.far && Math.hypot(at.x - linking.x0, at.y - linking.y0) > (event.pointerType === 'touch' ? NODE_MAP.dragStartTouch : NODE_MAP.dragStart)) linking.far = true;
      // The line follows the pointer; over a node that can take it, it ends on that node, which is marked.
      const over = hit(at.x, at.y, event.pointerType === 'touch' ? NODE_MAP.reachTouch : NODE_MAP.reach);
      linking.x = at.x;
      linking.y = at.y;
      linking.to = canEnd(over) === 'ok' ? over : -1;
      dirty = true;
      wake();
      return;
    }
    if (fingers.has(event.pointerId)) {
      fingers.set(event.pointerId, at);
      if (pinch && fingers.size >= 2) {
        const to = nodeMapPinch(pinch.from, pinch.start, twoFingers(), limits());
        zoomAsked(to.scale, width / 2, height / 2);
        moved(to);
        props.onMove?.('view');
        return;
      }
      if (drag) {
        const dx = at.x - drag.x;
        const dy = at.y - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) > (drag.touch ? NODE_MAP.dragStartTouch : NODE_MAP.dragStart)) { drag.moved = true; press(-1); if (linkDown >= 0) { linkDown = -1; linkOver = -1; } say(drag.box ? 'data-selecting' : 'data-dragging', 'true'); props.onMove?.('view'); }
        if (drag.moved && drag.box) {
          band = { x0: drag.x, y0: drag.y, x1: at.x, y1: at.y };
          const left = Math.min(drag.x, at.x); const right = Math.max(drag.x, at.x); const top = Math.min(drag.y, at.y); const bottom = Math.max(drag.y, at.y);
          const next = new Set(drag.box);
          // Every node the box touches: any of its drawn shape in the box, not its middle alone.
          const box = { left, top, right, bottom };
          for (let i = 0; i < n; i += 1) if (touched(box, i)) next.add(i);
          if (next.size !== picked.size || [...next].some((i) => !picked.has(i))) choose(next);
          dirty = true;
          wake();
        } else if (drag.moved) moved({ scale: drag.from.scale, x: drag.from.x + dx, y: drag.from.y + dy });
      }
      return;
    }
    if (event.pointerType === 'touch') return;
    pointerAt = at;
    // A link handle of the node the pointer was on, or the button on the chosen link: the pointer is on that, and the node keeps its handles.
    const handle = handleAt(at.x, at.y);
    const button = handle < 0 && onUnlinkAt(at.x, at.y);
    if (handle !== handleOver || button !== unlinkOver) { if (handle !== handleOver) { handleSince = now(); handleK = 0; } handleOver = handle; unlinkOver = button; dirty = true; say('data-handle', String(handle >= 0)); }
    if (handle >= 0 || button) {
      if (linkOver >= 0) linkOver = -1;
      if (button && hover !== -1) hover = -1;
      if (chipOver >= 0 || pillOver) { chipOver = -1; pillOver = false; }
      say('data-over', 'true');
      wake();
      return;
    }
    // An island's name, or the Focus control beside the node the pointer was on: the pointer is on that, not on a node.
    const chip = chipAt(at.x, at.y);
    const control = chip < 0 && onPill(at.x, at.y);
    if (chip !== chipOver || control !== pillOver) { chipOver = chip; pillOver = control; dirty = true; }
    if (chip >= 0 || control) {
      if (chip >= 0 && hover !== -1) { hover = -1; dirty = true; }
      if (linkOver >= 0) { linkOver = -1; dirty = true; }
      say('data-over', 'true');
      wake();
      return;
    }
    let over = hit(at.x, at.y, NODE_MAP.reach);
    // On the way from a node to one of its handles the pointer is still that node's: between the two, within a
    // handle's reach of the straight way, the handles stay, so they can't vanish before they are reached.
    if (over < 0 && handles && hover === handles.i && handles.list.some((h) => nodeMapLinkFar(sx[handles!.i], sy[handles!.i], h.x, h.y, at.x, at.y) <= NODE_MAP.handleReach)) over = hover;
    // A link the pointer is on, where no node is: it can be chosen.
    const line = over < 0 ? linkAt(at.x, at.y, NODE_MAP.linkReach) : -1;
    if (over !== hover || line !== linkOver) { if (line !== linkOver) linkOverSince = now(); hover = over; linkOver = line; dirty = true; }
    say('data-over', over >= 0 || line >= 0 ? 'true' : 'false');
    // Among the full cards the one the pointer is on is the active one, so its own buttons answer the first press. Not
    // while the keyboard is inside a card: then the keys say which.
    if (over >= 0 && dom[over] && fullMix > 0.5 && over !== focus && !(layer && layer.contains(document.activeElement))) { focus = over; dirty = true; }
    wake();
  };
  const onUp = (event: PointerEvent) => {
    if (linking && linking.by === 'pointer' && linking.held && event.pointerId === linking.id) {
      const at = spot(event);
      const touch = event.pointerType === 'touch';
      // A press on the handle that did not move: no drag is needed. The link stays begun, its line follows the
      // pointer, and the next press ends it: on a node that can take it, linked; anywhere else, let go of.
      if (!linking.far && event.type !== 'pointercancel') {
        linking.held = false;
        try { (event.currentTarget as HTMLElement).releasePointerCapture(event.pointerId); } catch { /* already let go */ }
        linking.id = -1;
        dirty = true;
        wake();
        return;
      }
      const over = event.type === 'pointercancel' ? -1 : hit(at.x, at.y, touch ? NODE_MAP.reachTouch : NODE_MAP.reach);
      linking.to = canEnd(over) === 'ok' ? over : -1;
      const from = linking.from;
      endLinking(linking.to >= 0);
      // The pointer is where it was let go: on a node, that node has the handles next.
      if (!touch) { pointerAt = at; hover = over >= 0 && over < n ? over : -1; say('data-over', String(hover >= 0)); } else handleOn = over >= 0 && over < n ? over : from < n ? from : -1;
      return;
    }
    if (!fingers.has(event.pointerId)) return;
    const at = spot(event);
    fingers.delete(event.pointerId);
    try { (event.currentTarget as HTMLElement).releasePointerCapture(event.pointerId); } catch { /* already let go */ }
    if (fingers.size < 2) pinch = null;
    if (fingers.size === 1) {
      // One finger of two lifted: the other goes on moving the map from where it is.
      const [rest] = [...fingers.values()];
      drag = { x: rest.x, y: rest.y, from: view, moved: true, touch: true };
      return;
    }
    const was = drag;
    drag = null;
    press(-1);
    if (linkDown >= 0) { linkDown = -1; if (event.pointerType === 'touch') linkOver = -1; dirty = true; }
    say('data-dragging', 'false');
    say('data-selecting', 'false');
    if (band) { band = null; dirty = true; }
    wake();
    const downChip = chipDown;
    const downPill = pillDown;
    const downUnlink = unlinkDown;
    if (chipDown >= 0 || pillDown || unlinkDown) { chipDown = -1; pillDown = false; unlinkDown = false; dirty = true; }
    if (!was || was.moved || event.type === 'pointercancel') return;
    // A press on the button at the chosen link's middle asks for that link to be removed.
    if (downUnlink) { lastEmpty = null; if (onUnlinkAt(at.x, at.y)) unlink('pointer'); return; }
    // A press on an island's name shows only that island; on the Focus control, only its node and what it links to.
    if (downChip >= 0 && chipAt(at.x, at.y) === downChip && chipRows(downChip)) { lastEmpty = null; askFocus((chipRows(downChip) as number[]).map((i) => layout.ids[i]), 'island'); return; }
    if (downPill && pill && onPill(at.x, at.y)) { lastEmpty = null; askFocus(nodeMapNeighbours(given.links, layout.ids[pill.i]), 'node'); return; }
    if (downChip >= 0 || downPill) return;
    const over = hit(at.x, at.y, was.touch ? NODE_MAP.reachTouch : NODE_MAP.reach);
    if (event.pointerType !== 'touch') pointerAt = at;
    if (over >= 0) { focus = over; dirty = true; titlesDirty = true; }
    // A finger has no hover: the node it last pressed carries the link handles, until a press on an empty spot.
    if (was.touch && props.linkHandles) { handleOn = over >= 0 && together(over) === 1 ? over : -1; dirty = true; }
    // A press on a link, where no node is, chooses it; a press anywhere else lets go of the chosen one.
    const line = over < 0 ? linkAt(at.x, at.y, was.touch ? NODE_MAP.linkReachTouch : NODE_MAP.linkReach) : -1;
    if (line >= 0) {
      lastEmpty = null;
      pickLink(line);
      props.onLinkSay?.({ what: 'picked', from: nameOf(layout.from[line]), to: nameOf(layout.to[line]), at: 0, count: 0, by: 'pointer' });
      return;
    }
    if (linkSel >= 0) pickLink(-1);
    // Where a box can select, a press on a node with Shift, ⌘ or Ctrl held adds it to the selection or takes it out (a
    // body: every node in it). It never opens: a plain press does that.
    if (over >= 0 && props.dragSelect && !was.touch && (event.shiftKey || event.metaKey || event.ctrlKey)) {
      lastEmpty = null;
      const rows: number[] = [];
      if (together(over) > 1 && bodies) { const b = bodies.of[over]; for (let i = 0; i < n; i += 1) if (bodies.of[i] === b) rows.push(i); } else rows.push(over);
      const next = new Set(picked);
      const out = rows.every((i) => next.has(i));
      rows.forEach((i) => { if (out) next.delete(i); else next.add(i); });
      choose(next);
      wake();
      return;
    }
    if (over >= 0 && together(over) > 1) { lastEmpty = null; chosen = -1; openBody(over, false); return; }
    // With `enter`, a node pressed while every island is shown takes the map into its island first.
    if (over >= 0 && tryEnter(over, 'pointer')) { lastEmpty = null; return; }
    // openOn "arrive" and "second": the node comes to the middle first, whatever it is drawn as.
    if (over >= 0 && (props.openOn === 'arrive' || props.openOn === 'second')) { lastEmpty = null; open(over, 'pointer'); return; }
    // A full card's own press is the app's (its buttons); a press on its body makes it the active one and brings it to the middle.
    // The same for a node that had no room to be a full card: chosen, it is the first to get it.
    if (over >= 0 && fullMix > 0.5 && (dom[over] || (!!props.full && level === 3))) { lastEmpty = null; reveal(over); return; }
    if (over < 0) {
      // Two presses on an empty spot, one soon after the other and near it: closer, about that spot.
      const stamp = now();
      if (lastEmpty && stamp - lastEmpty.at <= NODE_MAP.doubleMs && Math.hypot(at.x - lastEmpty.x, at.y - lastEmpty.y) <= NODE_MAP.doubleReach) {
        lastEmpty = null;
        const from = tween ? tween.to : view;
        moved(nodeMapZoomAt(from, from.scale * NODE_MAP.zoomDouble, at.x, at.y, limits()), true, NODE_MAP.clusterOpenMs);
        props.onMove?.('view');
        return;
      }
      lastEmpty = { x: at.x, y: at.y, at: stamp };
    } else lastEmpty = null;
    if (over >= 0) { fire(over, 'pointer'); center(over); return; }
    chosen = -1;
    // A press on an empty spot lets go of what is selected. Not with Shift, ⌘ or Ctrl held: that press was adding to
    // it, and missed.
    if (!(props.dragSelect && (event.shiftKey || event.metaKey || event.ctrlKey))) unpick();
    props.onPress?.(null, 'pointer');
  };
  const onLeave = (event: PointerEvent) => {
    if (fingers.has(event.pointerId)) return;
    // From the stage onto a full card over it (or back) the pointer has not left the map.
    const to = event.relatedTarget as Node | null;
    if (to && (stage.contains(to) || (layer && layer.contains(to)))) return;
    pointerAt = null;
    if (chipOver >= 0 || pillOver) { chipOver = -1; pillOver = false; dirty = true; }
    if (hover !== -1) { hover = -1; dirty = true; }
    if (handleOver >= 0 || unlinkOver || linkOver >= 0) { handleOver = -1; unlinkOver = false; linkOver = -1; dirty = true; say('data-handle', 'false'); }
    say('data-over', 'false');
    wake();
  };
  const onWheel = (event: WheelEvent) => {
    const to = wheelScale(zoomTo ? zoomTo.scale : view.scale, event, !!props.wheelNeedsKey, limits());
    if (to === null) {
      // The page's wheel: the first time, the map says what to hold to zoom it.
      if (props.wheelNeedsKey && event.deltaY !== 0 && !hinted) { hinted = true; props.onHint?.(); }
      return;
    }
    event.preventDefault();
    arriving = null;
    const at = spot(event);
    zoomAsked(to, at.x, at.y);
    if (reduced()) { moved(nodeMapZoomAt(view, to, at.x, at.y, limits())); props.onMove?.('view'); return; }
    fitted = false;
    tween = null;
    zoomTo = { scale: to, px: at.x, py: at.y, mx: (at.x - view.x) / view.scale, my: (at.y - view.y) / view.scale };
    props.onMove?.('view');
    wake();
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.target !== stage || event.metaKey || event.ctrlKey || event.altKey) return;
    // Where a plain drag draws the box, Space is the key held to move the map, and Enter alone opens.
    if (props.dragSelect === 'drag' && (event.key === ' ' || event.key === 'Spacebar')) { event.preventDefault(); spaceHeld = true; say('data-space', 'true'); return; }
    const cx = (width / 2 - view.x) / view.scale;
    const cy = (height / 2 - view.y) / view.scale;
    // An arrow goes from body to body: a body of many is one stop, on its first node.
    let to: number | null;
    if (bodies) {
      const from = focusShown && focus >= 0 && focus < n ? bodies.of[focus] : -1;
      const next = nodeMapMove(event.key, from, bodies.x, bodies.y, bodies.count, cx, cy);
      to = next === null ? null : next < 0 ? -1 : bodies.lead[next];
      if (to !== null && to >= 0 && from >= 0 && next === from) to = focus;
    } else to = nodeMapMove(event.key, focusShown ? focus : -1, layout.x, layout.y, n, cx, cy);
    if (to !== null) {
      event.preventDefault();
      byKeys(true);
      // The first arrow lands on the node the keyboard was last on, else the current one, else the one nearest the middle.
      if (to >= 0) focusOn(focusShown ? to : start(), true);
      return;
    }
    // Links by hand. L: a link begins at the node the keys are on (the arrows then choose the other, Enter links them,
    // Escape cancels). Shift L: one of that node's links is chosen, the next at each press. Delete or Backspace: the
    // chosen link is asked to be removed.
    const linkKey = nodeMapLinkKey(event.key, event.shiftKey);
    if (linkKey === 'link' && props.linkHandles && focusShown && focus >= 0 && focus < n && together(focus) === 1 && layout.done && !opening) {
      event.preventDefault();
      byKeys(true);
      if (linking) endLinking(false);
      startLinking(focus, 'key', { x: sx[focus], y: sy[focus] });
      return;
    }
    if (linkKey === 'links' && props.onUnlink && focusShown && focus >= 0 && focus < n && together(focus) === 1 && !linking) {
      event.preventDefault();
      byKeys(true);
      const of: number[] = [];
      for (let l = 0; l < layout.from.length; l += 1) if (layout.from[l] !== layout.to[l] && (layout.from[l] === focus || layout.to[l] === focus)) of.push(l);
      const next = nodeMapNextLink(of, linkSel);
      if (next < 0) { props.onLinkSay?.({ what: 'none', from: nameOf(focus), to: '', at: 0, count: 0, by: 'key' }); return; }
      pickLink(next, true);
      props.onLinkSay?.({ what: 'picked', from: nameOf(layout.from[next]), to: nameOf(layout.to[next]), at: of.indexOf(next) + 1, count: of.length, by: 'key' });
      return;
    }
    if (linkKey === 'unlink' && props.onUnlink && linkSel >= 0) { event.preventDefault(); unlink('key'); return; }
    // F: only the node the keys are on and what it links to; Shift F: its whole island.
    if ((event.key === 'f' || event.key === 'F') && props.onFocus && focusShown && focus >= 0 && focus < n) {
      event.preventDefault();
      const id = layout.ids[focus];
      // Shift F on a node with no link, where that group has a name: the whole loose group, as a press on its name.
      const group = event.shiftKey && props.looseLabel && layout.degree[focus] === 0 && looseRows.length > 1 && !narrowed() ? looseRows.map((i) => layout.ids[i]) : null;
      askFocus(group || (event.shiftKey ? nodeMapIsland(given.links, id) : nodeMapNeighbours(given.links, id)), event.shiftKey ? 'island' : 'node');
      return;
    }
    const action = nodeMapKey(event.key);
    if (!action) return;
    byKeys(true);
    if (action === 'open') {
      if (!focusShown || focus < 0) return;
      event.preventDefault();
      // A link drawn with the keys: Enter on a node that can take it links the two; on one that can't, it says why and goes on.
      if (linking && linking.by === 'key' && together(focus) === 1) {
        const can = canEnd(focus);
        if (can === 'ok') { linking.to = focus; endLinking(true); }
        else props.onLinkSay?.({ what: can === 'same' ? 'same' : 'already', from: nameOf(linking.from), to: can === 'same' ? '' : nameOf(focus), at: 0, count: 0, by: 'key' });
        return;
      }
      if (together(focus) > 1) openBody(focus, true); else if (!tryEnter(focus, 'key')) open(focus, 'key');
    } else if (action === 'in' || action === 'out') {
      event.preventDefault();
      api.zoom(action === 'in' ? 1 : -1);
    } else if (action === 'fit') {
      event.preventDefault();
      api.fit();
    } else {
      // Escape: a link being drawn is let go of, then a chosen link, before anything else.
      if (linking) { event.preventDefault(); endLinking(false); return; }
      if (linkSel >= 0) { event.preventDefault(); pickLink(-1); return; }
      // Escape: a tooltip goes (it stays away until the pointer or the keys go to another node).
      if (tipFor >= 0) { tipQuiet = tipFor; tipCheck(); }
      // Escape: what a box selected is let go first.
      if (!props.held && unpick()) { event.preventDefault(); return; }
      // Escape: a Panel closes first; then, from a body just opened and not moved since, back to the view it was
      // opened from; then one level back out; at Fit it is the page's.
      const from = tween ? tween.to : view;
      if (!props.held && openedFrom && Math.abs(from.scale - openedFrom.to.scale) < 0.0005 && Math.abs(from.x - openedFrom.to.x) < 0.5 && Math.abs(from.y - openedFrom.to.y) < 0.5) {
        const back = openedFrom.from;
        openedFrom = null;
        marked = [];
        event.preventDefault();
        moved(back, true, NODE_MAP.clusterOpenMs, true);
        props.onMove?.('view');
        return;
      }
      openedFrom = null;
      // Escape: with only some nodes shown, every node again.
      // Escape inside an island: first back to the island's own Fit, then one step back out.
      if (!props.held && narrowed()) {
        event.preventDefault();
        if (!leaving && from.scale > fitScale * 1.005) api.fit(); else back();
        return;
      }
      const out = props.held ? null : nodeMapStepOut(from.scale, fitScale);
      if (out === null) { props.onMove?.('leave'); return; }
      event.preventDefault();
      if (Math.abs(out - fitScale) < 0.005) { api.fit(); return; }
      const about = focusShown && focus >= 0 ? { x: ax[focus] * from.scale + from.x, y: ay[focus] * from.scale + from.y } : { x: width / 2, y: height / 2 };
      moved(nodeMapZoomAt(from, out, about.x, about.y, limits()), true, NODE_MAP.clusterOpenMs);
      props.onMove?.('view');
    }
  };
  const onFocus = () => {
    // Shown for the keyboard only: a press on the map is not a ring round a node.
    let keys = true;
    try { keys = stage.matches(':focus-visible'); } catch { /* an old browser: a ring is the safe side */ }
    // Handed back by a Panel that a key closed: the ring goes back on its node, whatever the browser makes of a focus from script.
    if (!keys && !wanted) return;
    wanted = false;
    byKeys(true);
    focus = start();
    focusShown = true;
    dirty = true;
    titlesDirty = true;
    if (focus >= 0) { props.onFocusNode?.(props.nodes[focus], together(focus), saidAt(focus, together(focus), true)); reveal(focus); }
    wake();
  };
  /** Where the keyboard starts: the node it was last on, else the current one, else the one nearest the middle of what shows. */
  function start(): number {
    if (focus >= 0 && focus < n) return focus;
    if (!n) return -1;
    const current = props.nodes.findIndex((node) => node.current);
    return current >= 0 ? current : (nodeMapMove('ArrowRight', -1, layout.x, layout.y, n, (width / 2 - view.x) / view.scale, (height / 2 - view.y) / view.scale) as number);
  }
  const onKeyUp = (event: KeyboardEvent) => { if (event.key === ' ' || event.key === 'Spacebar') { spaceHeld = false; say('data-space', 'false'); } };
  const onBlur = () => {
    if (spaceHeld) { spaceHeld = false; say('data-space', 'false'); }
    byKeys(false);
    if (linking && (linking.by === 'key' || !linking.held)) endLinking(false);
    if (!focusShown) return;
    focusShown = false;
    dirty = true;
    props.onFocusNode?.(null, 0);
    wake();
  };
  // Escape inside a full card hands the keys back to the map, on that card's node.
  const onCardKey = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    event.stopPropagation();
    api.refocus();
  };
  const again = () => { look(); wake(); };
  const seen = () => { wake(); };

  const takers: HTMLElement[] = layer ? [stage, layer] : [stage];
  takers.forEach((el) => {
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('wheel', onWheel, { passive: false });
  });
  stage.addEventListener('keydown', onKey);
  stage.addEventListener('keyup', onKeyUp);
  // For the app: a drag that begins in here is the map's (see "A Drag Is the Map's" in the docs).
  takers.forEach((el) => el.setAttribute('data-owns-drag', 'true'));
  stage.addEventListener('focus', onFocus);
  stage.addEventListener('blur', onBlur);
  layer?.addEventListener('keydown', onCardKey);
  document.addEventListener('visibilitychange', seen);
  document.addEventListener(THEME_CHANGE_EVENT, again);
  still?.addEventListener?.('change', again);
  // A theme changed by other means than setTheme (an app's own themes: an attribute, a class or an inline token on
  // the page's root, its body or any element round the map; or the device going to Dark Mode under a stylesheet that
  // follows it) sends no event. The canvas keeps no link to the stylesheet, so the map watches for those itself and
  // reads its colours again; it draws again only when one of them is another colour. Nothing is laid out and the view
  // does not move.
  let recolorLater = 0;
  const recolorNow = () => {
    const was = JSON.stringify(colors) + family;
    look();
    if (JSON.stringify(colors) + family !== was) wake();
  };
  // Now, and once more at the next frame: an engine may tell of the change before its styles have caught up with it.
  const recolor = () => {
    recolorNow();
    if (!recolorLater && typeof requestAnimationFrame === 'function') recolorLater = requestAnimationFrame(() => { recolorLater = 0; if (!dead) recolorNow(); });
  };
  const scheme = typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  scheme?.addEventListener?.('change', recolor);
  // Anywhere in the page: data-theme, which is how NURVUS and most apps name a theme. On the root and the body: a
  // class or an inline style too, where an app's own dark mode is most often set. Two watchers, because one watcher
  // keeps one set of options for an element.
  const themed = typeof MutationObserver === 'undefined' ? null : new MutationObserver(recolor);
  const themedRoot = typeof MutationObserver === 'undefined' ? null : new MutationObserver(recolor);
  themed?.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['data-theme'] });
  [document.documentElement, document.body].forEach((el) => { if (el) themedRoot?.observe(el, { attributes: true, attributeFilter: ['class', 'style'] }); });
  const sizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(size);
  sizes?.observe(stage);
  const watch = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; wake(); });
  watch?.observe(stage);
  // A typeface that arrives late changes how wide a title is.
  const fonts = (document as Document & { fonts?: { ready?: Promise<unknown> } }).fonts;
  // The typeface has come: the titles are measured again, and a view at rest on Fit is fitted to them (a map with saved
  // places has nothing to settle, so it was fitted once, with the letters it had then).
  fonts?.ready?.then(() => { if (!dead) { cut.clear(); again(); titlesDirty = true; if (fitted && !tween && width) { view = fitView(!layout.done); fitScale = view.scale; } } });

  const api: NodeMapStage = {
    update(next: NodeMapStageProps): void {
      const styleChanged = next.nodeStyle !== props.nodeStyle;
      const heldChanged = next.held !== props.held;
      const sized = JSON.stringify(next.sizeByLinks ?? true) !== JSON.stringify(props.sizeByLinks ?? true);
      const fitChanged = next.maxZoom !== props.maxZoom || next.fitMax !== props.fitMax || JSON.stringify(next.fitPadding ?? null) !== JSON.stringify(props.fitPadding ?? null) || next.controlsInset !== props.controlsInset || !!next.islandLabels !== !!props.islandLabels || (next.looseLabel || '') !== (props.looseLabel || '') || !!next.hints !== !!props.hints || next.hintsAlign !== props.hintsAlign;
      const again = next.unravelKey !== given.unravelKey;
      if (!next.dragSelect && picked.size && !Array.isArray(next.selected)) picked = new Set();
      // The links that are new are drawn in, and the ones taken away fade where they were: whoever changed them (a
      // handle, the keys, the app's own button). Not on a map that has drawn nothing yet or is opening from its
      // ball, not with less motion asked for, and not for a whole new set of links.
      if (next.links !== given.links && drawn > 0 && !opening && !reduced() && width > 0) {
        const change = nodeMapLinkChanges(given.links, next.links);
        if (change.added.length + change.removed.length <= NODE_MAP.linkMost) {
          const ids = new Set(next.nodes.map((node) => node.id));
          change.added.forEach((link) => { if (rowOf.has(link.from) && rowOf.has(link.to)) linkFresh.set(nodeMapLinkName(link.from, link.to), 0); });
          change.removed.forEach((link) => {
            const a = rowOf.get(link.from);
            const b = rowOf.get(link.to);
            linkFresh.delete(nodeMapLinkName(link.from, link.to));
            // Only a link that was drawn: both its nodes on the map, and not inside one body.
            if (a === undefined || b === undefined || a >= n || b >= n || (bodies && bodies.of[a] === bodies.of[b])) return;
            const faded = props.nodes[a].faded || props.nodes[b].faded;
            linkGhosts.push({ from: ids.has(link.from) ? link.from : '', to: ids.has(link.to) ? link.to : '', ax: ax[a], ay: ay[a], bx: ax[b], by: ay[b], look: ((link as NodeMapLink).style === 'dashed' ? 1 : 0) + (faded ? 2 : 0), k: 0 });
          });
        }
      }
      const glowNext = new Set(next.glow || []);
      if (glowNext.size !== glowWant.size || [...glowNext].some((id) => !glowWant.has(id))) {
        glowWant = glowNext;
        glowWant.forEach((id) => { if (!glowK.has(id)) glowK.set(id, reduced() ? 1 : 0); });
        if (reduced()) glowK.forEach((_, id) => { if (!glowWant.has(id)) glowK.delete(id); });
      }
      const given_ = given;
      given = next;
      // Asked for by a zoom a moment ago: the view stays where that zoom has it while what is shown changes.
      const stay = keepUntil > 0 && now() <= keepUntil;
      keepUntil = 0;
      const refit = next.focusKey !== given_.focusKey;
      let eased = false;
      // Only some nodes shown, or every node again: the map is made for those, each where it was, and the view goes to them (or back).
      const wants = working(next) !== null;
      const ease = (to: NodeMapView, fit: boolean) => { fitScale = fitView().scale; moved(to, true, NODE_MAP.focusFadeMs, true); fitted = fit; props.onMove?.('view'); };
      if (wants && !isNarrow && (!layout.done || !!opening || !width)) {
        // Their places must be final first: it waits for the map to settle.
        narrowLater = true;
        props = next;
        build();
      } else if (wants) {
        narrowLater = false;
        const were = isNarrow ? new Set(props.nodes.map((node) => node.id)) : null;
        if (!isNarrow) whole = api.places();
        const before = made;
        props = working(next) as NodeMapStageProps;
        isNarrow = true;
        leaving = false;
        const changed = signature(props.nodes, props.links) !== before;
        // The same group as before, but for links that changed or nodes the app no longer has: not another look, so
        // the view and the way back out stay as they are, and the others do not fade out a second time.
        const has = new Set(next.nodes.map((node) => node.id));
        const same = !!were && props.nodes.every((node) => were.has(node.id)) && [...were].every((id) => !has.has(id) || props.nodes.some((node) => node.id === id)) && (given_.focus || []).length > 0;
        if (changed && same) {
          const faded = beneathK;
          captureBeneath(new Set(next.focus), were);
          beneathK = faded;
          if (outer) outer = outer.filter((id) => has.has(id));
          givenPlaces = undefined;
        } else if (changed) {
          // A narrower look from inside a wider one (an island's node and what it links to): one step back is the wider.
          outer = were && props.nodes.length < were.size && props.nodes.every((node) => were.has(node.id)) ? [...were] : null;
          captureBeneath(new Set(next.focus), were);
          // Every node's place as it was before any went out, for those coming back in.
          givenPlaces = undefined;
        }
        refocusing = true;
        const kept = fitted;
        fitted = false;
        build();
        refocusing = false;
        if (changed) outAsked = false;
        // Entered or left by a zoom: the view stays where the zoom has it, and Fit is this group's from now.
        if (changed && (stay || same)) { fitScale = fitView().scale; if (same) fitted = kept; }
        else if (changed) {
          // A node pressed while every island was shown, which is to be at the middle when it opens (centerOnOpen):
          // one journey, to its island's Fit with that node at the middle, not to Fit and then to it.
          const at = pendingOpen && props.centerOnOpen ? layout.ids.indexOf(pendingOpen.id) : -1;
          const fit = fitView();
          if (at >= 0) { const mid = middle(); ease({ scale: fit.scale, x: mid.x - layout.x[at] * fit.scale, y: mid.y - layout.y[at] * fit.scale }, false); }
          else ease(fit, true);
          eased = true;
        } else fitted = kept;
      } else if (isNarrow) {
        narrowLater = false;
        pendingOpen = null;
        // Every node again: the others come back under the ones shown while the view goes to the whole map's Fit, and
        // the map is made whole when they are there (wholeAgain), so nothing is laid out again and nothing jumps. Fit,
        // and not the view the map was left at: that view may be far out or off to a side, or from before the map's
        // box changed size, and what is wanted on the way out is every group, in the room and in its middle.
        const start = !leaving;
        leaving = true;
        props = working({ ...next, focus: props.nodes.map((node) => node.id) }) || props;
        if (start) captureBeneath(new Set(props.nodes.map((node) => node.id)));
        refocusing = true;
        build();
        refocusing = false;
        if (start) outAsked = false;
        // Left by a zoom that goes on: the view stays where the zoom has it, and the others come back under it.
        if (start && width && !stay) { outTo = fitOfAll(); moved(outTo, true, NODE_MAP.focusFadeMs, true); props.onMove?.('view'); eased = true; }
        if (start && (reduced() || !width)) wholeAgain();
      } else {
        narrowLater = false;
        props = next;
        build();
      }
      // focusKey has changed: the view eases to Fit for what is shown, whether `focus` is another set or the same.
      if (refit && !eased && !narrowLater && !leaving && layout.done && !opening && width > 0) toFit();
      if (kept_()) syncPicked();
      if (again) api.replay();
      if ((styleChanged || fitChanged) && fitted && width) { view = fitView(); fitScale = view.scale; }
      if (styleChanged || sized) titlesDirty = true;
      // The closest zoom was brought down under where the view is: the view comes in to it, about the map's middle.
      if (width && !tween && view.scale > limits().max + 0.0005) { const wasFit = fitted; moved(nodeMapZoomAt(view, limits().max, width / 2, height / 2, limits())); fitted = wasFit; }
      dirty = true;
      // A Panel is about to be placed beside its node: the anchor is on it before this returns.
      if (heldChanged && next.held) draw();
      wake();
    },
    fit(): void {
      const to = fitView();
      fitScale = to.scale;
      moved(to, true, NODE_MAP.clusterOpenMs);
      fitted = true;
      props.onMove?.('view');
    },
    zoom(direction: 1 | -1): void {
      const from = tween ? tween.to : view;
      const about = focusShown && focus >= 0 ? { x: ax[focus] * from.scale + from.x, y: ay[focus] * from.scale + from.y } : { x: width / 2, y: height / 2 };
      const to = nodeMapStepZoom(from.scale, direction, limits());
      if (zoomAsked(to, about.x, about.y, true)) return;
      moved(nodeMapZoomAt(from, to, about.x, about.y, limits()), true, NODE_MAP.clusterOpenMs);
      props.onMove?.('view');
    },
    zoomTo(scale: number): void {
      // The slider: the zoom follows where its thumb is, as it follows the wheel. Each place of the thumb only moves
      // where the zoom is going; an ease begun again at every one would stop and start all the way along a drag.
      const about = focusShown && focus >= 0 ? { x: ax[focus] * view.scale + view.x, y: ay[focus] * view.scale + view.y } : { x: width / 2, y: height / 2 };
      // The bar is told again at the next picture, whatever comes of this: its slider may already show what was asked.
      zoomSaid = '';
      dirty = true;
      wake();
      zoomAsked(scale, about.x, about.y);
      const lim = limits();
      const to = Math.min(Math.max(scale, lim.min), lim.max);
      if (reduced()) { moved(nodeMapZoomAt(view, to, about.x, about.y, lim)); props.onMove?.('view'); return; }
      arriving = null;
      fitted = false;
      tween = null;
      zoomTo = { scale: to, px: about.x, py: about.y, mx: (about.x - view.x) / view.scale, my: (about.y - view.y) / view.scale, slide: true };
      dirty = true;
      props.onMove?.('view');
      wake();
    },
    replay(): void {
      if (props.unravel === false || reduced() || n < 2) return;
      opening = 'ball';
      openMs = 0;
      turnedMs = 0;
      say('data-unravel', 'true');
      dirty = true;
      titlesDirty = true;
      wake();
    },
    tipHold(held: boolean): void {
      tipHeld = held;
      wake();
    },
    refocus(): void {
      wanted = true;
      stage.focus();
      // Already there (the focus never left): the ring still shows.
      if (wanted) { wanted = false; focus = start(); focusShown = true; dirty = true; wake(); }
      if (document.activeElement === stage) byKeys(true);
    },
    cards(): void {
      placeCards(true);
    },
    places(): NodeMapPlaces {
      const all: NodeMapPlaces = {};
      for (let i = 0; i < n; i += 1) all[layout.ids[i]] = { x: layout.x[i], y: layout.y[i] };
      // A node a new link is bringing in is told where it is going.
      if (travel) { const t = travel; t.rows.forEach((j, at) => { if (j < n) all[layout.ids[j]] = { x: t.tx[at], y: t.ty[at] }; }); }
      return all;
    },
    destroy(): void {
      dead = true;
      if (frame) cancelAnimationFrame(frame);
      if (between > 0) clearTimeout(between);
      takers.forEach((el) => {
        el.removeEventListener('pointerdown', onDown);
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerup', onUp);
        el.removeEventListener('pointercancel', onUp);
        el.removeEventListener('pointerleave', onLeave);
        el.removeEventListener('wheel', onWheel);
      });
      document.removeEventListener('keydown', onLinkEscape, true);
      document.removeEventListener('pointerdown', onLinkAway, true);
      stage.removeEventListener('keydown', onKey);
      stage.removeEventListener('keyup', onKeyUp);
      stage.removeEventListener('focus', onFocus);
      stage.removeEventListener('blur', onBlur);
      layer?.removeEventListener('keydown', onCardKey);
      document.removeEventListener('visibilitychange', seen);
      document.removeEventListener(THEME_CHANGE_EVENT, again);
      still?.removeEventListener?.('change', again);
      scheme?.removeEventListener?.('change', recolor);
      themed?.disconnect();
      if (recolorLater && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(recolorLater);
      themedRoot?.disconnect();
      sizes?.disconnect();
      watch?.disconnect();
    },
  };

  look();
  // The size comes from the watcher, which tells it once as soon as it watches, before the first picture is shown; so a
  // map made in the page and one made before it is in the page start alike. With no watcher it is read now.
  if (!sizes) size();
  build();
  if (width) { view = fitView(); fitScale = view.scale; }
  wake();
  return api;
}
