// COPIED by native/build.mjs from NURVUS's src/nodeMap.ts, as it is but its imports (./components/NodeMap/metrics.json -> ./nodeMapMetrics.json).
// Do not edit: change src/nodeMap.ts, then `npm run copy` in native/.
// NodeMap's rules, shared by the React and the Respawn NodeMap, and copied as they are into @nurvus/native
// (native/build.mjs). No React, no DOM, no clock and no random of its own here: the same nodes, links and seed give
// the same map, so it can be tested, and the same sums run in a browser and on a phone.
//
// Round two added what the map draws by zoom (levels), which nodes are drawn as one body (clusters), the swell, the
// ball a fresh map opens from, and the way back out (Escape). All of it is sums on numbers, as the rest.
//
// Three things live here. The layout: where each node goes (seeded start places, then a force layout whose pushes
// are found through a grid, a fixed number of passes at most, run a slice at a time). The motion: how far a node
// drifts from its place at a time, and how far the pointer moves it. And the map's own rules: Fit, a zoom about a
// point, which node a press or an arrow key means, and which nodes get their title drawn.
import metrics from './nodeMapMetrics.json';
import type { ImageView, ZoomLimits } from './imageViewer';

/** NodeMap's numbers (src/components/NodeMap/metrics.json, the one copy). */
export const NODE_MAP = {
  height: metrics.height,
  minHeight: metrics.minHeight,
  dot: metrics.dot,
  dotCurrent: metrics.dotCurrent,
  reach: metrics.reach,
  reachTouch: metrics.reachTouch,
  titleSize: metrics.titleSize,
  titleLine: metrics.titleLine,
  titleWeight: metrics.looks.titleWeight,
  titleGap: metrics.titleGap,
  titleMax: metrics.titleMax,
  cardPaddingX: metrics.cardPaddingX,
  cardPaddingY: metrics.cardPaddingY,
  cardRadius: metrics.cardRadius,
  borderWidth: metrics.borderWidth,
  lineWidth: metrics.lineWidth,
  dash: metrics.dash,
  dashGap: metrics.dashGap,
  ring: metrics.ring,
  ringOut: metrics.ringOut,
  fit: metrics.fit,
  fitPhone: metrics.fitPhone,
  controlsInset: metrics.controlsInset,
  controlsGap: metrics.controlsGap,
  panelWidth: metrics.panelWidth,
  panelGap: metrics.panelGap,
  radius: metrics.radius,
  spacing: metrics.layout.spacing,
  repel: metrics.layout.repel,
  gravity: metrics.layout.gravity,
  aspect: metrics.layout.aspect,
  aspectTall: metrics.layout.aspectTall,
  passes: metrics.layout.passes,
  slice: metrics.layout.slice,
  loaderAfter: metrics.layout.loaderAfter,
  titlesUpTo: metrics.titles.upTo,
  titlesOver: metrics.titles.over,
  titlesMany: metrics.titles.many,
  dotsUnder: metrics.titles.dotsUnder,
  zoomMin: metrics.zoom.min,
  zoomMax: metrics.zoom.max,
  zoomMaxMost: metrics.zoom.maxMost,
  zoomStep: metrics.zoom.step,
  easeMs: metrics.zoom.easeMs,
  pointerReach: metrics.pointer.reach,
  pointerPush: metrics.pointer.push,
  pointerEase: metrics.pointer.ease,
  tint: metrics.looks.tint,
  fadedAlpha: metrics.looks.fadedAlpha,
  dragStart: metrics.dragStart,
  dragStartTouch: metrics.dragStartTouch,
  dotMin: metrics.dotMin,
  dotMax: metrics.dotMax,
  dotLinks: metrics.looks.dotLinks,
  hover: metrics.hover,
  pressAlpha: metrics.looks.pressAlpha,
  levelTitles: metrics.levels.titles,
  levelCards: metrics.levels.cards,
  levelFull: metrics.levels.full,
  levelSlack: metrics.levels.slack,
  levelFadeMs: metrics.levels.fadeMs,
  levelMorphMs: metrics.levels.morphMs,
  tipDelayMs: metrics.tip.delayMs,
  clusterCell: metrics.clusters.cell,
  clusterSlack: metrics.clusters.slack,
  clusterBody: metrics.clusters.body,
  clusterGrow: metrics.clusters.grow,
  clusterBodyMax: metrics.clusters.bodyMax,
  clusterCountSize: metrics.clusters.countSize,
  clusterOpenMs: metrics.clusters.openMs,
  clusterFit: metrics.clusters.fit,
  clusterApart: metrics.clusters.apart,
  clusterPulseMs: metrics.clusters.pulseMs,
  clusterPulse: metrics.clusters.pulse,
  fitMax: metrics.zoom.fitMax,
  openMs: metrics.zoom.openMs,
  clusterMarkMs: metrics.clusters.markMs,
  wheelEase: metrics.zoom.wheelEase,
  slideEase: metrics.zoom.slideEase,
  slideStep: metrics.zoom.slideStep,
  zoomDouble: metrics.zoom.double,
  doubleMs: metrics.zoom.doubleMs,
  doubleReach: metrics.zoom.doubleReach,
  glideMs: metrics.zoom.glideMs,
  swellReach: metrics.swell.reach,
  swellPeriod: metrics.swell.period,
  swellLength: metrics.swell.length,
  unravelBall: metrics.unravel.ball,
  unravelBallMax: metrics.unravel.ballMax,
  unravelTurn: metrics.unravel.turn,
  unravelHold: metrics.unravel.hold,
  unravelStagger: metrics.unravel.stagger,
  unravelTravel: metrics.unravel.travel,
  fullWidth: metrics.fullWidth,
  fullMaxHeight: metrics.fullMaxHeight,
  fullRadius: metrics.fullRadius,
  fullMost: metrics.full.most,
  fullGap: metrics.full.gap,
  hintInset: metrics.hintInset,
  controlsPad: metrics.controlsPad,
  controlsRadius: metrics.controlsRadius,
  sliderWidth: metrics.sliderWidth,
  chipGap: metrics.chipGap,
  narrow: metrics.narrow,
  unravelShare: metrics.unravel.share,
  unravelDot: metrics.unravel.dot,
  unravelDotMax: metrics.unravel.dotMax,
  unravelDepth: metrics.unravel.depth,
  focusDim: metrics.focus.dim,
  focusOut: metrics.focus.out,
  glideSoftMs: metrics.glide.softMs,
  glideSpringMs: metrics.glide.springMs,
  glideMinMs: metrics.glide.minMs,
  glideMaxMs: metrics.glide.maxMs,
  focusFadeMs: metrics.focus.fadeMs,
  hintShowMs: metrics.hint.showMs,
  ringOutPicked: metrics.ringOutPicked,
  stepIcon: metrics.stepIcon,
  unravelReveal: metrics.unravel.reveal,
  unravelRevealEach: metrics.unravel.revealEach,
  unravelRevealFrom: metrics.unravel.revealFrom,
  unravelTurnFrom: metrics.unravel.turnFrom,
  unravelDots: metrics.unravel.dots as readonly number[],
  fitPads: metrics.fitPads as readonly number[],
  controlsInsets: metrics.controlsInsets as readonly number[],
  linkWidths: metrics.linkWidths as readonly number[],
  unravelByLinks: metrics.unravel.byLinks as { readonly from: number; readonly to: number },
  unravelCrowd: metrics.unravel.crowd,
  hintsAlign: metrics.hints.align as 'start' | 'end',
  controlsAlign: metrics.controls.align as 'end' | 'center',
  controlsTrail: metrics.controls.trail,
  handle: metrics.handle,
  handleOut: metrics.handleOut,
  handleInner: metrics.handleInner,
  handlePulse: metrics.handlePulse,
  handlePulseMs: metrics.handles.pulseMs,
  handleOverMs: metrics.handles.overMs,
  handlePress: metrics.looks.handlePress,
  handleOver: metrics.handleOver,
  handleReach: metrics.handleReach,
  linkReach: metrics.linkReach,
  linkReachTouch: metrics.linkReachTouch,
  linkGrow: metrics.linkGrow,
  linkGrowOver: metrics.linkGrowOver,
  linkRevealMs: metrics.links.revealMs,
  linkFadeMs: metrics.links.fadeMs,
  linkMost: metrics.links.most,
  glow: metrics.glow,
  glowOut: metrics.glowOut,
  glowAlpha: metrics.looks.glowAlpha,
  glowFadeMs: metrics.glowMs.fade,
  tipClear: metrics.tipClear,
  focusOutQuietMs: metrics.focus.outQuietMs,
  unlink: metrics.unlink,
  unlinkIcon: metrics.unlinkIcon,
  unlinkOverIcon: metrics.unlinkIcon * metrics.looks.unlinkGrow,
  titlePad: metrics.titlePad,
  linkMarchMs: metrics.links.marchMs,
  linkPullMs: metrics.links.pullMs,
  linkPullMost: metrics.links.pullMost,
} as const;

/**
 * How much a map moves, by name: `drift` and `pointer`, each from 0 (still) to 1. `pointer` is the default: nothing
 * moves by itself, and the nodes near the pointer ease away from it. `ocean` adds the slow swell. `still` moves nothing.
 */
export type NodeMapMotionName = 'still' | 'pointer' | 'ocean' | 'calm' | 'medium' | 'lively';
export const NODE_MAP_MOTION: Record<NodeMapMotionName, { drift: number; pointer: number }> = metrics.motion;

/** One thing on the map. */
export interface NodeMapNode {
  /** What onOpen gets, and what links and places name it by. Each node's own. */
  id: string;
  /** Its title, drawn under its dot or in its card. One wider than 160 is cut by the map. */
  title: string;
  /** A line about it, for the Panel a press opens ("3 linked"). */
  text?: string;
  /** Its colour, from the app: any colour CSS takes. A dot is drawn in it; a card is tinted with it. The theme's muted text colour if you leave it out. */
  color?: string;
  /** The one that is open or shown now: a ring in the text colour round it, and its title is always drawn. */
  current?: boolean;
  /** Drawn faded: its dot at half strength and its title in the muted colour. It still opens. */
  faded?: boolean;
  /** What a screen reader hears for it, in place of its title ("Trip ideas, 2 linked"). */
  label?: string;
}

/** A line between two nodes. */
export interface NodeMapLink {
  /** The id of the node it starts from. */
  from: string;
  /** The id of the node it goes to. */
  to: string;
  /** How it is drawn: solid if you leave it out. */
  style?: 'solid' | 'dashed';
}

/** A place on the map, in its own measure: px at 100%, the middle of a fresh map at 0, 0. */
/** Where a node is drawn in the window when it is opened: what a DOMRect holds, so a window can grow out of it. */
export interface NodeMapRect { x: number; y: number; width: number; height: number }
/** What `onOpen` is told beside the id: where the node is drawn (in the window, as getBoundingClientRect gives), and whether a press or a key opened it. */
export interface NodeMapOpening { rect: NodeMapRect; by: 'pointer' | 'key' }

export interface NodeMapPlace { x: number; y: number }
/** Places by node id: what `places` takes and `onPlacesChange` gives. */
export type NodeMapPlaces = Record<string, NodeMapPlace>;

/** Where the map is: its scale (1 is 100%), and how far it is moved (px, from the stage's top left). ImageViewer's view. */
export type NodeMapView = ImageView;

/** How far out and how close a map zooms: 10% to 400%. */
export const NODE_MAP_LIMITS: ZoomLimits = { min: metrics.zoom.min, max: metrics.zoom.max };

const TAU = Math.PI * 2;

