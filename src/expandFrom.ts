// Expand from origin: a panel grows out of the thing that was pressed (a card into its open note) and shrinks back
// into it, shared by the React and the Respawn Modal (openFrom) and free to call for a panel of your own. The numbers
// are src/styles/motion.json's (expandFrom), the one copy. The arithmetic (expandSteps, expandKeyframes) touches no
// page, so a React Native panel can run the same frames.
//
// Three layers:
//   the frame     an empty box that grows from the origin's place to the panel's, and turns from the origin's color,
//                 edge, corners and shadow into the panel's on the way;
//   the copy      a copy of the origin (its words, as they were), over the frame, that fades out;
//   the contents  the panel's own contents, with no color of their own meanwhile, that fade in.
// One thing keeps its place through it, the anchor: a picture both show (kept corner on corner and the same width, the
// origin's whole under the panel's until that one is whole too, so it reads as ONE picture that grows), else a title
// (the panel's starts at the origin's text size, on the origin's title). Everything else fades. Nothing appears or
// goes in one frame. Closing runs the same thing backwards, in the closing time.

import motion from './styles/motion.json';

const M = motion.expandFrom;
/** How long it grows, and how long it shrinks, in ms. */
export const EXPAND_MS: number = M.open.ms;
export const SHRINK_MS: number = M.close.ms;
const CURVE = M.open.easing as [number, number, number, number];
const EASE = `cubic-bezier(${CURVE.join(', ')})`;
const STEPS = 24;
/** When the origin's copy and the panel's contents change places, as shares of the time: early while it opens (the
 *  panel is there to read as it lands), in the middle while it closes. The two fades share one window, so together
 *  they are always whole (never a frame of an empty box). */
export const EXPAND_FADE = { open: M.open.fade as [number, number], close: M.close.fade as [number, number] } as const;
/** The origin's picture, under the panel's: it goes only once the panel's is whole (opening), and is back before the
 *  panel's starts to go (closing). */
export const EXPAND_PICTURE_FADE = { open: M.open.pictureFade as [number, number], close: M.close.pictureFade as [number, number] } as const;

/** How far along a move on the curve is at a share of its time (0 to 1). */
export function easeAt(t: number, x1 = CURVE[0], y1 = CURVE[1], x2 = CURVE[2], y2 = CURVE[3]): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const at = (a: number, b: number, u: number) => 3 * a * u * (1 - u) * (1 - u) + 3 * b * u * u * (1 - u) + u * u * u;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    if (at(x1, x2, mid) < t) lo = mid; else hi = mid;
  }
  return at(y1, y2, (lo + hi) / 2);
}

/** 0 before `from`, 1 after `to`, a straight line between (shares of the time). */
export const ramp = (t: number, from: number, to: number): number => (t <= from ? 0 : t >= to ? 1 : (t - from) / (to - from));

export interface ExpandRect { left: number; top: number; width: number; height: number }
/** What keeps its place: where it starts inside its box (from the box's top left corner) and how big it is there (a
 *  title's text size, a picture's width; a picture has its height too). */
export interface ExpandPlace { x: number; y: number; size: number; height?: number }

/** Two picture places are one picture when their shapes are the same (width to height, within 2%). */
export function sameShape(a: ExpandPlace, b: ExpandPlace): boolean {
  if (!a.height || !b.height || !a.size || !b.size) return false;
  const ra = a.size / a.height;
  const rb = b.size / b.height;
  return Math.abs(ra - rb) / rb < 0.02;
}

export interface ExpandStep {
  /** The share of the time, 0 to 1. */
  t: number;
  /** The frame: the growing box, on screen. */
  box: ExpandRect;
  /** The frame's corners. */
  radius: number;
  /** The panel: where its top left corner is on screen, its scale, and how much of it shows. */
  panel: { x: number; y: number; scale: number; opacity: number };
  /** The origin's copy: the same (opacity: its words and the rest; picture: its picture). */
  copy: { x: number; y: number; scale: number; opacity: number; picture: number };
  /** The anchor on screen: its corner and its size, the same for the panel's and the copy's. */
  anchor: { x: number; y: number; size: number };
}

const mix = (a: number, b: number, r: number) => a + (b - a) * r;

