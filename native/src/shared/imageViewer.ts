// COPIED by native/build.mjs from NURVUS's src/imageViewer.ts, as it is but its imports (./components/ImageViewer/metrics.json -> ./imageViewerMetrics.json).
// Do not edit: change src/imageViewer.ts, then `npm run copy` in native/.
// The rules of the ImageViewer, shared by the React and the Respawn one (no
// React here): the zoom steps, zooming about a point, keeping the photo over
// the stage, and what each key does.
//
// Two scales. A view's `scale` is of Fit (1 is the whole photo in the stage), and moves and zooms the photo. The
// percent people read, type and slide is of the photo's own pixels, as
// 100% means the image at its own size and Fit means fitted to the window: 100% is one of its pixels to one of the screen's, as in Image Slicer, and Fit is
// whatever percent that is ("31%" for a big photo). `fitScale` turns one into the other: how many screen px one of
// the photo's px is at Fit. Until the photo's size is known (it hasn't loaded, or it has none of its own, an SVG
// without width and height, or it can't be loaded) it is left out, and the percent is of Fit as before.
//
// The minimap's rules are here too (its sizes in ImageViewer's metrics.json), so a native ImageViewer can take them as
// they are: @nurvus/native has none yet.

import metrics from './imageViewerMetrics.json';

/**
 * How far out and how close it zooms: 10% to 800% of the photo's own size, Image Slicer's CANVAS_ZOOM_MIN and
 * CANVAS_ZOOM_MAX (FieldRun follows them too), in its pixels as Image Slicer counts them. Fit is always in reach: for a photo whose Fit is under 10% (a
 * 20,000 px panorama) or over 800% (a 32 px icon) the range is widened to it (zoomLimits).
 */
export const MIN_ZOOM = 0.1;
export const MAX_ZOOM = 8;

/** The steps the − and + buttons and keys move through, of the photo's own size: Image Slicer's CANVAS_ZOOM_STEPS. */
export const ZOOM_STEPS = [MIN_ZOOM, 0.25, 0.5, 1, 2, 4, MAX_ZOOM];

/** A known fitScale (a number above 0), or 1: the percent of Fit, for a photo whose size isn't known. */
function perFit(fitScale?: number | null): number {
  return fitScale && fitScale > 0 && Number.isFinite(fitScale) ? fitScale : 1;
}

/** A view's scale of the photo's own size (1 = its real size): of Fit while its size isn't known. */
export function realScaleOf(scale: number, fitScale?: number | null): number {
  return scale * perFit(fitScale);
}

/** How far out and how close a view can zoom (of Fit). */
export interface ZoomLimits { min: number; max: number }

/**
 * The zoom's limits as views (of Fit): 10% to 800% of the photo's own size, widened to take in Fit (1). Its size not
 * known: 10% to 800% of Fit.
 */
export function zoomLimits(fitScale?: number | null): ZoomLimits {
  const k = perFit(fitScale);
  return { min: Math.min(MIN_ZOOM / k, 1), max: Math.max(MAX_ZOOM / k, 1) };
}

const FIT_LIMITS: ZoomLimits = { min: MIN_ZOOM, max: MAX_ZOOM };

/** Where the photo is: its scale, and how far it is moved (px, from the stage's top left). */
export interface ImageView { scale: number; x: number; y: number }

/** The whole photo in the stage. */
export const FIT: ImageView = { scale: 1, x: 0, y: 0 };

/**
 * Keeps the photo on the stage, one way at a time: where it is bigger than the stage it covers it (no gap at an edge),
 * and where it is smaller it sits in the middle, as at Fit, with nothing to move it to. At 1 it is Fit.
 *
 * `picture` is where the photo itself sits in the stage at Fit (fitPicture: a tall page is a narrow strip in the middle
 * of a wide stage). Left out, the photo is taken to fill the stage at Fit, as before it was known. With it, a narrow
 * photo zoomed in stays across the middle until it is wider than the stage: a zoom with the pointer beside it cannot
 * push it off the stage (without this, Image Diff's 1179 px phone page, zoomed at the pointer beside it, goes to
 * x = −196 and the stage is empty).
 */