/** A whole number from a word (FNV-1a), so a node's start place follows from its id and not from its row. */
export function nodeMapHash(text: string, seed: number = 0): number {
  let h = (2166136261 ^ seed) >>> 0;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/** A small seeded random (mulberry32): the same seed gives the same run of numbers in [0, 1). */
export function nodeMapRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface NodeMapLayoutOptions {
  /** Places already known (saved on this device): those nodes stay where they are, and only the others are placed. */
  places?: NodeMapPlaces | null;
  /** The seed of the start places: the same seed gives the same map. 1 if you leave it out. */
  seed?: number;
  /** The most passes the sums run. NODE_MAP.passes (300) if you leave it out; never more. */
  passes?: number;
  /** How long a link comes to rest, in the map's own measure. NODE_MAP.spacing (96) if you leave it out. */
  spacing?: number;
  /** How much further apart nodes stand across than down. NODE_MAP.aspect (1.5) if you leave it out; a map taller than wide gives NODE_MAP.aspectTall (1). */
  aspect?: number;
}

/** A layout under way: where every node is now, and the sums still to run. */
export interface NodeMapLayout {
  /** The nodes' ids, in the order given: `x[i]` and `y[i]` are where `ids[i]` is. */
  ids: string[];
  x: Float64Array;
  y: Float64Array;
  /** The links, as rows of the nodes: `from[k]` to `to[k]`. One that names a node that is not there, or joins a node to itself, is left out. */
  from: Int32Array;
  to: Int32Array;
  /** Which of the links given `from[k]` and `to[k]` came from (its style is there). */
  linkOf: Int32Array;
  /** How many links each node has. */
  degree: Int32Array;
  /** Which island each node is on: the row of the island's first node. Nodes with a path of links between them are one island. */
  island: Int32Array;
  /** How much further apart nodes stand across than down in this layout (NODE_MAP's layout.aspect, or the one given). */
  aspect: number;
  /** How many nodes had no place and are being placed. 0: nothing to settle. */
  placing: number;
  /** The passes run so far, and the most there will be. */
  pass: number;
  passes: number;
  /** True once every pass has run, or nothing moves any more. */
  done: boolean;
  /**
   * Runs passes until `budget` ms have gone (NODE_MAP.slice, 8, if you leave it out) or the layout is done, and at least
   * one. `clock` gives the time in ms (Date.now if you leave it out; a browser passes performance.now). Infinity runs
   * it to the end. Returns `done`.
   */
  step(budget?: number, clock?: () => number): boolean;
  /** Every node's place, by id. */
  places(): NodeMapPlaces;
}

/**
 * Lays nodes out. Nodes with a place in `places` keep it and do not move; the others start beside the placed nodes
 * they are linked to, or on a seeded disc, and are then settled by a force layout: linked nodes pull together to
 * `spacing`, all nodes push apart (found through a grid, so 2,000 nodes cost about as much a node as 50), and a slow
 * pull keeps the whole near its middle. Nothing runs until `step` is called, and `step` gives the page back after a
 * slice, so it needs no worker.
 */
export function nodeMapLayout(nodes: readonly { id: string }[], links: readonly { from: string; to: string }[] = [], options: NodeMapLayoutOptions = {}): NodeMapLayout {
  const n = nodes.length;
  const seed = options.seed === undefined || !Number.isFinite(options.seed) ? 1 : options.seed;
  const k = options.spacing && options.spacing > 0 ? options.spacing : metrics.layout.spacing;
  const aspect = options.aspect && options.aspect > 0 ? options.aspect : metrics.layout.aspect;
  const repel = metrics.layout.repel;
  const gravity = metrics.layout.gravity;
  const given = options.places || {};
  const ids = nodes.map((node) => node.id);
  const row = new Map<string, number>();
  ids.forEach((id, i) => { if (!row.has(id)) row.set(id, i); });

  // The links as rows, once each way round at most.
  const pairs: number[] = [];
  const origin: number[] = [];
  const seen = new Set<number>();
  links.forEach((link, at) => {
    const a = row.get(link.from);
    const b = row.get(link.to);
    if (a === undefined || b === undefined || a === b) return;
    const key = a < b ? a * n + b : b * n + a;
    if (seen.has(key)) return;
    seen.add(key);
    pairs.push(a, b);
    origin.push(at);
  });
  const count = origin.length;
  const from = new Int32Array(count);
  const to = new Int32Array(count);
  const degree = new Int32Array(n);
  for (let l = 0; l < count; l += 1) {
    from[l] = pairs[2 * l];
    to[l] = pairs[2 * l + 1];
    degree[from[l]] += 1;
    degree[to[l]] += 1;
  }

  // Which island each node is on: nodes with a path of links between them are one island.
  const island = new Int32Array(n);
  for (let i = 0; i < n; i += 1) island[i] = i;
  const root = (i: number): number => { let r = i; while (island[r] !== r) r = island[r]; while (island[i] !== r) { const up = island[i]; island[i] = r; i = up; } return r; };
  for (let l = 0; l < count; l += 1) { const a = root(from[l]); const b = root(to[l]); if (a !== b) island[a < b ? b : a] = a < b ? a : b; }
  for (let i = 0; i < n; i += 1) island[i] = root(i);
  const islands = metrics.layout.islands;
  // The nodes with no link at all are one loose group for the layout: they push each other as the nodes of one
  // island do and are drawn to the group's own middle, so they come to rest as one tidy group beside the islands.
  // Each an island of its own, they pushed each other as hard as whole islands do, and stood in a wide ring round
  // the linked nodes, which that ring pressed together. (`island` still says each is by itself: it takes no name.)
  const group = new Int32Array(n);
  let loose = 0;
  for (let i = 0; i < n; i += 1) { group[i] = degree[i] === 0 ? -1 : island[i]; if (degree[i] === 0) loose += 1; }
  const gather = loose > 1 && loose < n ? metrics.layout.loose : 0;

  // The sums are done in a measure where across is squeezed by `aspect` (u = x / aspect), so a plain round layout
  // comes out wider than tall: a title is wider than tall, and nodes side by side need more room than nodes stacked.
  const u = new Float64Array(n);
  const v = new Float64Array(n);
  const free = new Uint8Array(n);
  let placing = 0;
  let mu = 0;
  let mv = 0;
  let placed = 0;
  for (let i = 0; i < n; i += 1) {
    const p = given[ids[i]];
    if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) {
      u[i] = p.x / aspect;
      v[i] = p.y;
      mu += u[i];
      mv += v[i];
      placed += 1;
    } else {
      free[i] = 1;
      placing += 1;
    }
  }
  if (placed) { mu /= placed; mv /= placed; }
  if (placing) {
    // A new node's neighbours that have a place.
    const su = new Float64Array(n);
    const sv = new Float64Array(n);
    const sn = new Int32Array(n);
    for (let l = 0; l < count; l += 1) {
      const a = from[l];
      const b = to[l];
      if (free[a] && !free[b]) { su[a] += u[b]; sv[a] += v[b]; sn[a] += 1; }
      if (free[b] && !free[a]) { su[b] += u[a]; sv[b] += v[a]; sn[b] += 1; }
    }
    // A disc with room for every new node, round the middle of what is there.
    const disc = k * 0.6 * Math.sqrt(placing);
    for (let i = 0; i < n; i += 1) {
      if (!free[i]) continue;
      const rnd = nodeMapRandom(nodeMapHash(ids[i], seed));
      const turn = rnd() * TAU;
      if (sn[i]) {
        const r = k * (0.5 + 0.5 * rnd());
        u[i] = su[i] / sn[i] + r * Math.cos(turn);
        v[i] = sv[i] / sn[i] + r * Math.sin(turn);
      } else {
        const r = disc * Math.sqrt(rnd());
        u[i] = mu + r * Math.cos(turn);
        v[i] = mv + r * Math.sin(turn);
      }
    }
  }

  const x = new Float64Array(n);
  const y = new Float64Array(n);
  const out = () => { for (let i = 0; i < n; i += 1) { x[i] = u[i] * aspect; y[i] = v[i]; } };
  out();

  const most = Math.max(0, Math.min(metrics.layout.passes, options.passes === undefined ? metrics.layout.passes : Math.floor(options.passes)));
  const reach = 2.5 * k;
  const du = new Float64Array(n);
  const dv = new Float64Array(n);
  let next = new Int32Array(n);
  let head = new Int32Array(0);
  // A fresh map starts warm (a node may move two links' length in a pass); one new node among many starts cooler, so
  // it settles beside its neighbours and does not fly across the map.
  const warm = placing === n ? 2 * k : k;

  const layout: NodeMapLayout = {
    ids, x, y, from, to, linkOf: Int32Array.from(origin), degree, island, aspect, placing,
    pass: 0,
    passes: placing ? most : 0,
    done: !placing || most === 0,
    step(budget: number = metrics.layout.slice, clock: () => number = Date.now): boolean {
      if (layout.done) return true;
      const until = budget === Infinity ? Infinity : clock() + budget;
      do {
        onePass();
        layout.pass += 1;
        if (layout.pass >= layout.passes) layout.done = true;
      } while (!layout.done && (until === Infinity || clock() < until));
      out();
      return layout.done;
    },
    places(): NodeMapPlaces {
      const all: NodeMapPlaces = {};
      // Whole tenths of a px: what is saved stays short, and saving it and reading it back moves nothing that shows.
      for (let i = 0; i < n; i += 1) all[ids[i]] = { x: Math.round(x[i] * 10) / 10, y: Math.round(y[i] * 10) / 10 };
      return all;
    },
  };

  function onePass(): void {
    // The grid: every node in a square `reach` wide, so a node is only pushed by those in its square and the eight
    // round it. Places far apart (saved ones) make the squares bigger, never more of them than four a node.
    let minU = Infinity; let minV = Infinity; let maxU = -Infinity; let maxV = -Infinity;
    for (let i = 0; i < n; i += 1) {
      if (u[i] < minU) minU = u[i];
      if (u[i] > maxU) maxU = u[i];
      if (v[i] < minV) minV = v[i];
      if (v[i] > maxV) maxV = v[i];
    }
    let cell = reach;
    let cols = Math.floor((maxU - minU) / cell) + 1;
    let rows = Math.floor((maxV - minV) / cell) + 1;
    const cap = 4 * n + 64;
    if (cols * rows > cap) {
      cell *= Math.sqrt((cols * rows) / cap) * 1.01;
      cols = Math.floor((maxU - minU) / cell) + 1;
      rows = Math.floor((maxV - minV) / cell) + 1;
    }
    if (head.length < cols * rows) head = new Int32Array(cols * rows);
    head.fill(-1, 0, cols * rows);
    if (next.length < n) next = new Int32Array(n);
    for (let i = 0; i < n; i += 1) {
      const c = Math.floor((u[i] - minU) / cell) + cols * Math.floor((v[i] - minV) / cell);
      next[i] = head[c];
      head[c] = i;
    }
    const kk = k * k;
    const reach2 = reach * reach;
    du.fill(0, 0, n);
    dv.fill(0, 0, n);
    // Each pair once: a node with those after it in its own square, and with all in the four squares after its own
    // (beside it, and the three under it). What pushes one pushes the other back as hard, so half the sums do.
    for (let gv = 0; gv < rows; gv += 1) {
      for (let gu = 0; gu < cols; gu += 1) {
        for (let i = head[gu + cols * gv]; i >= 0; i = next[i]) {
          const ui = u[i];
          const vi = v[i];
          let fu = 0;
          let fv = 0;
          for (let side = 0; side < 5; side += 1) {
            let j: number;
            if (side === 0) j = next[i];
            else {
              const hu = side === 1 ? gu + 1 : gu + side - 3;
              const hv = side === 1 ? gv : gv + 1;
              if (hu < 0 || hu >= cols || hv >= rows) continue;
              j = head[hu + cols * hv];
            }
            for (; j >= 0; j = next[j]) {
              let a = ui - u[j];
              let b = vi - v[j];
              let d2 = a * a + b * b;
              if (d2 >= reach2) continue;
              if (d2 < 0.01) {
                // Two on one spot: apart along a line that follows from their rows, the same every time.
                const lo = i < j ? i : j;
                const hi = i < j ? j : i;
                const turn = ((lo * 73 + hi * 37) % 360) * (Math.PI / 180);
                a = Math.cos(turn) * (i < j ? 1 : -1);
                b = Math.sin(turn) * (i < j ? 1 : -1);
                d2 = 1;
              }
              // k² / d apart, at the strength metrics.json gives (layout.repel), fading to nothing at the reach, so a
              // node leaving a square is not let go with a jolt.
              // Nodes of two islands push each other harder (layout.islands), so groups with no link between them stand apart.
              const push = (kk / d2) * (1 - d2 / reach2) * repel * (group[i] === group[j] ? 1 : islands);
              fu += a * push;
              fv += b * push;
              du[j] -= a * push;
              dv[j] -= b * push;
            }
          }
          du[i] += fu;
          dv[i] += fv;
        }
      }
    }
    // A slow pull to the middle of what is placed (layout.gravity), so parts with no link between them stay one map
    // and a big map stays compact enough to be read at Fit.
    for (let i = 0; i < n; i += 1) {
      du[i] -= (u[i] - mu) * gravity;
      dv[i] -= (v[i] - mv) * gravity;
    }
    // The nodes with no link are drawn to the middle of their own group (layout.loose times a link's pull), so they stay one group.
    if (gather > 0) {
      let lu = 0;
      let lv = 0;
      for (let i = 0; i < n; i += 1) if (group[i] === -1) { lu += u[i]; lv += v[i]; }
      lu /= loose;
      lv /= loose;
      for (let i = 0; i < n; i += 1) {
        if (group[i] !== -1 || !free[i]) continue;
        const au = u[i] - lu;
        const av = v[i] - lv;
        const pull = (Math.sqrt(au * au + av * av) / k) * gather;
        du[i] -= au * pull;
        dv[i] -= av * pull;
      }
    }
    // Linked nodes pull together: d² / k, which is the push's k² / d when they are `spacing` apart.
    for (let l = 0; l < count; l += 1) {
      const a = from[l];
      const b = to[l];
      if (!free[a] && !free[b]) continue;
      const au = u[a] - u[b];
      const av = v[a] - v[b];
      const d = Math.sqrt(au * au + av * av);
      if (d < 0.01) continue;
      const pull = d / k;
      if (free[a]) { du[a] -= au * pull; dv[a] -= av * pull; }
      if (free[b]) { du[b] += au * pull; dv[b] += av * pull; }
    }
    // Each moves by what pushes it, never further than the pass allows: less each pass, so it comes to rest.
    const left = 1 - layout.pass / layout.passes;
    const limit = warm * left * left + 0.01 * k;
    let moved = 0;
    for (let i = 0; i < n; i += 1) {
      if (!free[i]) continue;
      const d = Math.sqrt(du[i] * du[i] + dv[i] * dv[i]);
      if (d === 0) continue;
      const step = d > limit ? limit / d : 1;
      u[i] += du[i] * step;
      v[i] += dv[i] * step;
      if (d * step > moved) moved = d * step;
    }
    // Nothing moved a hundredth of a link: it is at rest, and the passes left are not run.
    if (moved < 0.01 * k && layout.pass > 8) layout.done = true;
  }

  return layout;
}

