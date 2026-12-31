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
  NODE_MAP, nodeMapLayout, nodeMapApart, nodeMapSwell, nodeMapPush, nodeMapFollow, nodeMapFitFor, nodeMapLimits, nodeMapZoomAt,
  nodeMapStepZoom, nodeMapPinch, nodeMapNearest, nodeMapKey, nodeMapMove, nodeMapTitleCap, nodeMapTitleOrder, nodeMapTitles, nodeMapLevel, nodeMapStepOut,
  nodeMapClusterStep, nodeMapClusterCell, nodeMapClusters, nodeMapClusterSize, nodeMapClusterCount, nodeMapOpenCluster, nodeMapDotSize, nodeMapBall,
  nodeMapBallSize, nodeMapUnravel, nodeMapUnravelMs, nodeMapUnravelTiming,
} from './nodeMap';
import type { NodeMapRect, NodeMapBox, NodeMapClusters, NodeMapDotSizes, NodeMapLayout, NodeMapUnravelTiming, NodeMapLink, NodeMapNode, NodeMapPlaces, NodeMapView } from './nodeMap';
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
  /** What a drag with a mouse does beside moving the map: false (if left out) nothing; "shift": with Shift held it draws a box that selects; "drag": on an empty spot it draws the box, and Space held, the middle button or a drag from a node moves the map. */
  dragSelect?: false | 'shift' | 'drag';
  /** A pressed node opens at once ("press", if left out); or the map first brings it to the middle, one level closer, and opens it when it is there ("arrive"); or the first press only does that and a second opens it ("second"). */
  openOn?: 'press' | 'arrive' | 'second';
  /** The nodes a box has selected (their ids), each time it changes; none: an empty list. */
  onSelect?: (ids: string[]) => void;
  /** A map that places its own nodes opens from a ball. On if left out; an object gives its timing. */
  unravel?: boolean | NodeMapUnravelTiming;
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
  /** The keyboard moved to a node (for the live line), or left the map (null). `together`: how many nodes the body it is in holds (1: itself). */
  onFocusNode?: (node: NodeMapNode | null, together: number) => void;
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
}