export function clampView(view: ImageView, width: number, height: number, limits: ZoomLimits = FIT_LIMITS, picture: ImageView = FIT): ImageView {
  const scale = Math.min(Math.max(view.scale, limits.min), limits.max);
  if (scale === 1) return FIT;
  // One way: the stage's length, how far in the photo starts at Fit, and the view's offset.
  const keep = (size: number, inset: number, at: number) => {
    const length = scale * (size - 2 * inset);
    if (length <= size) return (size * (1 - scale)) / 2;
    return Math.min(-scale * inset, Math.max(size - length - scale * inset, at));
  };
  return { scale, x: keep(width, picture.x, view.x), y: keep(height, picture.y, view.y) };
}

/** Zoom to `scale`, keeping the point (px, py) of the stage where it is: the spot under the pointer stays under it. */
export function zoomAt(
  view: ImageView, scale: number, px: number, py: number, width: number, height: number, limits: ZoomLimits = FIT_LIMITS, picture: ImageView = FIT,
): ImageView {
  const to = Math.min(Math.max(scale, limits.min), limits.max);
  const k = to / view.scale;
  return clampView({ scale: to, x: px - (px - view.x) * k, y: py - (py - view.y) * k }, width, height, limits, picture);
}

/**
 * A photo's zoom as it was when the viewer moved on to another (keepZoom): its percent of the photo's own size, the
 * view it was in, and the photo's size in its own pixels.
 */
export interface KeptZoom { real: number; view: ImageView; w: number; h: number }

/**
 * Where the next photo starts when the zoom is kept (keepZoom): at the same percent of its own size. Fit stays Fit. A
 * photo of the same pixel size is shown at the very place the last one was (the same part of both pictures, to flip
 * between two versions of one); a photo of another size has no same place, so it starts from its middle. `fitScale`,
 * `w` and `h` are the next photo's, `width` and `height` the stage's.
 */
export function keptView(
  kept: KeptZoom, fitScale: number, w: number, h: number, width: number, height: number, limits: ZoomLimits = FIT_LIMITS, picture: ImageView = FIT,
): ImageView {
  if (kept.view.scale === 1 || !(fitScale > 0)) return FIT;
  if (kept.w === w && kept.h === h) return clampView(kept.view, width, height, limits, picture);
  return zoomAt(FIT, kept.real / fitScale, width / 2, height / 2, width, height, limits, picture);
}

/**
 * How long after the last frame of a move the photo counts as still moving (ms): the stage keeps data-moving, and a
 * zoom keeps a huge picture's lighter copy till then (lightShows), so a wheel turned again soon goes on with it
 * (src/imageViewerMotion.ts).
 *
 * The flicker it is made for (Image Diff): an eased zoom drawn by a CSS transition is an animation the
 * browser runs on its own, and each new wheel step started a new one. For every one the browser draws the photo again at
 * the size it zooms to, and on a picture of 2880 × 11334 or 1179 × 30411 px it couldn't in a frame, so it showed the
 * parts it had: the picture vanished or came back half drawn, 2 to 6 times in a 4-second zoom and drag. The viewer now
 * draws its eases itself, a frame at a time (EASE_MS): 0 times.
 */
export const STILL_AFTER = 150;

/**
 * How long a step eases to where it goes (ms): a click, − +, a key, Fit, the field. The ease is drawn by the viewer, a
 * frame at a time (easeView), not by a CSS transition: one restarted for every wheel step was the flicker STILL_AFTER
 * tells of. A new step while it eases starts a new ease from where the photo is drawn, as a CSS transition does. The
 * wheel, a pinch, the slider and the minimap ease so too, a little way in (GLIDE_START). A drag follows the pointer at
 * once. With prefers-reduced-motion, none eases.
 */
export const EASE_MS = 150;

/**
 * How far into the ease (ms) a new place from the wheel, a pinch, the slider or the minimap starts it, so that they
 * ease as the +/- actions do. They
 * give a new place every frame (60 to 120 a second), and an ease started again from its first ms for each hardly moved:
 * 0.43 s into a wheel zoom on Image Diff the photo had grown 11% as much as with no ease at all. Started a 60th of a
 * second in, each frame goes a quarter to a third of the way left, so the photo keeps up, and once they stop it comes to
 * rest within the ease (EASE_MS).
 */
export const GLIDE_START = 1000 / 60;