/** A layout run to its end in one go: for a test, or a map small enough (NodeMap runs it in slices). */
export function nodeMapSettle(layout: NodeMapLayout): NodeMapLayout {
  layout.step(Infinity);
  return layout;
}

/**
 * How far the pointer moves a node, in px on the screen: away from it, most half way out (NODE_MAP.pointerPush, 24,
 * at `strength` 1; the default, 0.5, is 12), easing to nothing at NODE_MAP.pointerReach (120) and to nothing under
 * the pointer itself, so the node being pointed at holds still to be pressed. `strength` is the `pointer` prop, 0 to
 * 1; under 0 the nodes lean towards the pointer. (x, y) is the node and (px, py) the pointer, both on the screen.
 */
export function nodeMapPush(x: number, y: number, px: number, py: number, strength: number): NodeMapPlace {
  const s = Number.isFinite(strength) ? Math.min(1, Math.max(-1, strength)) : 0;
  if (s === 0) return { x: 0, y: 0 };
  const a = x - px;
  const b = y - py;
  const d = Math.sqrt(a * a + b * b);
  if (d >= metrics.pointer.reach || d < 0.001) return { x: 0, y: 0 };
  const t = d / metrics.pointer.reach;
  // 0 at the pointer, 1 half way out, 0 at the reach, with no corner at either end.
  const bump = Math.sin(Math.PI * t);
  const far = metrics.pointer.push * s * bump * bump;
  return { x: (a / d) * far, y: (b / d) * far };
}

/** How far towards `to` a value that follows it has come after `ms`: all the way in about three times `ease` (NODE_MAP.pointerEase, 180). */
export function nodeMapFollow(from: number, to: number, ms: number, ease: number = metrics.pointer.ease): number {
  if (!(ms > 0)) return from;
  return to + (from - to) * Math.exp(-ms / ease);
}

/**
 * How far everything the map floats over its drawing (the key hints, the bar, the Loader, the wheel's hint) is from
 * the map's edge, in px: `given` (an app's `controlsInset`: 8, 16 or 24 are the ones on the spacing scale), or
 * NODE_MAP.controlsInset (8) when it is left out or is not a number of 0 or more.
 */
export const nodeMapControlsInset = (given?: number | null): number => (typeof given === 'number' && Number.isFinite(given) && given >= 0 ? given : metrics.controlsInset);

/**
 * How wide a link is drawn, in px: `given` (an app's `linkWidth`: 1, 1.5 and 2 are NODE_MAP.linkWidths), held between
 * 0.5 and 4, or NODE_MAP.lineWidth (1) when it is left out or is not a number over 0.
 */
export function nodeMapLinkWidth(given?: number | null): number {
  if (!(typeof given === 'number' && Number.isFinite(given) && given > 0)) return metrics.lineWidth;
  return Math.min(4, Math.max(0.5, given));
}

/** What Fit keeps round what is drawn: 16 at every width (NODE_MAP.fit). */
export const nodeMapPad = (width: number): number => (width < 640 ? metrics.fitPhone : metrics.fit);

/**
 * What Fit keeps between the outermost thing drawn and the map's edge, in px: `given` (an app's `fitPadding`: 16, 32,
 * 48 or 64 are the ones on the spacing scale), or NODE_MAP.fit (16) when it is left out or is not a number of 0 or
 * more. Never more than a quarter of the map's shorter side, so a small map keeps at least half of itself to draw in.
 */
export function nodeMapFitPad(given?: number | null, width: number = 0, height: number = 0): number {
  const pad = typeof given === 'number' && Number.isFinite(given) && given >= 0 ? given : metrics.fit;
  const short = Math.min(width, height);
  return short > 0 ? Math.min(pad, short / 4) : pad;
}

/** What an app may give as `fitPadding`: one number for every side, or a number a side. */
export type NodeMapFitPadding = number | { top?: number; right?: number; bottom?: number; left?: number };
/**
 * What Fit keeps at each side of the map, from an app's `fitPadding`. A number: that much at every side
 * (nodeMapFitPad). A number a side: for a map with the app's own controls laid over one edge (a row of buttons at
 * its top, a bar at its foot), so the drawing stays clear of them without every side being padded; a side left out,
 * or not a number of 0 or more, keeps NODE_MAP.fit (16). A side is never more than a quarter of the map along it
 * (top and bottom: its height; left and right: its width), so two opposite sides leave at least half to draw in.
 */
export function nodeMapFitPads(given?: NodeMapFitPadding | null, width: number = 0, height: number = 0): NodeMapInsets {
  if (given === null || given === undefined || typeof given !== 'object') { const pad = nodeMapFitPad(given, width, height); return { left: pad, right: pad, top: pad, bottom: pad }; }
  const side = (value: number | undefined, along: number) => {
    const pad = typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : metrics.fit;
    return along > 0 ? Math.min(pad, along / 4) : pad;
  };
  return { left: side(given.left, width), right: side(given.right, width), top: side(given.top, height), bottom: side(given.bottom, height) };
}

/**
 * The middle of the room Fit uses: the map's box less what `fitPadding` keeps at each side (nodeMapFitPads). Where
 * the map brings a node it opens, so a node is at the middle of what shows and not under an app's own controls laid
 * over an edge. With the same padding at every side it is the box's own middle.
 */
export function nodeMapMiddle(width: number, height: number, given?: NodeMapFitPadding | null): { x: number; y: number } {
  const keep = nodeMapFitPads(given, width, height);
  return { x: (keep.left + width - keep.right) / 2, y: (keep.top + height - keep.bottom) / 2 };
}

/** The room a node takes round its middle, in px on the screen: its dot and its title under it, or its card. */
export function nodeMapRoom(card: boolean = false): { left: number; right: number; top: number; bottom: number } {
  if (card) {
    const tall = metrics.titleLine + 2 * metrics.cardPaddingY;
    return { left: metrics.titleMax / 2, right: metrics.titleMax / 2, top: tall / 2, bottom: tall / 2 };
  }
  const r = metrics.dotCurrent / 2 + metrics.ringOut + metrics.ring;
  return { left: metrics.titleMax / 4, right: metrics.titleMax / 4, top: r, bottom: metrics.dot / 2 + metrics.titleGap + metrics.titleLine };
}

/**
 * The view that shows every node: as close as fits the stage with `pad` round the nodes and the room each takes
 * (`room`), never closer than `most` (NODE_MAP.fitMax, 200%), in the middle. No nodes: 100% with 0, 0 in the middle.
 */
export function nodeMapFit(
  x: ArrayLike<number>, y: ArrayLike<number>, count: number, width: number, height: number,
  pad: number = nodeMapPad(width), room: { left: number; right: number; top: number; bottom: number } = nodeMapRoom(), most: number = metrics.zoom.fitMax,
): NodeMapView {
  if (!(count > 0) || !(width > 0) || !(height > 0)) return { scale: 1, x: width / 2 || 0, y: height / 2 || 0 };
  let minX = Infinity; let minY = Infinity; let maxX = -Infinity; let maxY = -Infinity;
  for (let i = 0; i < count; i += 1) {
    if (x[i] < minX) minX = x[i];
    if (x[i] > maxX) maxX = x[i];
    if (y[i] < minY) minY = y[i];
    if (y[i] > maxY) maxY = y[i];
  }
  const w = Math.max(1, width - 2 * pad - room.left - room.right);
  const h = Math.max(1, height - 2 * pad - room.top - room.bottom);
  const spanX = maxX - minX;
  const spanY = maxY - minY;
  // Fit is always in reach: a map too big for 10% is still shown whole.
  const top = most > 0 && Number.isFinite(most) ? most : metrics.zoom.fitMax;
  const scale = Math.min(top, spanX > 0 ? w / spanX : top, spanY > 0 ? h / spanY : top);
  return {
    scale,
    x: pad + room.left + (w - spanX * scale) / 2 - minX * scale,
    y: pad + room.top + (h - spanY * scale) / 2 - minY * scale,
  };
}

/**
 * Fit for a map drawn as `style`: "dot" and "card" keep the room of their look; "auto" takes a dot's room, and a
 * small card's when that brings the map close enough to be drawn as small cards (NODE_MAP.levelCards), so the cards at
 * the edge are not cut.
 */
export function nodeMapFitFor(
  x: ArrayLike<number>, y: ArrayLike<number>, count: number, width: number, height: number, style: 'auto' | 'dot' | 'card' = 'auto', most: number = metrics.zoom.fitMax,
): NodeMapView {
  const pad = nodeMapPad(width);
  const first = nodeMapFit(x, y, count, width, height, pad, nodeMapRoom(style === 'card'), most);
  if (style !== 'auto' || first.scale < metrics.levels.cards) return first;
  return nodeMapFit(x, y, count, width, height, pad, nodeMapRoom(true), most);
}

/** What thing `index` takes round its middle when the map is at `scale`, in px on the screen: left, right, top, bottom. */
export type NodeMapExtent = (index: number, scale: number) => readonly [number, number, number, number];
/** What to keep clear at each edge of the stage, in px. */
export interface NodeMapInsets { left: number; right: number; top: number; bottom: number }

/** The box of everything drawn at `scale`, with the map's 0, 0 at the stage's 0, 0: each thing's middle and what it takes round it. */
export function nodeMapBounds(x: ArrayLike<number>, y: ArrayLike<number>, count: number, scale: number, extent: NodeMapExtent): NodeMapInsets {
  let left = Infinity; let right = -Infinity; let top = Infinity; let bottom = -Infinity;
  for (let i = 0; i < count; i += 1) {
    const e = extent(i, scale);
    const px = x[i] * scale;
    const py = y[i] * scale;
    if (px - e[0] < left) left = px - e[0];
    if (px + e[1] > right) right = px + e[1];
    if (py - e[2] < top) top = py - e[2];
    if (py + e[3] > bottom) bottom = py + e[3];
  }
  return { left, right, top, bottom };
}

/**
 * The view that shows everything with exactly `edge` (NODE_MAP.fit, 16) between the outermost thing drawn and the
 * stage's edge on the axis that binds, and in the middle on the other: as close as that allows, never closer than
 * `most` (NODE_MAP.fitMax, 200%). `extent` says what each thing takes round its middle at a scale (a dot, its title
 * under it, a card), since those keep their size on the screen while the map zooms. `edge` can be one number or one
 * for each side (the side the controls are on keeps more). Nothing to show: 100% with 0, 0 in the middle.
 */
export function nodeMapFitTight(
  x: ArrayLike<number>, y: ArrayLike<number>, count: number, width: number, height: number, extent: NodeMapExtent,
  most: number = metrics.zoom.fitMax, edge: number | NodeMapInsets = metrics.fit,
): NodeMapView {
  if (!(count > 0) || !(width > 0) || !(height > 0)) return { scale: 1, x: width / 2 || 0, y: height / 2 || 0 };
  const keep = typeof edge === 'number' ? { left: edge, right: edge, top: edge, bottom: edge } : edge;
  const w = Math.max(1, width - keep.left - keep.right);
  const h = Math.max(1, height - keep.top - keep.bottom);
  const top = most > 0 && Number.isFinite(most) ? most : metrics.zoom.fitMax;
  const fits = (scale: number) => { const b = nodeMapBounds(x, y, count, scale, extent); return b.right - b.left <= w + 0.001 && b.bottom - b.top <= h + 0.001; };
  let scale = top;
  if (!fits(top)) {
    // Between a scale so small that only what the things take themselves is left, and the cap: 40 halvings find it to a hair.
    let low = 0.0001;
    let high = top;
    for (let pass = 0; pass < 40; pass += 1) {
      const mid = (low + high) / 2;
      if (fits(mid)) low = mid; else high = mid;
    }
    scale = low;
  }
  const box = nodeMapBounds(x, y, count, scale, extent);
  return {
    scale,
    x: keep.left + (w - (box.right - box.left)) / 2 - box.left,
    y: keep.top + (h - (box.bottom - box.top)) / 2 - box.top,
  };
}

/**
 * The zoom slider's ends and step for a map with these limits: tenths of a doubling, as ImageViewer's slider, in steps
 * of NODE_MAP.slideStep (0.25 of one), fine enough that a drag has a place for every px of its track.
 */
export function nodeMapSliderRange(limits: ZoomLimits = NODE_MAP_LIMITS): { min: number; max: number; step: number } {
  return { min: Math.floor(Math.log2(limits.min) * 10), max: Math.ceil(Math.log2(limits.max) * 10), step: metrics.zoom.slideStep };
}
/** Where the slider is for a zoom: the nearest of its places. */
export function nodeMapSliderAt(scale: number, limits: ZoomLimits = NODE_MAP_LIMITS): number {
  const range = nodeMapSliderRange(limits);
  if (!(scale > limits.min)) return range.min;
  if (scale >= limits.max) return range.max;
  return Math.min(range.max, Math.max(range.min, Math.round((Math.log2(scale) * 10) / range.step) * range.step));
}
/** The zoom at a place on the slider; its ends are the limits exactly. */
export function nodeMapSliderScale(value: number, limits: ZoomLimits = NODE_MAP_LIMITS): number {
  const range = nodeMapSliderRange(limits);
  if (value <= range.min) return limits.min;
  if (value >= range.max) return limits.max;
  return Math.min(limits.max, Math.max(limits.min, 2 ** (value / 10)));
}
/** A zoom as it is read: "84%". */
export const nodeMapPercent = (scale: number): string => `${Math.round((scale > 0 ? scale : 0) * 100)}%`;

