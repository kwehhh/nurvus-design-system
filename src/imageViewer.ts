// The rules of the ImageViewer, shared by the React and the Respawn one (no
// React here): the zoom steps, zooming about a point, keeping the photo over
// the stage, and what each key does.

/** The closest it zooms: 400%. */
export const MAX_ZOOM = 4;

/** Fit, then the steps the − and + buttons and keys move through. */
export const ZOOM_STEPS = [1, 1.5, 2, 3, MAX_ZOOM];

/** Where the photo is: its scale, and how far it is moved (px, from the stage's top left). */
export interface ImageView { scale: number; x: number; y: number }

/** The whole photo in the stage. */
export const FIT: ImageView = { scale: 1, x: 0, y: 0 };

/** Keeps a zoomed photo covering the stage (no gap at an edge); at 1 it is Fit. */
export function clampView(view: ImageView, width: number, height: number): ImageView {
  const scale = Math.min(Math.max(view.scale, 1), MAX_ZOOM);
  if (scale === 1) return FIT;
  return {
    scale,
    x: Math.min(0, Math.max(width * (1 - scale), view.x)),
    y: Math.min(0, Math.max(height * (1 - scale), view.y)),
  };
}

/** Zoom to `scale`, keeping the point (px, py) of the stage where it is: the spot under the pointer stays under it. */
export function zoomAt(view: ImageView, scale: number, px: number, py: number, width: number, height: number): ImageView {
  const k = scale / view.scale;
  return clampView({ scale, x: px - (px - view.x) * k, y: py - (py - view.y) * k }, width, height);
}

/** The next step in (1) or out (-1) from a scale. */
export function stepZoom(scale: number, direction: 1 | -1): number {
  if (direction > 0) return ZOOM_STEPS.find((s) => s > scale + 0.001) ?? MAX_ZOOM;
  return [...ZOOM_STEPS].reverse().find((s) => s < scale - 0.001) ?? 1;
}

/** The CSS transform for a view (transform-origin is the top left). */
export function transformOf(view: ImageView): string {
  return `translate(${view.x}px, ${view.y}px) scale(${view.scale})`;
}

/** "200%". */
export function percentOf(view: ImageView): string {
  return `${Math.round(view.scale * 100)}%`;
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
): number | null {
  const pinch = event.ctrlKey && !event.metaKey && !event.altKey;
  if (needsModifier && !(event.metaKey || event.altKey || pinch)) return null;
  let dy = event.deltaY;
  if (dy === 0) return null;
  if (event.deltaMode === 1) dy *= 16; // lines
  else if (event.deltaMode === 2) dy *= 800; // pages
  const intensity = (Math.LN2 / 500) * (pinch && Math.abs(dy) < 50 ? 10 : 1);
  return Math.min(Math.max(scale * Math.exp(-dy * intensity), 1), MAX_ZOOM);
}

/** A click that moved less than this (px) is a click, not a drag. */
export const DRAG_SLOP = 4;