/** CSS's `ease-out`, cubic-bezier(0, 0, 0.58, 1): how far along (0 to 1) an ease is, `t` of its time gone (0 to 1). */
export function easeOut(t: number): number {
  if (!(t > 0)) return 0;
  if (t >= 1) return 1;
  // x(u) = 3(1−u)u²·0.58 + u³ and y(u) = 3(1−u)u² + u³ (the curve's own parameter u): find the u where x(u) = t.
  const x = (u: number) => 3 * (1 - u) * u * u * 0.58 + u * u * u;
  const dx = (u: number) => 3 * 0.58 * (2 * u - 3 * u * u) + 3 * u * u;
  let u = t;
  for (let i = 0; i < 8; i += 1) {
    const d = dx(u);
    if (Math.abs(d) < 1e-6) break;
    u = Math.min(1, Math.max(0, u - (x(u) - t) / d));
  }
  // A few halvings if Newton's steps did not land (they do, but the curve is flat at 0).
  let lo = 0; let hi = 1;
  for (let i = 0; i < 30 && Math.abs(x(u) - t) > 1e-7; i += 1) { u = (lo + hi) / 2; if (x(u) < t) lo = u; else hi = u; }
  return 3 * (1 - u) * u * u + u * u * u;
}

/**
 * A view part of the way (`k`, 0 to 1) from `from` to `to`: its scale and its offsets each by the same share, as a CSS
 * transition of `translate(x, y) scale(s)` goes. A zoom about a point keeps that point still all the way.
 */
export function mixView(from: ImageView, to: ImageView, k: number): ImageView {
  if (k >= 1) return to;
  if (k <= 0) return from;
  return { scale: from.scale + (to.scale - from.scale) * k, x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k };
}

/** Where an ease is `elapsed` ms after it started from `from` towards `to` (EASE_MS long, CSS's ease-out); `to` once it is done. */
export function easeView(from: ImageView, to: ImageView, elapsed: number, duration = EASE_MS): ImageView {
  return elapsed >= duration ? to : mixView(from, to, easeOut(elapsed / duration));
}

/** Whether the whole photo is on the stage at a view, nothing out of sight to move to: at Fit, or zoomed out. */
export function pictureFits(view: ImageView, picture: ImageView, width: number, height: number): boolean {
  return view.scale * (width - 2 * picture.x) <= width + 0.5 && view.scale * (height - 2 * picture.y) <= height + 0.5;
}

/** A box in the photo's own pixels. */
export interface PictureBox { x: number; y: number; width: number; height: number }

/**
 * The part of the photo the stage shows (its own pixels, w × h), for the minimap's box. `picture` is its fit
 * (fitPicture(w, h, width, height)).
 */
export function visiblePart(view: ImageView, picture: ImageView, width: number, height: number, w: number, h: number): PictureBox {
  const s = view.scale * picture.scale;
  if (!(s > 0 && w > 0 && h > 0)) return { x: 0, y: 0, width: w, height: h };
  const left = view.x + view.scale * picture.x;
  const top = view.y + view.scale * picture.y;
  const x0 = Math.min(w, Math.max(0, -left / s));
  const y0 = Math.min(h, Math.max(0, -top / s));
  const x1 = Math.min(w, Math.max(0, (width - left) / s));
  const y1 = Math.min(h, Math.max(0, (height - top) / s));
  return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
}

/**
 * The view, at its zoom, with the photo's point (px, py), in its own pixels, in the middle of the stage, kept on the
 * stage (clampView): where a press on the minimap goes, and its box dragged.
 */
export function centreOn(view: ImageView, px: number, py: number, picture: ImageView, width: number, height: number, limits: ZoomLimits = FIT_LIMITS): ImageView {
  const s = view.scale * picture.scale;
  return clampView({ scale: view.scale, x: width / 2 - s * px - view.scale * picture.x, y: height / 2 - s * py - view.scale * picture.y }, width, height, limits, picture);
}

/** The minimap: 'auto' shows it while the photo doesn't fit the stage (hidden at Fit); 'on' whenever there is a photo; 'off' never. */
export type MinimapMode = 'auto' | 'on' | 'off';
/** Which corner of the stage it sits over. */
export type MinimapPlacement = 'bottom-right' | 'top-right';
/** How big it may be: small at most 128 × 192, medium 192 × 288 (metrics.json). */
export type MinimapSize = 'small' | 'medium';

/** The minimap's numbers (px), from ImageViewer's metrics.json. */
export const MINIMAP = {
  inset: metrics.minimapInset,
  padding: metrics.minimapPadding,
  edge: metrics.borderWidth,
  minWidth: metrics.minimapMinWidth,
  viewMin: metrics.minimapViewMin,
  clear: metrics.minimapClear,
  sizes: metrics.sizes as Record<MinimapSize, { width: number; height: number }>,
};