/** How the view glides when the map itself moves it (to a pressed node, into a body, into an island and back). */
export type NodeMapGlide = 'out' | 'soft' | 'spring' | 'distance';

/** A cubic-bezier curve as CSS has it: how far along (0 to 1) at time `t` (0 to 1). */
export function nodeMapBezier(x1: number, y1: number, x2: number, y2: number, t: number): number {
  if (!(t > 0)) return 0;
  if (t >= 1) return 1;
  const at = (a: number, b: number, u: number) => 3 * (1 - u) * (1 - u) * u * a + 3 * (1 - u) * u * u * b + u * u * u;
  let low = 0;
  let high = 1;
  for (let pass = 0; pass < 30; pass += 1) { const mid = (low + high) / 2; if (at(x1, x2, mid) < t) low = mid; else high = mid; }
  return at(y1, y2, (low + high) / 2);
}

/**
 * How far a glide is at time `t` (0 to 1). "out": CSS ease-out, quick off the mark (as it comes). "soft" and
 * "distance": an ease in and out, cubic-bezier(0.45, 0, 0.15, 1), which starts gently and lands gently. "spring": a
 * critically damped spring, which never overshoots and lands softest of all.
 */
export function nodeMapEase(kind: NodeMapGlide | undefined, t: number): number {
  if (!(t > 0)) return 0;
  if (t >= 1) return 1;
  if (kind === 'soft' || kind === 'distance') { const [a, b, c, d] = metrics.glide.soft; return nodeMapBezier(a, b, c, d, t); }
  if (kind === 'spring') { const w = metrics.glide.spring; return (1 - (1 + w * t) * Math.exp(-w * t)) / (1 - (1 + w) * Math.exp(-w)); }
  return nodeMapBezier(0, 0, 0.58, 1, t);
}

/**
 * How long a glide from one view to another takes, in ms. "out": `base`, what the move itself asks for. "soft": 420.
 * "spring": 520. "distance": by how far the middle of the view goes on the screen and how much it zooms (a doubling
 * counts as half the stage's shorter side), 240 for a short hop to 600 for the longest.
 */
export function nodeMapGlideMs(kind: NodeMapGlide | undefined, from: NodeMapView, to: NodeMapView, width: number, height: number, base: number): number {
  if (kind === 'soft') return metrics.glide.softMs;
  if (kind === 'spring') return metrics.glide.springMs;
  if (kind !== 'distance') return base;
  const scale = Math.max(from.scale, to.scale);
  const far = Math.hypot(((width / 2 - to.x) / to.scale - (width / 2 - from.x) / from.scale) * scale, ((height / 2 - to.y) / to.scale - (height / 2 - from.y) / from.scale) * scale);
  const zoom = Math.abs(Math.log2(to.scale / from.scale)) * (Math.min(width, height) / 2);
  return Math.round(Math.min(metrics.glide.maxMs, Math.max(metrics.glide.minMs, metrics.glide.minMs + metrics.glide.perPx * (far + zoom))));
}

/**
 * The view `k` of the way (0 to 1) from one to another, on one path: the zoom goes by ratio (each step the same
 * times closer) and the spot in the map's middle goes with it, so it never zooms first and moves after.
 */
export function nodeMapGlideView(from: NodeMapView, to: NodeMapView, k: number, width: number, height: number): NodeMapView {
  if (k <= 0) return from;
  if (k >= 1) return to;
  const scale = from.scale * (to.scale / from.scale) ** k;
  // How far the zoom itself has gone, as the eye sees it; the same as k when there is no zoom.
  const gone = Math.abs(to.scale - from.scale) < 1e-9 ? k : (scale - from.scale) / (to.scale - from.scale);
  const fx = (width / 2 - from.x) / from.scale;
  const fy = (height / 2 - from.y) / from.scale;
  const tx = (width / 2 - to.x) / to.scale;
  const ty = (height / 2 - to.y) / to.scale;
  // The middle moves most while the map is far out, where a move is short on the screen: early when zooming in, late when zooming out.
  const m = Math.min(1, Math.max(0, 2 * k - gone));
  return { scale, x: width / 2 - (fx + (tx - fx) * m) * scale, y: height / 2 - (fy + (ty - fy) * m) * scale };
}

/** How far a node travelling from the ball has become what it lands as (a small card): a dot for the first half of its way, then it grows into it, at rest at both ends. */
export function nodeMapMorph(p: number): number {
  const t = Math.min(1, Math.max(0, (p - 0.5) / 0.5));
  return t * t * (3 - 2 * t);
}

/** Which depth the nodes shown are: "global" (every node), "island" (one whole island), or "node" (less than an island: a node and what it links to). */
export function nodeMapDepth(links: readonly { from: string; to: string }[], focus?: readonly string[] | null): 'global' | 'island' | 'node' {
  if (!focus || !focus.length) return 'global';
  const island = nodeMapIsland(links, focus[0]);
  const shown = new Set(focus);
  return island.length === shown.size && island.every((id) => shown.has(id)) ? 'island' : 'node';
}

/**
 * What the nodes shown are, for a breadcrumb: the depth, a name for it (an island's from its hub, the node with the
 * most links, and how many it holds: "Kitchen plan + 8"; a node's own title), and, a step back from a node and what
 * it links to, its island's ids and name (null when the island is all there is to go back to, or is what is shown).
 */
export function nodeMapWhere(
  nodes: readonly NodeMapNode[], links: readonly { from: string; to: string }[], focus: readonly string[] | null | undefined,
  label?: (hub: NodeMapNode, count: number) => string,
  loose?: string | null,
): { depth: 'global' | 'island' | 'node'; name: string; island: string[] | null; islandName: string } {
  const depth = nodeMapDepth(links, focus);
  if (depth === 'global' || !focus) return { depth: 'global', name: '', island: null, islandName: '' };
  // The nodes with no link, all of them and nothing else, under the name the app gives that group (`looseLabel`).
  if (loose && focus.length > 1) {
    const all = nodeMapLoose(nodes, links);
    const shown = new Set(focus);
    if (all.length === shown.size && all.every((id) => shown.has(id))) return { depth: 'island', name: loose, island: null, islandName: '' };
  }
  const by = new Map(nodes.map((node) => [node.id, node] as const));
  const count = new Map<string, number>();
  links.forEach((link) => { if (link.from === link.to) return; count.set(link.from, (count.get(link.from) || 0) + 1); count.set(link.to, (count.get(link.to) || 0) + 1); });
  const named = (ids: readonly string[]) => {
    const there = ids.filter((id) => by.has(id));
    if (!there.length) return '';
    const hub = there.reduce((most, id) => ((count.get(id) || 0) > (count.get(most) || 0) ? id : most), there[0]);
    const node = by.get(hub) as NodeMapNode;
    return there.length < 2 ? node.title : label ? label(node, there.length) : `${node.title} + ${there.length - 1}`;
  };
  if (depth === 'island') return { depth, name: named(focus), island: null, islandName: '' };
  const island = nodeMapIsland(links, focus[0]).filter((id) => by.has(id));
  const first = by.get(focus[0]);
  const wider = island.length > focus.length && island.length < nodes.length;
  return { depth, name: first ? first.title : '', island: wider ? island : null, islandName: wider ? named(island) : '' };
}

/** Where the keyboard has landed, for what a screen reader is told: see nodeMapSaid. */
export interface NodeMapSaidAt {
  /** What the keys are on: the node's label or title, or a body's count as the app words it ("12 notes"). */
  title: string;
  /** Its island's name ("Kitchen plan + 8"), while every island is shown and it is in one of two nodes or more; else null. */
  island: string | null;
  /** How many nodes that island holds (0 with no island). */
  count: number;
  /** How many nodes the body it is in holds (1: itself). */
  together: number;
  /** True when the keyboard has just come to the map (Tab), false when an arrow moved it on. */
  first: boolean;
  /** What Enter does there: "open" opens the node; "island" shows only its island; "both" shows its island and opens it; "body" takes a body apart. */
  enter: 'open' | 'island' | 'both' | 'body';
}

/**
 * What a screen reader hears when the keyboard lands on a node: its title, and the island it is in while every island
 * is shown ("Cabinets, in Kitchen plan + 8"). When the keyboard has just come to the map it also says what Enter does
 * there, once, so it is not repeated at every arrow ("Cabinets, in Kitchen plan + 8. Enter shows only its group").
 * English: an app in another language gives its own (`keysOnLabel`).
 */
export function nodeMapSaid(at: NodeMapSaidAt): string {
  const what = at.island ? `${at.title}, in ${at.island}` : at.title;
  if (!at.first) return what;
  const enter = at.enter === 'body' ? 'Enter shows them apart' : at.enter === 'island' ? 'Enter shows only its group' : at.enter === 'both' ? 'Enter shows only its group and opens it' : 'Enter opens it';
  return `${what}. ${enter}`;
}

/** The ids of every node with a path of links to `id`, itself first: its island. A node with no link is an island of one. */
export function nodeMapIsland(links: readonly { from: string; to: string }[], id: string): string[] {
  const next = new Map<string, string[]>();
  links.forEach((link) => {
    if (link.from === link.to) return;
    (next.get(link.from) || next.set(link.from, []).get(link.from)!).push(link.to);
    (next.get(link.to) || next.set(link.to, []).get(link.to)!).push(link.from);
  });
  const seen = new Set<string>([id]);
  const out = [id];
  for (let at = 0; at < out.length; at += 1) (next.get(out[at]) || []).forEach((other) => { if (!seen.has(other)) { seen.add(other); out.push(other); } });
  return out;
}

/** The ids of the nodes with no link at all, in the order given: the loose group, which `looseLabel` names. */
export function nodeMapLoose(nodes: readonly { id: string }[], links: readonly { from: string; to: string }[]): string[] {
  const there = new Set(nodes.map((node) => node.id));
  const linked = new Set<string>();
  links.forEach((link) => { if (link.from !== link.to && there.has(link.from) && there.has(link.to)) { linked.add(link.from); linked.add(link.to); } });
  return nodes.filter((node) => !linked.has(node.id)).map((node) => node.id);
}

/** `id` and the ids of the nodes linked straight to it, itself first. */
export function nodeMapNeighbours(links: readonly { from: string; to: string }[], id: string): string[] {
  const out = [id];
  const seen = new Set<string>(out);
  links.forEach((link) => {
    const other = link.from === id ? link.to : link.to === id ? link.from : null;
    if (other !== null && !seen.has(other)) { seen.add(other); out.push(other); }
  });
  return out;
}

/**
 * Every island of two nodes or more, the biggest first: its nodes' rows, and its hub (the node with the most links;
 * of two alike, the first). For the names the map can show over its islands.
 */
export function nodeMapIslands(island: ArrayLike<number>, degree: ArrayLike<number>, count: number): { rows: number[]; hub: number }[] {
  const by = new Map<number, number[]>();
  for (let i = 0; i < count; i += 1) (by.get(island[i]) || by.set(island[i], []).get(island[i])!).push(i);
  const out: { rows: number[]; hub: number }[] = [];
  by.forEach((rows) => {
    if (rows.length < 2) return;
    let hub = rows[0];
    rows.forEach((i) => { if (degree[i] > degree[hub]) hub = i; });
    out.push({ rows, hub });
  });
  return out.sort((a, b) => b.rows.length - a.rows.length || a.rows[0] - b.rows[0]);
}

/**
 * The closest a map zooms: `given` (an app's `maxZoom`), from 1 (100%) to NODE_MAP.zoomMaxMost (8, 800%), or
 * NODE_MAP.zoomMax (4, 400%) when it is left out or is not a number over 0.
 */
export function nodeMapMaxZoom(given?: number | null): number {
  if (!(typeof given === 'number' && Number.isFinite(given) && given > 0)) return metrics.zoom.max;
  return Math.min(metrics.zoom.maxMost, Math.max(1, given));
}

/** The zoom's limits for a map whose Fit is `fit`: 10% to `max` (400%, or the app's `maxZoom`: nodeMapMaxZoom), widened to take Fit in. */
export function nodeMapLimits(fit: number = 1, max: number = metrics.zoom.max): ZoomLimits {
  return { min: Math.min(metrics.zoom.min, fit > 0 ? fit : metrics.zoom.min), max };
}

/** Zoom to `scale`, keeping the point (px, py) of the stage where it is: the spot under the pointer stays under it. */
export function nodeMapZoomAt(view: NodeMapView, scale: number, px: number, py: number, limits: ZoomLimits = NODE_MAP_LIMITS): NodeMapView {
  const to = Math.min(Math.max(scale, limits.min), limits.max);
  const k = to / view.scale;
  return { scale: to, x: px - (px - view.x) * k, y: py - (py - view.y) * k };
}

/** The scale a + or − (a key or a button) goes to: 1.5 times closer (1) or further (-1), within the limits. */
export function nodeMapStepZoom(scale: number, direction: 1 | -1, limits: ZoomLimits = NODE_MAP_LIMITS): number {
  const to = direction > 0 ? scale * metrics.zoom.step : scale / metrics.zoom.step;
  return Math.min(Math.max(to, limits.min), limits.max);
}

/**
 * The view two fingers ask for: `from` is the view when the second finger landed and `start` the fingers then (their
 * middle and how far apart, imageViewer's pinchOf); `now` the fingers now. The point that was under their middle
 * stays under it.
 */
