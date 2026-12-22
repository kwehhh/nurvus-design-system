// How the ImageViewer moves the photo on the screen, for the React and the Respawn one alike (DOM, no React): the ease a
// frame at a time, and the moving copy. The rules it eases by are in imageViewer.ts (easeView, EASE_MS, GLIDE_START,
// STILL_AFTER).
//
// The moving copy (21 Dec 2026, Image Diff: John, "when I do a mouse wheel scroll... it stutters.. briefly for a moment a
// few frames, and then becomes smooth"). A Chrome trace of Image Diff's whole pages (2880 × 11334 and 1179 × 30411 px
// PNGs) showed why: whenever the photo is drawn at a new size, Chrome decodes the whole PNG again (75 to 110 ms a
// picture: once it needs a sharper copy than it has, at about every doubling of the zoom, and for any move at 25% and
// up, where it lets the biggest copies go at rest), and the frame waits for it: the first frame of a wheel zoom, a drag,
// a click or Fit came 100 to 370 ms late. So the photo is drawn twice: the photo itself, as before, and after it a copy
// in a layer of its own (will-change), drawn ahead while the photo is still (opacity 0 is not drawn on the screen, but it
// is kept ready). While the photo moves (the stage carries data-moving) the copy is shown and the photo hidden: the copy
// is only moved and scaled as it was drawn (a little soft while zooming in), and nothing waits for a decode; a zoom out,
// a zoom far in or a move far away goes with the photo itself, as before (copyFor, below). Still again,
// the photo is shown and the copy hidden in one frame: the browser shows that frame once the photo is drawn, so the copy
// stays until then, and the photo at rest is drawn as before, in the same place and size. (To the pixel it can differ
// where the browser now keeps a different decode of the picture, as the viewer before differs from itself with less
// motion asked for.)
//
// Layers (children): the copy holds a copy of their pictures (<img>), kept in step as they change; the rest of them
// (a line, a canvas, a box) stays where it is, moved with the photo, as it costs nothing to draw.

import { EASE_MS, GLIDE_START, STILL_AFTER, ImageView, easeView } from './imageViewer';

/** What moved the photo: a step (a click, − +, a key, Fit, the field), a glide (the wheel, a pinch, the slider, the minimap), a drag, or a jump (a new photo, at once). */
export type MotionKind = 'step' | 'glide' | 'drag' | 'jump';

export interface MotionOptions {
  /** The stage: it carries data-moving while the photo moves, and STILL_AFTER after. */
  stage: () => HTMLElement | null;
  /**
   * The viewer itself: its data-ease says what eases (a test hook, 21 Dec 2026): none, or "all", every change but a drag;
   * "steps", only a step (as before 21 Dec); "off", none.
   */
  root: () => HTMLElement | null;
  /** Draws a view: the photo (and its copy, but while the photo itself moves: data-moving "true") placed, and the minimap's box. */
  draw: (view: ImageView) => void;
  /** Called as a move begins, before the stage takes data-moving: the copy's layers made fresh (mirrorLayers); whether the copy is ready (copyReady). */
  beforeMove?: () => boolean;
}

export interface Motion {
  /** Moves to `to` (the view it is going to, already kept on the stage): eased or at once by `kind`. */
  go: (to: ImageView, kind: MotionKind) => void;
  /** The view drawn now (part way through an ease, or where it went). */
  shown: () => ImageView;
  /** Stops an ease where it is drawn now, and goes on from there (a drag taken up while it eases). */
  hold: () => ImageView;
  /** Lets go of its timers (the viewer closed). */
  destroy: () => void;
}

/** How long after a move the moving copy's layer is made again (ms): once the photo itself is drawn at its new size. */
const FRESH_AFTER = 250;

/** How far a move may zoom in on the moving copy (times the size it began at) before the photo itself takes over. */
const COPY_REACH = 4;