/**
 * The minimap's picture, in px: the whole photo (w × h) at most its size's box, and no taller than `room` (what the stage
 * leaves it). `k` is the page's text size over 16 (its sizes are rem). Null when it has no room to be of use.
 */
export function minimapBox(w: number, h: number, size: MinimapSize = 'small', room = Infinity, k = 1): { width: number; height: number } | null {
  const max = MINIMAP.sizes[size] ?? MINIMAP.sizes.small;
  const most = Math.min(max.height * k, room);
  if (!(w > 0 && h > 0) || most < MINIMAP.minWidth * k) return null;
  const s = Math.min((max.width * k) / w, most / h);
  return { width: Math.max(1, Math.round(w * s)), height: Math.max(1, Math.round(h * s)) };
}

/**
 * How far the stage lets the minimap's picture reach, in px, from its corner: the stage's height less its inset at both
 * ends, or, beside the previous / next arrow (`arrow`, its top and bottom in the stage), to 8 short of it; less the
 * frame round the picture.
 */
export function minimapRoom(stageHeight: number, placement: MinimapPlacement, arrow: { top: number; bottom: number } | null, k = 1): number {
  const inset = MINIMAP.inset * k;
  const frame = 2 * (MINIMAP.padding * k + MINIMAP.edge);
  const reach = !arrow
    ? stageHeight - 2 * inset
    : placement === 'top-right' ? arrow.top - MINIMAP.clear * k - inset : stageHeight - inset - arrow.bottom - MINIMAP.clear * k;
  return reach - frame;
}

/** What the minimap's box needs to know: its picture's size (minimapBox), the photo's (w × h) and fit, the stage's, the text size. */
export interface MinimapGeometry { box: { width: number; height: number }; w: number; h: number; picture: ImageView; width: number; height: number; k: number }

/**
 * The minimap's box round the part in view, in the minimap picture's px: never under MINIMAP.viewMin (8) a side, about the
 * same middle, so it stays in sight at 800% of a long page.
 */
export function minimapViewBox(view: ImageView, g: MinimapGeometry): { left: number; top: number; width: number; height: number } {
  const part = visiblePart(view, g.picture, g.width, g.height, g.w, g.h);
  const kx = g.box.width / g.w;
  const ky = g.box.height / g.h;
  const least = MINIMAP.viewMin * g.k;
  const side = (at: number, length: number) => (length >= least ? [at, length] : [at - (least - length) / 2, least]);
  const [left, width] = side(part.x * kx, part.width * kx);
  const [top, height] = side(part.y * ky, part.height * ky);
  return { left, top, width, height };
}

/** Where the minimap's words put the part in view: "12% to 18% down, 0% to 100% across" (its keys say it as they move it). */
export function visibleWords(part: PictureBox, w: number, h: number): string {
  const p = (n: number) => `${Math.round(Math.min(1, Math.max(0, n)) * 100)}%`;
  return `${p(part.y / h)} to ${p((part.y + part.height) / h)} down, ${p(part.x / w)} to ${p((part.x + part.width) / w)} across`;
}

/**
 * The next of Image Slicer's steps (10%, 25%, 50%, 100%, 200%, 400%, 800% of the photo's own size) in (1) or out (-1)
 * from a view, as a view; past the last, the limit. Fit is not a step: from Fit (31%) + goes to 50%, − to 25%, as in
 * Image Slicer; Fit has its own button and 0.
 */
export function stepZoom(scale: number, direction: 1 | -1, fitScale?: number | null): number {
  const k = perFit(fitScale);
  const limits = zoomLimits(fitScale);
  const real = scale * k;
  const next = direction > 0 ? ZOOM_STEPS.find((s) => s > real * 1.001) : [...ZOOM_STEPS].reverse().find((s) => s < real * 0.999);
  const view = next === undefined ? (direction > 0 ? limits.max : limits.min) : next / k;
  return Math.min(Math.max(view, limits.min), limits.max);
}

/** The CSS transform for a view (transform-origin is the top left). */
export function transformOf(view: ImageView): string {
  return `translate(${view.x}px, ${view.y}px) scale(${view.scale})`;
}