export function nodeMapPinch(
  from: NodeMapView, start: { x: number; y: number; distance: number }, now: { x: number; y: number; distance: number }, limits: ZoomLimits = NODE_MAP_LIMITS,
): NodeMapView {
  const asked = start.distance > 0 && now.distance > 0 ? from.scale * (now.distance / start.distance) : from.scale;
  const to = Math.min(Math.max(asked, limits.min), limits.max);
  const k = to / from.scale;
  return { scale: to, x: now.x - (start.x - from.x) * k, y: now.y - (start.y - from.y) * k };
}

/**
 * The node a press at (px, py) of the stage means: the nearest whose middle is within `reach` px on the screen
 * (NODE_MAP.reach, 12, with a mouse; reachTouch, 22, under a finger, so a dot is a 44 target). -1 for none. `sx` and
 * `sy` are the nodes on the screen, as drawn.
 */
export function nodeMapNearest(sx: ArrayLike<number>, sy: ArrayLike<number>, count: number, px: number, py: number, reach: number = metrics.reach, skip?: ArrayLike<number> | null): number {
  let best = -1;
  let least = reach * reach;
  for (let i = 0; i < count; i += 1) {
    if (skip && skip[i]) continue;
    const a = sx[i] - px;
    const b = sy[i] - py;
    const d2 = a * a + b * b;
    if (d2 <= least) { least = d2; best = i; }
  }
  return best;
}

/** What a key on the map does that is not a move: open the focused node, zoom, fit, or let go. null: the page's key. */
export type NodeMapAction = 'open' | 'in' | 'out' | 'fit' | 'leave';
export function nodeMapKey(key: string): NodeMapAction | null {
  if (key === 'Enter' || key === ' ') return 'open';
  if (key === '+' || key === '=') return 'in';
  if (key === '-' || key === '_') return 'out';
  if (key === '0') return 'fit';
  if (key === 'Escape') return 'leave';
  return null;
}

/**
 * Where an arrow key moves the focus from the node at `at`: the nearest node that way. A node counts as "that way"
 * when it is further along the arrow than it is off to the side (within 45° of it), and the nearest is the one with
 * the least distance, with what it is off to the side counted twice, so → goes along a row before it jumps to another.
 * From no node (`at` -1) any arrow goes to the node nearest (cx, cy), the middle of what shows. null for any other
 * key; `at` where there is no node that way. `x` and `y` are the nodes' places (or the screen's: only the directions
 * matter).
 */
export function nodeMapMove(key: string, at: number, x: ArrayLike<number>, y: ArrayLike<number>, count: number, cx: number = 0, cy: number = 0): number | null {
  const way = key === 'ArrowRight' ? [1, 0] : key === 'ArrowLeft' ? [-1, 0] : key === 'ArrowDown' ? [0, 1] : key === 'ArrowUp' ? [0, -1] : null;
  if (!way) return null;
  if (count < 1) return -1;
  if (at < 0 || at >= count) {
    let best = 0;
    let least = Infinity;
    for (let i = 0; i < count; i += 1) {
      const d = (x[i] - cx) * (x[i] - cx) + (y[i] - cy) * (y[i] - cy);
      if (d < least) { least = d; best = i; }
    }
    return best;
  }
  let best = at;
  let least = Infinity;
  for (let i = 0; i < count; i += 1) {
    if (i === at) continue;
    const a = x[i] - x[at];
    const b = y[i] - y[at];
    const along = a * way[0] + b * way[1];
    const aside = Math.abs(a * way[1] - b * way[0]);
    if (along <= 0 || aside > along) continue;
    const score = along + 2 * aside;
    if (score < least) { least = score; best = i; }
  }
  return best;
}

/** How many titles a map of `count` nodes draws at the most: every one up to 60 nodes, 60 up to 500, 40 over that. */
export function nodeMapTitleCap(count: number): number {
  if (count <= metrics.titles.upTo) return Math.max(0, count);
  return count > metrics.titles.over ? metrics.titles.many : metrics.titles.upTo;
}

/**
 * The order nodes are given a title in when not all can have one: the current one first, then by how many links
 * each has (a node many lead to is a landmark), then as given. Rows of the nodes.
 */
export function nodeMapTitleOrder(degree: ArrayLike<number>, count: number, current: (index: number) => boolean = () => false): number[] {
  const order = Array.from({ length: count }, (_, i) => i);
  order.sort((a, b) => (Number(current(b)) - Number(current(a))) || (degree[b] - degree[a]) || (a - b));
  return order;
}

/**
 * Which nodes get their title drawn: of those on the stage, in `order`, up to `cap`, and on a map of more than 60
 * nodes none at all zoomed out under NODE_MAP.dotsUnder (50%), where they would lie over one another. A title that would lie over one already taken is
 * left out (its dot is still drawn), so what is drawn can be read. `sx` and `sy` are the nodes on the screen;
 * `width(i)` is how wide a node's title is. Returns the rows, in the order taken.
 */
export function nodeMapTitles(
  order: readonly number[], sx: ArrayLike<number>, sy: ArrayLike<number>, scale: number, stageWidth: number, stageHeight: number,
  cap: number, width: (index: number) => number, card: boolean = false,
): number[] {
  // A small map (up to titles.upTo nodes) says every title at any zoom: there are few enough to read.
  if ((scale < metrics.titles.dotsUnder && order.length > metrics.titles.upTo) || cap < 1) return [];
  const taken: number[] = [];
  const boxes: number[] = [];
  const tall = card ? metrics.titleLine + 2 * metrics.cardPaddingY : metrics.titleLine;
  const down = card ? -tall / 2 : metrics.dot / 2 + metrics.titleGap;
  for (let o = 0; o < order.length && taken.length < cap; o += 1) {
    const i = order[o];
    if (sx[i] < -metrics.titleMax || sx[i] > stageWidth + metrics.titleMax || sy[i] < -tall * 2 || sy[i] > stageHeight + tall * 2) continue;
    const w = width(i) + (card ? 2 * metrics.cardPaddingX : 0);
    const left = sx[i] - w / 2;
    const top = sy[i] + down;
    let clear = true;
    for (let b = 0; b < boxes.length; b += 4) {
      if (left < boxes[b + 2] + 4 && left + w + 4 > boxes[b] && top < boxes[b + 3] + 2 && top + tall + 2 > boxes[b + 1]) { clear = false; break; }
    }
    if (!clear) continue;
    boxes.push(left, top, left + w, top + tall);
    taken.push(i);
  }
  return taken;
}

/** A number of links as nodes and links know it: how many links touch each node id. For "2 linked" on a Panel. */
export function nodeMapDegrees(nodes: readonly { id: string }[], links: readonly { from: string; to: string }[]): Record<string, number> {
  const out: Record<string, number> = {};
  nodes.forEach((node) => { out[node.id] = 0; });
  const seen = new Set<string>();
  links.forEach((link) => {
    if (link.from === link.to || !(link.from in out) || !(link.to in out)) return;
    const key = link.from < link.to ? `${link.from}\u0000${link.to}` : `${link.to}\u0000${link.from}`;
    if (seen.has(key)) return;
    seen.add(key);
    out[link.from] += 1;
    out[link.to] += 1;
  });
  return out;
}

/**
 * The swell (the drift): how far the node whose place is (x, y), in the map's own
 * measure, is from it at `seconds`, in px on the screen. One slow wave passes through the whole map and a smaller,
 * slower one crosses it, and a node goes round as a float on water does; its place on the wave follows from where it
 * is, so nodes side by side move together and no node wobbles by itself. `strength` is the `drift` prop: at 1 a node
 * goes NODE_MAP.swellReach (16) from its place at the most; ocean (0.5) is 8. A wave takes 24 s to pass.
 */
export function nodeMapSwell(x: number, y: number, seconds: number, strength: number): NodeMapPlace {
  const s = Number.isFinite(strength) ? Math.min(1, Math.max(0, strength)) : 0;
  if (s === 0) return { x: 0, y: 0 };
  const sw = metrics.swell;
  const turn = (sw.turn * Math.PI) / 180;
  // The first wave runs across; the second at `turn` to it.
  const a = (TAU * x) / sw.length - (TAU * seconds) / sw.period;
  const b = (TAU * (x * Math.cos(turn) + y * Math.sin(turn))) / (sw.length * sw.slower) - (TAU * seconds) / (sw.period * sw.slower) + 1.3;
  const reach = (sw.reach * s) / (1 + sw.second);
  return {
    x: reach * (Math.cos(a) + sw.second * Math.cos(turn) * Math.cos(b)),
    y: reach * (Math.sin(a) + sw.second * Math.sin(b)),
  };
}

/**
 * How a dot grows with its links (sizeByLinks): `from` across with no link, `to` across at `links` links or more,
 * and between them by the links' root ("root": the first links count for most, as a round's area does) or evenly
 * ("line"). What is left out is NODE_MAP's: 4 to 24 at 16 links, by the root.
 */
export interface NodeMapDotSizes {
  from?: number;
  to?: number;
  links?: number;
  curve?: 'root' | 'line';
}

/**
 * How wide a node's dot is. As it comes (`by` left out or true) it grows with its links, 4 across with none to 24 at
 * 16 or more, so a node many lead to is a bigger round; `by` may be the sizes to use instead; false: every dot is 8.
 */
export function nodeMapDotSize(links: number, by: boolean | NodeMapDotSizes | null = true): number {
  if (by === false || by === null) return metrics.dot;
  const given = by === true ? {} : by;
  const pick = (value: number | undefined, or: number, least: number) => (typeof value === 'number' && Number.isFinite(value) && value >= least ? value : or);
  const from = pick(given.from, metrics.dotMin, 2);
  const to = Math.max(from, pick(given.to, metrics.dotMax, 2));
  const most = pick(given.links, metrics.looks.dotLinks, 1);
  const part = Math.min(Math.max(links > 0 ? links : 0, 0), most) / most;
  return from + (to - from) * (given.curve === 'line' ? part : Math.sqrt(part));
}

/**
 * What a map draws at a zoom, as a level: 0 dots, 1 dots with their titles, 2 small cards, 3 the app's own full cards
 * (only when `full`, that is when the app gives renderNode). `was` is the level it is at now: a level is left only
 * NODE_MAP.levelSlack (8%) under the zoom it begins at, so a zoom that rests on a line does not flicker between two.
 */
export type NodeMapLevel = 0 | 1 | 2 | 3;
export function nodeMapLevel(scale: number, was: number = -1, full: boolean = false): NodeMapLevel {
  const lines = [metrics.levels.titles, metrics.levels.cards, metrics.levels.full];
  let level = 0;
  for (let i = 0; i < lines.length; i += 1) {
    if (i === 2 && !full) break;
    const line = was > i ? lines[i] * (1 - metrics.levels.slack) : lines[i];
    if (scale >= line) level = i + 1; else break;
  }
  return level as NodeMapLevel;
}

/**
 * Where Escape goes from a zoom: one level back out. From the full cards to the small cards (150%), from there to
 * 100%, and from anything closer than Fit to Fit. null at Fit or further out: there is nothing to step out of, and
 * the key is the page's. `fit` is the scale Fit shows the map at.
 */
export function nodeMapStepOut(scale: number, fit: number): number | null {
  const near = (a: number, b: number) => Math.abs(a - b) < 0.005;
  if (scale >= metrics.levels.full * (1 - metrics.levels.slack) && !near(scale, metrics.levels.cards)) return Math.max(fit, metrics.levels.cards);
  if (scale > 1 && !near(scale, 1) && fit < 1) return 1;
  if (scale > fit && !near(scale, fit)) return fit;
  return null;
}

/**
 * Which grid the clusters are found on at a zoom: a whole number, 0 at 100%, one more each time the zoom doubles. `was`
 * is the grid in use: it is kept until the zoom is NODE_MAP.clusterSlack (0.1 of a doubling) past the middle between two,
 * so the bodies do not come and go while a zoom rests there.
 */
export function nodeMapClusterStep(scale: number, was?: number): number {
  const at = Math.log2(scale > 0 ? scale : 1);
  if (was !== undefined && Number.isFinite(was) && Math.abs(at - was) < 0.5 + metrics.clusters.slack) return was;
  return Math.round(at) || 0;
}

/** How wide a square of grid `step` is, in the map's own measure: NODE_MAP.clusterCell (24) at 100%, half that each step in. */
export const nodeMapClusterCell = (step: number): number => metrics.clusters.cell / 2 ** step;

/** Clusters: which nodes are drawn as one body. */
export interface NodeMapClusters {
  /** How many bodies there are: a node by itself is a body of one. */
  count: number;
  /** The body each node is in: `of[i]` for the node at row i. */
  of: Int32Array;
  /** Where each body is, in the map's own measure: the middle of its nodes. */
  x: Float64Array;
  y: Float64Array;
  /** How many nodes each body holds. */
  size: Int32Array;
  /** The first node of each body, in the order given: the one a key lands on. */
  lead: Int32Array;
}

/**
 * Finds the clusters: nodes in the same square of a grid `cell` wide (the map's own measure, squares from 0, 0) are
 * one body, at the middle of its nodes. The grid is the map's, not the screen's: moving the map changes nothing, and
 * because each step in halves the squares (nodeMapClusterCell), every body at one step lies whole inside one body of
 * the step before: zooming in only opens bodies, and zooming out only joins them. `order` is the rows in the order
 * that picks each body's lead (the title order); as given if you leave it out. A `cell` of 0 or less: every node is
 * its own body.
 */