/** A move zoomed out below this share of the largest size it had goes with the photo itself (none zooms out on the copy). */
const COPY_OUT = 0.995;

/** A part of the photo, in the stage's own px at Fit (left, top, right, bottom). */
interface Seen { l: number; t: number; r: number; b: number }
/** The part of the photo in view at a view, in the stage's px at Fit. */
const seen = (v: ImageView, el: HTMLElement): Seen => ({ l: -v.x / v.scale, t: -v.y / v.scale, r: (el.clientWidth - v.x) / v.scale, b: (el.clientHeight - v.y) / v.scale });
/** A part grown by the stage's width and height (as seen at a view) on every side. */
const around = (a: Seen, v: ImageView, el: HTMLElement): Seen => { const w = el.clientWidth / v.scale; const h = el.clientHeight / v.scale; return { l: a.l - w, t: a.t - h, r: a.r + w, b: a.b + h }; };
const inside = (a: Seen, b: Seen) => a.l >= b.l - 0.5 && a.t >= b.t - 0.5 && a.r <= b.r + 0.5 && a.b <= b.b + 0.5;

const reduced = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/** Whether a change of this kind eases, by the viewer's data-ease and the reader's prefers-reduced-motion. */
export function eases(kind: MotionKind, root: HTMLElement | null): boolean {
  if (kind === 'drag' || kind === 'jump' || reduced()) return false;
  const mode = root?.getAttribute('data-ease');
  if (mode === 'off') return false;
  if (mode === 'steps') return kind === 'step';
  return true;
}

