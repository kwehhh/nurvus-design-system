// NodeMap's stage: the one drawing of the map on a 2D canvas, and its pointer, wheel and keys, shared by the React
// and the Respawn NodeMap (no React here). The sums are src/nodeMap.ts; this file is the browser's part: it draws,
// and it listens.
//
// What it costs: nothing while the map is still. A frame is asked for only while something moves (the layout
// settling, a drift, the pointer's push easing, a zoom easing), and each frame draws only what is on the stage:
// every link of one look in one path, every dot of one colour in one path, and titles up to the cap. The drift stops
// while the tab is hidden or the map is off the screen, and with prefers-reduced-motion nothing moves at all: the map
// is drawn once, settled.
import {
  NODE_MAP, nodeMapLayout, nodeMapDrift, nodeMapPush, nodeMapFollow, nodeMapFit, nodeMapPad, nodeMapRoom, nodeMapLimits, nodeMapZoomAt,
  nodeMapStepZoom, nodeMapPinch, nodeMapNearest, nodeMapKey, nodeMapMove, nodeMapTitleCap, nodeMapTitleOrder, nodeMapTitles,
} from './nodeMap';
import type { NodeMapLayout, NodeMapLink, NodeMapNode, NodeMapPlaces, NodeMapView } from './nodeMap';
import { easeOut, pinchOf, wheelScale } from './imageViewer';
import { THEME_CHANGE_EVENT } from './theme';

/** How a node is drawn: a dot with its title under it, or its title in a small card. */
export type NodeMapNodeStyle = 'dot' | 'card';

export interface NodeMapStageProps {
  nodes: NodeMapNode[];
  links: NodeMapLink[];
  nodeStyle: NodeMapNodeStyle;
  /** 0 (still) to 1. */
  drift: number;
  /** 0 (none) to 1; under 0 the nodes lean towards the pointer. */
  pointer: number;
  places?: NodeMapPlaces | null;
  seed?: number;
  /** A plain wheel is the page's: the map zooms with ⌘, Alt or a pinch only. */
  wheelNeedsKey?: boolean;
  /** The drift is stopped (the map's own Pause). */
  paused?: boolean;
  /** The node whose Panel is open: the drift holds while it is, and the anchor stays on it. */
  held?: string | null;
  /** A node was pressed (its id), or a spot with no node (null): with the pointer, or with Enter on the focused node. */
  onPress?: (id: string | null, by: 'pointer' | 'key') => void;
  /** The keyboard moved to a node (for the live line), or left the map (null). */
  onFocusNode?: (node: NodeMapNode | null) => void;
  /** Settling has passed NODE_MAP.loaderAfter (true), or is over (false). */
  onSettling?: (settling: boolean) => void;
  /** New nodes were placed: every node's place. */
  onPlacesChange?: (places: NodeMapPlaces) => void;
  /** The person moved or zoomed the map, or pressed Escape on it. */
  onMove?: (why: 'view' | 'leave') => void;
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
  /** Where every node is now, by id: to hand to a new stage, so nothing moves. */
  places(): NodeMapPlaces;
  /** Stops everything and lets go of the page. */
  destroy(): void;
}

const reducedQuery = () => (typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null);
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const signature = (nodes: NodeMapNode[], links: NodeMapLink[]) => `${nodes.map((node) => node.id).join('\u0001')}\u0000${links.map((link) => `${link.from}\u0001${link.to}`).join('\u0002')}`;
const TAU = Math.PI * 2;
// What ends a title cut at NODE_MAP.titleMax: a canvas has no text-overflow, so the map writes the mark CSS would. The
// title itself is never changed, and is read whole from the live line.
const CUT = String.fromCharCode(8230);
// What is still drawn past the stage's edge, in px: a node just off it keeps its link and its title's start.
const OFF = 96;

/**
 * Draws a NodeMap on `canvas` inside `stage` (the element that takes the pointer and the keys) and keeps it drawn.
 * `anchor`, an empty element inside the stage, is kept on the node the keyboard is on or whose Panel is open, so a
 * Panel can be placed beside it (src/float.ts) and a test can find a node.
 */