/**
 * Where a picture of its own size (w × h, its pixels) sits in a stage of W × H at Fit: its scale, and how far in from
 * the stage's top left it starts. The whole picture, in the middle, as `object-fit: contain` draws it. Layers over the
 * photo are drawn in its pixels and moved by this, so they sit on it exactly (for Image Diff).
 */
export function fitPicture(w: number, h: number, W: number, H: number): ImageView {
  if (!(w > 0 && h > 0 && W > 0 && H > 0)) return FIT;
  const scale = Math.min(W / w, H / h);
  return { scale, x: (W - w * scale) / 2, y: (H - h * scale) / 2 };
}

/**
 * The CSS transform for the photo and its layers in their own pixels (transform-origin the top left): the picture's
 * fit, then the view. The same place on the screen as transformOf(view) draws the photo alone.
 */
export function pictureTransformOf(view: ImageView, fit: ImageView): string {
  return `translate(${view.x + view.scale * fit.x}px, ${view.y + view.scale * fit.y}px) scale(${view.scale * fit.scale})`;
}

/**
 * The point of the picture, in its own pixels, under a point of the stage (px from the stage's top left): what a press
 * there touches. The other way round from pictureTransformOf. Not kept inside the picture: a press beside it gives a
 * point under 0 or over its size.
 */
export function picturePoint(view: ImageView, fit: ImageView, x: number, y: number): { x: number; y: number } {
  const scale = view.scale * fit.scale;
  if (!(scale > 0)) return { x: 0, y: 0 };
  return { x: (x - view.x - view.scale * fit.x) / scale, y: (y - view.y - view.scale * fit.y) / scale };
}

/**
 * A picture with nothing in it, `width` × `height` of its own pixels, as an address for `src`: the viewer then frames
 * a surface of that size that your layers draw on (a canvas), with no photo under it.
 */
export function blankPicture(width: number, height: number): string {
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"/>`)}`;
}

/** Where the picture is drawn now, for what is drawn on it: told to onViewChange. */
export interface PictureView {
  /** How many screen px one of the picture's px is now (the fit times the zoom). */
  scale: number;
  /** The picture's left edge, in px from the stage's left. */
  x: number;
  /** The picture's top edge, in px from the stage's top. */
  y: number;
  /** The picture's own width, in its pixels. */
  width: number;
  /** The picture's own height, in its pixels. */
  height: number;
  /** The zoom, of Fit: 1 is the whole picture in the stage. */
  zoom: number;
}

/** Where a picture of w × h is drawn for a view and its fit (pictureTransformOf, as numbers). */
export function pictureViewOf(view: ImageView, fit: ImageView, w: number, h: number): PictureView {
  return { scale: view.scale * fit.scale, x: view.x + view.scale * fit.x, y: view.y + view.scale * fit.y, width: w, height: h, zoom: view.scale };
}

/** Two fingers on the stage: their middle (px from the stage's top left) and how far apart they are. */
export interface Pinch { x: number; y: number; distance: number }

export function pinchOf(a: { x: number; y: number }, b: { x: number; y: number }): Pinch {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, distance: Math.hypot(a.x - b.x, a.y - b.y) };
}

/**
 * The view two fingers ask for: `from` is the view when the second finger landed and `start` the fingers then; `now`
 * the fingers now. Spread apart, it zooms by as much; moved together, it moves with them: the point of the picture
 * that was under their middle stays under it. Kept within the zoom's limits and on the stage (clampView).
 */
export function pinchView(
  from: ImageView, start: Pinch, now: Pinch, width: number, height: number, limits: ZoomLimits = FIT_LIMITS, picture: ImageView = FIT,
): ImageView {
  const asked = start.distance > 0 && now.distance > 0 ? from.scale * (now.distance / start.distance) : from.scale;
  const to = Math.min(Math.max(asked, limits.min), limits.max);
  const k = to / from.scale;
  return clampView({ scale: to, x: now.x - (start.x - from.x) * k, y: now.y - (start.y - from.y) * k }, width, height, limits, picture);
}

/** Who a press on the picture belongs to: the viewer (a click zooms, a drag moves) or your layers (a canvas drawn on). */
export type ViewerPress = 'viewer' | 'layers';

/**
 * How many screen px one of the photo's px is now (the fit times the zoom): set on the layers as
 * --nurvus-image-viewer-scale, so a layer can keep a line 2 screen px wide at any zoom: calc(2px / var(--nurvus-image-viewer-scale)).
 */