export function nodeMapClusters(x: ArrayLike<number>, y: ArrayLike<number>, count: number, cell: number, order?: readonly number[]): NodeMapClusters {
  const of = new Int32Array(count);
  const cx: number[] = [];
  const cy: number[] = [];
  const size: number[] = [];
  const lead: number[] = [];
  const squares = new Map<number, number>();
  for (let o = 0; o < count; o += 1) {
    const i = order ? order[o] : o;
    let body = -1;
    if (cell > 0) {
      // Two whole numbers as one key: squares up to 2^20 each way of the middle, far past any map that is drawn.
      const key = (Math.floor(x[i] / cell) + 1048576) * 2097152 + (Math.floor(y[i] / cell) + 1048576);
      const had = squares.get(key);
      if (had === undefined) squares.set(key, cx.length); else body = had;
    }
    if (body < 0) {
      body = cx.length;
      cx.push(0); cy.push(0); size.push(0); lead.push(i);
    }
    of[i] = body;
    cx[body] += x[i];
    cy[body] += y[i];
    size[body] += 1;
  }
  for (let b = 0; b < cx.length; b += 1) {
    cx[b] /= size[b];
    cy[b] /= size[b];
  }
  return { count: cx.length, of, x: Float64Array.from(cx), y: Float64Array.from(cy), size: Int32Array.from(size), lead: Int32Array.from(lead) };
}

/** How wide a body of `size` nodes is drawn: 16 for 2, growing with the root of its count, 28 at the most. */
export function nodeMapClusterSize(size: number): number {
  if (!(size > 1)) return metrics.dot;
  return Math.min(metrics.clusters.bodyMax, metrics.clusters.body + metrics.clusters.grow * (Math.sqrt(size) - Math.SQRT2) * 2);
}

/** What a body's number says: its count, and "999+" past that, so it stays inside the body. */
export const nodeMapClusterCount = (size: number): string => (size > 999 ? '999+' : String(size));

/**
 * The view a pressed body opens to. The map zooms about the body where it is ("place"): its nodes come apart under
 * the pointer and nothing else jumps, and the view moves only as far as it takes to have them all NODE_MAP.clusterFit
 * (48) inside the stage. Or ("middle") its nodes are brought to the middle of the stage. Either way the zoom is the
 * least that makes them worth looking at, so what is round them stays in view. That is: far enough that they are nodes of
 * their own (the first grid, from `step`, the one in use, on which no two of them share a square, and that grid in
 * use: nodeMapClusterStep), and that the two nearest are `apart` (NODE_MAP.clusterApart, 16) from each other on the
 * screen, which stops short of the full cards; but no further than shows them all with NODE_MAP.clusterFit (48) round
 * them. So a body comes apart whole in one press, however many it holds. `steps` "double" opens it one grid at a time
 * instead: about twice the zoom, to the smaller bodies inside it, and a press on one of those goes on. Never further
 * out than now, and never past the limits (nodes on one spot stay one body).
 */
export function nodeMapOpenCluster(
  x: ArrayLike<number>, y: ArrayLike<number>, rows: readonly number[], view: NodeMapView, width: number, height: number, limits: ZoomLimits = NODE_MAP_LIMITS,
  step: number = nodeMapClusterStep(view.scale), about: 'place' | 'middle' = 'place', steps: 'whole' | 'double' = 'whole',
): NodeMapView {
  const apart = metrics.clusters.apart;
  if (!rows.length) return view;
  let minX = Infinity; let minY = Infinity; let maxX = -Infinity; let maxY = -Infinity;
  rows.forEach((i) => {
    if (x[i] < minX) minX = x[i];
    if (x[i] > maxX) maxX = x[i];
    if (y[i] < minY) minY = y[i];
    if (y[i] > maxY) maxY = y[i];
  });
  // The first grid on which every one of them has a square to itself, and the zoom at which the map uses that grid.
  const last = Math.ceil(Math.log2(limits.max)) + 1;
  let split = step + 1;
  for (; steps === 'whole' && split < last; split += 1) {
    const cell = nodeMapClusterCell(split);
    const seen = new Set<number>();
    let shared = false;
    for (let r = 0; r < rows.length && !shared; r += 1) {
      const key = (Math.floor(x[rows[r]] / cell) + 1048576) * 2097152 + (Math.floor(y[rows[r]] / cell) + 1048576);
      if (seen.has(key)) shared = true; else seen.add(key);
    }
    if (!shared) break;
  }
  // A little past where the grid changes (0.02 of a doubling), so the sum's last digit cannot leave it on the old one.
  const alone = 2 ** (split - 0.5 + metrics.clusters.slack + 0.02);
  // The two nearest, in the map's own measure (a body of very many: its first 64 are enough to say).
  let nearest = Infinity;
  const some = Math.min(rows.length, 64);
  for (let a = 0; a < some; a += 1) {
    for (let b = a + 1; b < some; b += 1) {
      const d = Math.hypot(x[rows[a]] - x[rows[b]], y[rows[a]] - y[rows[b]]);
      if (d < nearest) nearest = d;
    }
  }
  const short = metrics.levels.full * (1 - metrics.levels.slack) * 0.99;
  // One grid at a time ("double"): the zoom at which the next grid is in use and no closer, whatever is still together.
  const clear = steps === 'whole' && apart > 0 && nearest > 0.001 && Number.isFinite(nearest) ? Math.min(apart / nearest, short) : 0;
  // All of them on the stage, with room round them.
  const whole = Math.min(Math.max(1, width - 2 * metrics.clusters.fit) / Math.max(maxX - minX, 0.001), Math.max(1, height - 2 * metrics.clusters.fit) / Math.max(maxY - minY, 0.001));
  const scale = Math.min(limits.max, Math.max(limits.min, view.scale, Math.min(whole, Math.max(alone, clear))));
  const midX = (minX + maxX) / 2;
  const midY = (minY + maxY) / 2;
  if (about === 'middle') return { scale, x: width / 2 - midX * scale, y: height / 2 - midY * scale };
  // Where their middle is on the stage now is where it stays, moved only to bring all of them inside the stage (to
  // its middle, on a stage too small for the room round them).
  const within = (at: number, half: number, size: number) => {
    const inset = metrics.clusters.fit + half;
    return size < 2 * inset ? size / 2 : Math.min(size - inset, Math.max(inset, at));
  };
  const atX = within(midX * view.scale + view.x, ((maxX - minX) / 2) * scale, width);
  const atY = within(midY * view.scale + view.y, ((maxY - minY) / 2) * scale, height);
  return { scale, x: atX - midX * scale, y: atY - midY * scale };
}

/**
 * How wide the ball a map opens from is, in px on the screen: `share` of the stage's shorter side (a third, if you
 * leave it out), never under 96 and never nearer the stage's edge than 16. With no stage size: 96.
 */
export function nodeMapBallSize(count: number, width: number = 0, height: number = 0, share: number = metrics.unravel.share): number {
  const short = Math.min(width, height);
  if (!(short > 0) || !(count > 0)) return metrics.unravel.ball;
  const part = Number.isFinite(share) && share > 0 ? Math.min(1, share) : metrics.unravel.share;
  return Math.max(Math.min(metrics.unravel.ball, short), Math.min(short - 2 * metrics.fit, short * part));
}

/**
 * How wide a dot is drawn while it is on the ball: 0.4 of the way to its neighbour on a ball `size` across holding
 * `count` (so a few nodes are big dots and many are small ones, and either way it reads as a ball), 32 at the most.
 * The map never draws it under the dot's own size. With `fixed` (an app's `unravel.dot`: 16, 24 or 32 are the ones on
 * the spacing scale) every dot on the ball is that wide whatever the count and the dot's own size, never wider than
 * half the ball.
 */
export function nodeMapBallDot(count: number, size: number, fixed?: number | null): number {
  if (typeof fixed === 'number' && Number.isFinite(fixed) && fixed > 0) return size > 0 ? Math.min(fixed, size / 2) : fixed;
  const apart = (size / 2) * Math.sqrt((4 * Math.PI) / Math.max(1, count));
  return Math.min(metrics.unravel.dotMax, metrics.unravel.dot * apart);
}

/**
 * The ball's dots sized by their links (an app's `unravel.dot` as sizes): `from` across with no link, `to` across at
 * `links` links or more. `links` left out: the most links any node on the map has, so the most linked node is always
 * `to` across.
 */
export interface NodeMapBallDots {
  from: number;
  to: number;
  links?: number;
}

/**
 * How wide a node's dot is on the ball when the ball's dots go by their links: `by.from` (4) with none to `by.to` (64)
 * at `by.links` links, or at `most` (the most links any node on this map has) when `by.links` is left out, by the
 * links' root: nodeMapDotSize's own sum, so a dot on the ball and a dot on the map grow alike. Never wider than half
 * the ball (`size`, when given). A `to` over a quarter of the ball's width (NODE_MAP.unravelCrowd) crowds it.
 */
export function nodeMapBallDotBy(links: number, by: NodeMapBallDots, most: number = 0, size: number = 0): number {
  const pick = (value: number | undefined, or: number) => (typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : or);
  const from = pick(by.from, metrics.unravel.byLinks.from);
  const to = Math.max(from, pick(by.to, metrics.unravel.byLinks.to));
  const at = typeof by.links === 'number' && Number.isFinite(by.links) && by.links >= 1 ? by.links : Math.max(1, most);
  const part = Math.min(Math.max(links > 0 ? links : 0, 0), at) / at;
  const wide = from + (to - from) * Math.sqrt(part);
  return size > 0 ? Math.min(wide, size / 2) : wide;
}

/**
 * Where node `index` of `count` is on the ball at `seconds`: evenly round a sphere, along one line that winds from
 * its top to its bottom (so the nodes can leave along it, as a thread unwinds), turning once in NODE_MAP.unravelTurn
 * (6 s). x and y are from the ball's middle in units of its radius (-1 to 1); z is how near it is, -1 at the back to
 * 1 at the front.
 */
export function nodeMapBall(index: number, count: number, seconds: number = 0): { x: number; y: number; z: number } {
  const n = Math.max(1, count);
  const down = 1 - (2 * (index + 0.5)) / n;
  const out = Math.sqrt(Math.max(0, 1 - down * down));
  // The golden angle from one to the next: no two over each other, however many there are.
  const round = index * 2.399963229728653 + (TAU * seconds) / metrics.unravel.turn;
  return { x: out * Math.cos(round), y: down, z: out * Math.sin(round) };
}

/**
 * The ball: its timing in ms (over how long its dots come in as it turns, how long it then goes on turning, over how long the nodes
 * leave it one after another, how long each travels), and its look. `when`: "fresh" (if left out) plays it only for a
 * map that places every node itself; "always" plays it each time the map is shown, saved places or not (the nodes
 * travel to their saved places). `size`: its width as a share of the map's shorter side (a third if left out).
 * `turn`: it turns while it sits (on if left out). `depth`: the dots at its back are smaller and paler (on if left
 * out). `dot`: how wide every dot on the ball is, in px (16, 24 or 32 keep to the spacing scale), or `{ from, to,
 * links }`, a dot by its node's links (nodeMapBallDotBy: 4 to 64 shows which nodes the others lead to); left out, a
 * dot is 0.4 of the way to its neighbour, 32 at the most. `reveal`: 0 shows the ball whole at once.
 */
export interface NodeMapUnravelTiming {
  reveal?: number;
  hold?: number;
  stagger?: number;
  travel?: number;
  when?: 'fresh' | 'always';
  size?: number;
  turn?: boolean;
  depth?: boolean;
  dot?: number | NodeMapBallDots;
}

/** The ball's look in use: what is given ("always" alone is `{ when: 'always' }`), and NODE_MAP's for the rest. */
export function nodeMapUnravelLook(given?: NodeMapUnravelTiming | boolean | 'always' | null): { when: 'fresh' | 'always'; size: number; turn: boolean; depth: boolean; dot: number | null; dots: NodeMapBallDots | null } {
  const own: NodeMapUnravelTiming = given === 'always' ? { when: 'always' } : given && typeof given === 'object' ? given : {};
  const size = typeof own.size === 'number' && Number.isFinite(own.size) && own.size > 0 ? Math.min(1, own.size) : metrics.unravel.share;
  const dot = typeof own.dot === 'number' && Number.isFinite(own.dot) && own.dot > 0 ? own.dot : null;
  // Sizes by links: both ends must be numbers over 0, or the dots are as if nothing was given.
  const ends = own.dot && typeof own.dot === 'object' ? own.dot : null;
  const dots = ends && [ends.from, ends.to].every((end) => typeof end === 'number' && Number.isFinite(end) && end > 0) ? ends : null;
  return { when: own.when === 'always' ? 'always' : 'fresh', size, turn: own.turn !== false, depth: own.depth !== false, dot, dots };
}

/** The timing in use: what is given, and NODE_MAP's for the rest (500, 1,500, 600 and 900). */
export function nodeMapUnravelTiming(given?: NodeMapUnravelTiming | boolean | 'always' | null): { reveal: number; hold: number; stagger: number; travel: number } {
  const u = metrics.unravel;
  const own = given && typeof given === 'object' ? given : {};
  const pick = (value: number | undefined, or: number) => (typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : or);
  return { reveal: pick(own.reveal, u.reveal), hold: pick(own.hold, u.hold), stagger: pick(own.stagger, u.stagger), travel: Math.max(1, pick(own.travel, u.travel)) };
}