export function nodeMapStage(stage: HTMLElement, canvas: HTMLCanvasElement, anchor: HTMLElement | null, first: NodeMapStageProps): NodeMapStage {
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
  let titled = new Uint8Array(0);
  let order: number[] = [];
  let titles: number[] = [];
  let groups: { color: string; faded: boolean; rows: number[] }[] = [];
  let linkLooks: Uint8Array = new Uint8Array(0);
  let view: NodeMapView = { scale: 1, x: 0, y: 0 };
  let fitted = true;
  let fitScale = 1;
  let width = 0;
  let height = 0;
  let ratio = 1;
  let colors = { text: '#000', muted: '#666', line: '#888', surface: '#fff', accent: '#00f', bg: '#fff', border: '#ccc' };
  let font = `${NODE_MAP.titleWeight} ${NODE_MAP.titleSize}px sans-serif`;
  const cut = new Map<string, { text: string; width: number }>();
  let pointerAt: { x: number; y: number } | null = null;
  let pushed = false;
  let hover = -1;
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
  let tween: { from: NodeMapView; to: NodeMapView; at: number } | null = null;
  let dead = false;
  // The timer for the slice between two frames while the map settles; -1 once it has run and the frame has yet to see it.
  let between = 0;
  let wanted = false;
  let drawn = 0;
  const still = reducedQuery();
  const reduced = () => !!still && still.matches;

  const card = () => props.nodeStyle === 'card';
  const tall = () => width > 0 && height > width;
  const limits = () => nodeMapLimits(fitScale);
  const fitView = (): NodeMapView => nodeMapFit(layout.x, layout.y, n, width, height, nodeMapPad(width), nodeMapRoom(card()));
  const drifting = () => props.drift > 0 && !props.paused && !props.held && !reduced() && !document.hidden && onScreen && layout.done;
  const say = (name: string, value: string) => { if (stage.getAttribute(name) !== value) stage.setAttribute(name, value); };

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
    };
    const next = `${NODE_MAP.titleWeight} ${NODE_MAP.titleSize}px ${style.fontFamily}`;
    if (next !== font) { font = next; cut.clear(); }
    dirty = true;
    titlesDirty = true;
  }

  /** A title as it is drawn: whole, or cut to NODE_MAP.titleMax with an ellipsis the map adds. */
  function titleOf(text: string): { text: string; width: number } {
    const kept = cut.get(text);
    if (kept) return kept;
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

  /** The layout for the props' nodes and links: what is on the map keeps its place, and only new nodes are placed. */
  function build(): void {
    const sig = signature(props.nodes, props.links);
    const placesChanged = props.places !== givenPlaces;
    const focusId = focus >= 0 && focus < n ? layout.ids[focus] : null;
    if (sig !== made || placesChanged) {
      const known: NodeMapPlaces = { ...(made ? layout.places() : {}), ...(placesChanged && props.places ? props.places : {}) };
      // Exact places for what is drawn now, so a rebuild moves nothing by a tenth of a px.
      if (made) for (let i = 0; i < n; i += 1) if (!(placesChanged && props.places && props.places[layout.ids[i]])) known[layout.ids[i]] = { x: layout.x[i], y: layout.y[i] };
      givenPlaces = props.places;
      made = sig;
      // A map taller than it is wide (a phone held upright) stands its nodes as far apart across as down, so it uses the
      // height it has. Only a map that places every node itself: saved places keep the shape they were saved in.
      layout = nodeMapLayout(props.nodes, props.links, { places: known, seed: props.seed, aspect: tall() && !Object.keys(known).length ? NODE_MAP.aspectTall : undefined });
      n = props.nodes.length;
      sx = new Float32Array(n);
      sy = new Float32Array(n);
      ox = new Float32Array(n);
      oy = new Float32Array(n);
      titled = new Uint8Array(n);
      titles = [];
      pushed = false;
      hover = -1;
      focus = focusId === null ? -1 : layout.ids.indexOf(focusId);
      if (!layout.done) {
        settleFrom = now();
        settlingSaid = false;
        // With less motion asked for nothing is seen to move into place: the sums run to their end before the one
        // drawing. They still run a slice a frame, so the page is never held.
      }
      if (fitted && width) { view = fitView(); fitScale = view.scale; }
    }
    order = nodeMapTitleOrder(layout.degree, n, (i) => !!props.nodes[i].current);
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
    const first = !width && w > 0;
    width = w;
    height = h;
    ratio = r;
    // The first size: a map that turns out taller than wide, with nothing placed yet, is laid out again for that shape.
    if (first && tall() && n > 0 && layout.placing === n && layout.pass === 0) { made = ''; givenPlaces = undefined; build(); }
    canvas.width = Math.max(1, Math.round(w * r));
    canvas.height = Math.max(1, Math.round(h * r));
    if (fitted) { view = fitView(); fitScale = view.scale; tween = null; } else fitScale = fitView().scale;
    dirty = true;
    titlesDirty = true;
    wake();
  }

  /** Where the anchor goes: the node the Panel is open on, else the one the keyboard is on. */
  function place(): void {
    if (!anchor) return;
    const heldAt = props.held ? layout.ids.indexOf(props.held) : -1;
    const at = heldAt >= 0 ? heldAt : focus;
    if (at < 0 || at >= n) { if (!anchor.hidden) anchor.hidden = true; return; }
    const room = card() && titled[at] ? { w: titleOf(props.nodes[at].title).width + 2 * NODE_MAP.cardPaddingX, h: NODE_MAP.titleLine + 2 * NODE_MAP.cardPaddingY } : { w: NODE_MAP.dotCurrent, h: NODE_MAP.dotCurrent };
    // A dot's box takes its title in, so a Panel under it does not lie over the title.
    const under = !card() && titled[at] ? NODE_MAP.titleGap + NODE_MAP.titleLine : 0;
    const left = `${Math.round(sx[at] - room.w / 2)}px`;
    const top = `${Math.round(sy[at] - room.h / 2)}px`;
    room.h += under;
    const spot = `${Math.round(sx[at])},${Math.round(sy[at])}`;
    if (anchor.dataset.at !== spot) anchor.dataset.at = spot;
    if (anchor.hidden) anchor.hidden = false;
    if (anchor.style.left !== left) anchor.style.left = left;
    if (anchor.style.top !== top) anchor.style.top = top;
    if (anchor.style.width !== `${Math.round(room.w)}px`) anchor.style.width = `${Math.round(room.w)}px`;
    if (anchor.style.height !== `${Math.round(room.h)}px`) anchor.style.height = `${Math.round(room.h)}px`;
    if (anchor.dataset.node !== layout.ids[at]) anchor.dataset.node = layout.ids[at];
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

  function draw(): void {
    dirty = false;
    if (!ctx || !width || !height) return;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    // With less motion asked for, nothing is drawn until it is settled: one still picture.
    if (reduced() && !layout.done) return;
    const moves = props.drift > 0 && !reduced();
    for (let i = 0; i < n; i += 1) {
      let x = layout.x[i] * view.scale + view.x;
      let y = layout.y[i] * view.scale + view.y;
      if (moves) { const d = nodeMapDrift(i, seconds, props.drift); x += d.x; y += d.y; }
      sx[i] = x + ox[i];
      sy[i] = y + oy[i];
    }
    // A big map names nothing until it has settled: which titles fit changes every frame until then, and working that
    // out for 2,000 nodes each frame takes the time the sums need.
    if (titlesDirty && (layout.done || n <= NODE_MAP.titlesUpTo)) {
      // Which titles: from where the nodes rest, not where the drift has them, so a title never comes and goes as two drift past.
      titlesDirty = false;
      titled.fill(0);
      const rx = new Float32Array(n);
      const ry = new Float32Array(n);
      for (let i = 0; i < n; i += 1) { rx[i] = layout.x[i] * view.scale + view.x; ry[i] = layout.y[i] * view.scale + view.y; }
      titles = nodeMapTitles(order, rx, ry, view.scale, width, height, nodeMapTitleCap(n), (i) => titleOf(props.nodes[i].title).width, card());
      titles.forEach((i) => { titled[i] = 1; });
      say('data-titles', String(titles.length));
    }
    const on = (i: number) => sx[i] > -OFF && sx[i] < width + OFF && sy[i] > -OFF && sy[i] < height + OFF;

    // Links: every link of one look in one path.
    ctx.lineWidth = NODE_MAP.lineWidth;
    ctx.lineCap = 'round';
    ctx.strokeStyle = colors.line;
    for (let lookAt = 0; lookAt < 4; lookAt += 1) {
      let any = false;
      ctx.beginPath();
      for (let l = 0; l < linkLooks.length; l += 1) {
        if (linkLooks[l] !== lookAt) continue;
        const a = layout.from[l];
        const b = layout.to[l];
        // Both ends off the same side: none of it shows.
        if ((sx[a] < 0 && sx[b] < 0) || (sx[a] > width && sx[b] > width) || (sy[a] < 0 && sy[b] < 0) || (sy[a] > height && sy[b] > height)) continue;
        ctx.moveTo(sx[a], sy[a]);
        ctx.lineTo(sx[b], sy[b]);
        any = true;
      }
      if (!any) continue;
      ctx.setLineDash(lookAt & 1 ? [NODE_MAP.dash, NODE_MAP.dashGap] : []);
      ctx.globalAlpha = lookAt & 2 ? NODE_MAP.fadedAlpha : 1;
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    const asCard = card();
    const r = NODE_MAP.dot / 2;
    const big = NODE_MAP.dotCurrent / 2;
    // Dots: every dot of one colour in one path, then every dot's ring in one more. A node drawn as a card has no dot.
    groups.forEach((group) => {
      let any = false;
      ctx.beginPath();
      group.rows.forEach((i) => {
        if (!on(i) || (asCard && (titled[i] || i === hover))) return;
        const rad = props.nodes[i].current ? big : r;
        ctx.moveTo(sx[i] + rad, sy[i]);
        ctx.arc(sx[i], sy[i], rad, 0, TAU);
        any = true;
      });
      if (!any) return;
      ctx.fillStyle = colors.muted;
      // A colour the browser can't read leaves the muted one.
      if (group.color) ctx.fillStyle = group.color;
      ctx.globalAlpha = group.faded ? NODE_MAP.fadedAlpha : 1;
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    ctx.beginPath();
    for (let i = 0; i < n; i += 1) {
      if (!on(i) || (asCard && (titled[i] || i === hover))) continue;
      const rad = props.nodes[i].current ? big : r;
      ctx.moveTo(sx[i] + rad, sy[i]);
      ctx.arc(sx[i], sy[i], rad, 0, TAU);
    }
    ctx.lineWidth = NODE_MAP.borderWidth;
    ctx.strokeStyle = colors.line;
    ctx.stroke();

    // Titles, and cards.
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    const tall = NODE_MAP.titleLine + 2 * NODE_MAP.cardPaddingY;
    const one = (i: number) => {
      if (!on(i)) return;
      const node = props.nodes[i];
      const t = titleOf(node.title);
      if (asCard) {
        const w = t.width + 2 * NODE_MAP.cardPaddingX;
        const left = Math.round(sx[i] - w / 2);
        const top = Math.round(sy[i] - tall / 2);
        ctx.beginPath();
        rounded(left + 0.5, top + 0.5, Math.round(w) - 1, tall - 1, NODE_MAP.cardRadius);
        ctx.fillStyle = colors.surface;
        ctx.fill();
        if (node.color) {
          ctx.fillStyle = 'transparent';
          ctx.fillStyle = node.color;
          ctx.globalAlpha = NODE_MAP.tint * (node.faded ? NODE_MAP.fadedAlpha : 1);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        ctx.lineWidth = node.current ? NODE_MAP.ring : NODE_MAP.borderWidth;
        ctx.strokeStyle = node.current ? colors.text : colors.line;
        if (node.current) { ctx.beginPath(); rounded(left + 1, top + 1, Math.round(w) - 2, tall - 2, NODE_MAP.cardRadius - 1); }
        ctx.stroke();
        ctx.fillStyle = node.faded ? colors.muted : colors.text;
        ctx.fillText(t.text, left + Math.round(w) / 2, top + tall / 2 + 0.5);
      } else {
        const y = sy[i] + (node.current ? big : r) + NODE_MAP.titleGap + NODE_MAP.titleLine / 2;
        // The page's colour round the letters, so a link that runs behind a title does not run through it.
        ctx.lineWidth = 3;
        ctx.strokeStyle = colors.bg;
        ctx.strokeText(t.text, sx[i], y);
        ctx.fillStyle = node.faded ? colors.muted : colors.text;
        ctx.fillText(t.text, sx[i], y);
      }
    };
    titles.forEach(one);
    // The node under the pointer and the one the keyboard is on say their title whatever the cap.
    if (hover >= 0 && hover < n && !titled[hover]) one(hover);
    if (focusShown && focus >= 0 && focus < n && focus !== hover && !titled[focus]) one(focus);

    // Where you are: a ring in the text colour round the current node's dot (a card has its edge in it).
    if (!asCard) {
      ctx.beginPath();
      let any = false;
      for (let i = 0; i < n; i += 1) {
        if (!props.nodes[i].current || !on(i)) continue;
        ctx.moveTo(sx[i] + big + NODE_MAP.ringOut + 1, sy[i]);
        ctx.arc(sx[i], sy[i], big + NODE_MAP.ringOut + 1, 0, TAU);
        any = true;
      }
      if (any) { ctx.lineWidth = NODE_MAP.ring; ctx.strokeStyle = colors.text; ctx.stroke(); }
    }
    // The keyboard's ring: 2 wide, 2 out, in the accent.
    if (focusShown && focus >= 0 && focus < n) {
      const node = props.nodes[focus];
      ctx.beginPath();
      const out = NODE_MAP.ringOut + NODE_MAP.ring / 2;
      if (asCard) {
        const w = titleOf(node.title).width + 2 * NODE_MAP.cardPaddingX;
        rounded(Math.round(sx[focus] - w / 2) - out, Math.round(sy[focus] - tall / 2) - out, Math.round(w) + 2 * out, tall + 2 * out, NODE_MAP.cardRadius + out);
      } else {
        // Clear of the current node's own ring.
        const rad = (node.current ? big + NODE_MAP.ringOut + NODE_MAP.ring : r) + out;
        ctx.moveTo(sx[focus] + rad, sy[focus]);
        ctx.arc(sx[focus], sy[focus], rad, 0, TAU);
      }
      ctx.lineWidth = NODE_MAP.ring;
      ctx.strokeStyle = colors.accent;
      ctx.stroke();
    }
    place();
    drawn += 1;
    // How many times it has drawn: a number on the stage element for a test to read, not an attribute, which would
    // change every frame of a drift.
    (stage as HTMLElement & { nodeMapDrawn?: number }).nodeMapDrawn = drawn;
    say('data-zoom', String(Math.round(view.scale * 100)));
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
    if (tween) {
      const t = reduced() ? 1 : (at - tween.at) / NODE_MAP.easeMs;
      const k = easeOut(t);
      view = { scale: tween.from.scale + (tween.to.scale - tween.from.scale) * k, x: tween.from.x + (tween.to.x - tween.from.x) * k, y: tween.from.y + (tween.to.y - tween.from.y) * k };
      if (t >= 1) { view = tween.to; tween = null; }
      dirty = true;
      titlesDirty = true;
    }
    const moving = drifting();
    if (moving) { seconds += ms / 1000; dirty = true; }
    // The pointer's push: each node follows where the pointer would have it, and goes back when it has left.
    const pushes = !!pointerAt && props.pointer !== 0 && !reduced() && !props.held;
    if (pushes || pushed) {
      let any = false;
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
      }
      pushed = any;
    }
    if (dirty) draw();
    const more = (!layout.done && width > 0) || between !== 0 || !!tween || moving || pushed;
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

  function moved(to: NodeMapView, eased = false): void {
    fitted = false;
    if (eased && !reduced()) tween = { from: view, to, at: now() };
    else { view = to; tween = null; }
    dirty = true;
    titlesDirty = true;
    wake();
  }

  /** The focused node is brought onto the stage when a key has moved to one that is off it. */
  function reveal(i: number): void {
    const inset = 48;
    const x = layout.x[i] * view.scale + view.x;
    const y = layout.y[i] * view.scale + view.y;
    const dx = x < inset ? inset - x : x > width - inset ? width - inset - x : 0;
    const dy = y < inset ? inset - y : y > height - inset ? height - inset - y : 0;
    if (dx || dy) { moved({ scale: view.scale, x: view.x + dx, y: view.y + dy }, true); props.onMove?.('view'); }
  }

  function focusOn(i: number, shown: boolean): void {
    const was = focus;
    focus = i;
    focusShown = shown;
    dirty = true;
    if (shown && i >= 0 && i !== was) props.onFocusNode?.(props.nodes[i]);
    if (shown && i >= 0) reveal(i);
    wake();
  }

  // The pointer: one finger or a held mouse button moves the map, two fingers zoom it, a press that did not move is a
  // press on what is under it. A mouse that only hovers pushes the nodes near it; a finger never hovers.
  const fingers = new Map<number, { x: number; y: number }>();
  let drag: { x: number; y: number; from: NodeMapView; moved: boolean; touch: boolean } | null = null;
  let pinch: { from: NodeMapView; start: { x: number; y: number; distance: number } } | null = null;
  const spot = (event: PointerEvent | WheelEvent) => { const box = stage.getBoundingClientRect(); return { x: event.clientX - box.left, y: event.clientY - box.top }; };
  const twoFingers = () => { const [a, b] = [...fingers.values()]; return pinchOf(a, b); };

  const onDown = (event: PointerEvent) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const at = spot(event);
    fingers.set(event.pointerId, at);
    try { stage.setPointerCapture(event.pointerId); } catch { /* a pointer that is already gone */ }
    if (fingers.size === 1) drag = { x: at.x, y: at.y, from: view, moved: false, touch: event.pointerType === 'touch' };
    else if (fingers.size === 2) { tween = null; pinch = { from: view, start: twoFingers() }; if (drag) drag.moved = true; }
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
        if (!drag.moved && Math.hypot(dx, dy) > (drag.touch ? NODE_MAP.dragStartTouch : NODE_MAP.dragStart)) { drag.moved = true; say('data-dragging', 'true'); props.onMove?.('view'); }
        if (drag.moved) moved({ scale: drag.from.scale, x: drag.from.x + dx, y: drag.from.y + dy });
      }
      return;
    }
    if (event.pointerType === 'touch') return;
    pointerAt = at;
    const over = nodeMapNearest(sx, sy, n, at.x, at.y, NODE_MAP.reach);
    if (over !== hover) { hover = over; dirty = true; say('data-over', over >= 0 ? 'true' : 'false'); }
    wake();
  };
  const onUp = (event: PointerEvent) => {
    if (!fingers.has(event.pointerId)) return;
    const at = spot(event);
    fingers.delete(event.pointerId);
    try { stage.releasePointerCapture(event.pointerId); } catch { /* already let go */ }
    if (fingers.size < 2) pinch = null;
    if (fingers.size === 1) {
      // One finger of two lifted: the other goes on moving the map from where it is.
      const [rest] = [...fingers.values()];
      drag = { x: rest.x, y: rest.y, from: view, moved: true, touch: true };
      return;
    }
    const was = drag;
    drag = null;
    say('data-dragging', 'false');
    if (!was || was.moved || event.type === 'pointercancel') return;
    const over = nodeMapNearest(sx, sy, n, at.x, at.y, was.touch ? NODE_MAP.reachTouch : NODE_MAP.reach);
    if (over >= 0) { focus = over; dirty = true; }
    props.onPress?.(over >= 0 ? layout.ids[over] : null, 'pointer');
    if (event.pointerType !== 'touch') pointerAt = at;
    wake();
  };
  const onLeave = (event: PointerEvent) => {
    if (fingers.has(event.pointerId)) return;
    pointerAt = null;
    if (hover !== -1) { hover = -1; dirty = true; say('data-over', 'false'); }
    wake();
  };
  const onWheel = (event: WheelEvent) => {
    const to = wheelScale(view.scale, event, !!props.wheelNeedsKey, limits());
    if (to === null) return;
    event.preventDefault();
    const at = spot(event);
    moved(nodeMapZoomAt(view, to, at.x, at.y, limits()));
    props.onMove?.('view');
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.target !== stage || event.metaKey || event.ctrlKey || event.altKey) return;
    const to = nodeMapMove(event.key, focusShown ? focus : -1, layout.x, layout.y, n, (width / 2 - view.x) / view.scale, (height / 2 - view.y) / view.scale);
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
      props.onPress?.(layout.ids[focus], 'key');
    } else if (action === 'in' || action === 'out') {
      event.preventDefault();
      api.zoom(action === 'in' ? 1 : -1);
    } else if (action === 'fit') {
      event.preventDefault();
      api.fit();
    } else props.onMove?.('leave');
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
    if (focus >= 0) { props.onFocusNode?.(props.nodes[focus]); reveal(focus); }
    wake();
  };
  /** Where the keyboard starts: the node it was last on, else the current one, else the one nearest the middle of what shows. */
  function start(): number {
    if (focus >= 0 && focus < n) return focus;
    if (!n) return -1;
    const current = props.nodes.findIndex((node) => node.current);
    return current >= 0 ? current : (nodeMapMove('ArrowRight', -1, layout.x, layout.y, n, (width / 2 - view.x) / view.scale, (height / 2 - view.y) / view.scale) as number);
  }
  const onBlur = () => {
    if (!focusShown) return;
    focusShown = false;
    dirty = true;
    props.onFocusNode?.(null);
    wake();
  };
  const again = () => { look(); wake(); };
  const seen = () => { wake(); };

  stage.addEventListener('pointerdown', onDown);
  stage.addEventListener('pointermove', onMove);
  stage.addEventListener('pointerup', onUp);
  stage.addEventListener('pointercancel', onUp);
  stage.addEventListener('pointerleave', onLeave);
  stage.addEventListener('wheel', onWheel, { passive: false });
  stage.addEventListener('keydown', onKey);
  stage.addEventListener('focus', onFocus);
  stage.addEventListener('blur', onBlur);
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
      props = next;
      build();
      if (styleChanged && fitted && width) { view = fitView(); fitScale = view.scale; }
      // A Panel is about to be placed beside its node: the anchor is on it before this returns.
      if (heldChanged && next.held) draw();
      wake();
    },
    fit(): void {
      const to = fitView();
      fitScale = to.scale;
      moved(to, true);
      fitted = true;
      props.onMove?.('view');
    },
    zoom(direction: 1 | -1): void {
      const from = tween ? tween.to : view;
      const about = focusShown && focus >= 0 ? { x: layout.x[focus] * from.scale + from.x, y: layout.y[focus] * from.scale + from.y } : { x: width / 2, y: height / 2 };
      moved(nodeMapZoomAt(from, nodeMapStepZoom(from.scale, direction, limits()), about.x, about.y, limits()), true);
      props.onMove?.('view');
    },
    refocus(): void {
      wanted = true;
      stage.focus();
      // Already there (the focus never left): the ring still shows.
      if (wanted) { wanted = false; focus = start(); focusShown = true; dirty = true; wake(); }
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
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerup', onUp);
      stage.removeEventListener('pointercancel', onUp);
      stage.removeEventListener('pointerleave', onLeave);
      stage.removeEventListener('wheel', onWheel);
      stage.removeEventListener('keydown', onKey);
      stage.removeEventListener('focus', onFocus);
      stage.removeEventListener('blur', onBlur);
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
