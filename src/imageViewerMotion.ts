// How the ImageViewer moves the photo on the screen, for the React and the Respawn one alike (DOM, no React): the ease a
// frame at a time, and a huge picture's lighter copy in its place while it zooms. The rules it goes by are in
// imageViewer.ts (easeView, EASE_MS, GLIDE_START, STILL_AFTER, lightShows); the copy is made in imageViewerLight.ts.
//
// The lighter copy (22 Dec 2026, Image Diff: John, "when I do a mouse wheel scroll... it stutters.. briefly for a moment
// a few frames, and then becomes smooth"; then "Ideally when they are focused in view.. they should see the full
// image.. but during zoom or other operations... we could use a lighter or cached image"). A Chrome trace of Image
// Diff's whole pages (2880 × 10518 and 1179 × 28980 px PNGs, 121 and 137 MB once opened, two at once) showed why it
// stuttered: whenever the photo was drawn at a new size, Chrome opened the whole PNG again (85 to 117 ms a picture), and
// the frame waited for it. Two tries came first (ImageViewer attempts 1 and 2 in the history): a copy of the full
// picture drawn ahead in a layer of its own; it left the picture half drawn zooming out, and kept from that, it still
// waited as a zoom began. The same pages at half size: no frame waited, and none was half drawn.
//
// So the copy is a lighter one, made once (8 million px at most): in a layer of its own after the photo, unseen at rest
// (opacity 0 is kept ready, not shown), and only for a photo with a picture over LIGHT_OVER px. The stage carries
// data-light while it is drawn in the photo's place: through a move that zooms, and wherever it is as sharp as the screen
// (lightShows; zoomed out, at Fit). Still and zoomed in closer, the photo itself is drawn again: the browser shows that
// frame once it is drawn, so the copy stays until then. A drag doesn't change which is drawn.
//
// Layers (children): the copy holds a copy of their pictures (<img>), from their lighter copies, kept in step as they
// change (a divider's clip-path); the rest of them (a line, a canvas, a box) stays in the photo's box, over the copy,
// moved with it.

import { EASE_MS, GLIDE_START, STILL_AFTER, ImageView, easeView } from './imageViewer';

/** What moved the photo: a step (a click, − +, a key, Fit, the field), a glide (the wheel, a pinch, the slider, the minimap), a drag, or a jump (a new photo, at once). */
export type MotionKind = 'step' | 'glide' | 'drag' | 'jump';

export interface MotionOptions {
  /** The stage: it carries data-moving while the photo moves, and STILL_AFTER after; data-light while the lighter copy is drawn. */
  stage: () => HTMLElement | null;
  /**
   * The viewer itself: its data-ease says what eases (a test hook, 21 Dec 2026): none, or "all", every change but a drag;
   * "steps", only a step (as before 21 Dec); "off", none.
   */
  root: () => HTMLElement | null;
  /** Draws a view: the photo and its copy placed, and the minimap's box. */
  draw: (view: ImageView) => void;
  /** Whether the lighter copy is drawn at a view (`zooming`: a move that zooms is on): false when the photo has none. */
  light?: (view: ImageView, zooming: boolean) => boolean;
  /**
   * Opens the photo's huge pictures out of the way (openHuge, src/imageViewerLight.ts) and says when they are: the
   * photo takes over from its lighter copy only then, and a zoom in asks as it begins.
   */
  open?: () => Promise<unknown>;
}

export interface Motion {
  /** Moves to `to` (the view it is going to, already kept on the stage): eased or at once by `kind`. */
  go: (to: ImageView, kind: MotionKind) => void;
  /** The view drawn now (part way through an ease, or where it went). */
  shown: () => ImageView;
  /** Stops an ease where it is drawn now, and goes on from there (a drag taken up while it eases). */
  hold: () => ImageView;
  /** Says again whether the lighter copy is drawn (a copy just made, the stage resized); not while it moves. */
  relight: () => void;
  /** Lets go of its timers (the viewer closed). */
  destroy: () => void;
}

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