export function pictureScaleOf(view: ImageView, fit: ImageView): number {
  return view.scale * fit.scale;
}

/**
 * The zoom in percent, as the zoom field writes it: up to two decimals, and only when they say something ("200",
 * "73.66"), Image Slicer's formatZoomPercent. − and + land on round steps; the wheel and the slider land anywhere, and the
 * field's value is what is set if it is typed back, so a rounded "74" would become the zoom.
 */
export function zoomPercentText(scale: number): string {
  if (!Number.isFinite(scale)) return '100';
  return String(Math.round(scale * 10000) / 100);
}

/**
 * The zoom in percent as the bar reads it: a whole number ("459", "74"), and one decimal under 10 ("9.5"), where a
 * whole number would hide a real step. The wheel and the slider land anywhere ("459.48"), and a field as wide as its
 * widest whole value ("800%") cut that short; nobody reads a hundredth of a percent of zoom. The field sets only what is
 * typed into it, so the rounded words never become the zoom.
 */
export function zoomReadoutText(scale: number): string {
  if (!Number.isFinite(scale)) return '100';
  const percent = scale * 100;
  return String(percent < 9.95 ? Math.round(percent * 10) / 10 : Math.round(percent));
}

/** A view's percent of the photo's own size, as the bar reads it: "200%", "74%", "9.5%" (of Fit while its size isn't known). */
export function percentOf(view: ImageView, fitScale?: number | null): string {
  return `${zoomReadoutText(view.scale * perFit(fitScale))}%`;
}

/**
 * The view for a percent typed into the zoom field ("250", "250%", " 73.5 % ") of the photo's own size, kept inside
 * the limits; null for anything that is not a number above 0, which leaves the zoom as it was.
 */
export function parseZoomPercent(text: string, fitScale?: number | null): number | null {
  const raw = text.trim().replace(/%$/, '').trim();
  if (raw === '') return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return null;
  const limits = zoomLimits(fitScale);
  return Math.min(Math.max(n / 100 / perFit(fitScale), limits.min), limits.max);
}

/** The zoom slider's range: its ends and its step. */
export interface ZoomSliderRange { min: number; max: number; step: number }

/**
 * The zoom slider's range, in tenths of a doubling of the photo's own size: 0 is 100%, 10 is 200%, -10 is 50%, so a
 * step is the same change anywhere along it (about 7%, a × of 2^0.1) and 100% sits where 10% and 800% put it. Its ends
 * are the limits (zoomLimits): -33 and 30, 10% and 800%, unless Fit is beyond them.
 */
export function zoomSliderRange(fitScale?: number | null): ZoomSliderRange {
  const k = perFit(fitScale);
  return { min: Math.ceil(Math.log2(Math.min(MIN_ZOOM, k)) * 10), max: Math.floor(Math.log2(Math.max(MAX_ZOOM, k)) * 10), step: 1 };
}

/** Where a view sits on the zoom slider. */
export function zoomSliderAt(scale: number, fitScale?: number | null): number {
  const range = zoomSliderRange(fitScale);
  const real = scale * perFit(fitScale);
  if (!(real > 0)) return 0;
  return Math.min(range.max, Math.max(range.min, Math.round(Math.log2(real) * 10)));
}

/** The view at a place on the zoom slider; its ends are the limits exactly. */
export function zoomOfSlider(value: number, fitScale?: number | null): number {
  const range = zoomSliderRange(fitScale);
  const limits = zoomLimits(fitScale);
  if (value <= range.min) return limits.min;
  if (value >= range.max) return limits.max;
  return Math.min(Math.max(2 ** (value / 10) / perFit(fitScale), limits.min), limits.max);
}

/** What the bar's zoom shows: the slider's ends, step and place, and the percent read ("28%"). */
export interface ZoomBar extends ZoomSliderRange { value: number; text: string }

/** The bar's zoom for a view of a photo (of Fit while its size isn't known). */
export function zoomBarOf(view: ImageView, fitScale?: number | null): ZoomBar {
  return { ...zoomSliderRange(fitScale), value: zoomSliderAt(view.scale, fitScale), text: percentOf(view, fitScale) };
}