/**
 * Every frame of the move, from numbers alone (no page): the origin's place `from`, the panel's `to`, and the anchor
 * in each. While opening the box goes from the origin to the panel along the curve; closing, back along it.
 */
export function expandSteps(input: {
  from: ExpandRect;
  to: ExpandRect;
  originAnchor: ExpandPlace;
  panelAnchor: ExpandPlace;
  opening: boolean;
  /** The anchor is one picture, the same shape in both: the origin's stays whole under the panel's while that one
   *  fades in (two pictures cut differently fade one into the other instead). */
  samePicture?: boolean;
  originRadius?: number;
  panelRadius?: number;
  steps?: number;
}): ExpandStep[] {
  const { from, to, originAnchor: c, panelAnchor: n, opening } = input;
  const steps = input.steps ?? STEPS;
  // The panel's scale when its anchor is the origin's size: never under a fifth, never over twice.
  const small = Math.min(2, Math.max(0.2, c.size / (n.size || 1)));
  const [fadeFrom, fadeTo] = opening ? EXPAND_FADE.open : EXPAND_FADE.close;
  const out: ExpandStep[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    // How far the box is from the origin (0) to the panel (1).
    const r = opening ? easeAt(t) : 1 - easeAt(t);
    // How far the change of contents is: 0 the origin's, 1 the panel's.
    const shown = opening ? ramp(t, fadeFrom, fadeTo) : 1 - ramp(t, fadeFrom, fadeTo);
    const picture = !input.samePicture ? 1 - shown
      : opening ? 1 - ramp(t, EXPAND_PICTURE_FADE.open[0], EXPAND_PICTURE_FADE.open[1])
        : ramp(t, EXPAND_PICTURE_FADE.close[0], EXPAND_PICTURE_FADE.close[1]);
    const box = { left: mix(from.left, to.left, r), top: mix(from.top, to.top, r), width: mix(from.width, to.width, r), height: mix(from.height, to.height, r) };
    const scale = mix(small, 1, r);
    const ax = mix(from.left + c.x, to.left + n.x, r);
    const ay = mix(from.top + c.y, to.top + n.y, r);
    const copyScale = scale / small;
    out.push({
      t,
      box,
      radius: mix(input.originRadius ?? 0, input.panelRadius ?? 0, r),
      panel: { x: ax - n.x * scale, y: ay - n.y * scale, scale, opacity: shown },
      copy: { x: ax - c.x * copyScale, y: ay - c.y * copyScale, scale: copyScale, opacity: 1 - shown, picture },
      anchor: { x: ax, y: ay, size: n.size * scale },
    });
  }
  return out;
}

const n2 = (v: number) => Math.round(v * 100) / 100;
const inset = (top: number, right: number, bottom: number, left: number, round: number) => `inset(${n2(Math.max(0, top))}px ${n2(Math.max(0, right))}px ${n2(Math.max(0, bottom))}px ${n2(Math.max(0, left))}px round ${n2(Math.max(0, round))}px)`;

type Frames = Record<string, string | number>[];

/** The keyframes of the layers, from the steps: a layer is moved from its own laid-out place (`to` the panel's,
 *  `from` the copy's) and cut to the frame, in its own measure (before it is scaled). */
export function expandKeyframes(steps: ExpandStep[], from: ExpandRect, to: ExpandRect): { frame: Frames; panel: Frames; copy: Frames; copyWords: Frames; copyPicture: Frames } {
  const frame: Frames = [];
  const panel: Frames = [];
  const copy: Frames = [];
  const copyWords: Frames = [];
  const copyPicture: Frames = [];
  for (const s of steps) {
    const R = s.box;
    frame.push({ offset: s.t, left: `${n2(R.left)}px`, top: `${n2(R.top)}px`, width: `${n2(R.width)}px`, height: `${n2(R.height)}px` });
    const cut = (l: { x: number; y: number; scale: number }, own: ExpandRect) => inset((R.top - l.y) / l.scale, own.width - (R.left + R.width - l.x) / l.scale, own.height - (R.top + R.height - l.y) / l.scale, (R.left - l.x) / l.scale, s.radius / l.scale);
    panel.push({
      offset: s.t,
      transformOrigin: 'top left',
      transform: `translate(${n2(s.panel.x - to.left)}px, ${n2(s.panel.y - to.top)}px) scale(${s.panel.scale})`,
      clipPath: cut(s.panel, to),
      opacity: s.panel.opacity,
      background: 'transparent',
      borderColor: 'transparent',
      boxShadow: 'none',
    });
    copy.push({ offset: s.t, transform: `translate(${n2(s.copy.x - from.left)}px, ${n2(s.copy.y - from.top)}px) scale(${s.copy.scale})`, clipPath: cut(s.copy, from) });
    copyWords.push({ offset: s.t, opacity: s.copy.opacity });
    copyPicture.push({ offset: s.t, opacity: s.copy.picture });
  }
  return { frame, panel, copy, copyWords, copyPicture };
}

