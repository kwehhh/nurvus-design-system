import classNames from 'classnames';
import CONSTANT from '../constants';
import Button from './Button';
import Icon from './Icon';
import Kbd from './Kbd';
import Loader from './Loader';
import Panel from './Panel';
import Slider from './Slider';
import Tooltip from './Tooltip';
import { spawn, Child, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import { newFieldId } from '../fieldId';
import { FLOATS, placeFloat, followFloat } from '../float';
import { NODE_MAP, NODE_MAP_MOTION, NODE_MAP_LIMITS, nodeMapPercent, nodeMapSliderAt, nodeMapSliderRange, nodeMapSliderScale, nodeMapWhere, nodeMapHints, nodeMapSaid, nodeMapControlsInset, nodeMapLinkSaid, nodeMapLinkKeys } from '../nodeMap';
import type { NodeMapGlide, NodeMapHint, NodeMapSaidAt, NodeMapFitPadding, NodeMapLinkSaid } from '../nodeMap';
import { sliderAt } from '../slider';
import type { NodeMapLink, NodeMapNode, NodeMapOpening, NodeMapPlaces } from '../nodeMap';
import { nodeMapHintsRow } from '../nodeMapHintsRow';
import type { NodeMapHintsRow } from '../nodeMapHintsRow';
import { nodeMapStage } from '../nodeMapStage';
import type { NodeMapNodeStyle, NodeMapStage, NodeMapStageProps, NodeMapTip } from '../nodeMapStage';
import type { NodeMapDotSizes, NodeMapUnravelTiming } from '../nodeMap';
import '../components/NodeMap/NodeMap.scss';

export type { NodeMapNode, NodeMapLink, NodeMapPlaces, NodeMapPlace, NodeMapMotionName } from '../nodeMap';
export type { NodeMapNodeStyle } from '../nodeMapStage';
export type { NodeMapDotSizes, NodeMapBallDots, NodeMapUnravelTiming, NodeMapOpening, NodeMapRect, NodeMapHint, NodeMapFitPadding, NodeMapLinkSaid } from '../nodeMap';

export interface NodeMapProps extends ElementProps {
  /** The things on the map. */
  nodes?: NodeMapNode[];
  /** The lines between them: each from one node's id to another's, solid or dashed. */
  links?: NodeMapLink[];
  /** What the map is, as a sentence a screen reader hears in place of the drawing. */
  label?: string;
  /** How a node is drawn: by the zoom ("auto", the default: dots, dots with titles, small cards, and your full cards with renderNode), or always "dot" or "card". */
  nodeStyle?: NodeMapNodeStyle;
  /** How far the nodes move by themselves, from 0 (the default: nothing moves by itself) to 1. */
  drift?: number;
  /** How far the nodes near a mouse ease away from it, from 0 to 1: 0.5 if you leave it out. */
  pointer?: number;
  /** Nodes too near each other to tell apart are one body with their count. On if you leave it out. */
  clusters?: boolean;
  /** What a screen reader hears for a body of several nodes. "12 items" if you leave it out. */
  clusterLabel?: (count: number) => string;
  /** Where a pressed body opens: "place" (the default), the map zooms about the body where it is, so its nodes come apart under the pointer and what is round them stays where it was; "middle", its nodes are brought to the middle of the map. */
  clusterOpen?: 'place' | 'middle';
  /** How the nodes of a body just opened are marked, so the eye finds them: "wash" (the default), the hover wash for 1.6 s; "pulse", a ring in the accent that grows and fades over 0.6 s; "none". */
  clusterMark?: 'wash' | 'pulse' | 'none';
  /** A pressed body comes apart whole in one press ("whole", the default) or one step at a time, about twice the zoom a press, to the smaller bodies inside it ("double"). */
  clusterSteps?: 'whole' | 'double';
  /** The closest Fit and the first view go: 2 (200%) if you leave it out, so a map of a few nodes fills its room as small cards. 1 keeps it at 100% at the most. */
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
  /** With `hints`, the row has a button that closes it: called when it is pressed. Keep the answer and pass `hints: false`. */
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
  /** A map that places its own nodes opens from a ball of them, once (its dots come in over 0.5 s as it turns, it turns 1.5 s more, all there after 3.5 s). On if you leave it out; `{ reveal, hold, stagger, travel }` (ms) gives your own timing, and `{ dot: 24 }` makes every dot on the ball that wide (16, 24 and 32 keep to the spacing scale). `{ dot: { from: 4, to: 64 } }` sizes each dot by its node's links instead, by the root as `sizeByLinks` does: `from` with none, `to` for the most linked node on the map (or at `links` links), the smaller dots drawn over the bigger; a `to` over about a quarter of the ball's width crowds it. */
  unravel?: boolean | 'always' | NodeMapUnravelTiming;
  /** The ball plays again each time this changes (the map's tab shown again). Nothing with less motion asked for. */
  unravelKey?: string | number;
  /** Show only these nodes (their ids) and the links among them; null shows every node. Left out, the map keeps this itself. */
  focus?: string[] | null;
  /** Change it (a number you add to) to ease the view to Fit for what is shown, whether `focus` has changed or not: for a control of your own that shows a group, pressed again while that group is already the one shown. The map's own ways of asking for a group (an island's name, the Focus control, F) do this by themselves. */
  focusKey?: string | number;
  /** Called when the person asks for only some nodes ("island", "node"), or for every node again (null, "all"). */
  onFocusChange?: (ids: string[] | null, why: 'island' | 'node' | 'all' | 'zoom') => void;
  /** A press (or Enter) on a node while every island is shown goes into its island first: the others fade away and the view fits the island. "open": the node then opens as `openOn` says. "island": it only goes in, and the next press opens. Left out, a press opens as before, and an island is entered only by its name, the keys or your own `focus`. Inside, zooming out a notch past the island's Fit, Escape, or the bar's Show All goes back out. */
  enter?: 'open' | 'island';
  /** Zooming in past the small cards' level (150%) goes into the island in the middle of the view; the view stays where the zoom has it. Off if you leave it out. */
  enterOnZoom?: boolean;
  /** How the view glides when the map itself moves it (to a pressed node, into a body or an island, and back): "out", quick off the mark, as it was (if you leave it out); "soft", an ease in and out over 420 ms; "spring", a critically damped spring over 520 ms; "distance", the soft curve over 240 to 600 ms by how far it goes. All but "out" zoom and move on one path. */
  glide?: NodeMapGlide;
  /** The other nodes while only some are shown: "hide" (the default) or "dim" (a fifth of their strength, no title, not to be pressed). */
  focusOthers?: 'hide' | 'dim';
  /** Each island of two nodes or more carries its name over it; a press on it shows only that island. */
  islandLabels?: boolean;
  /** An island's name, from its hub and how many nodes it holds. "Trip ideas + 2" if left out. */
  islandLabel?: (hub: NodeMapNode, count: number) => string;
  /** A name for the nodes with no link, drawn over that group as an island's name is over its island ("Unlinked"); a press on it shows only them, as a press on an island's name shows only that island, and Shift F on one of them does the same. Shown while every node is shown and at least one node has a link. It needs no `islandLabels`. None if you leave it out. */
  looseLabel?: string;
  /** The node under the pointer, and the one the keys are on, carries a small control that shows only it and what it links to. */
  focusControl?: boolean;
  /** That control's word. "Focus" if left out. */
  focusControlLabel?: string;
  /** The button that shows every node again. "Show All" if left out. */
  showAllLabel?: string;
  /** What a screen reader hears when what is shown changes. "Showing 4 of 22" and "Showing all 22" if left out. */
  focusLabel?: (shown: number, all: number) => string;
  /** What a screen reader hears when the keyboard lands on a node. It is given the node's name (`title`: its `label` or title, or a body's count from `clusterLabel`), its island's name and size while every island is shown (`island`, `count`), whether the keyboard has just come to the map (`first`) and what Enter does there (`enter`: "open", "island", "both" or "body"). If you leave it out: "Cabinets, in Kitchen plan + 8", and on coming to the map what Enter does too ("Enter opens it"), in English (`nodeMapSaid`). */
  keysOnLabel?: (at: NodeMapSaidAt) => string;
  /** The zoom slider and the percent between − and +. On if left out; a map under 480 wide draws neither. */
  zoomSlider?: boolean;
  /** The slider's name for a screen reader. "Zoom" if left out. */
  zoomLabel?: string;
  /** Where the bar is at the map's foot. "end" (the default): its bottom corner at the end of the line. "center": the middle of its foot, for a map that is the whole page, where the corner is far from the eye. */
  controlsAlign?: 'end' | 'center';
  /** The bar says where the map is while only some nodes are shown: Show All, then the island, then what is shown, each a step back. On if you leave it out. `false` leaves all of that out, for an app that shows its own trail elsewhere on the page: the bar then holds only the zoom and Fit and is one width in every state. Escape still steps back out, and a screen reader is still told what is shown; give the page its own way back for a pointer. */
  trail?: boolean;
  /** How far everything the map floats over its drawing is from the map's edge, in px: the key hints, the bar, the Loader and the wheel's hint, all together. 8 if you leave it out; 16 lines them up with a page's own margin when the map fills the page, and 24 is the next step of the spacing scale. Fit keeps clear of the hints and the bar wherever this puts them. */
  controlsInset?: number;
  /** What the map is drawn on: "none" (the default), nothing of its own; "ground", the page's colour with a Panel's corners. */
  surface?: 'none' | 'ground';
  /** A dot grows with how many links its node has, so the nodes many lead to read as the bigger ones: 4 across with no link to 24 at 16 links or more, by the links' root. On if you leave it out; `{ from, to, links, curve }` gives your own sizes (`curve` "root" or "line"); `false` makes every dot 8. A press reaches the whole of a big dot, and a small one keeps a reach of 12 (22 under a finger). */
  sizeByLinks?: boolean | NodeMapDotSizes;
  /** Your own full card for a node, in the page over the map from 300% zoom. `active`: it is the one the keys or the pointer are on. */
  renderNode?: (node: NodeMapNode, state: { active: boolean; selected: boolean }) => Child;
  /** Places the app saved (from onPlacesChange), by node id: only the other nodes are placed. */
  places?: NodeMapPlaces;
  /** Called with every node's place once new nodes have settled. */
  onPlacesChange?: (places: NodeMapPlaces) => void;
  /** Called with a node's id when it is opened, and with where it is drawn then: `rect` (in the window, as getBoundingClientRect gives: its full card, its small card, or the square round its dot) and `by` ("pointer" or "key"), so a window can grow out of the node. */
  onOpen?: (id: string, at: NodeMapOpening) => void;
  /** What a pressed node's small Panel holds, under the node's title. Left out, a press calls onOpen. */
  panel?: (node: NodeMapNode, close: () => void) => Child;
  /** What is drawn when there are no nodes: the app's EmptyState. */
  empty?: Child;
  /** How tall the map is: a number is px, or any CSS length. 480 if you leave it out; never under 240. */
  height?: number | string;
  /** The wheel zooms only with ⌘, Alt or a pinch, and a plain wheel is the page's. */
  wheelNeedsKey?: boolean;
  /** The seed of the start places: the same nodes and seed give the same map. */
  seed?: number;
  /** The name of the button that shows every node. "Fit" if you leave it out. */
  fitLabel?: string;
  /** The name of the button that zooms in. "Zoom In" if you leave it out. */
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
  /** With wheelNeedsKey, what the map says the first time a plain wheel is turned over it. */
  wheelHintLabel?: string;
}

type Root = NurvusElement<HTMLDivElement, NodeMapProps>;

const KEYS = 'Arrow keys move from one to the next, Enter opens, plus and minus zoom, 0 fits, F shows only that one and what it links to, Shift F its island, Escape steps back out.';
const TOGETHER = (count: number) => `${count} items`;
const SELECTED = (count: number) => `${count} selected`;
const SHOWING = (shown: number, all: number) => (shown < all ? `Showing ${shown} of ${all}` : `Showing all ${all}`);
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const PANEL_FLOAT = { gap: NODE_MAP.panelGap, side: 'bottom' as const, align: 'center' as const, cut: false, fixed: true };
const reducedQuery = () => (typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null);

/**
 * A map of things joined by lines, as plain DOM: the same markup, canvas and rules as the React NodeMap. update()
 * with new nodes, links, places or motion changes the map in place: nothing that is on it moves, only new nodes are
 * placed, and where it was moved and zoomed to is kept. update() with another className, style or height builds it
 * again, with every node where it was.
 */
export default function NodeMap(props: NodeMapProps = {}): Root {
  const made = newFieldId('node-map');
  // Kept from one update to the next: the map itself, and what its buttons and its Panel need.
  let root: HTMLDivElement | null = null;
  let shell = '';
  let stage: NodeMapStage | null = null;
  let now: NodeMapProps = props;
  let paused = false;
  let open: { id: string; by: 'pointer' | 'key' } | null = null;
  let panelEl: HTMLDivElement | null = null;
  let unfollow = () => {};
  let stageEl: HTMLDivElement;
  let anchorEl: HTMLSpanElement;
  let live: HTMLParagraphElement;
  let keys: HTMLParagraphElement;
  let settling: HTMLDivElement;
  let cardsEl: HTMLDivElement;
  let hintEl: HTMLParagraphElement;
  let hintTimer = 0;
  // The full cards in the page, by node id, and which was the active one when each was made.
  const cardOf = new Map<string, { el: HTMLDivElement; active: boolean; selected: boolean; node: NodeMapNode }>();
  // One node is as another when every field of it is: a card is made again for a node that has changed, and only then.
  const sameNode = (a: NodeMapNode, b: NodeMapNode) => a === b || (Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((name) => (a as unknown as Record<string, unknown>)[name] === (b as unknown as Record<string, unknown>)[name]));
  // The selection when the app keeps none of its own; the cards last asked for; the tooltip's parts.
  let ownPicked: string[] = [];
  let pickedSaid: number | null = null;
  let asked: { ids: string[]; active: string | null } = { ids: [], active: null };
  let tipEl: HTMLSpanElement;
  let bubbleEl: HTMLSpanElement;
  let tipText: HTMLSpanElement;
  let untip: () => void = () => {};
  let hintsRow: NodeMapHintsRow | null = null;
  const pickedNow = () => (now.selectedIds !== undefined ? now.selectedIds : ownPicked);
  /** The tooltip: a Tooltip's own bubble, placed by the one placer over the node's box and bound by the window alone. */
  function showTip(tip: NodeMapTip | null): void {
    if (!tipEl) return;
    untip();
    untip = () => {};
    const lines = tip ? (tip.unlink ? [now.unlinkLabel || 'Remove Link'] : tip.handle ? [now.linkHandleLabel || 'Drag to Link'] : tip.together > 1 ? [(now.clusterLabel || TOGETHER)(tip.together)] : [tip.cut ? tip.node.title : '', now.nodeTip ? now.nodeTip(tip.node) || '' : ''].filter(Boolean)) : [];
    if (tip) { tipEl.style.left = `${tip.x}px`; tipEl.style.top = `${tip.y}px`; tipEl.style.width = `${tip.width}px`; tipEl.style.height = `${tip.height}px`; }
    // Its words stay while it leaves.
    if (lines.length) tipText.replaceChildren(...lines.map((line) => spawn<HTMLSpanElement>({ tag: 'span', className: 'node-map-tip-line', children: line })));
    tipEl.setAttribute('data-open', String(lines.length > 0));
    // A handle's tooltip lets the pointer through (NodeMap.scss); it is told while it shows, and as it leaves.
    if (tip) { if (tip.unlink) tipEl.setAttribute('data-for', 'unlink'); else if (tip.handle) tipEl.setAttribute('data-for', 'handle'); else tipEl.removeAttribute('data-for'); }
    if (!lines.length) return;
    const rules = { ...FLOATS.tooltip, side: 'top' as const, align: 'center' as const, fixed: true };
    placeFloat(tipEl, bubbleEl, rules);
    untip = followFloat(tipEl, bubbleEl, rules);
  }
  let pause: ReturnType<typeof Button>;
  let fit: ReturnType<typeof Button>;
  let showAll: ReturnType<typeof Button>;
  let backTo: ReturnType<typeof Button>;
  let whereEl: HTMLSpanElement;
  // The chevrons between the steps of where the map is: one before the island a step back, one before what is shown.
  let stepBack: ReturnType<typeof Icon>;
  let stepWhere: ReturnType<typeof Icon>;
  let backIds: string[] | null = null;
  let zoomSlider: HTMLElement | null = null;
  let zoomSaid: HTMLSpanElement | null = null;
  const said = { pause: '', fit: '', all: '', back: '' };
  // Only these are shown, when the app gives no `focus` of its own; the zoom as the stage last told it; what was last said of what is shown.
  let ownFocus: string[] | null = null;
  let zoomAt = { scale: 1, min: NODE_MAP_LIMITS.min, max: NODE_MAP_LIMITS.max, going: 1 };
  let shownSaid: string | null = null;
  const still = reducedQuery();

  const away = (event: PointerEvent) => {
    const at = event.target as Node;
    if (panelEl?.contains(at) || stageEl?.contains(at)) return;
    setOpen(null);
  };
  function closePanel(): void {
    unfollow();
    unfollow = () => {};
    document.removeEventListener('pointerdown', away, true);
    panelEl?.remove();
    panelEl = null;
  }
  /** Opens the Panel on a node, or closes it (null); `refocus` hands the focus back to the map. */
  function setOpen(next: { id: string; by: 'pointer' | 'key' } | null, refocus = false): void {
    const node = next ? (now.nodes || []).find((each) => each.id === next.id) : undefined;
    closePanel();
    open = node && now.panel ? next : null;
    stage?.update(stageProps());
    if (refocus) stage?.refocus();
    if (!open || !node || !now.panel || !root) return;
    const by = open.by;
    panelEl = spawn<HTMLDivElement>({
      className: 'node-map-panel',
      role: 'dialog',
      'aria-label': node.label || node.title,
      tabindex: '-1',
      onKeyDown: (event: KeyboardEvent) => { if (event.key === 'Escape') { event.stopPropagation(); setOpen(null, true); } },
      children: Panel({ title: node.title, titleSize: 'small', titleLevel: 3, padding: 'small', variant: 'outline', children: now.panel(node, () => setOpen(null, by === 'key')) }),
    });
    root.appendChild(panelEl);
    placeFloat(anchorEl, panelEl, PANEL_FLOAT);
    unfollow = followFloat(anchorEl, panelEl, PANEL_FLOAT);
    if (by === 'key') (panelEl.querySelector<HTMLElement>(FOCUSABLE) || panelEl).focus();
    document.addEventListener('pointerdown', away, true);
  }

  /** The nodes shown when only some are: the app's list or the map's own, counted among the nodes there are. */
  function shownNow(): { ids: string[] | null; count: number; only: boolean } {
    const nodes = now.nodes || [];
    const ids = now.focus !== undefined ? now.focus : ownFocus;
    const count = ids && ids.length ? nodes.reduce((sum, node) => sum + (ids.includes(node.id) ? 1 : 0), 0) : 0;
    return { ids, count, only: count > 0 && count < nodes.length };
  }
  /** The slider, the percent and Show All, in step with the map, in place (an update() would make a new slider, and a drag on it would be lost). */
  function syncZoom(): void {
    const limits = { min: zoomAt.min, max: zoomAt.max };
    const range = nodeMapSliderRange(limits);
    // The thumb is where the slider was put while the map is on its way there (`going`); the percent is the map's own zoom.
    const at = nodeMapSliderAt(zoomAt.going, limits);
    const text = nodeMapPercent(zoomAt.going);
    if (zoomSaid) zoomSaid.textContent = nodeMapPercent(zoomAt.scale);
    const slide = zoomSlider ? zoomSlider.querySelector<HTMLInputElement>('.slider-input') : null;
    if (slide && zoomSlider) {
      if (slide.min !== String(range.min)) slide.min = String(range.min);
      if (slide.max !== String(range.max)) slide.max = String(range.max);
      if (Number(slide.value) !== at) slide.value = String(at);
      if (slide.defaultValue !== String(at)) slide.defaultValue = String(at);
      slide.setAttribute('aria-valuetext', text);
      zoomSlider.querySelector<HTMLElement>('.slider-control')?.style.setProperty('--nurvus-slider-at', String(sliderAt(at, range.min, range.max)));
    }
  }

  function stageProps(): NodeMapStageProps {
    const {
      nodes = [], links = [], nodeStyle = 'auto', drift = NODE_MAP_MOTION.pointer.drift, pointer = NODE_MAP_MOTION.pointer.pointer,
      clusters = true, clusterOpen, clusterMark, clusterSteps, fitMax, maxZoom, linkWidth, fitPadding, controlsInset, dragSelect, openOn, unravel = true, unravelKey, focusOthers, islandLabels, islandLabel, focusControl, focusControlLabel, enter, enterOnZoom, glide, sizeByLinks = true, places, seed, wheelNeedsKey = false,
    } = now;
    const shown = shownNow();
    return {
      nodes, links, nodeStyle, drift, pointer, clusters, clusterOpen, clusterMark, clusterSteps, fitMax, maxZoom, linkWidth, fitPadding, controlsInset, dragSelect, selected: now.selectedIds, hints: !!now.hints, hintsAlign: now.hintsAlign || NODE_MAP.hintsAlign, onTip: showTip, linkHandles: !!now.linkHandles, glow: now.glowIds, linkHover: now.linkHoverLook || 'solid', looseLabel: now.looseLabel, focusKey: now.focusKey, centerOnOpen: !!now.centerOnOpen,
      // Links by hand: the app is told what was asked for, and the live line says what happened.
      onLink: (from, to) => now.onLink?.(from, to),
      onUnlink: now.onUnlink ? (from, to) => now.onUnlink?.(from, to) : undefined,
      onLinkSay: (said) => { if (live) live.textContent = (now.linkLabel || nodeMapLinkSaid)(said); }, openOn, unravel, unravelKey, focus: shown.only ? shown.ids : null, focusOthers, islandLabels, islandLabel, focusControl, focusControlLabel, enter, enterOnZoom, glide, sizeByLinks, full: !!now.renderNode, places, seed, wheelNeedsKey, paused,
      onFocus: (ids, why) => { if (now.focus === undefined) { ownFocus = ids; dress(); stage?.update(stageProps()); } now.onFocusChange?.(ids, why); },
      onZoom: (scale, limits, _fit, going) => { zoomAt = { scale, min: limits.min, max: limits.max, going }; syncZoom(); },
      held: open ? open.id : null,
      onPress: (id, by, rect) => {
        if (id === null) { if (open) setOpen(null); return; }
        if (now.panel) setOpen(open && open.id === id ? null : { id, by });
        else now.onOpen?.(id, { rect: rect || { x: 0, y: 0, width: 0, height: 0 }, by });
      },
      onSelect: (ids) => { if (now.selectedIds === undefined) { ownPicked = ids; if (live) live.textContent = (now.selectedLabel || SELECTED)(ids.length); showCards(asked.ids, asked.active); } now.onSelection?.(ids); },
      onFocusNode: (node, together, at) => { if (node && live) live.textContent = (now.keysOnLabel || nodeMapSaid)({ title: together > 1 ? (now.clusterLabel || TOGETHER)(together) : node.label || node.title, island: at ? at.island : null, count: at ? at.count : 0, together, first: !!at && at.first, enter: at ? at.enter : 'open' }); },
      onSettling: (on) => { if (settling) settling.hidden = !on; },
      onPlacesChange: (all) => now.onPlacesChange?.(all),
      onMove: () => { if (open) setOpen(null); },
      onCards: showCards,
      onHint: () => {
        hintEl.hidden = false;
        clearTimeout(hintTimer);
        hintTimer = setTimeout(() => { hintEl.hidden = true; }, NODE_MAP.hintShowMs) as unknown as number;
      },
    };
  }
  /** The full cards the stage asks for: made once each and kept while asked for; made again when one becomes the active one or stops being it, or when its node has changed (its colour, its title). The others are not touched. */
  function showCards(ids: string[], active: string | null): void {
    asked = { ids, active };
    const picked = pickedNow();
    const render = now.renderNode;
    const want = new Set(render ? ids : []);
    cardOf.forEach((had, id) => { if (!want.has(id)) { had.el.remove(); cardOf.delete(id); } });
    if (render) {
      ids.forEach((id) => {
        const node = (now.nodes || []).find((each) => each.id === id);
        if (!node) return;
        const had = cardOf.get(id);
        const selected = picked.includes(id);
        if (had && had.active === (id === active) && had.selected === selected && sameNode(had.node, node)) return;
        const el = spawn<HTMLDivElement>({ className: 'node-map-card', 'data-node': id, role: 'group', 'aria-label': node.label || node.title, children: render(node, { active: id === active, selected }) });
        if (had) had.el.replaceWith(el); else cardsEl.appendChild(el);
        cardOf.set(id, { el, active: id === active, selected, node });
      });
      // In the order asked for (the nodes' own), so the page's order does not follow the map as it moves. Only when
      // it is not already: a card put back where it is is taken out and put in again, and what it holds begins anew.
      const order = ids.map((id) => cardOf.get(id)?.el).filter(Boolean) as HTMLDivElement[];
      if (order.some((el, at) => cardsEl.children[at] !== el)) order.forEach((el) => cardsEl.appendChild(el));
    }
    stage?.cards();
  }
  /** The words and what shows of the buttons, in place. */
  function dress(): void {
    const { label = '', drift = NODE_MAP_MOTION.pointer.drift, fitLabel = 'Fit', pauseLabel = 'Pause', playLabel = 'Play', keysLabel = keysNow(), showAllLabel = 'Show All' } = now;
    stageEl.setAttribute('aria-label', label);
    keys.textContent = keysLabel;
    // A Button's words change by update(), which puts a new button in the old one's place.
    const word = paused ? playLabel : pauseLabel;
    if (said.pause !== word) { said.pause = word; pause = pause.update({ children: word }); }
    if (said.fit !== fitLabel) { said.fit = fitLabel; fit = fit.update({ children: fitLabel }); }
    if (said.all !== showAllLabel) { said.all = showAllLabel; showAll = showAll.update({ children: showAllLabel }); }
    // Show All is there only while some nodes are shown; what is shown is said when it changes (not the first time).
    const shown = shownNow();
    const all = (now.nodes || []).length;
    showAll.hidden = !shown.only;
    // With no trail asked for, the bar says nothing of where the map is (no Show All, no names): it is one width in
    // every state. Changed in place, so a map that is inside an island stays there.
    const trail = now.trail === undefined ? NODE_MAP.controlsTrail : !!now.trail;
    const bar = pause.parentElement;
    if (!trail) showAll.remove(); else if (!showAll.isConnected && bar) bar.prepend(showAll);
    if (root) { if (trail) root.removeAttribute('data-trail'); else root.setAttribute('data-trail', 'false'); }
    // Where that is: the island a step back from a node (a button), and the name of what is shown.
    const where = shown.only && trail ? nodeMapWhere(now.nodes || [], now.links || [], shown.ids, now.islandLabel, now.looseLabel) : null;
    backIds = where ? where.island : null;
    const backName = where && where.island ? where.islandName : '';
    if (said.back !== backName) { said.back = backName; backTo = backTo.update({ children: backName }); }
    // In the bar only while they have something to say, as the React one renders them.
    // Each with its chevron before it, so the row reads as a way down.
    if (backName) { if (!backTo.isConnected) { showAll.after(stepBack); stepBack.after(backTo); } } else { stepBack.remove(); backTo.remove(); }
    whereEl.textContent = where ? where.name : '';
    if (where && where.name) { if (!whereEl.isConnected) { (backTo.isConnected ? backTo : showAll).after(stepWhere); stepWhere.after(whereEl); } } else { stepWhere.remove(); whereEl.remove(); }
    const state = `${shown.only ? shown.count : all}/${all}`;
    if (shownSaid !== null && shownSaid !== state && (shown.only || shownSaid.split('/')[0] !== shownSaid.split('/')[1]) && live) live.textContent = (now.focusLabel || SHOWING)(shown.only ? shown.count : all, all);
    shownSaid = state;
    pause.hidden = !(drift > 0) || !!(still && still.matches);
  }
  /** The map's own sentence for its keys, with the keys for links on a map that has them. */
  function keysNow(): string {
    return [KEYS, nodeMapLinkKeys({ linkHandles: !!now.linkHandles, unlink: !!now.onUnlink })].filter(Boolean).join(' ');
  }
  const onStill = () => { if (root) dress(); };

  return updatable((next: NodeMapProps) => {
    now = next;
    const {
      nodes = [], links, label = '', nodeStyle, drift, pointer, places, onPlacesChange, onOpen, panel, empty, height, wheelNeedsKey, seed,
      clusters, clusterOpen, clusterMark, clusterSteps, fitMax, maxZoom, linkWidth, fitPadding, controlsInset, dragSelect, onSelection, selectedLabel, selectedIds, nodeTip, hints = false, onHintsDismiss, hintsLabel = 'Keys', hintsDismissLabel = 'Hide Key Hints', hintsAlign = NODE_MAP.hintsAlign, controlsAlign = NODE_MAP.controlsAlign, trail, openOn, clusterLabel, unravel, unravelKey, focus, onFocusChange, focusOthers, islandLabels, islandLabel, focusControl, focusControlLabel, enter, enterOnZoom, glide, showAllLabel = 'Show All', focusLabel, keysOnLabel, zoomSlider: withSlider = true, zoomLabel = 'Zoom', surface = 'none', sizeByLinks, renderNode,
      fitLabel = 'Fit', zoomInLabel = 'Zoom In', zoomOutLabel = 'Zoom Out', pauseLabel = 'Pause', playLabel, settlingLabel = 'Arranging', keysLabel = keysNow(), linkHandles = false, onLink, onUnlink, linkLabel, linkHandleLabel, glowIds, unlinkLabel, linkHoverLook, looseLabel, focusKey, centerOnOpen,
      wheelHintLabel = 'Hold Alt and scroll to zoom',
      className, style, ...rest
    } = next;
    // The trail is changed in place (dress), so it is not part of what the shell is made from; the stage is told of links by hand.
    void trail; void onLink; void linkLabel; void linkHandleLabel; void glowIds; void unlinkLabel; void linkHoverLook; void looseLabel; void focusKey; void centerOnOpen;
    const has = nodes.length > 0;
    const hintItems: NodeMapHint[] | null = hints ? (hints === true ? nodeMapHints({ dragSelect, wheelNeedsKey, linkHandles, unlink: !!onUnlink }) : hints) : null;
    // A selection the app keeps: said when it changes (its own Select All too). Not the first time.
    const pickedCount = selectedIds ? selectedIds.length : -1;
    const sayPicked = pickedCount >= 0 && pickedSaid !== null && pickedSaid !== pickedCount;
    pickedSaid = pickedCount < 0 ? null : pickedCount;
    // What the shell is made from: when none of it has changed, the map is told of the change and stays as it is.
    const key = JSON.stringify([has, className, style, height, zoomInLabel, zoomOutLabel, settlingLabel, wheelHintLabel, withSlider, zoomLabel, surface, hintItems, hintsLabel, hintsDismissLabel, !!onHintsDismiss, hintsAlign, controlsAlign, controlsInset, Object.keys(rest).map((name) => [name, typeof rest[name] === 'function' ? 'fn' : rest[name]])]);
    if (root && key === shell && has && stage) {
      if (open && !nodes.some((node) => node.id === open!.id)) setOpen(null);
      dress();
      stage.update(stageProps());
      if (sayPicked && live) live.textContent = (selectedLabel || SELECTED)(pickedCount);
      // A node changed (its colour, its title) has its card made again; a selection the app keeps is put on the cards.
      showCards(asked.ids, asked.active);
      return root;
    }
    // Built again: what was on the map keeps its place.
    const kept = stage ? stage.places() : undefined;
    closePanel();
    open = null;
    stage?.destroy();
    stage = null;
    cardOf.clear();
    asked = { ids: [], active: null };
    untip();
    untip = () => {};
    hintsRow?.destroy();
    hintsRow = null;
    clearTimeout(hintTimer);
    still?.removeEventListener?.('change', onStill);
    shell = key;
    const tall = height === undefined ? null : typeof height === 'number' ? `${height}px` : height;
    // The map's own lengths, for its stylesheet: its height, and how far in its hints and its bar are (in rem, as the stylesheet's own 8 is).
    const own: Record<string, string> = {};
    if (tall !== null) own['--node-map-height'] = tall;
    if (controlsInset !== undefined) own['--node-map-inset'] = `${+(nodeMapControlsInset(controlsInset) / 16).toFixed(4)}rem`;
    const lengths = Object.keys(own);
    const styled = !lengths.length ? style : typeof style === 'string' ? `${lengths.map((name) => `${name}: ${own[name]}; `).join('')}${style}` : { ...own, ...style };
    if (!has) {
      root = spawn<HTMLDivElement>({ className: classNames(className, 'node-map', CONSTANT.CLASS_PREFIX), style: styled, ...rest, tag: 'div', children: { className: 'node-map-empty', children: empty } });
      return root;
    }
    const canvas = spawn<HTMLCanvasElement>({ tag: 'canvas', className: 'node-map-canvas', 'aria-hidden': 'true' });
    anchorEl = spawn<HTMLSpanElement>({ tag: 'span', className: 'node-map-anchor', hidden: true });
    stageEl = spawn<HTMLDivElement>({ className: 'node-map-stage', tabindex: '0', role: 'img', 'aria-label': label, 'aria-describedby': `${made}-keys`, children: [canvas, anchorEl] });
    cardsEl = spawn<HTMLDivElement>({ className: 'node-map-cards' });
    // Over the full cards: where a full card's link handles are drawn (they lie on its edge, half on the card).
    const overEl = spawn<HTMLCanvasElement>({ tag: 'canvas', className: 'node-map-over', 'aria-hidden': 'true' });
    hintEl = spawn<HTMLParagraphElement>({ tag: 'p', className: 'node-map-hint', 'aria-hidden': 'true', hidden: true, children: wheelHintLabel });
    tipText = spawn<HTMLSpanElement>({ tag: 'span', className: 'tooltip-text' });
    bubbleEl = spawn<HTMLSpanElement>({ tag: 'span', className: 'tooltip-bubble', role: 'tooltip', children: tipText });
    bubbleEl.addEventListener('pointerenter', () => stage?.tipHold(true));
    bubbleEl.addEventListener('pointerleave', () => stage?.tipHold(false));
    tipEl = spawn<HTMLSpanElement>({ tag: 'span', className: classNames('node-map-tip', 'tooltip', CONSTANT.CLASS_PREFIX), 'aria-hidden': 'true', 'data-open': 'false', 'data-fixed': 'true', 'data-placement': 'top', 'data-align': 'center', children: bubbleEl });
    const hintsEl = hintItems ? spawn<HTMLUListElement>({
      tag: 'ul',
      className: 'node-map-hints',
      'aria-label': hintsLabel,
      children: [
        ...hintItems.map((each) => spawn({ tag: 'li', className: 'node-map-hints-item', children: [Kbd({ keys: each.keys }), spawn({ tag: 'span', className: 'node-map-hints-label', children: each.label })] })),
        onHintsDismiss ? spawn({ tag: 'li', className: 'node-map-hints-item', 'data-keep': 'true', children: Tooltip({ id: `${made}-hide`, content: hintsDismissLabel, placement: 'bottom', children: Button({ htmlType: 'button', type: 'ghost', tone: 'muted', size: 'small', icon: 'close', 'aria-label': hintsDismissLabel, onClick: () => now.onHintsDismiss?.() }) }) }) : null,
      ].filter(Boolean) as Child[],
    }) : null;
    // The room the row may take, measured so the row stays on one line (nodeMapHintsRow).
    const hintsRoom = hintsEl ? spawn<HTMLSpanElement>({ tag: 'span', className: 'node-map-hints', 'data-room': 'true', 'aria-hidden': 'true' }) : null;
    keys = spawn<HTMLParagraphElement>({ tag: 'p', id: `${made}-keys`, className: 'node-map-keys', children: keysLabel });
    live = spawn<HTMLParagraphElement>({ tag: 'p', className: 'node-map-live', 'aria-live': 'polite' });
    settling = spawn<HTMLDivElement>({ className: 'node-map-settling', hidden: true, children: Loader({ size: 24, label: settlingLabel }) });
    said.pause = pauseLabel;
    said.fit = fitLabel;
    said.all = showAllLabel;
    said.back = '';
    shownSaid = null;
    const toFocus = (ids: string[] | null, why: 'island' | 'all') => { if (now.focus === undefined) { ownFocus = ids; dress(); stage?.update(stageProps()); } now.onFocusChange?.(ids, why); };
    backTo = Button({ htmlType: 'button', type: 'ghost', size: 'small', className: 'node-map-back', children: '', onClick: () => toFocus(backIds, 'island') });
    whereEl = spawn<HTMLSpanElement>({ tag: 'span', className: 'node-map-where' });
    stepBack = Icon({ name: 'chevron-right', size: NODE_MAP.stepIcon, className: 'node-map-step', 'data-to': 'back' });
    stepWhere = Icon({ name: 'chevron-right', size: NODE_MAP.stepIcon, className: 'node-map-step', 'data-to': 'where' });
    showAll = Button({ htmlType: 'button', type: 'ghost', size: 'small', children: showAllLabel, onClick: () => toFocus(null, 'all') });
    pause = Button({ htmlType: 'button', type: 'ghost', size: 'small', children: pauseLabel, onClick: () => { paused = !paused; dress(); stage?.update(stageProps()); } });
    fit = Button({ htmlType: 'button', type: 'ghost', size: 'small', children: fitLabel, onClick: () => stage?.fit() });
    zoomAt = { scale: 1, min: NODE_MAP_LIMITS.min, max: NODE_MAP_LIMITS.max, going: 1 };
    const firstRange = nodeMapSliderRange(NODE_MAP_LIMITS);
    zoomSlider = withSlider ? Slider({
      className: 'node-map-zoom', label: zoomLabel, hideLabel: true, min: firstRange.min, max: firstRange.max, step: firstRange.step, value: nodeMapSliderAt(1, NODE_MAP_LIMITS),
      format: (value: number) => nodeMapPercent(nodeMapSliderScale(value, { min: zoomAt.min, max: zoomAt.max })),
      onChange: (value: number) => stage?.zoomTo(nodeMapSliderScale(value, { min: zoomAt.min, max: zoomAt.max })),
    }) : null;
    zoomSaid = withSlider ? spawn<HTMLSpanElement>({ tag: 'span', className: 'node-map-zoom-said', 'aria-hidden': 'true', children: nodeMapPercent(1) }) : null;
    const zoom = (direction: 1 | -1, name: string) => Tooltip({
      id: `${made}-${direction > 0 ? 'in' : 'out'}`,
      content: name,
      placement: 'top',
      children: Button({ htmlType: 'button', type: 'ghost', tone: 'muted', size: 'small', icon: direction > 0 ? 'zoom-in' : 'zoom-out', 'aria-label': name, onClick: () => stage?.zoom(direction) }),
    });
    root = spawn<HTMLDivElement>({
      className: classNames(className, 'node-map', CONSTANT.CLASS_PREFIX),
      style: styled,
      'data-surface': surface === 'ground' ? 'ground' : undefined,
      'data-hints': hintsAlign === 'start' ? 'start' : undefined,
      'data-controls': controlsAlign === 'center' ? 'center' : undefined,
      ...rest,
      tag: 'div',
      children: [stageEl, cardsEl, overEl, keys, live, hintEl, tipEl, hintsEl, hintsRoom, settling, { className: 'node-map-controls', children: [showAll, pause, zoom(-1, zoomOutLabel), zoomSlider, zoom(1, zoomInLabel), zoomSaid, fit].filter(Boolean) }].filter(Boolean) as Child[],
    });
    dress();
    if (hintsEl) hintsRow = nodeMapHintsRow(hintsEl, hintsRoom);
    still?.addEventListener?.('change', onStill);
    stage = nodeMapStage(stageEl, canvas, anchorEl, { ...stageProps(), places: kept ? { ...kept, ...(places || {}) } : places }, cardsEl, overEl);
    // Made while only some nodes are shown (a map built again inside an island): the new stage is told, so it shows only those.
    if (shownNow().only) stage.update(stageProps());
    return root;
  }, props);
}
