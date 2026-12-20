// The rules of the ImageViewer, shared by the React and the Respawn one (no
// React here): the zoom steps, zooming about a point, keeping the photo over
// the stage, and what each key does.
//
// Two scales. A view's `scale` is of Fit (1 is the whole photo in the stage), and moves and zooms the photo. The
// percent people read, type and slide is of the photo's own pixels (19 Dec 2026, John: "100% is the image 100% fit is
// fit to window container"): 100% is one of its pixels to one of the screen's, as in Image Slicer, and Fit is
// whatever percent that is ("31%" for a big photo). `fitScale` turns one into the other: how many screen px one of
// the photo's px is at Fit. Until the photo's size is known (it hasn't loaded, or it has none of its own, an SVG
// without width and height, or it can't be loaded) it is left out, and the percent is of Fit as before.

/**
 * How far out and how close it zooms: 10% to 800% of the photo's own size, Image Slicer's CANVAS_ZOOM_MIN and
 * CANVAS_ZOOM_MAX (FieldRun, John, 11 Dec 2026: "can we follow the limits set by image slicer? was it like 10% to
 * 800%"), now in its pixels as Image Slicer counts them. Fit is always in reach: for a photo whose Fit is under 10% (a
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
 * Keeps a photo zoomed in covering the stage (no gap at an edge), and one zoomed out in the middle of it: smaller
 * than the stage, there is nothing to move it to. At 1 it is Fit.
 */
export function clampView(view: ImageView, width: number, height: number, limits: ZoomLimits = FIT_LIMITS): ImageView {
  const scale = Math.min(Math.max(view.scale, limits.min), limits.max);
  if (scale === 1) return FIT;
  if (scale < 1) return { scale, x: (width * (1 - scale)) / 2, y: (height * (1 - scale)) / 2 };
  return {
    scale,
    x: Math.min(0, Math.max(width * (1 - scale), view.x)),
    y: Math.min(0, Math.max(height * (1 - scale), view.y)),
  };
}

/** Zoom to `scale`, keeping the point (px, py) of the stage where it is: the spot under the pointer stays under it. */
export function zoomAt(view: ImageView, scale: number, px: number, py: number, width: number, height: number, limits: ZoomLimits = FIT_LIMITS): ImageView {
  const to = Math.min(Math.max(scale, limits.min), limits.max);
  const k = to / view.scale;
  return clampView({ scale: to, x: px - (px - view.x) * k, y: py - (py - view.y) * k }, width, height, limits);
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
 * photo are drawn in its pixels and moved by this, so they sit on it exactly (19 Dec 2026, for Image Diff).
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

/** A view's percent of the photo's own size: "200%", "73.66%" (of Fit while its size isn't known). */
export function percentOf(view: ImageView, fitScale?: number | null): string {
  return `${zoomPercentText(view.scale * perFit(fitScale))}%`;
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

/** A command a key asks for. */
export type ViewerCommand = 'previous' | 'next' | 'zoom-at-pointer' | 'zoom-in' | 'zoom-out' | 'fit' | 'close' | 'keys';

/** What a key does, or null when it is not one of the viewer's own. Modifier keys are left to the page. */
export function viewerCommand(event: Pick<KeyboardEvent, 'key' | 'metaKey' | 'ctrlKey' | 'altKey'>): ViewerCommand | null {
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
    default: return null;
  }
}

/**
 * Whether a key belongs to where it was pressed and not to the viewer: anything in your controls row, and anywhere in the
 * viewer a place that takes keys of its own (a text field, a text box, a list, a slider, editable text), so a "0" or an
 * arrow typed into a field in the aside goes into the field. There only Tab and Esc are the viewer's. A button, a link or
 * a checkbox takes no arrows or digits, so they still page and zoom.
 */
export function keysAreTheirs(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el || typeof el.closest !== 'function') return false;
  if (el.closest('.image-viewer-controls') || el.isContentEditable) return true;
  if (el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') return true;
  if (el.tagName !== 'INPUT') return false;
  return !['button', 'submit', 'reset', 'checkbox', 'radio', 'image', 'file', 'color'].includes((el as HTMLInputElement).type);
}

/** A row of the Keys panel: the keys, and what they do. */
export interface ViewerKey { keys: string[]; does: string }

/** The viewer's own keys, for its "Keys" panel (an action's key is added after them). */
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
 * Ctrl with a real mouse wheel (big deltas) is not. Image Slicer's zoom (John,
 * 11 Dec 2026: "enable the d3 like zoom from image slicer").
 *
 * `needsModifier`: zoom only with ⌘, Alt or a pinch, for a stage inside a page
 * that scrolls (a plain wheel is the page's). Ctrl alone counts as a pinch: it is
 * also Windows' zoom key.
 */
export function wheelScale(
  scale: number,
  event: Pick<WheelEvent, 'deltaY' | 'deltaMode' | 'ctrlKey' | 'metaKey' | 'altKey'>,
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
 * Where a click on the photo zooms (a view's scale), or null for back to Fit. 'double', the first: at Fit, twice Fit; zoomed
 * in or out, back to Fit. 'actual', as a photo app's Actual Size: under the photo's own size (100%), to it; at or over it,
 * back to Fit. A photo that fits at 100% or more (smaller than the window), or one whose size isn't known yet, has no
 * real size to zoom in to, so a click there does as 'double'. 19 Dec 2026, John, of a click jumping to 100%: "I need to
 * try it... show me both version to try".
 */
export type ClickZoom = 'double' | 'actual';
export function clickZoomTo(scale: number, mode: ClickZoom = 'double', fitScale?: number | null): number | null {
  const k = perFit(fitScale);
  if (mode === 'actual' && k < 1) {
    const actual = 1 / k;
    return scale < actual * 0.999 ? actual : null;
  }
  return scale === 1 ? 2 : null;
}

/** A click that moved less than this (px) is a click, not a drag. */
export const DRAG_SLOP = 4;