export function viewerMotion({ stage, root, draw, beforeMove }: MotionOptions, start: ImageView): Motion {
  let shown = start;
  let from = start;
  let to = start;
  let began = 0;
  let began0 = 0;
  let peak = 0;
  let room: Seen | null = null;
  let frame = 0;
  let still: ReturnType<typeof setTimeout> | undefined;
  let fresh: ReturnType<typeof setTimeout> | undefined;
  let freshFrame = 0;
  const raf = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (f: FrameRequestCallback) => setTimeout(() => f(now()), 16) as unknown as number;
  const caf = typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame : (id: number) => clearTimeout(id);

  // Moving: the stage carries data-moving from the first change to STILL_AFTER after the last frame drawn: "copy" when the
  // moving copy is ready to be shown in the photo's place (its pictures loaded), "true" when it is not (then the photo
  // itself moves, as before).
  const moving = (next: ImageView) => {
    const el = stage();
    if (!el) return;
    unfresh(el);
    if (!el.hasAttribute('data-moving')) {
      began0 = shown.scale;
      peak = shown.scale;
      room = around(seen(shown, el), shown, el);
      el.setAttribute('data-moving', copyFor(next, el) && beforeMove?.() ? 'copy' : 'true');
    } else if (el.getAttribute('data-moving') === 'copy' && !copyFor(next, el)) el.setAttribute('data-moving', 'true');
    clearTimeout(still);
    still = undefined;
  };
  // Still again, a while after (FRESH_AFTER), the copy's layer is made again (data-fresh: display none for two frames), so
  // the browser draws it fresh at the size the photo now has. Kept from one move to the next instead, after a zoom in and
  // out Chrome drew the copy again every frame of the next zoom, and could not keep up: on Image Diff's 2880 × 11334 page
  // every other frame showed only its top (75 to 101 such frames in an 11-move run; 1 when made again).
  const unfresh = (el: HTMLElement) => {
    clearTimeout(fresh);
    fresh = undefined;
    if (freshFrame) { caf(freshFrame); freshFrame = 0; }
    if (el.hasAttribute('data-fresh')) el.removeAttribute('data-fresh');
  };
  const refresh = () => {
    clearTimeout(fresh);
    fresh = setTimeout(() => {
      fresh = undefined;
      const el = stage();
      if (!el || el.hasAttribute('data-moving')) return;
      el.setAttribute('data-fresh', '');
      freshFrame = raf(() => { freshFrame = raf(() => { freshFrame = 0; el.removeAttribute('data-fresh'); }); });
    }, FRESH_AFTER);
  };
  // The copy only pans, and zooms in up to COPY_REACH times the size the move began at. A move that zooms out (from the
  // start, or once it turns: COPY_OUT below the largest size it had), or in past COPY_REACH, goes with the photo itself
  // until it ends; the copy stays where it was, unseen, till then. On the copy, the browser draws it again at each new
  // size and doesn't wait for it: in Chromium 143, zooming out after a drag on Image Diff's 2880 × 11334 page drew it
  // again every frame, ran out of memory for it and left the whole screen blank or half drawn in 7 to 14 frames; on the
  // 1179 × 30411 page the slider taken to 20 times and back left parts of it undrawn in 2 to 4. The photo itself may come
  // a frame or more late, as before 21 Dec 2026, but never blank: the browser waits for it.
  // Whether the copy can show a view: no further in than COPY_REACH, not zoomed out, and only what it has drawn, the
  // part in view as the move began and a stage's width and height round it (room). A press on the minimap far away, on
  // Image Diff's 1179 × 30411 page, showed the copy half drawn in Chromium 143.
  const copyFor = (v: ImageView, el: HTMLElement) => v.scale <= began0 * COPY_REACH && v.scale >= peak * COPY_OUT && !!room && inside(seen(v, el), room);
  const watch = () => {
    const el = stage();
    if (!el || el.getAttribute('data-moving') !== 'copy') return;
    peak = Math.max(peak, shown.scale);
    if (!copyFor(shown, el)) el.setAttribute('data-moving', 'true');
  };
  const rest = () => { clearTimeout(still); still = undefined; stage()?.removeAttribute('data-moving'); draw(shown); };
  const settle = () => {
    clearTimeout(still);
    still = setTimeout(() => {
      still = undefined;
      if (frame) return;
      const el = stage();
      if (!el) return;
      // The copy again where the photo is (it may have been left behind), then drawn fresh: put away while the photo itself
      // moved, it is drawn fresh as it comes back.
      const away = el.getAttribute('data-moving') === 'true';
      el.removeAttribute('data-moving');
      draw(shown);
      if (!away) refresh();
    }, STILL_AFTER);
  };
  const tick = () => {
    frame = 0;
    const t = now() - began;
    shown = easeView(from, to, t);
    watch();
    draw(shown);
    if (t < EASE_MS) frame = raf(tick);
    else settle();
  };
  return {
    go(next, kind) {
      to = next;
      if (kind !== 'jump') moving(next);
      if (eases(kind, root())) {
        // From where it is drawn now, the whole ease again, as a CSS transition given a new end does; a glide (a new place
        // every frame) a little way in, GLIDE_START, so each frame still moves it.
        from = shown;
        began = now() - (kind === 'glide' ? GLIDE_START : 0);
        if (!frame) frame = raf(tick);
        return;
      }
      if (frame) { caf(frame); frame = 0; }
      from = next;
      shown = next;
      watch();
      draw(next);
      if (kind === 'jump') rest(); else settle();
    },
    shown: () => shown,
    hold() {
      if (frame) { caf(frame); frame = 0; }
      from = shown;
      to = shown;
      return shown;
    },
    destroy() {
      if (frame) caf(frame);
      frame = 0;
      clearTimeout(still);
      clearTimeout(fresh);
      if (freshFrame) caf(freshFrame);
      freshFrame = 0;
    },
  };
}

/** The moving copy is not for people: unseen by screen readers, nothing in it takes focus or a press (React and Respawn alike). */
export function markCopy(el: Element | null): void {
  if (!el) return;
  if (el.getAttribute('aria-hidden') !== 'true') el.setAttribute('aria-hidden', 'true');
  if (!el.hasAttribute('inert')) el.setAttribute('inert', '');
}