export interface NodeMapStage {
  /** New props: the map is laid out again only when its nodes or links have changed, and then only new nodes move. */
  update(props: NodeMapStageProps): void;
  /** Every node on the stage, eased. */
  fit(): void;
  /** 1.5 times closer (1) or further (-1), about the focused node, or the middle. */
  zoom(direction: 1 | -1): void;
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
 * holds the app's full cards (elements with data-node, made by the wrapper): the stage puts each on its node.
 */
export function nodeMapStage(stage: HTMLElement, canvas: HTMLCanvasElement, anchor: HTMLElement | null, first: NodeMapStageProps, layer: HTMLElement | null = null): NodeMapStage {
  const ctx = canvas.getContext('2d');
  let props = first;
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
  let tween: { from: NodeMapView; to: NodeMapView; at: number; ms: number } | null = null;
  // The wheel's zoom: where it is going, and the point of the map that stays under the pointer on the way.
  let zoomTo: { scale: number; px: number; py: number; mx: number; my: number } | null = null;
  let hinted = false;
  let dead = false;
  // The timer for the slice between two frames while the map settles; -1 once it has run and the frame has yet to see it.
  let between = 0;
  let wanted = false;
  let drawn = 0;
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
  let spaceHeld = false;
  // openOn: the node on its way to the middle that opens when it is there, and the node a first press chose.
  let arriving: { i: number; by: 'pointer' | 'key' } | null = null;
  let chosen = -1;
  let radMost = NODE_MAP.dot / 2;
  let opening: '' | 'ball' | 'open' = '';
  let openMs = 0;
  // The app's full cards: which rows, each one's size, and what was last told to the wrapper.
  let domRows: number[] = [];
  let dom = new Uint8Array(0);
  const domSize = new Map<number, { w: number; h: number }>();
  let told = '';
  let lastEmpty: { x: number; y: number; at: number } | null = null;
  const still = reducedQuery();
  const reduced = () => !!still && still.matches;

  const tall = () => width > 0 && height > width;
  const limits = () => nodeMapLimits(fitScale);
  const fitView = (): NodeMapView => nodeMapFitFor(layout.x, layout.y, n, width, height, props.nodeStyle, props.fitMax);
  const drifting = () => props.drift > 0 && !props.paused && !props.held && !reduced() && !document.hidden && onScreen && layout.done && fullMix < 1;
  const say = (name: string, value: string) => { if (stage.getAttribute(name) !== value) stage.setAttribute(name, value); };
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
  function build(): void {
    const sig = signature(props.nodes, props.links);
    const placesChanged = props.places !== givenPlaces;
    const focusId = focus >= 0 && focus < n ? layout.ids[focus] : null;
    let fresh = false;
    if (sig !== made || placesChanged) {
      const known: NodeMapPlaces = { ...(made ? layout.places() : {}), ...(placesChanged && props.places ? props.places : {}) };
      // Exact places for what is drawn now, so a rebuild moves nothing by a tenth of a px.
      if (made) for (let i = 0; i < n; i += 1) if (!(placesChanged && props.places && props.places[layout.ids[i]])) known[layout.ids[i]] = { x: layout.x[i], y: layout.y[i] };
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
      domRows = [];
      domSize.clear();
      dotTitles = [];
      cardTitles = [];
      pushed = false;
      away = false;
      hover = -1;
      pressed = -1;
      focus = focusId === null ? -1 : layout.ids.indexOf(focusId);
      fresh = true;
      if (!layout.done) {
        settleFrom = now();
        settlingSaid = false;
      }
      // A map that places every node itself opens from a ball; one whose places were given, or with only some new
      // nodes, is simply there. With less motion asked for nothing is seen to move into place at all.
      opening = props.unravel !== false && !reduced() && n > 1 && layout.placing === n ? 'ball' : '';
      openMs = 0;
      say('data-unravel', String(opening !== ''));
      if (fitted && width) { view = fitView(); fitScale = view.scale; }
    }
    order = nodeMapTitleOrder(layout.degree, n, (i) => !!props.nodes[i].current);
    radMost = NODE_MAP.dot / 2;
    for (let i = 0; i < n; i += 1) {
      rad[i] = Math.max(props.nodes[i].current ? NODE_MAP.dotCurrent : 0, nodeMapDotSize(layout.degree[i], props.sizeByLinks === undefined ? true : props.sizeByLinks)) / 2;
      if (rad[i] > radMost) radMost = rad[i];
    }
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
    width = w;
    height = h;
    ratio = r;
    // The first size: a map that turns out taller than wide, with nothing placed yet, is laid out again for that shape.
    if (firstSize && tall() && n > 0 && layout.placing === n && layout.pass === 0) { made = ''; givenPlaces = undefined; build(); }
    canvas.width = Math.max(1, Math.round(w * r));
    canvas.height = Math.max(1, Math.round(h * r));
    if (fitted) {
      view = fitView(); fitScale = view.scale; tween = null; zoomTo = null;
      // A new size is a new Fit: the bodies are found for it at once, with nothing to ease from.
      if (layout.done) { step = undefined; gather(false); }
    } else fitScale = fitView().scale;
    dirty = true;
    titlesDirty = true;
    wake();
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

  /** The node at a spot of the stage: a full card or a small card it is inside, else the nearest dot or body within reach. -1 for none. */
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
    if (over < 0) return -1;
    const far = Math.hypot(sx[over] - x, sy[over] - y);
    const size = together(over);
    return far <= Math.max(reach, size > 1 ? nodeMapClusterSize(size) / 2 : rad[over]) ? over : -1;
  }

  /** Which nodes are the app's full cards: single nodes on the stage, the nearest the middle first, NODE_MAP.fullMost at the most, and the active one always. */
  function pickFull(): void {
    const want = !!props.full && level === 3;
    if (!want) {
      if (fullMix <= 0 && domRows.length) { domRows = []; dom.fill(0); }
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
    const ids = domRows.map((i) => layout.ids[i]);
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
    const shown = String(Math.round(fullMix * 100) / 100);
    // Nothing written while it is not shown (the stylesheet has it clear), so the layer at rest is as it was made.
    if (shown === '0') { if (layer.style.opacity) { layer.style.removeProperty('opacity'); if (!layer.getAttribute('style')) layer.removeAttribute('style'); } }
    else if (layer.style.opacity !== shown) layer.style.opacity = shown;
    const cards = layer.children;
    for (let c = 0; c < cards.length; c += 1) {
      const el = cards[c] as HTMLElement;
      const i = el.dataset.node === undefined ? -1 : layout.ids.indexOf(el.dataset.node);
      if (i < 0) continue;
      const to = `translate(${Math.round(sx[i])}px, ${Math.round(sy[i])}px) translate(-50%, -50%)`;
      if (el.style.transform !== to) el.style.transform = to;
      const active = i === focus;
      if (el.hasAttribute('inert') === active) el.toggleAttribute('inert', !active);
      if ((el.dataset.active === 'true') !== active) el.dataset.active = String(active);
      if ((el.dataset.selected === 'true') !== picked.has(i)) { if (picked.has(i)) el.dataset.selected = 'true'; else delete el.dataset.selected; }
      if (measure) {
        const had = domSize.get(i);
        const w = el.offsetWidth; const h = el.offsetHeight;
        if (!had || had.w !== w || had.h !== h) { domSize.set(i, { w, h }); titlesDirty = true; dirty = true; }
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

  function draw(): void {
    dirty = false;
    if (!ctx || !width || !height) return;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    // With less motion asked for, nothing is drawn until it is settled: one still picture.
    if (reduced() && !layout.done) return;
    const strength = reduced() ? 0 : props.drift * (1 - fullMix);
    const k = inOut(bodyK);
    const timing = nodeMapUnravelTiming(props.unravel);
    // How far the ball has opened as a whole, from when the first node leaves it: links and bodies come in with it.
    const openK = opening === 'ball' ? 0 : opening === 'open' ? Math.min(1, Math.max(0, (openMs - timing.hold) / (timing.stagger + timing.travel))) : 1;
    const ball = nodeMapBallSize(n) / 2;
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
          const on = nodeMapBall(i, n, seconds);
          // A little bigger at the front than at the back, so it reads as a ball.
          const near = 0.8 + 0.2 * on.z;
          x = (width / 2 + on.x * ball * near) * (1 - p) + x * p;
          y = (height / 2 + on.y * ball * near) * (1 - p) + y * p;
        }
      }
      sx[i] = x;
      sy[i] = y;
    }
    const was = level;
    level = nodeMapLevel(view.scale, level, !!props.full);
    if (level !== was) titlesDirty = true;
    // A big map names nothing until it has settled: which titles fit changes every frame until then, and working that
    // out for 2,000 nodes each frame takes the time the sums need.
    if (titlesDirty && (layout.done || n <= NODE_MAP.titlesUpTo)) pickTitles();
    say('data-level', String(level));
    const on = (i: number) => sx[i] > -OFF && sx[i] < width + OFF && sy[i] > -OFF && sy[i] < height + OFF;
    const many = (i: number) => !!bodies && bodies.size[bodies.of[i]] > 1;

    // Links: every link of one look in one path. A link inside one body has no length and is not drawn.
    ctx.lineWidth = NODE_MAP.lineWidth;
    ctx.strokeStyle = colors.line;
    for (let lookAt = 0; lookAt < 4 && openK > 0; lookAt += 1) {
      let any = false;
      ctx.beginPath();
      for (let l = 0; l < linkLooks.length; l += 1) {
        if (linkLooks[l] !== lookAt) continue;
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
      ctx.fillStyle = colors.hover;
      ctx.fill();
      if (pressed >= 0) { ctx.fillStyle = colors.text; ctx.globalAlpha = NODE_MAP.pressAlpha; ctx.fill(); ctx.globalAlpha = 1; }
    }

    // How strongly each node's dot is drawn: not at all inside a body or under its own card, and part of the way
    // while one look fades into the next.
    const dotAlpha = (i: number): number => {
      let a = 1;
      if (many(i)) a = k >= 1 ? 0 : 1 - k;
      if (opening === 'open' && many(i)) a = 1 - nodeMapUnravel(i, n, openMs, props.unravel);
      if (opening === 'ball') a = 1;
      if (titledCard[i]) a *= 1 - cardMix;
      if (dom[i]) a *= 1 - fullMix;
      return a;
    };
    const plain = k >= 1 && !opening && (cardMix === 0 || cardMix === 1) && (fullMix === 0 || fullMix === 1);
    const shrink = (i: number) => (opening ? 0.7 + 0.3 * (opening === 'ball' ? (nodeMapBall(i, n, seconds).z + 1) / 2 : Math.max(nodeMapUnravel(i, n, openMs, props.unravel), (nodeMapBall(i, n, seconds).z + 1) / 2)) : 1);
    // Dots: every dot of one colour in one path, then every dot's edge in one more.
    const paths = (alpha: number, pick: (i: number) => boolean) => {
      groups.forEach((group) => {
        let any = false;
        ctx.beginPath();
        group.rows.forEach((i) => {
          if (!on(i) || !pick(i)) return;
          const r = rad[i] * shrink(i);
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
        const r = rad[i] * shrink(i);
        ctx.moveTo(sx[i] + r, sy[i]);
        ctx.arc(sx[i], sy[i], r, 0, TAU);
      }
      ctx.lineWidth = NODE_MAP.borderWidth;
      ctx.strokeStyle = colors.line;
      ctx.stroke();
      ctx.globalAlpha = 1;
    };
    if (plain) paths(1, (i) => dotAlpha(i) === 1);
    else {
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
    const small = (i: number, alpha: number) => {
      if (!on(i) || alpha <= 0) return;
      const node = props.nodes[i];
      const t = titleOf(node.title);
      const [left, top, w] = cardBox(i);
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      rounded(left + 0.5, top + 0.5, w - 1, cardTall - 1, NODE_MAP.cardRadius);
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
      if (node.current) { ctx.beginPath(); rounded(left + 1, top + 1, w - 2, cardTall - 2, NODE_MAP.cardRadius - 1); }
      ctx.stroke();
      ctx.fillStyle = node.faded ? colors.muted : colors.text;
      ctx.fillText(t.text, left + w / 2, top + cardTall / 2 + 0.5);
      ctx.globalAlpha = 1;
    };
    const fullOf = (i: number) => (dom[i] ? 1 - fullMix : 1);
    if (cardMix < 1) dotTitles.forEach((i) => under(i, titleMix * arrived(i) * (titledCard[i] ? 1 - cardMix : 1) * fullOf(i)));
    if (cardMix > 0) cardTitles.forEach((i) => small(i, cardMix * arrived(i) * fullOf(i)));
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
    if (focusShown && focus >= 0 && focus < n && !(dom[focus] && fullMix > 0.5)) {
      const node = props.nodes[focus];
      ctx.beginPath();
      const out = NODE_MAP.ringOut + NODE_MAP.ring / 2;
      if (!many(focus) && cardMix > 0.5) {
        const [left, top, w] = cardBox(focus);
        rounded(left - out, top - out, w + 2 * out, cardTall + 2 * out, NODE_MAP.cardRadius + out);
      } else {
        // Clear of the current node's own ring.
        const size = together(focus);
        const r = (size > 1 ? nodeMapClusterSize(size) / 2 + (node.current ? NODE_MAP.ring / 2 : 0) : node.current ? rad[focus] + NODE_MAP.ringOut + NODE_MAP.ring : rad[focus]) + out;
        ctx.moveTo(sx[focus] + r, sy[focus]);
        ctx.arc(sx[focus], sy[focus], r, 0, TAU);
      }
      ctx.lineWidth = NODE_MAP.ring;
      ctx.strokeStyle = colors.accent;
      ctx.stroke();
    }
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
    say('data-zoom', String(Math.round(view.scale * 100)));
  }

  /** One look fades into the next: each mix goes to where the level has it, over NODE_MAP.levelFadeMs. True while any is on its way. */
  function fade(ms: number): boolean {
    const style = props.nodeStyle;
    const auto = style !== 'dot' && style !== 'card';
    const to = { title: auto ? (level >= 1 ? 1 : 0) : 1, card: auto ? (level >= 2 ? 1 : 0) : style === 'card' ? 1 : 0, full: props.full && level === 3 ? 1 : 0 };
    const by = reduced() || !drawn ? 1 : (ms || 16) / NODE_MAP.levelFadeMs;
    const go = (from: number, target: number) => (from < target ? Math.min(target, from + by) : Math.max(target, from - by));
    const next = { title: go(titleMix, to.title), card: go(cardMix, to.card), full: go(fullMix, to.full) };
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
    const ms = last ? Math.min(50, at - last) : 0;
    last = at;
    // Nothing is placed before the map has a size: its shape decides how it is laid out.
    if ((!layout.done && width > 0) || between) {
      // A slice in the frame and one more between this frame and the next (a timer, so a press or a key waiting is
      // answered first): the sums get most of the time and the page is given back every slice.
      if (!layout.done) layout.step(NODE_MAP.slice, now);
      if (between) { clearTimeout(between); between = 0; }
      if (!layout.done) between = setTimeout(() => { between = -1; if (!dead && !layout.done) layout.step(NODE_MAP.slice, now); }, 0) as unknown as number;
      if (fitted) { view = fitView(); fitScale = view.scale; }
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
    // The ball: it turns while the sums run, and opens once they are done and the map has a size.
    if (opening) {
      if (reduced()) opening = '';
      else {
        seconds += ms / 1000;
        // The ball sits for its hold from when it is first shown, the sums running meanwhile: a map that needs longer
        // for its sums opens as soon as they are done.
        if (opening === 'ball') { openMs = Math.min(openMs + ms, nodeMapUnravelTiming(props.unravel).hold); if (layout.done && width > 0) opening = 'open'; }
        else { openMs += ms; if (openMs >= nodeMapUnravelMs(props.unravel)) opening = ''; }
      }
      if (!opening) { say('data-unravel', 'false'); titlesDirty = true; }
      dirty = true;
    }
    if (tween) {
      const t = reduced() ? 1 : (at - tween.at) / tween.ms;
      const k = easeOut(t);
      view = { scale: tween.from.scale + (tween.to.scale - tween.from.scale) * k, x: tween.from.x + (tween.to.x - tween.from.x) * k, y: tween.from.y + (tween.to.y - tween.from.y) * k };
      if (t >= 1) { view = tween.to; tween = null; }
      dirty = true;
      titlesDirty = true;
    }
    if (zoomTo) {
      // The wheel's zoom follows where the wheel has asked for, so a mouse wheel's notches are one smooth move.
      let scale = Math.exp(nodeMapFollow(Math.log(view.scale), Math.log(zoomTo.scale), ms || 16, NODE_MAP.wheelEase));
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
    const lv = nodeMapLevel(view.scale, level, !!props.full);
    if (lv !== level) { level = lv; titlesDirty = true; dirty = true; }
    const fading = fade(ms);
    const moving = drifting();
    if (moving && !opening) { seconds += ms / 1000; dirty = true; }
    // The pointer's push: each node follows where the pointer would have it, and goes back when it has left. The full
    // cards hold still under the pointer: they are there to be used.
    const pushes = !!pointerAt && props.pointer !== 0 && !reduced() && !props.held && !opening && !(props.full && level === 3);
    if (pushes || pushed || away) {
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
    const marking = marked.length > 0;
    if (marking) dirty = true;
    if (dirty) draw();
    // openOn "arrive": the node has come to the middle (the picture above has it there), so it opens now.
    if (arriving && !tween) { const a = arriving; arriving = null; if (a.i < n) fire(a.i, a.by, true); }
    const more = marking || (!layout.done && width > 0) || between !== 0 || !!tween || !!zoomTo || moving || pushed || fading || bodyK < 1 || !!opening;
    say('data-running', String(more));
    if (more) frame = requestAnimationFrame(tick); else last = 0;
  }

  /** Asks for a frame if none is coming. */
  function wake(): void {
    if (dead || frame) return;
    // Said at once, so what reads the stage never takes a frame that is on its way for stillness.
    say('data-running', 'true');
    frame = requestAnimationFrame(tick);
  }

  function moved(to: NodeMapView, eased = false, ms: number = NODE_MAP.easeMs): void {
    arriving = null;
    fitted = false;
    zoomTo = null;
    if (eased && !reduced()) tween = { from: view, to, at: now(), ms };
    else { view = to; tween = null; }
    dirty = true;
    titlesDirty = true;
    wake();
  }

  /** The focused node is brought onto the stage when a key has moved to one that is off it; among the full cards the view glides to it. */
  function reveal(i: number): void {
    const from = tween ? tween.to : view;
    if (props.full && level === 3) {
      const to = { scale: from.scale, x: width / 2 - layout.x[i] * from.scale, y: height / 2 - layout.y[i] * from.scale };
      if (Math.abs(to.x - from.x) > 0.5 || Math.abs(to.y - from.y) > 0.5) { moved(to, true, NODE_MAP.glideMs); props.onMove?.('view'); }
      return;
    }
    const inset = 48;
    const x = ax[i] * from.scale + from.x;
    const y = ay[i] * from.scale + from.y;
    const dx = x < inset ? inset - x : x > width - inset ? width - inset - x : 0;
    const dy = y < inset ? inset - y : y > height - inset ? height - inset - y : 0;
    if (dx || dy) { moved({ scale: from.scale, x: from.x + dx, y: from.y + dy }, true); props.onMove?.('view'); }
  }

  function focusOn(i: number, shown: boolean): void {
    const was = focus;
    focus = i;
    focusShown = shown;
    dirty = true;
    titlesDirty = true;
    if (shown && i >= 0 && i !== was) props.onFocusNode?.(props.nodes[i], together(i));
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
    moved(to, true, NODE_MAP.clusterOpenMs);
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
    props.onFocusNode?.(props.nodes[lead], rows.filter((r) => square(r) === mine).length);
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
    const to = { scale, x: width / 2 - layout.x[i] * scale, y: height / 2 - layout.y[i] * scale };
    focus = i;
    dirty = true;
    titlesDirty = true;
    const there = Math.abs(to.scale - from.scale) < 0.0005 && Math.abs(to.x - from.x) < 0.5 && Math.abs(to.y - from.y) < 0.5;
    if (there) { if (by) fire(i, by); wake(); return; }
    moved(to, true, NODE_MAP.openMs);
    props.onMove?.('view');
    if (by) arriving = { i, by };
    wake();
  }
  /** A node is pressed or Enter is on it: what openOn says. */
  function open(i: number, by: 'pointer' | 'key'): void {
    const how = props.openOn || 'press';
    if (how === 'press' || (how === 'second' && (chosen === i || by === 'key'))) { fire(i, by); return; }
    chosen = i;
    approach(i, how === 'arrive' ? by : null);
  }
  /** The app is told what is selected. */
  function tellPicked(): void {
    const ids: string[] = [];
    picked.forEach((i) => { if (i < n) ids.push(layout.ids[i]); });
    props.onSelect?.(ids);
  }
  function unpick(): boolean {
    if (!picked.size) return false;
    picked = new Set();
    dirty = true;
    tellPicked();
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

  const onDown = (event: PointerEvent) => {
    const select = props.dragSelect || false;
    // The middle button moves the map where a plain drag draws the box.
    // (A mouse is whatever is not a finger or a pen: some engines leave the kind empty for a made-up press.)
    const mouse = event.pointerType !== 'touch' && event.pointerType !== 'pen';
    const middle = mouse && event.button === 1 && select === 'drag';
    if (mouse && event.button !== 0 && !middle) return;
    if (own(event)) return;
    if (middle) event.preventDefault();
    arriving = null;
    const at = spot(event);
    fingers.set(event.pointerId, at);
    try { (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId); } catch { /* a pointer that is already gone */ }
    if (fingers.size === 1) {
      drag = { x: at.x, y: at.y, from: view, moved: false, touch: event.pointerType === 'touch' };
      zoomTo = null;
      const under = hit(at.x, at.y, drag.touch ? NODE_MAP.reachTouch : NODE_MAP.reach);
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
    if (fingers.has(event.pointerId)) {
      fingers.set(event.pointerId, at);
      if (pinch && fingers.size >= 2) { moved(nodeMapPinch(pinch.from, pinch.start, twoFingers(), limits())); props.onMove?.('view'); return; }
      if (drag) {
        const dx = at.x - drag.x;
        const dy = at.y - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) > (drag.touch ? NODE_MAP.dragStartTouch : NODE_MAP.dragStart)) { drag.moved = true; press(-1); say(drag.box ? 'data-selecting' : 'data-dragging', 'true'); props.onMove?.('view'); }
        if (drag.moved && drag.box) {
          band = { x0: drag.x, y0: drag.y, x1: at.x, y1: at.y };
          const left = Math.min(drag.x, at.x); const right = Math.max(drag.x, at.x); const top = Math.min(drag.y, at.y); const bottom = Math.max(drag.y, at.y);
          const next = new Set(drag.box);
          for (let i = 0; i < n; i += 1) if (sx[i] >= left && sx[i] <= right && sy[i] >= top && sy[i] <= bottom) next.add(i);
          if (next.size !== picked.size || [...next].some((i) => !picked.has(i))) { picked = next; tellPicked(); }
          dirty = true;
          wake();
        } else if (drag.moved) moved({ scale: drag.from.scale, x: drag.from.x + dx, y: drag.from.y + dy });
      }
      return;
    }
    if (event.pointerType === 'touch') return;
    pointerAt = at;
    const over = hit(at.x, at.y, NODE_MAP.reach);
    if (over !== hover) { hover = over; dirty = true; say('data-over', over >= 0 ? 'true' : 'false'); }
    // Among the full cards the one the pointer is on is the active one, so its own buttons answer the first press. Not
    // while the keyboard is inside a card: then the keys say which.
    if (over >= 0 && dom[over] && fullMix > 0.5 && over !== focus && !(layer && layer.contains(document.activeElement))) { focus = over; dirty = true; }
    wake();
  };
  const onUp = (event: PointerEvent) => {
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
    say('data-dragging', 'false');
    say('data-selecting', 'false');
    if (band) { band = null; dirty = true; }
    wake();
    if (!was || was.moved || event.type === 'pointercancel') return;
    const over = hit(at.x, at.y, was.touch ? NODE_MAP.reachTouch : NODE_MAP.reach);
    if (event.pointerType !== 'touch') pointerAt = at;
    if (over >= 0) { focus = over; dirty = true; titlesDirty = true; }
    if (over >= 0 && together(over) > 1) { lastEmpty = null; chosen = -1; openBody(over, false); return; }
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
    if (over >= 0) { fire(over, 'pointer'); return; }
    chosen = -1;
    // A press on an empty spot lets go of what a box selected.
    unpick();
    props.onPress?.(null, 'pointer');
  };
  const onLeave = (event: PointerEvent) => {
    if (fingers.has(event.pointerId)) return;
    // From the stage onto a full card over it (or back) the pointer has not left the map.
    const to = event.relatedTarget as Node | null;
    if (to && (stage.contains(to) || (layer && layer.contains(to)))) return;
    pointerAt = null;
    if (hover !== -1) { hover = -1; dirty = true; say('data-over', 'false'); }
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
      // The first arrow lands on the node the keyboard was last on, else the current one, else the one nearest the middle.
      if (to >= 0) focusOn(focusShown ? to : start(), true);
      return;
    }
    const action = nodeMapKey(event.key);
    if (!action) return;
    if (action === 'open') {
      if (!focusShown || focus < 0) return;
      event.preventDefault();
      if (together(focus) > 1) openBody(focus, true); else open(focus, 'key');
    } else if (action === 'in' || action === 'out') {
      event.preventDefault();
      api.zoom(action === 'in' ? 1 : -1);
    } else if (action === 'fit') {
      event.preventDefault();
      api.fit();
    } else {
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
        moved(back, true, NODE_MAP.clusterOpenMs);
        props.onMove?.('view');
        return;
      }
      openedFrom = null;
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
    focus = start();
    focusShown = true;
    dirty = true;
    titlesDirty = true;
    if (focus >= 0) { props.onFocusNode?.(props.nodes[focus], together(focus)); reveal(focus); }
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
  const sizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(size);
  sizes?.observe(stage);
  const watch = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; wake(); });
  watch?.observe(stage);
  // A typeface that arrives late changes how wide a title is.
  const fonts = (document as Document & { fonts?: { ready?: Promise<unknown> } }).fonts;
  fonts?.ready?.then(() => { if (!dead) { cut.clear(); again(); } });

  const api: NodeMapStage = {
    update(next: NodeMapStageProps): void {
      const styleChanged = next.nodeStyle !== props.nodeStyle;
      const heldChanged = next.held !== props.held;
      const sized = JSON.stringify(next.sizeByLinks ?? true) !== JSON.stringify(props.sizeByLinks ?? true);
      const fitChanged = next.fitMax !== props.fitMax;
      if (!next.dragSelect && picked.size) picked = new Set();
      props = next;
      build();
      if ((styleChanged || fitChanged) && fitted && width) { view = fitView(); fitScale = view.scale; }
      if (styleChanged || sized) titlesDirty = true;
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
      moved(nodeMapZoomAt(from, nodeMapStepZoom(from.scale, direction, limits()), about.x, about.y, limits()), true, NODE_MAP.clusterOpenMs);
      props.onMove?.('view');
    },
    refocus(): void {
      wanted = true;
      stage.focus();
      // Already there (the focus never left): the ring still shows.
      if (wanted) { wanted = false; focus = start(); focusShown = true; dirty = true; wake(); }
    },
    cards(): void {
      placeCards(true);
    },
    places(): NodeMapPlaces {
      const all: NodeMapPlaces = {};
      for (let i = 0; i < n; i += 1) all[layout.ids[i]] = { x: layout.x[i], y: layout.y[i] };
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
      stage.removeEventListener('keydown', onKey);
      stage.removeEventListener('keyup', onKeyUp);
      stage.removeEventListener('focus', onFocus);
      stage.removeEventListener('blur', onBlur);
      layer?.removeEventListener('keydown', onCardKey);
      document.removeEventListener('visibilitychange', seen);
      document.removeEventListener(THEME_CHANGE_EVENT, again);
      still?.removeEventListener?.('change', again);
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