/**
 * The bar's zoom as it is shown. A photo just paged to has no size until it has loaded, and "100% of Fit" would be read
 * for those frames (the slider jumping to its middle and back): while it is `waiting` at Fit, what was shown `last`
 * stays, so the bar goes from one photo's percent straight to the next one's. A zoom asked for while waiting is shown.
 */
export function zoomBarShown(view: ImageView, fitScale: number | null | undefined, waiting: boolean, last: ZoomBar | null): ZoomBar {
  if (waiting && last && view.scale === 1) return last;
  return zoomBarOf(view, fitScale);
}

/** A command a key asks for. */
export type ViewerCommand = 'previous' | 'next' | 'zoom-at-pointer' | 'zoom-in' | 'zoom-out' | 'fit' | 'close' | 'keys' | 'rulers';

/** What a key does, or null when it is not one of the viewer's own. Modifier keys are left to the page. */
export function viewerCommand(event: { key: string; metaKey: boolean; ctrlKey: boolean; altKey: boolean }): ViewerCommand | null {
  if (event.metaKey || event.ctrlKey || event.altKey) return null;
  switch (event.key) {
    case 'ArrowLeft': return 'previous';
    case 'ArrowRight': return 'next';
    case 'z': case 'Z': return 'zoom-at-pointer';
    case '+': case '=': return 'zoom-in';
    case '-': case '_': return 'zoom-out';
    case '0': return 'fit';
    case 'Escape': return 'close';
    case '?': return 'keys';
    // Rulers and guides, where the viewer offers them (`rulers`): it does nothing otherwise.
    case 'r': case 'R': return 'rulers';
    default: return null;
  }
}

/**
 * Whether a key belongs to where it was pressed and not to the viewer: anything in your controls row, and anywhere in the
 * viewer a place that takes keys of its own (a text field, a text box, a list, a slider, editable text), so a "0" or an
 * arrow typed into a field in the aside goes into the field. There only Tab and Esc are the viewer's. A button, a link or
 * a checkbox takes no arrows or digits, so they still page and zoom.
 */