/** Where a picture shown whole sits inside its own box (object-fit: contain leaves room at two sides). */
export function containedIn(box: ExpandRect, naturalWidth: number, naturalHeight: number): ExpandRect {
  if (!naturalWidth || !naturalHeight) return box;
  const k = Math.min(box.width / naturalWidth, box.height / naturalHeight);
  const width = naturalWidth * k;
  const height = naturalHeight * k;
  return { left: box.left + (box.width - width) / 2, top: box.top + (box.height - height) / 2, width, height };
}

/** One thing that may keep its place: where to find it in the origin and in the panel (CSS selectors, each inside its
 *  own). A picture (an <img>, <picture>, <video>, <canvas> or <svg>, or `picture: true` for a block of them) is kept
 *  corner on corner; anything else is a title, kept by its text size. The first pair found in both is the anchor. */
export interface ExpandAnchor { origin: string; panel: string; picture?: boolean }
/** What a panel grows from: the element, or a function that finds it when it is needed (a card may be drawn again while
 *  the panel is open). null or nothing found: the panel comes and goes its own way. */
export type ExpandOrigin = HTMLElement | null | (() => HTMLElement | null);
export interface ExpandOptions {
  /** true: grow from the origin. false: shrink back into it. */
  opening: boolean;
  /** What keeps its place, in order of choice. None: the panel's top left padding corner on the origin's. */
  anchors?: ExpandAnchor[];
}
/** A move under way: `done` resolves when it is over; `clear` takes its layers away (and, after closing, shows the
 *  origin again): call it in the frame the panel is hidden. */
export interface ExpandFlight { done: Promise<void>; clear: () => void; ran: boolean }

const NONE: ExpandFlight = { done: Promise.resolve(), clear: () => {}, ran: false };
const lessMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const originOf = (origin: ExpandOrigin | undefined): HTMLElement | null => (typeof origin === 'function' ? origin() : origin || null);

/** Shows an origin that was hidden while its panel was open. Safe to call for one that wasn't. */
export function showOrigin(el: HTMLElement | null | undefined) {
  if (!el || !el.hasAttribute('data-expanded')) return;
  el.removeAttribute('data-expanded');
  el.style.removeProperty('opacity');
}

/** Where the panel is laid out, before any transform (while it grows it is scaled, and getBoundingClientRect answers
 *  with the scaled box). */
function laidOut(box: HTMLElement): ExpandRect {
  const layer = box.offsetParent;
  if (!layer || layer !== box.parentElement) return box.getBoundingClientRect();
  const l = layer.getBoundingClientRect();
  return { left: l.left + box.offsetLeft, top: l.top + box.offsetTop, width: box.offsetWidth, height: box.offsetHeight };
}

/** A transition of the panel's own outranks an animation while it runs: it is held off while the box grows or shrinks,
 *  then handed back. */
function holdTransition(el: HTMLElement, a: Animation) {
  el.style.transition = 'none';
  const back = () => el.style.removeProperty('transition');
  a.finished.then(back, back);
}

const isPicture = (el: Element) => /^(IMG|PICTURE|VIDEO|CANVAS|svg)$/.test(el.tagName);

