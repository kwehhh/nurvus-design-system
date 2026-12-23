// A huge picture's lighter copy, made in the browser, for the React and the Respawn ImageViewer alike (DOM, no React).
// When and how big: the rules in imageViewer.ts (LIGHT_OVER, LIGHT_MOST, lightSize, lightShows).
//
// Made once per picture, in a worker (22 Dec 2026, measured on Image Diff's 1179 × 28980 page): fetched again (from the
// browser's cache), opened at the copy's size (createImageBitmap) and saved as a PNG, in 0.3 to 0.6 s; meanwhile the
// page's frames came on time in Chrome and Safari's engine (the longest gap 9 and 18 ms; made on the page itself, the
// longest was 224 and 246 ms). Firefox opens it on the page and hands it to the worker (opensOnPage, below). A browser
// with no worker or OffscreenCanvas makes it on the page, once. A picture
// another site serves without CORS can't be read, so it gets none and is drawn as before. The copy is a lossless PNG of
// the same picture with fewer px: in Chrome, 2.2 of 255 a colour off sharp's Lanczos on average, as fine as the screen
// draws it zoomed out.

import { lightSize } from './imageViewer';

/** A lighter copy: its address (a blob: URL), the picture's px and the copy's. */
export interface Light { url: string; w: number; h: number; lw: number; lh: number }

/** How many copies are kept (the least used let go first): a few pairs of Image Diff's pages, 2 to 4 MB each as PNG. */
const KEEP = 8;

/** Made, by the picture's address (the src it was given), most recently used last. */
const made = new Map<string, Light>();
/** Being made. */
const making = new Map<string, Promise<Light | null>>();
/** Pictures that need none (LIGHT_OVER px or under) or whose copy could not be made: not asked again. */
const none = new Set<string>();

// The worker, as text: no file of its own to serve, so it works in any app. Fetches the picture (or is handed it opened,
// in Firefox), opens it at the copy's size and saves that as a PNG.
const WORKER = `self.onmessage = async (e) => {
  const { id, url, opened, w, h } = e.data;
  try {
    const bitmap = await createImageBitmap(opened || await (await fetch(url)).blob(), { resizeWidth: w, resizeHeight: h, resizeQuality: 'high' });
    if (opened) opened.close();
    const canvas = new OffscreenCanvas(w, h);
    canvas.getContext('2d').drawImage(bitmap, 0, 0);
    bitmap.close();
    self.postMessage({ id, blob: await canvas.convertToBlob({ type: 'image/png' }) });
  } catch (error) {
    if (opened) opened.close();
    self.postMessage({ id, error: String(error) });
  }
};`;

let worker: Worker | null | undefined; // undefined: not made yet; null: none to be had
let asked = 0;
const waiting = new Map<number, (blob: Blob | null) => void>();

const startWorker = (): Worker | null => {
  if (worker !== undefined) return worker;
  worker = null;
  try {
    if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap === 'undefined') return null;
    const w = new Worker(URL.createObjectURL(new Blob([WORKER], { type: 'text/javascript' })));
    w.onmessage = (event: MessageEvent<{ id: number; blob?: Blob }>) => {
      const done = waiting.get(event.data.id);
      waiting.delete(event.data.id);
      done?.(event.data.blob ?? null);
    };
    // A page that allows no blob: worker (its Content-Security-Policy) gets an error here: every copy asked for is none.
    w.onerror = () => {
      waiting.forEach((done) => done(null));
      waiting.clear();
      worker = null;
    };
    worker = w;
  } catch {
    worker = null;
  }
  return worker;
};

// Firefox (Gecko) only: there the worker opening the picture's file (createImageBitmap of a Blob) held the page's own
// code up for as long as that took, frames and timers alike (Image Diff's 1179 × 28980 and 2880 × 10518 pages, 22 Dec
// 2026: 230 to 250 ms, once per picture), while the page opens it out of the way (<img>.decode()). So there the page
// opens it and hands it over (an ImageBitmap, moved, not copied), and the worker only shrinks and saves it: the longest
// frame 11 to 12 ms, the copy the same to the last px. Chrome and Safari's engine keep the worker's way: handed over,
// their page was held up 36 to 108 ms. Gecko is told by a property only it has.
const opensOnPage = (): boolean => typeof window !== 'undefined' && 'mozInnerScreenX' in window;

/** The picture opened on the page (null if it can't be: the worker fetches it instead). */
const openedOnPage = (img: HTMLImageElement): Promise<ImageBitmap | null> =>
  (typeof img.decode === 'function' ? img.decode() : Promise.resolve()).then(() => createImageBitmap(img)).catch(() => null);

const inWorker = (img: HTMLImageElement, url: string, w: number, h: number): Promise<Blob | null> | null => {
  const wk = startWorker();
  if (!wk) return null;
  const ask = (opened: ImageBitmap | null) => new Promise<Blob | null>((resolve) => {
    // The worker failed while the page opened the picture (onerror): no copy, as for a worker that never started.
    if (worker !== wk) { opened?.close(); resolve(null); return; }
    asked += 1;
    waiting.set(asked, resolve);
    if (opened) wk.postMessage({ id: asked, opened, w, h }, [opened]);
    else wk.postMessage({ id: asked, url, w, h });
  });
  return opensOnPage() ? openedOnPage(img).then(ask) : ask(null);
};

