// How an ImageViewer opens from a picture on the page and goes back into it (openFrom), for the React and the Respawn
// one alike (DOM, no React). The viewer fades in while a copy of the picture grows from the place it was pressed to
// where the viewer draws it; closing, the copy goes back while the viewer fades. People see where the photo came from
// and where it went, which a viewer that is simply there, then gone, does not say. The times and curves are
// src/styles/motion.json's (imageViewer), a Modal's; when the device asks for less motion, a fade alone.
//
// Closing, the viewer itself is already gone from the page (it is controlled: index null and it is not drawn), so
// what fades is a copy of it, kept from people (inert, aria-hidden), put where it was and taken away when the motion
// is over. A React Native viewer keeps the same numbers (motion.json) and the same rule: grow from the picture's
// place on the screen, go back to it, a fade alone with Reduce Motion.

import motion from './styles/motion.json';

/** A place on the screen, in px from the window's top left. */
export interface ViewerBox { left: number; top: number; width: number; height: number }
/** Where a photo opens from: an element on the page (the picture pressed), or its place on the screen. */
export type ViewerOrigin = Element | ViewerBox | null | undefined;
/** `openFrom`: one place, or a function of the photo's index (the viewer may close on another photo than it opened on). */
export type ViewerOpenFrom = ViewerOrigin | ((index: number) => ViewerOrigin);

export const VIEWER_OPEN_MS = motion.imageViewer.open.ms;
export const VIEWER_CLOSE_MS = motion.imageViewer.close.ms;

const curve = (e: number[]) => `cubic-bezier(${e.join(', ')})`;
const lessMotion = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canAnimate = (el: Element | null | undefined): el is HTMLElement => !!el && typeof (el as HTMLElement).animate === 'function';

/** The origin for a photo: `openFrom` itself, or what it returns for the index. */
export function originFor(openFrom: ViewerOpenFrom, index: number): ViewerOrigin {
  return typeof openFrom === 'function' ? openFrom(index) : openFrom;
}

/** Where a picture w by h is drawn when it is fitted whole inside a box, centred (object-fit: contain). */
export function containBox(box: ViewerBox, w: number, h: number): ViewerBox {
  if (!(w > 0) || !(h > 0) || !(box.width > 0) || !(box.height > 0)) return box;
  const scale = Math.min(box.width / w, box.height / h);
  const width = w * scale;
  const height = h * scale;
  return { left: box.left + (box.width - width) / 2, top: box.top + (box.height - height) / 2, width, height };
}

const boxOf = (el: Element): ViewerBox => {
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
};

/** What an origin gives the motion: its place, its corners, and the picture to fly (an <img>'s own, when it is one). */
export function originPlace(origin: ViewerOrigin): { box: ViewerBox; radius: string; src: string | null; el: HTMLElement | null } | null {
  if (!origin) return null;
  if (typeof Element !== 'undefined' && origin instanceof Element) {
    if (!origin.isConnected) return null;
    const img = origin.localName === 'img' ? origin as HTMLImageElement : null;
    const style = getComputedStyle(origin);
    const whole = boxOf(origin);
    // A picture fitted whole in its box (object-fit: contain) paints only part of it.
    const box = img && style.objectFit === 'contain' ? containBox(whole, img.naturalWidth, img.naturalHeight) : whole;
    if (!(box.width > 0 && box.height > 0)) return null;
    return { box, radius: style.borderRadius || '0px', src: img ? img.currentSrc || img.src || null : null, el: origin as HTMLElement };
  }
  const box = origin as ViewerBox;
  return box.width > 0 && box.height > 0 ? { box: { left: box.left, top: box.top, width: box.width, height: box.height }, radius: '0px', src: null, el: null } : null;
}

/** The viewer's own picture, once it is drawn: not its lighter copy, not one put away. */
function shownPicture(viewer: HTMLElement): HTMLImageElement | null {
  const all = viewer.querySelectorAll<HTMLImageElement>('.image-viewer-stage .image-viewer-image');
  for (let i = 0; i < all.length; i += 1) if (!all[i].closest('.image-viewer-copy, [hidden]')) return all[i];
  return null;
}

/** Where the viewer draws its picture now; the whole picture in the stage when it is zoomed past it. */
function drawnBox(picture: HTMLImageElement, w: number, h: number): ViewerBox | null {
  const stage = picture.closest('.image-viewer-stage');
  if (!stage) return null;
  const room = boxOf(stage);
  if (!(room.width > 0 && room.height > 0)) return null;
  const box = containBox(boxOf(picture), w, h);
  const inside = box.width <= room.width + 1 && box.height <= room.height + 1 && box.left >= room.left - 1 && box.top >= room.top - 1;
  return inside ? box : containBox(room, w, h);
}

const frame = (b: ViewerBox, radius: string) => ({ left: `${b.left}px`, top: `${b.top}px`, width: `${b.width}px`, height: `${b.height}px`, borderRadius: radius });