function placeOf(el: HTMLElement | null, within: ExpandRect, scaled: number, picture: boolean): ExpandPlace | null {
  if (!el) return null;
  let r: ExpandRect = el.getBoundingClientRect();
  if (!r.width) return null;
  if (picture) {
    if (!r.height) return null;
    if (el instanceof HTMLImageElement && getComputedStyle(el).objectFit === 'contain') r = containedIn(r, el.naturalWidth, el.naturalHeight);
    return { x: (r.left - within.left) / scaled, y: (r.top - within.top) / scaled, size: r.width / scaled, height: r.height / scaled };
  }
  const cs = getComputedStyle(el);
  return { x: (r.left - within.left) / scaled + parseFloat(cs.paddingLeft), y: (r.top - within.top) / scaled + parseFloat(cs.paddingTop), size: parseFloat(cs.fontSize) };
}

/** The origin's copy: as it is drawn right now, without its own color, edge and shadow (the frame has them). */
function copyOf(origin: HTMLElement, at: ExpandRect): HTMLElement {
  const copy = origin.cloneNode(true) as HTMLElement;
  copy.classList.add('nurvus-expand-copy');
  copy.setAttribute('aria-hidden', 'true');
  copy.inert = true;
  copy.removeAttribute('id');
  copy.removeAttribute('tabindex');
  copy.removeAttribute('data-expanded');
  copy.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
  Object.assign(copy.style, {
    position: 'fixed',
    left: `${at.left}px`,
    top: `${at.top}px`,
    width: `${at.width}px`,
    height: `${at.height}px`,
    margin: '0',
    boxSizing: 'border-box',
    opacity: '1',
    pointerEvents: 'none',
    background: 'transparent',
    borderColor: 'transparent',
    boxShadow: 'none',
    outline: 'none',
    transformOrigin: 'top left',
  });
  return copy;
}

/** Parts of the origin that show only under the pointer or with keyboard focus (its buttons) are in the copy as they
 *  are on the origin at this moment: a copy is under no pointer, and they would go in one frame. */
function matchShown(origin: HTMLElement, copy: HTMLElement) {
  const real = origin.querySelectorAll<HTMLElement>('*');
  const made = copy.querySelectorAll<HTMLElement>('*');
  if (real.length !== made.length) return;
  const want: [HTMLElement, string, string][] = [];
  real.forEach((el, i) => {
    const a = getComputedStyle(el);
    const b = getComputedStyle(made[i]);
    if (a.opacity !== b.opacity || a.visibility !== b.visibility) want.push([made[i], a.opacity, a.visibility]);
  });
  for (const [el, opacity, visibility] of want) {
    el.style.transition = 'none';
    el.style.opacity = opacity;
    el.style.visibility = visibility;
  }
}

/**
 * Grows `box` (a panel that is already laid out where it will rest: a Modal's box) out of `origin`, or shrinks it back
 * in. The layers are put beside the box, in its parent. Nothing runs (ran: false) when the device asks for less
 * motion, when there is no origin, or when it is not on screen: the panel then comes and goes its own way.
 * While the panel is open the origin is hidden (it has become the panel); it shows again when the closing move is
 * cleared, in the frame the panel goes.
 */