export function keysAreTheirs(target: unknown): boolean {
  // Read by shape, not as an element: this file has no DOM in its types, so React Native takes it as it is.
  const el = target as { closest?: (selector: string) => unknown; isContentEditable?: boolean; tagName?: string; type?: string } | null;
  if (!el || typeof el.closest !== 'function') return false;
  if (el.closest('.image-viewer-controls') || el.isContentEditable) return true;
  if (el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') return true;
  if (el.tagName !== 'INPUT') return false;
  return !['button', 'submit', 'reset', 'checkbox', 'radio', 'image', 'file', 'color'].includes(el.type ?? '');
}

/** A row of the Keys panel: the keys, and what they do. */
export interface ViewerKey { keys: string[]; does: string }

/** The viewer's own keys, for its "Keys" panel (an action's key is added after them). */
/** The row the keys list gains where rulers are offered. */
export const RULERS_KEY: ViewerKey = { keys: ['R'], does: 'Rulers and guides' };

export const VIEWER_KEYS: ViewerKey[] = [
  { keys: ['←', '→'], does: 'Previous / next photo' },
  { keys: ['Z'], does: 'Zoom in where the pointer is' },
  { keys: ['+', '−'], does: 'Zoom in / out' },
  { keys: ['0'], does: 'Back to Fit' },
  { keys: ['Esc'], does: 'Close' },
  { keys: ['?'], does: 'Show these keys' },
];

/**
 * The scale a wheel turn or a trackpad pinch over the stage zooms to, or null to
 * leave the event to the page. d3-zoom's curve, 2^(-deltaY / 500): smooth on a
 * trackpad and about 15% a mouse notch, rather than a jump to the next step. A
 * pinch arrives as a wheel with ctrlKey and small deltas, so ×10 as d3 does;
 * Ctrl with a real mouse wheel (big deltas) is not. This is Image Slicer's
 * d3-like zoom.
 *
 * `needsModifier`: zoom only with ⌘, Alt or a pinch, for a stage inside a page
 * that scrolls (a plain wheel is the page's). Ctrl alone counts as a pinch: it is
 * also Windows' zoom key.
 */
export function wheelScale(
  scale: number,
  event: { deltaY: number; deltaMode: number; ctrlKey: boolean; metaKey: boolean; altKey: boolean },
  needsModifier = false,
  limits: ZoomLimits = FIT_LIMITS,
): number | null {
  const pinch = event.ctrlKey && !event.metaKey && !event.altKey;
  if (needsModifier && !(event.metaKey || event.altKey || pinch)) return null;
  let dy = event.deltaY;
  if (dy === 0) return null;
  if (event.deltaMode === 1) dy *= 16; // lines
  else if (event.deltaMode === 2) dy *= 800; // pages
  const intensity = (Math.LN2 / 500) * (pinch && Math.abs(dy) < 50 ? 10 : 1);
  return Math.min(Math.max(scale * Math.exp(-dy * intensity), limits.min), limits.max);
}

/**
 * Where a click on the photo zooms (a view's scale), or null for back to Fit. 'actual' (the default), as a photo app's
 * Actual Size: under the photo's own size (100%), to it; at or over it, back to Fit. So a click goes between two sizes
 * with names, Fit and 100%, in every app. 'double': at Fit, twice Fit; zoomed in or out, back to Fit (its percent is
 * whatever twice Fit comes to: 54% for a photo that fits at 27%). A photo that fits at 100% or more (smaller than the
 * window), or one whose size isn't known yet, has no real size to zoom in to, so a click there does as 'double'.
 */
export type ClickZoom = 'double' | 'actual';
export function clickZoomTo(scale: number, mode: ClickZoom = 'actual', fitScale?: number | null): number | null {
  const k = perFit(fitScale);
  if (mode === 'actual' && k < 1) {
    const actual = 1 / k;
    return scale < actual * 0.999 ? actual : null;
  }
  return scale === 1 ? 2 : null;
}

/** A click that moved less than this (px) is a click, not a drag. */
export const DRAG_SLOP = 4;

/*
 * Huge pictures: a lighter copy (Image Diff). In view, the reader sees the full picture; during a zoom and other moves,
 * a lighter one can stand in. People do not make a lighter copy themselves, so it is made on the fly. A picture of 2880 × 10518 px is 121 MB once
 * opened, 1179 × 28980 is 137 MB, and Image Diff shows two at once: too much for the memory Chrome keeps opened pictures
 * in, so each time one was drawn at a new size Chrome opened the PNG again (85 to 117 ms) and the frame waited. The
 * zoom stuttered as it began, the iPhone page zoomed at about 10 frames a second, and a divider moved on it froze 4 to 5
 * times. The same pages at half size (about 30 MB): no frame waited, in Chrome and Safari's engine alike.
 *
 * So the viewer makes a copy with at most LIGHT_MOST px of any picture over LIGHT_OVER, in the browser, once
 * (src/imageViewerLight.ts), and draws it while a move zooms and wherever it is as sharp as the screen (lightShows); still
 * and zoomed in closer, the picture itself. These are the rules; a React Native viewer keeps the same ones.
 */

/** A picture over this many px gets a lighter copy: 16 million, 64 MB once opened (Image Diff's tall pages were 30 to 34 million). */
export const LIGHT_OVER = 16_000_000;

/** The most px a lighter copy has: 8 million, 32 MB once opened, which Chrome keeps (the half-size pages were 8 to 9 million). */
export const LIGHT_MOST = 8_000_000;

/** A lighter copy's longest side at most: the biggest canvas every browser makes. */
export const LIGHT_SIDE = 16384;

/** Whether huge pictures get a lighter copy: 'auto' (the default), or 'off' (the picture itself, always). */
export type LightCopy = 'auto' | 'off';

/** The size of a picture's lighter copy (its px), or null when it needs none: LIGHT_OVER px or under. */
export function lightSize(w: number, h: number): { w: number; h: number } | null {
  if (!(w > 0 && h > 0) || w * h <= LIGHT_OVER) return null;
  const k = Math.min(1, Math.sqrt(LIGHT_MOST / (w * h)), LIGHT_SIDE / Math.max(w, h));
  return { w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)) };
}

/**
 * Whether the lighter copy is drawn in the picture's place: while a move zooms (a step, the wheel, a pinch, the slider),
 * however close; still, or moved without zooming (a drag), only where it is as sharp as the screen. `deviceScale`: how
 * many of the screen's own px one px of the picture is now (the fit times the zoom times devicePixelRatio);
 * `lightScale`: how many px of the copy one px of the picture is (its width over the picture's).
 */
export function lightShows(deviceScale: number, lightScale: number, zooming: boolean): boolean {
  if (!(lightScale > 0)) return false;
  return zooming || deviceScale <= lightScale * 1.0001;
}
