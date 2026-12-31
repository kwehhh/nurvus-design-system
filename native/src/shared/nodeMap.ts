// COPIED by native/build.mjs from NURVUS's src/nodeMap.ts, as it is but its imports (./components/NodeMap/metrics.json -> ./nodeMapMetrics.json).
// Do not edit: change src/nodeMap.ts, then `npm run copy` in native/.
// NodeMap's rules, shared by the React and the Respawn NodeMap, and copied as they are into @nurvus/native
// (native/build.mjs). No React, no DOM, no clock and no random of its own here: the same nodes, links and seed give
// the same map, so it can be tested, and the same sums run in a browser and on a phone.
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
  zoomStep: metrics.zoom.step,
  easeMs: metrics.zoom.easeMs,
  driftReach: metrics.drift.reach,
  driftPeriod: metrics.drift.period,
  driftSpread: metrics.drift.spread,
  pointerReach: metrics.pointer.reach,
  pointerPush: metrics.pointer.push,
  pointerEase: metrics.pointer.ease,
  tint: metrics.looks.tint,
  fadedAlpha: metrics.looks.fadedAlpha,
  dragStart: metrics.dragStart,
  dragStartTouch: metrics.dragStartTouch,
} as const;

/** How much a map moves, by name: `drift` and `pointer`, each from 0 (still) to 1. Calm is the default. */
export type NodeMapMotionName = 'calm' | 'medium' | 'lively';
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
    ids, x, y, from, to, linkOf: Int32Array.from(origin), degree, placing,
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
              const push = (kk / d2) * (1 - d2 / reach2) * repel;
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
 * How far a node is from its place at `seconds`, in px on the screen: a slow, small wander, each node on its own
 * path (two turns of different lengths, so it never repeats in step with its neighbours). `strength` is the `drift`
 * prop, 0 (still) to 1: at 1 a node goes NODE_MAP.driftReach (24) from its place at the most; calm, the default
 * (0.25), is 6. `index` is the node's row, which gives it its own path.
 */
export function nodeMapDrift(index: number, seconds: number, strength: number): NodeMapPlace {
  const s = Number.isFinite(strength) ? Math.min(1, Math.max(0, strength)) : 0;
  if (s === 0) return { x: 0, y: 0 };
  const h = Math.imul(index + 1, 2654435761) >>> 0;
  const p1 = ((h & 1023) / 1024) * TAU;
  const p2 = (((h >>> 10) & 1023) / 1024) * TAU;
  const spread = (((h >>> 20) & 1023) / 1024) * 2 - 1;
  const w = TAU / (metrics.drift.period + metrics.drift.spread * spread);
  const reach = metrics.drift.reach * s;
  return {
    x: reach * (0.62 * Math.sin(w * seconds + p1) + 0.38 * Math.sin(w * 1.7 * seconds + p2)),
    y: reach * (0.62 * Math.cos(w * 0.9 * seconds + p2) + 0.38 * Math.sin(w * 1.3 * seconds + p1)),
  };
}

/**
 * How far the pointer moves a node, in px on the screen: away from it, most half way out (NODE_MAP.pointerPush, 24,
 * at `strength` 1; calm, the default, is 6), easing to nothing at NODE_MAP.pointerReach (120) and to nothing under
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

/** What Fit keeps round the nodes: 24, and 16 in a map under 640 wide. */
export const nodeMapPad = (width: number): number => (width < 640 ? metrics.fitPhone : metrics.fit);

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
 * (`room`), never closer than 100%, in the middle. No nodes: 100% with 0, 0 in the middle.
 */
export function nodeMapFit(
  x: ArrayLike<number>, y: ArrayLike<number>, count: number, width: number, height: number,
  pad: number = nodeMapPad(width), room: { left: number; right: number; top: number; bottom: number } = nodeMapRoom(),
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
  const scale = Math.min(1, spanX > 0 ? w / spanX : 1, spanY > 0 ? h / spanY : 1);
  return {
    scale,
    x: pad + room.left + (w - spanX * scale) / 2 - minX * scale,
    y: pad + room.top + (h - spanY * scale) / 2 - minY * scale,
  };
}

/** The zoom's limits for a map whose Fit is `fit`: 10% to 400%, widened to take Fit in. */
export function nodeMapLimits(fit: number = 1): ZoomLimits {
  return { min: Math.min(metrics.zoom.min, fit > 0 ? fit : metrics.zoom.min), max: metrics.zoom.max };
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
export function nodeMapNearest(sx: ArrayLike<number>, sy: ArrayLike<number>, count: number, px: number, py: number, reach: number = metrics.reach): number {
  let best = -1;
  let least = reach * reach;
  for (let i = 0; i < count; i += 1) {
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