// On the page, for a browser with no worker or OffscreenCanvas: the picture already opened, drawn at the copy's size.
// Promises, not async: NURVUS's one-file builds (index.js, respawn.js) are compiled for older browsers, and async there
// needs a runtime they don't carry (respawn.js failed to load, 22 Dec 2026).
const onPage = (img: HTMLImageElement, w: number, h: number): Promise<Blob | null> => {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext('2d');
  if (!g) return Promise.resolve(null);
  const drawn: Promise<void> = typeof createImageBitmap === 'function'
    ? createImageBitmap(img, { resizeWidth: w, resizeHeight: h, resizeQuality: 'high' }).then((bitmap) => { g.drawImage(bitmap, 0, 0); bitmap.close(); })
    : Promise.resolve().then(() => { g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, w, h); });
  // A picture of another site, without CORS, can't be read: toBlob throws, and there is no copy.
  return drawn.then(() => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))).catch(() => null);
};

const keep = (src: string, light: Light) => {
  made.delete(src);
  made.set(src, light);
  while (made.size > KEEP) {
    const [oldest, gone] = made.entries().next().value as [string, Light];
    made.delete(oldest);
    URL.revokeObjectURL(gone.url);
  }
};

/** A picture's lighter copy: made (a Light), none to be had (null), or not yet (undefined). Counts as a use. */
export function lightOf(src: string): Light | null | undefined {
  const light = made.get(src);
  if (light) { keep(src, light); return light; }
  return none.has(src) ? null : undefined;
}

/** Whether a picture (loaded) is big enough for a lighter copy (lightSize). */
export function needsLight(img: HTMLImageElement): boolean {
  return img.complete && img.naturalWidth > 0 && lightSize(img.naturalWidth, img.naturalHeight) !== null;
}

/**
 * Makes a loaded picture's lighter copy, once (asked again, the same promise): null when it needs none or can't have
 * one. Keyed by its src attribute, as given (the viewer's image.src, a layer's src).
 */
export function makeLight(img: HTMLImageElement): Promise<Light | null> {
  const src = img.getAttribute('src') || '';
  const had = lightOf(src);
  if (had !== undefined) return Promise.resolve(had);
  const already = making.get(src);
  if (already) return already;
  const size = img.complete && img.naturalWidth > 0 ? lightSize(img.naturalWidth, img.naturalHeight) : null;
  if (!src || !size) {
    if (src && img.complete && img.naturalWidth > 0) none.add(src);
    return Promise.resolve(null);
  }
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const away = inWorker(img, img.currentSrc || img.src, size.w, size.h);
  const job = (away ?? onPage(img, size.w, size.h)).then((blob): Promise<Light | null> | null => {
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    // Opened before it is drawn, so its first frame doesn't wait for it.
    const probe = new Image();
    probe.src = url;
    const opened = typeof probe.decode === 'function' ? probe.decode() : Promise.resolve();
    return opened.then(() => ({ url, w, h, lw: size.w, lh: size.h }), () => { URL.revokeObjectURL(url); return null; });
  }).catch(() => null).then((light) => {
    making.delete(src);
    if (light) keep(src, light);
    else none.add(src);
    return light;
  });
  making.set(src, job);
  return job;
}

// Safari's engine only (told by GestureEvent, which only it has): it opens a huge picture on the page's own thread the
// first time it must draw its full pixels, so a zoom in waited as the photo took over from its copy (22 Dec 2026: to
// 100% 97–173 ms, as an iPhone to 800% 118–136 ms; opened out of the way first: 19–29 ms). Chrome and Firefox open it
// out of the way themselves (11–37 ms without this), and asked to as well, Firefox dropped frames in a zoom (82 and
// 204 ms, 2 of 24 runs).
const opensWhenDrawn = (): boolean => typeof window !== 'undefined' && typeof (window as unknown as { GestureEvent?: unknown }).GestureEvent === 'function';

/**
 * Opens (decodes) a photo's huge pictures out of the way, those the lighter copy stands in for: resolved when they
 * are, or can't be; at once in a browser that needs no asking. For the motion (src/imageViewerMotion.ts): the photo
 * takes over from its copy only then.
 */
export function openHuge(photo: HTMLImageElement | null, layers: Iterable<HTMLImageElement>): Promise<unknown> {
  if (!opensWhenDrawn()) return Promise.resolve();
  const all = [...(photo ? [photo] : []), ...layers].filter((img) => needsLight(img) && typeof img.decode === 'function');
  return Promise.all(all.map((img) => img.decode().catch(() => undefined)));
}

/**
 * Where a huge picture's lighter copy can stand in for the photo's pictures (the photo and the pictures among its layers):
 * `ready` once every picture over LIGHT_OVER px has its copy (and at least one has), `scale` the least px of a copy per
 * px of the photo (the copy's width over the width the picture is drawn at in the photo's box). Pictures not loaded or
 * not yet copied are asked for (makeLight), and `onReady` is called as each copy is made.
 */
export function lightsOf(photo: HTMLImageElement | null, layers: Iterable<HTMLImageElement>, onReady: () => void): { ready: boolean; scale: number } {
  let ready = true;
  let any = false;
  let scale = Infinity;
  const look = (img: HTMLImageElement, drawnWidth: number) => {
    if (!img.complete) { ready = false; return; } // still loading: its load asks again
    if (!(img.naturalWidth > 0)) return; // could not be loaded: nothing to draw
    if (!needsLight(img)) return;
    any = true;
    const light = lightOf(img.getAttribute('src') || '');
    if (light === undefined) { ready = false; makeLight(img).then((l) => { if (l) onReady(); }); return; }
    if (light === null) { ready = false; return; }
    scale = Math.min(scale, light.lw / (drawnWidth > 0 ? drawnWidth : light.w));
  };
  if (photo) look(photo, photo.naturalWidth);
  for (const img of layers) look(img, img.offsetWidth);
  return { ready: ready && any && Number.isFinite(scale), scale: Number.isFinite(scale) ? scale : 0 };
}

/** The address a copy of a picture is drawn from: its lighter copy's, when made. */
export function lightSrc(src: string): string {
  return made.get(src)?.url ?? src;
}