/** A copy of the picture, over the viewer, flown from one place to another; it stays at the end until taken away. */
function fly(parent: Node, src: string, from: ViewerBox, fromRadius: string, to: ViewerBox, toRadius: string, ms: number, easing: string) {
  const ghost = document.createElement('img');
  ghost.src = src;
  ghost.alt = '';
  ghost.setAttribute('aria-hidden', 'true');
  ghost.className = 'image-viewer-ghost';
  Object.assign(ghost.style, { position: 'fixed', zIndex: '61', objectFit: 'cover', pointerEvents: 'none', margin: '0', ...frame(from, fromRadius) });
  parent.appendChild(ghost);
  const run = ghost.animate([frame(from, fromRadius), frame(to, toRadius)], { duration: ms, easing, fill: 'forwards' });
  return { ghost, finished: run.finished.then(() => undefined, () => undefined) };
}

/**
 * The viewer has just been drawn: it fades in, and its picture grows from `origin` when that is on the page. Returns
 * what stops it early (the viewer closed while it opened).
 */
export function viewerEnter(viewer: HTMLElement | null, origin: ViewerOrigin, src: string): () => void {
  if (!canAnimate(viewer)) return () => {};
  if (lessMotion()) {
    viewer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: motion.imageViewer.reducedMotion.inMs, easing: 'linear' });
    return () => {};
  }
  const ms = VIEWER_OPEN_MS;
  const easing = curve(motion.imageViewer.open.easing);
  // Where it comes from is read now: the page under the viewer may move while it opens.
  const place = originPlace(origin);
  const fade = viewer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, easing });
  if (!place) return () => fade.cancel();
  let stopped = false;
  let undo: (() => void) | null = null;
  // The viewer fits its picture to the stage once it knows its size, a frame or two after it is drawn: the copy sets
  // off when the picture has a size and has kept its place for a frame. A picture that never loads: the fade alone.
  let tries = 0;
  let last = '';
  const start = () => {
    if (stopped) return;
    const real = viewer.isConnected ? shownPicture(viewer) : null;
    const to = real && real.complete && real.naturalWidth > 0 ? drawnBox(real, real.naturalWidth, real.naturalHeight) : null;
    const now = to ? `${to.left} ${to.top} ${to.width} ${to.height}` : '';
    if (!real || !to || now !== last) {
      last = now;
      tries += 1;
      if (tries < 30) requestAnimationFrame(start);
      return;
    }
    const holder = real.closest<HTMLElement>('.image-viewer-picture') ?? real;
    const hide = holder.animate([{ opacity: 0 }, { opacity: 0 }], { duration: ms });
    const there = place.el && canAnimate(place.el) ? place.el.animate([{ opacity: 0 }, { opacity: 0 }], { duration: ms }) : null;
    const flight = fly(viewer.parentNode || document.body, place.src || src, place.box, place.radius, to, '0px', ms, easing);
    undo = () => { flight.ghost.remove(); hide.cancel(); there?.cancel(); };
    flight.finished.then(() => undo?.());
  };
  requestAnimationFrame(start);
  return () => { stopped = true; fade.cancel(); undo?.(); };
}

/**
 * The viewer has just closed. `viewer` is the element it was (it may already be off the page) and `parent` where it
 * sat: a copy of it fades there while its picture goes back into `origin`, then both are taken away.
 */
export function viewerLeave(viewer: HTMLElement | null, parent: Node | null, origin: ViewerOrigin, src: string): void {
  if (!viewer || !parent || !canAnimate(viewer) || !(parent as Node).isConnected) return;
  // The picture's own size, from the viewer's picture (it keeps it off the page).
  const own = shownPicture(viewer);
  const w = own ? own.naturalWidth : 0;
  const h = own ? own.naturalHeight : 0;
  const copy = viewer.cloneNode(true) as HTMLElement;
  copy.setAttribute('aria-hidden', 'true');
  copy.setAttribute('inert', '');
  copy.setAttribute('data-leaving', '');
  copy.removeAttribute('role');
  copy.removeAttribute('aria-modal');
  copy.removeAttribute('tabindex');
  copy.removeAttribute('id');
  copy.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
  copy.style.pointerEvents = 'none';
  parent.appendChild(copy);
  const less = lessMotion();
  const ms = less ? motion.imageViewer.reducedMotion.outMs : VIEWER_CLOSE_MS;
  const easing = less ? 'linear' : curve(motion.imageViewer.close.easing);
  const fade = copy.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing, fill: 'forwards' });
  const place = less ? null : originPlace(origin);
  const real = place ? shownPicture(copy) : null;
  const from = real && w > 0 && h > 0 ? drawnBox(real, w, h) : null;
  let flight: ReturnType<typeof fly> | null = null;
  let there: Animation | null = null;
  if (place && real && from) {
    const holder = real.closest<HTMLElement>('.image-viewer-picture') ?? real;
    holder.style.opacity = '0';
    copy.querySelectorAll<HTMLElement>('.image-viewer-copy').forEach((el) => { el.style.opacity = '0'; });
    there = place.el && canAnimate(place.el) ? place.el.animate([{ opacity: 0 }, { opacity: 0 }], { duration: ms }) : null;
    flight = fly(parent, place.src || src, from, '0px', place.box, place.radius, ms, easing);
  }
  let over = false;
  const done = () => {
    if (over) return;
    over = true;
    copy.remove();
    flight?.ghost.remove();
    there?.cancel();
  };
  Promise.all([fade.finished.catch(() => undefined), flight?.finished]).then(done);
  // A tab in the background runs no frames: never left over the page.
  setTimeout(done, ms + 150);
}