/**
 * Whether the moving copy can stand in for the photo: a picture of its own for each of the photo's (the photo and the
 * pictures among its layers), each loaded.
 */
export function copyReady(stage: HTMLElement): boolean {
  const copies = [...stage.querySelectorAll<HTMLElement>(':scope > .image-viewer-copy')];
  if (!copies.length) return false;
  const pictures = copies.flatMap((c) => (c instanceof HTMLImageElement ? [c] : [...c.querySelectorAll('img')]));
  const own = stage.querySelectorAll(':scope > .image-viewer-picture:not(.image-viewer-copy) img, :scope > img.image-viewer-image:not(.image-viewer-copy)').length;
  return pictures.length === own && pictures.every((p) => p.complete && p.naturalWidth > 0);
}

/**
 * Keeps the copy's layers (`copy`) a copy of the photo's (`layers`): their pictures are what the copy shows while the
 * photo moves. An attribute that changes (a picture's clip-path as a divider moves, its src) is changed on its copy at
 * once, the same element kept, so it stays drawn; anything added or taken away, and the copy is made again, a while
 * after (so it is drawn ahead of the next move) or when a move begins (`fresh()`), never while it moves. No ids in it
 * (they would be twice on the page); a video, a sound or a frame is left out of it (a comment in its place), not loaded
 * twice.
 */
export function mirrorLayers(layers: HTMLElement, copy: HTMLElement, isMoving: () => boolean): { fresh: () => void; destroy: () => void } {
  let dirty = true;
  let later: ReturnType<typeof setTimeout> | undefined;
  const leaveOut = (n: Node) => n.nodeType === 1 && /^(video|audio|iframe|object|embed)$/.test((n as Element).localName);
  const clone = (n: Node): Node => {
    if (leaveOut(n)) return document.createComment('');
    const c = n.cloneNode(false);
    if (c.nodeType === 1) (c as Element).removeAttribute('id');
    n.childNodes.forEach((k) => c.appendChild(clone(k)));
    return c;
  };
  const make = () => {
    clearTimeout(later);
    later = undefined;
    dirty = false;
    copy.replaceChildren(...[...layers.childNodes].map(clone));
  };
  // The copy of a node of the layers: the same place among the same parents.
  const twin = (node: Node): Node | null => {
    const path: number[] = [];
    for (let n: Node = node; n !== layers; ) {
      const p = n.parentNode;
      if (!p) return null;
      path.unshift(Array.prototype.indexOf.call(p.childNodes, n));
      n = p;
    }
    let at: Node | null = copy;
    for (const i of path) { at = at.childNodes[i] ?? null; if (!at) return null; }
    return at;
  };
  // A while after they change, once the photo is still: so the copy is drawn ahead of the next move.
  const soon = () => { if (later === undefined) later = setTimeout(() => { later = undefined; if (!dirty) return; if (isMoving()) soon(); else make(); }, 120); };
  const watch = typeof MutationObserver === 'undefined' ? null : new MutationObserver((records) => {
    if (dirty) { soon(); return; }
    for (const r of records) {
      const name = r.attributeName;
      if (r.type === 'attributes' && name) {
        if (name === 'id') continue;
        const t = twin(r.target);
        if (t && t.nodeType === 8) continue;
        if (t && t.nodeType === 1 && (t as Element).localName === (r.target as Element).localName) {
          const value = (r.target as Element).getAttribute(name);
          if (value === null) (t as Element).removeAttribute(name);
          else if ((t as Element).getAttribute(name) !== value) (t as Element).setAttribute(name, value);
          continue;
        }
      }
      dirty = true;
      soon();
      return;
    }
  });
  watch?.observe(layers, { childList: true, subtree: true, attributes: true, characterData: true });
  make();
  return {
    fresh: () => { if (dirty) make(); },
    destroy: () => { watch?.disconnect(); clearTimeout(later); },
  };
}