export function viewerMotion({ stage, root, draw, light, open }: MotionOptions, start: ImageView): Motion {
  let shown = start;
  let from = start;
  let to = start;
  let began = 0;
  let zooming = false;
  let frame = 0;
  let still: ReturnType<typeof setTimeout> | undefined;
  const raf = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (f: FrameRequestCallback) => setTimeout(() => f(now()), 16) as unknown as number;
  const caf = typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame : (id: number) => clearTimeout(id);

  // The lighter copy drawn, or the photo itself: data-light on the stage. From the copy to the photo only once the
  // photo's huge pictures are opened (22 Dec 2026): Safari's engine opens a huge picture on the page's own thread the
  // first time it must draw it, and the frame waited (to 100% on Image Diff-sized pages 100–118 ms, as an iPhone to
  // 800% 118–136 ms); opened out of the way first (70–210 ms, the copy still drawn, frames on time), 19–26 ms.
  let opening = 0; // the turn of a change to the photo that waits for it to be opened; 0: none
  let turns = 0;
  const lit = (at: ImageView) => {
    const el = stage();
    if (!el) return;
    const on = !!light?.(at, zooming);
    const has = el.hasAttribute('data-light');
    if (on) {
      opening = 0;
      if (!has) el.setAttribute('data-light', '');
      return;
    }
    if (!has || opening) return;
    if (!open) { el.removeAttribute('data-light'); return; }
    turns += 1;
    const turn = turns;
    opening = turn;
    const opened = () => {
      if (opening !== turn) return; // the copy is wanted again, or a later change took over
      opening = 0;
      stage()?.removeAttribute('data-light');
    };
    open().then(opened, opened);
  };
  // Moving: the stage carries data-moving from the first change to STILL_AFTER after the last frame drawn. A move that
  // zooms draws the lighter copy from its first frame to its end.
  const moving = (next: ImageView) => {
    const el = stage();
    if (!el) return;
    if (!el.hasAttribute('data-moving')) el.setAttribute('data-moving', 'true');
    // A zoom in that begins on the copy: the photo's pictures asked for now, so they are opened by the time it rests.
    if (!zooming && next.scale > shown.scale && el.hasAttribute('data-light')) open?.().catch(() => undefined);
    if (next.scale !== shown.scale) zooming = true;
    lit(next);
    clearTimeout(still);
    still = undefined;
  };
  const rest = () => {
    clearTimeout(still);
    still = undefined;
    zooming = false;
    stage()?.removeAttribute('data-moving');
    lit(shown);
    draw(shown);
  };
  const settle = () => {
    clearTimeout(still);
    still = setTimeout(() => {
      still = undefined;
      if (!frame) rest();
    }, STILL_AFTER);
  };
  const tick = () => {
    frame = 0;
    const t = now() - began;
    shown = easeView(from, to, t);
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
    relight() {
      if (!stage()?.hasAttribute('data-moving')) lit(shown);
    },
    destroy() {
      if (frame) caf(frame);
      frame = 0;
      clearTimeout(still);
    },
  };
}

/** The copy is not for people: unseen by screen readers, nothing in it takes focus or a press (React and Respawn alike). */
export function markCopy(el: Element | null): void {
  if (!el) return;
  if (el.getAttribute('aria-hidden') !== 'true') el.setAttribute('aria-hidden', 'true');
  if (!el.hasAttribute('inert')) el.setAttribute('inert', '');
}

/**
 * Keeps the copy's layers (`copy`) a copy of the photo's (`layers`): their pictures are what the copy shows, each from
 * the address `srcFor` gives (its lighter copy's). An attribute that changes (a picture's clip-path as a divider moves,
 * its src) is changed on its copy at once, the same element kept, so it stays drawn; anything added or taken away, and
 * the copy is made again, a while after (so it is drawn ahead of the next move), when a move begins (`fresh()`) or when
 * asked (`redo()`, a lighter copy just made), never while it moves. No ids in it (they would be twice on the page); a
 * video, a sound or a frame is left out of it (a comment in its place), not loaded twice.
 */
export function mirrorLayers(layers: HTMLElement, copy: HTMLElement, isMoving: () => boolean, srcFor: (src: string) => string = (s) => s): { fresh: () => void; redo: () => void; destroy: () => void } {
  let dirty = true;
  let later: ReturnType<typeof setTimeout> | undefined;
  const leaveOut = (n: Node) => n.nodeType === 1 && /^(video|audio|iframe|object|embed)$/.test((n as Element).localName);
  const clone = (n: Node): Node => {
    if (leaveOut(n)) return document.createComment('');
    const c = n.cloneNode(false);
    if (c.nodeType === 1) {
      const el = c as Element;
      el.removeAttribute('id');
      if (el.localName === 'img') {
        const src = el.getAttribute('src');
        if (src !== null) el.setAttribute('src', srcFor(src));
        el.removeAttribute('srcset');
      }
    }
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
        if (name === 'id' || name === 'srcset') continue;
        const t = twin(r.target);
        if (t && t.nodeType === 8) continue;
        if (t && t.nodeType === 1 && (t as Element).localName === (r.target as Element).localName) {
          const raw = (r.target as Element).getAttribute(name);
          const value = raw !== null && name === 'src' && (t as Element).localName === 'img' ? srcFor(raw) : raw;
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
    redo: () => { dirty = true; if (isMoving()) soon(); else make(); },
    destroy: () => { watch?.disconnect(); clearTimeout(later); },
  };
}