export function expandFrom(box: HTMLElement | null, origin: ExpandOrigin | undefined, { opening, anchors = [] }: ExpandOptions): ExpandFlight {
  const host = box?.parentElement;
  const from0 = originOf(origin);
  if (!box || !host || !from0 || typeof box.animate !== 'function' || lessMotion()) return NONE;
  for (const old of box.getAnimations()) if (!(typeof CSSTransition !== 'undefined' && old instanceof CSSTransition)) old.cancel();
  host.querySelectorAll(':scope > .nurvus-expand-frame, :scope > .nurvus-expand-copy-host').forEach((old) => old.remove());
  // Read as it is drawn: one hidden while its panel was open is shown for the measuring (nothing is painted between).
  const wasHidden = from0.hasAttribute('data-expanded');
  if (wasHidden) from0.style.removeProperty('opacity');
  const from: ExpandRect = from0.getBoundingClientRect();
  if (!from.width || !box.offsetWidth || from.top + from.height < 0 || from.top > window.innerHeight) {
    if (wasHidden) showOrigin(from0);
    return NONE;
  }

  const ms = opening ? EXPAND_MS : SHRINK_MS;
  const panelStyle = getComputedStyle(box);
  const originStyle = getComputedStyle(from0);
  const outer = (s: CSSStyleDeclaration) => ({ borderRadius: s.borderRadius, boxShadow: s.boxShadow });
  const edge = (s: CSSStyleDeclaration) => ({ borderColor: s.borderTopColor, borderWidth: s.borderTopWidth });

  // The frame: an empty box, the origin's look turning into the panel's. Its corners and shadow change on the way;
  // inside it the origin's color lies under the panel's, which fades in over it; their edge on top.
  const frame = document.createElement('div');
  frame.className = 'nurvus-expand-frame';
  frame.setAttribute('aria-hidden', 'true');
  Object.assign(frame.style, { position: 'fixed', margin: '0', boxSizing: 'border-box', pointerEvents: 'none', overflow: 'hidden' });
  const layer = (s: CSSStyleDeclaration | null) => {
    const el = document.createElement('div');
    Object.assign(el.style, { position: 'absolute', inset: '0', borderRadius: 'inherit', boxSizing: 'border-box' });
    if (s) Object.assign(el.style, { backgroundColor: s.backgroundColor, backgroundImage: s.backgroundImage });
    else el.style.borderStyle = 'solid';
    frame.append(el);
    return el;
  };
  layer(originStyle);
  const panelColor = layer(panelStyle);
  const frameEdge = layer(null);
  host.insertBefore(frame, box);

  // The copy is drawn inside an empty copy of the origin's parent: much of a card's look is written for a card in its
  // list or grid, and a copy outside one would be laid out differently.
  const copy = copyOf(from0, from);
  const copyHost = from0.parentElement ? (from0.parentElement.cloneNode(false) as HTMLElement) : document.createElement('div');
  copyHost.removeAttribute('id');
  copyHost.removeAttribute('role');
  copyHost.setAttribute('aria-hidden', 'true');
  copyHost.classList.add('nurvus-expand-copy-host');
  copyHost.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;margin:0;padding:0;border:0;overflow:visible;pointer-events:none;transform:none;transition:none;display:block';
  copyHost.append(copy);
  // Under the panel (whose own color is off meanwhile), over the frame.
  host.insertBefore(copyHost, box);
  matchShown(from0, copy);
  // The origin has become the panel: not drawn until the closing move is cleared. See-through, not hidden: it keeps
  // its place for the keyboard, so focus can go back to it the moment the panel closes.
  from0.setAttribute('data-expanded', '');
  from0.style.opacity = '0';

  // The anchor: the first pair found in both. Its place in the origin is fixed; in the panel it is measured through
  // whatever scale the box has now.
  const pair = anchors.map((a) => ({ a, o: from0.querySelector<HTMLElement>(a.origin), p: box.querySelector<HTMLElement>(a.panel) })).find((x) => x.o && x.p);
  const byPicture = Boolean(pair && (pair.a.picture || (isPicture(pair.o!) && isPicture(pair.p!))));
  const originPlace = pair ? placeOf(pair.o, from, 1, byPicture) : null;
  const copyPicture = pair && byPicture ? copy.querySelectorAll<HTMLElement>('*')[[...from0.querySelectorAll('*')].indexOf(pair.o!)] ?? null : null;
  const padPanel = parseFloat(panelStyle.paddingLeft) || 0;
  const padOrigin = parseFloat(originStyle.paddingLeft) || 0;

  const keys = () => {
    const to = laidOut(box);
    const drawn = box.getBoundingClientRect();
    const scaled = drawn.width / to.width || 1;
    const panelPlace = pair && originPlace ? placeOf(pair.p, drawn, scaled, byPicture) : null;
    const anchored = Boolean(originPlace && panelPlace);
    const panelAnchor = anchored ? panelPlace! : { x: padPanel, y: padPanel, size: 1 };
    const originAnchor = anchored ? { ...originPlace! } : { x: padOrigin, y: padOrigin, size: 1 };
    // A title never starts under half its size: smaller words are not read anyway.
    if (anchored && !byPicture) originAnchor.size = Math.max(originAnchor.size, panelAnchor.size / 2);
    const steps = expandSteps({
      from,
      to,
      originAnchor,
      panelAnchor,
      opening,
      samePicture: anchored && byPicture && sameShape(originAnchor, panelAnchor),
      originRadius: parseFloat(originStyle.borderTopLeftRadius) || 0,
      panelRadius: parseFloat(panelStyle.borderTopLeftRadius) || 0,
    });
    return expandKeyframes(steps, from, to);
  };
  const first = keys();

  // The dimmed page behind a Modal, faded in step with it, evenly over the whole time (on the box's own curve it would
  // go dark in two frames).
  const scrim = host.querySelector<HTMLElement>(':scope > .modal-scrim');
  if (scrim) {
    for (const old of scrim.getAnimations()) if (!(typeof CSSTransition !== 'undefined' && old instanceof CSSTransition)) old.cancel();
    holdTransition(scrim, scrim.animate([{ opacity: opening ? 0 : 1 }, { opacity: opening ? 1 : 0 }], { duration: ms, easing: 'linear', fill: opening ? 'none' : 'forwards' }));
  }
  const a = box.animate(first.panel as Keyframe[], { duration: ms, fill: opening ? 'none' : 'forwards' });
  holdTransition(box, a);
  const moves = [a, frame.animate(first.frame as Keyframe[], { duration: ms, fill: 'forwards' }), copy.animate(first.copy as Keyframe[], { duration: ms, fill: 'forwards' })];
  // The copy's parts fade on their own: the one that holds its picture (kept whole under the panel's), and the rest.
  for (const part of [...copy.children]) {
    if (!(part instanceof HTMLElement)) continue;
    // A part that is see-through on the origin (its buttons, away from the pointer) fades from there, never above it.
    const own = parseFloat(getComputedStyle(part).opacity);
    if (!own) continue;
    const fade = copyPicture && (part === copyPicture || part.contains(copyPicture)) ? first.copyPicture : first.copyWords;
    moves.push(part.animate((own === 1 ? fade : fade.map((k) => ({ ...k, opacity: Number(k.opacity) * own }))) as Keyframe[], { duration: ms, fill: 'forwards' }));
  }
  const turn = (el: HTMLElement, o: Keyframe, p: Keyframe) => moves.push(el.animate(opening ? [o, p] : [p, o], { duration: ms, easing: EASE, fill: 'forwards' }));
  turn(frame, outer(originStyle), outer(panelStyle));
  turn(frameEdge, edge(originStyle), edge(panelStyle));
  turn(panelColor, { opacity: 0 }, { opacity: 1 });

  // The panel can change size while it grows (a picture arrives and takes its height): the move is worked out again
  // from the new size, at the time it has reached.
  let watch: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    let size = `${box.offsetWidth} ${box.offsetHeight}`;
    watch = new ResizeObserver(() => {
      const now = `${box.offsetWidth} ${box.offsetHeight}`;
      if (now === size) return;
      size = now;
      const next = keys();
      [next.panel, next.frame, next.copy].forEach((k, i) => {
        const effect = moves[i].effect;
        if (effect instanceof KeyframeEffect) effect.setKeyframes(k as Keyframe[]);
      });
    });
    watch.observe(box);
  }

  let cleared = false;
  const layersOff = () => {
    watch?.disconnect();
    frame.remove();
    copyHost.remove();
  };
  const clear = () => {
    if (cleared) return;
    cleared = true;
    layersOff();
    if (!opening) {
      // Closed: the panel is hidden in this frame, so its held last frame is let go and the origin shows again.
      a.cancel();
      scrim?.getAnimations().forEach((old) => { if (!(typeof CSSTransition !== 'undefined' && old instanceof CSSTransition)) old.cancel(); });
      showOrigin(from0);
    }
  };
  const done = Promise.race([Promise.all(moves.map((m) => m.finished.catch(() => {}))), new Promise((over) => setTimeout(over, ms + 150))]).then(() => {
    // Opened: the layers go at once, in the frame the panel is itself again. Closed: the caller takes them away with
    // the panel (clear), so nothing shows through and nothing is drawn twice; never left behind, whatever it does.
    if (opening) layersOff(); else setTimeout(clear, 400);
  });
  return { done, clear, ran: true };
}