/** How long the ball is there before every node is in its place, in ms, from when it is first shown: 3,500 (its dots come in as it turns, it goes on turning, the nodes leave in turn, the last one travels). */
export const nodeMapUnravelMs = (timing?: NodeMapUnravelTiming | boolean | 'always' | null): number => { const t = nodeMapUnravelTiming(timing); return t.reveal + t.hold + t.stagger + t.travel; };

/**
 * How far the dot of node `index` of `count` has come in on the ball, `ms` after the ball was first shown: 0 not
 * there yet, 1 whole. The dots come in one after another along the ball's line, from its top to its bottom, the last
 * one whole when the reveal (NODE_MAP.unravelReveal, 500 ms) is over; each takes NODE_MAP.unravelRevealEach (0.4) of
 * that time and slows into its place (an ease out). The ball turns meanwhile (nodeMapBallTurned). A reveal of 0: every
 * dot is whole at once.
 */
export function nodeMapReveal(index: number, count: number, ms: number, timing?: NodeMapUnravelTiming | boolean | 'always' | null): number {
  const reveal = nodeMapUnravelTiming(timing).reveal;
  if (!(reveal > 0)) return 1;
  const each = reveal * metrics.unravel.revealEach;
  const from = count > 1 ? (index / (count - 1)) * (reveal - each) : 0;
  const t = (ms - from) / each;
  if (!(t > 0)) return 0;
  if (t >= 1) return 1;
  return 1 - (1 - t) ** 3;
}

/** How big a dot is drawn as it comes in on the ball, as a share of its size there: from NODE_MAP.unravelRevealFrom (0.4) to whole, with `shown` (nodeMapReveal). */
export const nodeMapRevealSize = (shown: number): number => metrics.unravel.revealFrom + (1 - metrics.unravel.revealFrom) * Math.min(1, Math.max(0, shown));

/**
 * How long the ball has turned, in ms, `ms` after it was first shown: with the clock from NODE_MAP.unravelTurnFrom (0),
 * so it is already turning while its dots come in and the two are one motion, not a reveal, a stop and then a turn.
 */
export const nodeMapBallTurned = (ms: number, _timing?: NodeMapUnravelTiming | boolean | 'always' | null): number => Math.max(0, ms - metrics.unravel.turnFrom);

/**
 * How far node `index` of `count` has come from the ball to its place, `ms` after the ball was first shown: 0 on the
 * ball, 1 in its place. The ball's dots come in over NODE_MAP.unravelReveal (500 ms), the ball turning as they do, and
 * it goes on turning for NODE_MAP.unravelHold (1,500 ms); then the nodes leave in their order along
 * its line, the last NODE_MAP.unravelStagger (600 ms) after the first, and each travels for NODE_MAP.unravelTravel
 * (900 ms). It starts and ends at rest and its speed changes without a step (the fifth-power ease, 6t⁵ − 15t⁴ + 10t³),
 * so a node neither jumps off the ball nor snaps into its place.
 */
export function nodeMapUnravel(index: number, count: number, ms: number, timing?: NodeMapUnravelTiming | boolean | 'always' | null): number {
  const u = nodeMapUnravelTiming(timing);
  const from = u.reveal + u.hold + (count > 1 ? (index / (count - 1)) * u.stagger : 0);
  const t = (ms - from) / u.travel;
  if (!(t > 0)) return 0;
  if (t >= 1) return 1;
  return t * t * t * (t * (t * 6 - 15) + 10);
}

/** A box on the stage, by its middle: for nodeMapApart. */
export interface NodeMapBox { x: number; y: number; w: number; h: number }

/**
 * Which boxes can be shown whole without one lying over another: taken in the order given (so put first what must
 * show: the active card, then those already shown, then the nearest the middle), each kept only when it is `gap`
 * clear of every one kept before it, `most` at the most. Returns their places in `boxes`. The full cards use it:
 * a card with no room stays a small card.
 */
export function nodeMapApart(boxes: readonly NodeMapBox[], most: number = metrics.full.most, gap: number = metrics.full.gap): number[] {
  const kept: number[] = [];
  for (let b = 0; b < boxes.length && kept.length < most; b += 1) {
    const box = boxes[b];
    let clear = true;
    for (let k = 0; k < kept.length && clear; k += 1) {
      const other = boxes[kept[k]];
      if (Math.abs(box.x - other.x) < (box.w + other.w) / 2 + gap && Math.abs(box.y - other.y) < (box.h + other.h) / 2 + gap) clear = false;
    }
    if (clear) kept.push(b);
  }
  return kept;
}

/** One key hint: the keys, as key caps, and what they do. */
export interface NodeMapHint { keys: string[]; label: string }
/** What a map with these props answers to, for its row of key hints (`hints`): what a drag does, what selects, what zooms, and the keys. In English: an app in another language gives its own list. */
export function nodeMapHints(options: { dragSelect?: false | 'shift' | 'drag'; wheelNeedsKey?: boolean; linkHandles?: boolean; unlink?: boolean } = {}): NodeMapHint[] {
  const out: NodeMapHint[] = [];
  if (options.dragSelect === 'drag') { out.push({ keys: ['Drag'], label: 'Select' }); out.push({ keys: ['Space', 'Drag'], label: 'Move' }); }
  else { out.push({ keys: ['Drag'], label: 'Move' }); if (options.dragSelect === 'shift') out.push({ keys: ['Shift', 'Drag'], label: 'Select' }); }
  if (options.dragSelect) out.push({ keys: ['Shift', 'Click'], label: 'Add or Remove' });
  out.push({ keys: options.wheelNeedsKey ? ['Alt', 'Scroll'] : ['Scroll'], label: 'Zoom' });
  out.push({ keys: ['Arrows'], label: 'Next' });
  out.push({ keys: ['Enter'], label: 'Open' });
  // Links made and taken away by hand: the keys that do it, only on a map that has them.
  if (options.linkHandles) out.push({ keys: ['L'], label: 'Link' });
  if (options.unlink) { out.push({ keys: ['Shift', 'L'], label: 'Choose Link' }); out.push({ keys: ['Del'], label: 'Remove Link' }); }
  out.push({ keys: ['Esc'], label: 'Back' });
  return out;
}

// Links made and taken away by hand (`linkHandles`, `onLink`, `onUnlink`). The map never changes `links` itself: it
// says what the person asked for, and the app answers with new links. A drag is never the only way: L starts a link
// from the node the keys are on, the arrow keys choose the other node, Enter links them and Escape cancels; Shift L
// chooses one of that node's links, again for the next, and Delete or Backspace asks for it to be removed.

/** A link handle: the side of its node it is on, and its middle. */
export interface NodeMapHandle { side: 'left' | 'right' | 'top' | 'bottom'; x: number; y: number }
/**
 * The link handles of a node whose middle is at (x, y) and whose edges are `halfW` and `halfH` from it (a dot: its
 * radius both ways): one at the middle of each side, its own middle NODE_MAP.handleOut (0) out from the edge: on the
 * edge itself, half on the node and half off, so it reads as a part of the node. `sides` 2: left and right only, for
 * a dot, whose title is under it; 4: every side, for a card.
 */
export function nodeMapHandles(x: number, y: number, halfW: number, halfH: number, sides: 2 | 4 = 4): NodeMapHandle[] {
  const out = metrics.handleOut;
  const list: NodeMapHandle[] = [{ side: 'left', x: x - halfW - out, y }, { side: 'right', x: x + halfW + out, y }];
  if (sides === 4) list.push({ side: 'top', x, y: y - halfH - out }, { side: 'bottom', x, y: y + halfH + out });
  return list;
}
/** The handle a press at (px, py) means: the nearest whose middle is within `reach` (NODE_MAP.handleReach, 12: a 24 target, whatever is drawn). Its place in `handles`, or -1. */
export function nodeMapHandleAt(handles: readonly { x: number; y: number }[], px: number, py: number, reach: number = metrics.handleReach): number {
  let best = -1;
  let least = reach * reach;
  handles.forEach((handle, at) => {
    const d2 = (handle.x - px) ** 2 + (handle.y - py) ** 2;
    if (d2 <= least) { least = d2; best = at; }
  });
  return best;
}
/**
 * The handle a press at (px, py) means on a node whose handles lie on its edge: the nearest within `reach` (12) of
 * its middle where the press is off the node, and only within `inner` (NODE_MAP.handleInner, 6: what is drawn under
 * the pointer) where the press is on the node itself, so a press on the node near its edge is still the node's. The
 * node's middle is (x, y), its edges `halfW` and `halfH` from it; `round`: a dot, whose edge is a round `halfW`
 * from its middle. Its place in `handles`, or -1.
 */
export function nodeMapHandleHit(handles: readonly { x: number; y: number }[], px: number, py: number, node: { x: number; y: number; halfW: number; halfH: number; round?: boolean }, reach: number = metrics.handleReach, inner: number = metrics.handleInner): number {
  const on = node.round ? Math.hypot(px - node.x, py - node.y) <= node.halfW : Math.abs(px - node.x) <= node.halfW && Math.abs(py - node.y) <= node.halfH;
  return nodeMapHandleAt(handles, px, py, on ? Math.min(reach, inner) : reach);
}
/** One link's name among the links, whichever end it was drawn from: what tells a link that is new from one that was there. */
export const nodeMapLinkName = (from: string, to: string): string => (from < to ? `${from}\u0001${to}` : `${to}\u0001${from}`);
/**
 * What has changed between two lists of links: the ones that are new (`added`, as they are in `next`) and the ones
 * that are gone (`removed`, as they were in `was`). A link is the same link whichever end it was drawn from and
 * however it is drawn; one from a node to itself is never counted. The map draws a new one in and fades a removed one
 * away (NODE_MAP.linkRevealMs, linkFadeMs).
 */
export function nodeMapLinkChanges<T extends { from: string; to: string }>(was: readonly T[], next: readonly T[]): { added: T[]; removed: T[] } {
  const before = new Set<string>();
  was.forEach((link) => { if (link.from !== link.to) before.add(nodeMapLinkName(link.from, link.to)); });
  const after = new Set<string>();
  const added: T[] = [];
  next.forEach((link) => {
    if (link.from === link.to) return;
    const name = nodeMapLinkName(link.from, link.to);
    if (!before.has(name) && !after.has(name)) added.push(link);
    after.add(name);
  });
  const gone = new Set<string>();
  const removed: T[] = [];
  was.forEach((link) => {
    if (link.from === link.to) return;
    const name = nodeMapLinkName(link.from, link.to);
    if (!after.has(name) && !gone.has(name)) { removed.push(link); gone.add(name); }
  });
  return { added, removed };
}
/**
 * How far a link that is being drawn in has come, for `k` from 0 (not at all) to 1 (whole): how much of its length
 * is drawn from its first node, and how strongly. It starts and ends at rest.
 */
export function nodeMapLinkReveal(k: number): { length: number; alpha: number } {
  const t = k <= 0 ? 0 : k >= 1 ? 1 : k;
  const eased = t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2;
  return { length: eased, alpha: Math.min(1, t * 2) };
}
/**
 * The ring round a link handle the pointer is on: how far out from the handle it is and how strongly it is drawn,
 * `ms` after the pointer came to it. It grows NODE_MAP.handlePulse (6) and fades, once every handlePulseMs (1,200 ms).
 */
export function nodeMapHandlePulse(ms: number): { out: number; alpha: number } {
  const t = ((ms % metrics.handles.pulseMs) + metrics.handles.pulseMs) % metrics.handles.pulseMs / metrics.handles.pulseMs;
  // Out over the first 0.6 of the beat, then nothing until the next: a beat and a rest.
  const k = Math.min(1, t / 0.6);
  return { out: metrics.handlePulse * (1 - (1 - k) ** 2), alpha: k >= 1 ? 0 : 0.6 * (1 - k) };
}
/**
 * How far along the link the pointer is on its dashes have travelled, `ms` after the pointer came to it: what to give
 * a drawing as its dash offset (`linkHoverLook` "dashes"). They go from the link's first node to its second, one dash
 * and one gap (NODE_MAP.dash, dashGap) every NODE_MAP.linkMarchMs (480 ms). With less motion asked for a map gives 0:
 * the dashes are drawn and do not travel.
 */
export function nodeMapLinkMarch(ms: number): number {
  const period = metrics.dash + metrics.dashGap;
  const t = ms > 0 && Number.isFinite(ms) ? ms : 0;
  return 0 - (((t / metrics.links.marchMs) * period) % period);
}
/**
 * Whether a box drawn to select touches a node: any of the node's drawn shape inside the box counts, not its middle
 * alone. The box is `left`, `top`, `right`, `bottom` on the screen; the node's middle is (x, y) and its edges are
 * `halfW` and `halfH` from it (its small card, its full card); `round`: a dot or a body, a round `halfW` from its middle.
 */
export function nodeMapBoxTouches(box: { left: number; top: number; right: number; bottom: number }, x: number, y: number, halfW: number, halfH: number, round: boolean = false): boolean {
  if (round) {
    const nx = Math.min(Math.max(x, box.left), box.right);
    const ny = Math.min(Math.max(y, box.top), box.bottom);
    return (nx - x) ** 2 + (ny - y) ** 2 <= halfW * halfW;
  }
  return x + halfW >= box.left && x - halfW <= box.right && y + halfH >= box.top && y - halfH <= box.bottom;
}
/**
 * The box of a dot's title on the screen, for the pointer: under the dot (NODE_MAP.titleGap from its edge), one line
 * tall, and NODE_MAP.titlePad (4) wider than its words at each side. A press in it is a press on the node, and the
 * wash under the pointer lies under it as it does under the dot. The dot's middle is (x, y) and its radius `radius`;
 * `titleWidth` is how wide the words are drawn.
 */
export function nodeMapTitleBox(x: number, y: number, radius: number, titleWidth: number): { left: number; top: number; width: number; height: number } {
  return { left: x - titleWidth / 2 - metrics.titlePad, top: y + radius + metrics.titleGap, width: titleWidth + 2 * metrics.titlePad, height: metrics.titleLine };
}
/**
 * Whether a new link is too long to leave as it is: longer than every link the map had before it, and longer than one
 * and a half times the length a link rests at (NODE_MAP.spacing). Only then is the group it joins brought in
 * (nodeMapPullIn): a node that is already as near as the map's own links are long stays where the person put it.
 * `ties`: the new links; `others`: the links there were, each as two rows. Lengths are in the layout's own measure
 * (across divided by its `aspect`).
 */
export function nodeMapLinkLong(
  x: ArrayLike<number>, y: ArrayLike<number>, ties: readonly (readonly [number, number])[], others: readonly (readonly [number, number])[],
  options: { spacing?: number; aspect?: number } = {},
): boolean {
  const k = options.spacing && options.spacing > 0 ? options.spacing : metrics.layout.spacing;
  const aspect = options.aspect && options.aspect > 0 ? options.aspect : metrics.layout.aspect;
  const long = ([a, b]: readonly [number, number]) => Math.hypot((x[a] - x[b]) / aspect, y[a] - y[b]);
  const most = others.reduce((far, link) => Math.max(far, long(link)), 1.5 * k);
  return ties.some((tie) => long(tie) > most + 0.5);
}
/**
 * Where a group of nodes goes when a new link joins it to the rest of the map: how far to move it, as one, so that
 * link comes to rest about as long as the others. `rows` are the nodes that move (a node that had no link; or the
 * smaller of two islands, whole, so its own shape stays); `ties` the new links, each as [a row that moves, the row
 * it is linked to, which stays]. The group is first brought to two links' length from the node it is tied to, along
 * the line it comes in on, then settled by the layout's own sums: every node that stays pushes it (nodes of another
 * group NODE_MAP's layout.islands times as hard), the new link pulls it, and the slow pull to the middle holds. No
 * other node moves. `x`, `y`: every node's place, in the map's own measure; `group`: which group each node is in
 * once the link is there (a layout's `island`; a node with no link is by itself), so the map knows which push to use.
 */
export function nodeMapPullIn(
  x: ArrayLike<number>, y: ArrayLike<number>, count: number, rows: readonly number[], ties: readonly (readonly [number, number])[],
  options: { group?: ArrayLike<number>; degree?: ArrayLike<number>; spacing?: number; aspect?: number } = {},
): { dx: number; dy: number } {
  const k = options.spacing && options.spacing > 0 ? options.spacing : metrics.layout.spacing;
  const aspect = options.aspect && options.aspect > 0 ? options.aspect : metrics.layout.aspect;
  const moving = new Uint8Array(count);
  rows.forEach((i) => { if (i >= 0 && i < count) moving[i] = 1; });
  const held = ties.filter(([a, b]) => a >= 0 && a < count && b >= 0 && b < count && moving[a] && !moving[b]);
  const mine = rows.filter((i) => i >= 0 && i < count);
  if (!mine.length || !held.length) return { dx: 0, dy: 0 };
  const u = (i: number) => x[i] / aspect;
  const groupOf = (i: number) => (options.degree && options.degree[i] === 0 ? -1 - i : options.group ? options.group[i] : 0);
  const reach = 2.5 * k;
  const reach2 = reach * reach;
  const kk = k * k;
  // The nodes that stay, by the square of a grid they are in: a node that moves is only pushed by those near it.
  const cells = new Map<number, number[]>();
  const cellOf = (cu: number, cv: number) => (cu + 32768) * 65536 + (cv + 32768);
  let mu = 0;
  let mv = 0;
  for (let j = 0; j < count; j += 1) {
    mu += u(j); mv += y[j];
    if (moving[j]) continue;
    const key = cellOf(Math.floor(u(j) / reach), Math.floor(y[j] / reach));
    const list = cells.get(key);
    if (list) list.push(j); else cells.set(key, [j]);
  }
  mu /= count; mv /= count;
  let ou = 0;
  let ov = 0;
  // From far away: straight to two links' length from the node it is tied to, on the line it comes in on.
  {
    const [a, b] = held[0];
    const au = u(a) - u(b);
    const av = y[a] - y[b];
    const d = Math.sqrt(au * au + av * av);
    if (d > 2 * k) { ou = -au * (1 - (2 * k) / d); ov = -av * (1 - (2 * k) / d); }
  }
  const passes = metrics.layout.passes;
  for (let pass = 0; pass < passes; pass += 1) {
    let fu = 0;
    let fv = 0;
    for (let m = 0; m < mine.length; m += 1) {
      const i = mine[m];
      const pu = u(i) + ou;
      const pv = y[i] + ov;
      const cu = Math.floor(pu / reach);
      const cv = Math.floor(pv / reach);
      const gi = groupOf(i);
      for (let du = -1; du <= 1; du += 1) {
        for (let dv = -1; dv <= 1; dv += 1) {
          const list = cells.get(cellOf(cu + du, cv + dv));
          if (!list) continue;
          for (let at = 0; at < list.length; at += 1) {
            const j = list[at];
            let a = pu - u(j);
            let b = pv - y[j];
            let d2 = a * a + b * b;
            if (d2 >= reach2) continue;
            if (d2 < 0.01) { const turn = ((Math.min(i, j) * 73 + Math.max(i, j) * 37) % 360) * (Math.PI / 180); a = Math.cos(turn); b = Math.sin(turn); d2 = 1; }
            const push = (kk / d2) * (1 - d2 / reach2) * metrics.layout.repel * (gi === groupOf(j) ? 1 : metrics.layout.islands);
            fu += a * push;
            fv += b * push;
          }
        }
      }
      fu -= (pu - mu) * metrics.layout.gravity;
      fv -= (pv - mv) * metrics.layout.gravity;
    }
    for (let t = 0; t < held.length; t += 1) {
      const [a, b] = held[t];
      const au = u(a) + ou - u(b);
      const av = y[a] + ov - y[b];
      const d = Math.sqrt(au * au + av * av);
      if (d < 0.01) continue;
      fu -= au * (d / k);
      fv -= av * (d / k);
    }
    fu /= mine.length;
    fv /= mine.length;
    const d = Math.sqrt(fu * fu + fv * fv);
    if (d === 0) break;
    const left = 1 - pass / passes;
    const limit = k * left * left + 0.01 * k;
    const step = d > limit ? limit / d : 1;
    ou += fu * step;
    ov += fv * step;
    if (d * step < 0.01 * k && pass > 8) break;
  }
  return { dx: ou * aspect, dy: ov };
}
/**
 * How many of the key hints fit on one line: the row never wraps. `widths`: each hint's own width, in order; `gap`:
 * what is between two; `room`: the row's own width inside its padding; `kept`: the width of what always stays at
 * its end (the button that closes the row; 0 with none). Hints are left out from the end; the first always stays.
 */
export function nodeMapHintsFit(widths: readonly number[], gap: number, room: number, kept: number = 0): number {
  let used = kept > 0 ? kept : 0;
  let count = 0;
  for (let i = 0; i < widths.length; i += 1) {
    const next = used + widths[i] + (used > 0 ? gap : 0);
    if (next > room + 0.5 && count > 0) break;
    used = next;
    count += 1;
  }
  return count;
}
/** True when a link joins `a` and `b`, whichever end it was drawn from. */
export function nodeMapLinked(links: readonly { from: string; to: string }[], a: string, b: string): boolean {
  return a !== b && links.some((link) => (link.from === a && link.to === b) || (link.from === b && link.to === a));
}
/** Whether a link drawn by hand from `from` may end on `to`: "ok"; "same", a node is not linked to itself; "linked", the two are joined already. Only "ok" calls onLink. */
export function nodeMapCanLink(links: readonly { from: string; to: string }[], from: string, to: string): 'ok' | 'same' | 'linked' {
  if (from === to) return 'same';
  return nodeMapLinked(links, from, to) ? 'linked' : 'ok';
}
/** How far (px, py) is from the line between (ax, ay) and (bx, by), its ends included: what a press near a link is measured by (NODE_MAP.linkReach, 8; linkReachTouch, 12). */
export function nodeMapLinkFar(ax: number, ay: number, bx: number, by: number, px: number, py: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const long = dx * dx + dy * dy;
  const t = long > 0 ? Math.min(1, Math.max(0, ((px - ax) * dx + (py - ay) * dy) / long)) : 0;
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}
/** The links at node `id`, as their places in `links`, in the order given; a link from a node to itself is left out. What Shift L goes through. */
export function nodeMapLinksOf(links: readonly { from: string; to: string }[], id: string): number[] {
  const out: number[] = [];
  links.forEach((link, at) => { if (link.from !== link.to && (link.from === id || link.to === id)) out.push(at); });
  return out;
}
/** The link Shift L chooses next: the one after `now` among `of` (a node's links), the first when `now` is not one of them or is the last. -1 with none. */
export function nodeMapNextLink(of: readonly number[], now: number = -1): number {
  if (!of.length) return -1;
  const at = of.indexOf(now);
  return of[at < 0 ? 0 : (at + 1) % of.length];
}
/** What a key does for links made by hand: "link" (L) starts one from the node the keys are on, "links" (Shift L) chooses one of its links, "unlink" (Delete, Backspace) asks for the chosen link to be removed. null: another key. */
export type NodeMapLinkAction = 'link' | 'links' | 'unlink';
export function nodeMapLinkKey(key: string, shift: boolean = false): NodeMapLinkAction | null {
  if (key === 'l' || key === 'L') return shift ? 'links' : 'link';
  if (key === 'Delete' || key === 'Backspace') return 'unlink';
  return null;
}
/** What has happened to a link made or taken away by hand, for what a screen reader is told: see nodeMapLinkSaid. */
export interface NodeMapLinkSaid {
  /**
   * "from": L began a link at `from`. "to": the keys are on `to`, which Enter would link. "linked": onLink was called.
   * "same" and "already": the node the keys are on can't take it (it is the one it starts from; the two are joined
   * already). "cancelled": it was let go of. "picked": the link from `from` to `to` is chosen, the `at`th of `count` at
   * its node when the keys chose it. "unlinked": onUnlink was called. "none": Shift L on a node with no link.
   */
  what: 'from' | 'to' | 'linked' | 'same' | 'already' | 'cancelled' | 'picked' | 'unlinked' | 'none';
  /** The node it starts from, by its label or title; '' where there is none. */
  from: string;
  /** The other node, by its label or title; '' where there is none. */
  to: string;
  /** With "picked" by the keys: which of the node's links it is, from 1. 0 otherwise. */
  at: number;
  /** With "picked" by the keys: how many links the node has. 0 otherwise. */
  count: number;
  /** Done with the pointer or with the keys. */
  by: 'pointer' | 'key';
}
/**
 * What a screen reader is told of a link made or taken away by hand, in English: an app in another language gives
 * its own (`linkLabel`). The map says "Linked" when it has called onLink: an app that may refuse gives its own words.
 */
export function nodeMapLinkSaid(said: NodeMapLinkSaid): string {
  switch (said.what) {
    case 'from': return `Linking from ${said.from}. Arrow keys choose a node, Enter links, Escape cancels`;
    case 'to': return `Link ${said.from} to ${said.to}`;
    case 'linked': return `Linked ${said.from} to ${said.to}`;
    case 'same': return `${said.from} is where the link starts. Choose another node`;
    case 'already': return `${said.from} is already linked to ${said.to}`;
    case 'cancelled': return 'Link cancelled';
    case 'picked': return `Link from ${said.from} to ${said.to}${said.count > 0 ? `, ${said.at} of ${said.count}` : ''}. Delete removes it`;
    case 'unlinked': return `Removed the link from ${said.from} to ${said.to}`;
    default: return `${said.from} has no links`;
  }
}
/** What the keys for links do, as a sentence for the map's own description of its keys (`keysLabel`), after the others: '' on a map with neither. In English. */
export function nodeMapLinkKeys(options: { linkHandles?: boolean; unlink?: boolean } = {}): string {
  const out: string[] = [];
  if (options.linkHandles) out.push('L starts a link from that one: the arrow keys choose the other, Enter links them, Escape cancels.');
  if (options.unlink) out.push('Shift L chooses one of its links, and Delete removes it.');
  return out.join(' ');
}

/** A small card's strength as it grows out of its dot, `way` 0 (the dot) to 1 (the card): whole by a third of the way. The dot has what is left (1 less this), so together they are whole on every frame. */
export function nodeMapCardIn(way: number): number {
  return Math.min(1, Math.max(0, 3 * way));
}
/**
 * A node on its way from its small card (0) to the app's full card (1): how strongly each is drawn. The full card comes
 * in over the small one through the first half, while the small card is still whole; the small card goes through the
 * second half, under a full card that is whole. So at least one of them is whole on every frame: the node is never
 * missing. `title`: the small card's own title, which goes as the full card comes (they are never read twice).
 */
export function nodeMapGrow(way: number): { small: number; full: number; title: number } {
  const t = Math.min(1, Math.max(0, way));
  const full = Math.min(1, 2 * t);
  return { small: t <= 0 ? 1 : 1 - Math.max(0, 2 * t - 1), full, title: 1 - full };
}
