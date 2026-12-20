import classNames from 'classnames';
import CONSTANT from '../constants';
import type { IconName } from '../icons';
import { dialogKeydown, focusDialog, restoreFocus } from '../dialog';
import {
  ClickZoom, DRAG_SLOP, FIT, ImageView, ViewerKey, VIEWER_KEYS, clampView, clickZoomTo, fitPicture, parseZoomPercent, percentOf, pictureScaleOf, pictureTransformOf, realScaleOf,
  stepZoom, keysAreTheirs, transformOf, viewerCommand, wheelScale, zoomAt, zoomLimits, zoomOfSlider, zoomPercentText, zoomSliderAt, zoomSliderRange,
} from '../imageViewer';
import { sliderAt } from '../slider';
import Button from './Button';
import ImageFallback from './ImageFallback';
import Kbd from './Kbd';
import Slider from './Slider';
import Title from './Title';
import { spawn, Child, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/ImageViewer/ImageViewer.scss';

export interface ImageViewerImage {
  /** What to draw. */
  src: string;
  /** What the photo shows, for screen readers. */
  alt: string;
  /** A line in the bar while it is shown. */
  caption?: Child;
  /** A small copy for the strip along the bottom; `src` when there is none. */
  thumb?: string;
}

/** A row of the Keys panel: the keys, and what they do. */
export type ImageViewerKey = ViewerKey;
/** Where a click on the photo zooms: 'double' (twice Fit) or 'actual' (the photo's own size). */
export type ImageViewerClickZoom = ClickZoom;

export interface ImageViewerAction {
  /** The key that does it (one character, e.g. "D"). */
  key: string;
  /** Its words on the button and in the Keys panel. */
  label: string;
  /** An icon before the words. */
  icon?: IconName;
  /** Called with the photo shown. */
  onAction: (index: number) => void;
}

export interface ImageViewerProps extends ElementProps {
  /** The photos, in order. */
  images?: ImageViewerImage[];
  /** Which photo is shown; null (or out of range) and the viewer is closed (an empty hidden element). */
  index?: number | null;
  /** Called with the photo to show, from ← → and the arrows. Show it with viewer.update({ index }). */
  onIndexChange?: (index: number) => void;
  /** Called on Esc and on Close. */
  onClose?: () => void;
  /** Its name for screen readers. */
  label?: string;
  /**
   * A title at the start of the bar, before the count: the app or the set being looked at ("Image Diff"), when the
   * viewer is the whole page (19 Dec 2026, John, of Image Diff: "this should be like the title.. on the top left").
   */
  title?: string;
  /**
   * A muted line under the title, what the page is for: Image Diff's "Two pictures on top of each other. Nothing leaves
   * this browser." Only with a title; hidden under 40rem, where the bar has no room (19 Dec 2026, John: "where did the
   * image diff slogan go?").
   */
  subtitle?: string;
  /**
   * Where a click on the photo zooms: 'double' (the default), twice Fit where it was, and a second click back to Fit;
   * 'actual', the photo's own size (100%) where it was, and a click at or over it back to Fit (clickZoomTo).
   */
  clickZoom?: ImageViewerClickZoom;
  /** Commands of your own, each with a key. */
  actions?: ImageViewerAction[];
  /**
   * Keys of your own that are not buttons in the bar, for the Keys panel (?): `[{ keys: ['1'], does: 'Slide' }]`, after
   * the viewer's own and your actions'. You handle them (a keydown listener on the page); this only says them, as
   * FieldRun's photo viewer lists its keys (19 Dec 2026, John, of Image Diff: "follow what fieldrun did").
   */
  keys?: ImageViewerKey[];
  /** A panel at the right about the photo shown (60rem windows and wider), as the React one's. */
  aside?: Child;
  /** Offer All Photos in the bar: every photo at once; a click asks for it through onIndexChange. */
  grid?: boolean;
  /**
   * Layers over the photo shown, in its own pixels, zoomed and moved with it (as the React one's children). Change them
   * in place (an element's style), not with update(): update() rebuilds the viewer, at Fit.
   */
  children?: Child;
  /** Controls of your own for what is drawn over the photo: a row in the bar, under its tools (as the React one's). */
  controls?: Child;
  /** Appends it to this element when it is made, e.g. document.body. */
  mountEl?: Element;
}

/**
 * Photos, full screen, to look at closely: the same markup and keys as the
 * React ImageViewer (the zoom field and the zoom slider among them). Zooming and dragging change the photo in place; a new
 * index (update) starts at Fit. A photo that can't be loaded shows ImageFallback in its place, as the React one does.
 */
export default function ImageViewer(props: ImageViewerProps = {}): NurvusElement<HTMLDivElement, ImageViewerProps> {
  // What had focus before it opened: it gets focus back on close, as with the React one.
  let opener: Element | null = null;
  // Pictures that could not be loaded, by address, kept across updates; forgotten on close, so the next open tries again.
  const failed = new Set<string>();
  return updatable((current: ImageViewerProps) => {
    const {
      images = [], index = null, onIndexChange, onClose, label = 'Photo viewer', title, subtitle, clickZoom = 'double', actions = [], keys = [], aside, grid = false, children, controls, className, events, ...rest
    } = current;
    const image = index !== null && index >= 0 && index < images.length ? images[index] : null;
    if (!image || index === null) {
      if (opener) { restoreFocus(opener); opener = null; }
      failed.clear();
      return spawn<HTMLDivElement>({ className: classNames(className, 'image-viewer', CONSTANT.CLASS_PREFIX), hidden: true });
    }

    if (!opener && typeof document !== 'undefined') opener = document.activeElement;

    let view: ImageView = FIT;
    let showKeys = false;
    // All Photos: every photo at once, made when asked for and taken away on the way back.
    let all = false;
    let allView: HTMLElement | null = null;
    const offerAll = grid && images.length > 1;
    const withAside = aside !== undefined && aside !== null;
    let pointer: { x: number; y: number } | null = null;
    let drag: { startX: number; startY: number; viewX: number; viewY: number; moved: boolean } | null = null;
    // The photo shown could not be loaded: its stand-in is drawn and the zoom is put away.
    let missing = failed.has(image.src);

    const go = (step: 1 | -1) => { if (images.length > 1) onIndexChange?.((index + step + images.length) % images.length); };

    // The percent is of the photo's own size (100% = its pixels, Fit whatever fits it): fitScale is how many screen px one
    // of its px is at Fit, from its size and the stage's (measureFit); null until both are known (the percent is of Fit).
    let fitScale: number | null = null;
    const limits = () => zoomLimits(fitScale);
    const zoomOut = Button({ type: 'ghost', tone: 'muted', icon: 'zoom-out', 'aria-label': 'Zoom out', disabled: missing, onClick: () => zoomTo(stepZoom(view.scale, -1, fitScale)) });
    // The zoom as a field, as the React one's ZoomField (see there): "200%"; focus selects the number, Enter, Tab or a click
    // away sets what was typed, Esc leaves it. Read from the field itself.
    let editing = false;
    let typed = false;
    let abandoned = false;
    let byMouse = false;
    const field = spawn<HTMLInputElement>({
      tag: 'input', type: 'text', className: 'image-viewer-zoom', inputmode: 'decimal', autocomplete: 'off', 'aria-label': 'Zoom percent', value: percentOf(FIT), disabled: missing,
    });
    field.addEventListener('mousedown', () => { if (document.activeElement !== field) byMouse = true; });
    field.addEventListener('mouseup', (event) => { if (byMouse) { byMouse = false; event.preventDefault(); field.select(); } });
    field.addEventListener('focus', () => { editing = true; typed = false; abandoned = false; field.value = zoomPercentText(realScaleOf(view.scale, fitScale)); field.select(); });
    field.addEventListener('input', () => { typed = true; });
    field.addEventListener('blur', () => {
      const next = typed && !abandoned ? parseZoomPercent(field.value, fitScale) : null;
      editing = false;
      typed = false;
      abandoned = false;
      byMouse = false;
      if (next !== null) zoomTo(next);
      else field.value = percentOf(view, fitScale);
    });
    field.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== 'Escape') return;
      // The field's own: Esc here leaves the zoom as it was, and doesn't close the viewer; focus goes to the viewer.
      event.preventDefault();
      event.stopPropagation();
      if (event.key === 'Escape') abandoned = true;
      root.focus({ preventScroll: true });
    });
    // Read out as it changes (the field is not a live region): unseen.
    const readout = spawn({ tag: 'output', className: 'image-viewer-zoom-said', 'aria-live': 'polite', children: percentOf(FIT) });
    // The slider, in tenths of a doubling of the photo's own size (zoomSliderRange), about the photo's middle. Kept in step in place by show(): an
    // update() would make a new one, and a drag or the focus on it would be lost.
    const zoomSlider = Slider({
      className: 'image-viewer-zoom-slider', label: 'Zoom', hideLabel: true, ...zoomSliderRange(null),
      value: zoomSliderAt(FIT.scale), format: (value: number) => percentOf({ ...FIT, scale: zoomOfSlider(value, fitScale) }, fitScale), disabled: missing,
      onChange: (value: number) => zoomTo(zoomOfSlider(value, fitScale)),
    });
    const zoomIn = Button({ type: 'ghost', tone: 'muted', icon: 'zoom-in', 'aria-label': 'Zoom in', disabled: missing, onClick: () => zoomTo(stepZoom(view.scale, 1, fitScale)) });
    const fitButton = Button({ type: 'ghost', size: 'small', disabled: true, onClick: () => show(FIT), children: 'Fit' });
    const keysButton = Button({ type: 'ghost', tone: 'muted', icon: 'help', 'aria-label': 'Keys', 'aria-expanded': false, onClick: () => toggleKeys() });
    const allButton = offerAll ? Button({ type: 'ghost', size: 'small', icon: 'grid', onClick: () => toggleAll(), children: 'All Photos' }) : null;
    const actionButtons = actions.map((action) => Button({
      type: 'ghost', size: 'small', icon: action.icon, 'aria-keyshortcuts': action.key, onClick: () => action.onAction(index), children: action.label,
    }));
    const count = spawn({ tag: 'span', className: 'image-viewer-count', children: `${index + 1} of ${images.length}` });
    const caption = image.caption ? spawn({ tag: 'span', className: 'image-viewer-caption', children: image.caption }) : null;
    const asideEl = withAside ? spawn({ tag: 'aside', className: 'image-viewer-aside', 'aria-label': 'About this photo', children: aside }) : null;
    const controlsEl = controls !== undefined && controls !== null ? spawn({ className: 'image-viewer-controls', children: controls }) : null;

    const standIn = () => ImageFallback({ className: 'image-viewer-fallback', size: 'large', label: `${image.alt}: not available` });
    // Layers (children): the photo and they in a box of the photo's own size, moved by its fit and the view together,
    // drawn once the photo's size and the stage's are known (as the React one).
    const layers = spawn({ tag: 'div', children: children as Child });
    const layered = layers.childNodes.length > 0;
    // Not made at all for a photo known to fail: a new <img> would ask the network again.
    const img = missing ? null : spawn<HTMLImageElement>({
      tag: 'img',
      className: 'image-viewer-image',
      src: image.src,
      alt: image.alt,
      draggable: false,
      style: layered ? undefined : { transform: transformOf(FIT) },
      events: { error: () => lose(), load: () => { place(); measureFit(); } },
    });
    const picture = layered && img ? spawn<HTMLDivElement>({ className: 'image-viewer-picture', hidden: true, children: [img, { className: 'image-viewer-layers', children: [...layers.childNodes] }] }) : null;
    const stage = spawn<HTMLDivElement>({ className: 'image-viewer-stage', 'data-zoomed': 'false', ...(missing ? { 'data-missing': 'true' } : {}), children: missing ? standIn() : picture ?? img });
    // The picture's place: its own size (or the stage's, for one with none), fitted in the stage, then the view.
    let fit: ImageView | null = null;
    const draw = () => {
      if (!picture || !fit) return;
      picture.style.transform = pictureTransformOf(view, fit);
      picture.style.setProperty('--nurvus-image-viewer-scale', String(pictureScaleOf(view, fit)));
    };
    const place = () => {
      if (!picture || !img || !img.complete || !picture.isConnected) return;
      const { width: W, height: H } = stage.getBoundingClientRect();
      if (!(W > 0 && H > 0)) return;
      const sized = img.naturalWidth > 0 && img.naturalHeight > 0;
      const w = sized ? img.naturalWidth : W;
      const h = sized ? img.naturalHeight : H;
      fit = fitPicture(w, h, W, H);
      picture.style.width = `${w}px`;
      picture.style.height = `${h}px`;
      draw();
      picture.hidden = false;
    };
    // The photo's own size against the stage's: the percent of its real size, kept in step with the bar.
    const measureFit = () => {
      if (!img || missing || !img.complete || !img.isConnected) return;
      const { width: W, height: H } = stage.getBoundingClientRect();
      const next = img.naturalWidth > 0 && img.naturalHeight > 0 && W > 0 && H > 0 ? fitPicture(img.naturalWidth, img.naturalHeight, W, H).scale : null;
      if (next === fitScale) return;
      fitScale = next;
      syncZoom();
    };
    if (img) {
      // The stage's size as it is laid out and whenever it changes (the layers' box, the percent); let go of once the
      // viewer is off the page.
      const onSize = () => { place(); measureFit(); };
      if (typeof ResizeObserver !== 'undefined') {
        const watch = new ResizeObserver(() => { if (!stage.isConnected) watch.disconnect(); else onSize(); });
        watch.observe(stage);
      } else if (typeof window !== 'undefined') {
        const onResize = () => { if (!stage.isConnected) window.removeEventListener('resize', onResize); else onSize(); };
        window.addEventListener('resize', onResize);
      }
    }
    // A thumbnail in the strip or a tile in All Photos: its picture, or the stand-in, drawn only (its button keeps the photo's name).
    const thumbnail = (each: ImageViewerImage, size: 'small' | 'large'): HTMLElement => {
      const src = each.thumb ?? each.src;
      const drawn = () => ImageFallback({ iconOnly: true, size, 'aria-hidden': 'true' });
      if (failed.has(src)) return drawn();
      const el: HTMLElement = spawn<HTMLImageElement>({ tag: 'img', src, alt: '', draggable: false, events: { error: () => { failed.add(src); el.replaceWith(drawn()); } } });
      return el;
    };

    const keysPanel = () => spawn({
      className: 'image-viewer-keys',
      children: [
        Title({ level: 3, children: 'Keys' }),
        {
          tag: 'dl',
          children: [...VIEWER_KEYS, ...actions.map((a) => ({ keys: [a.key.toUpperCase()], does: a.label })), ...keys].map((row) => ({
            className: 'image-viewer-key',
            children: [{ tag: 'dt', children: Kbd({ keys: row.keys }) }, { tag: 'dd', children: row.does }],
          })),
        },
      ],
    });
    let panel: HTMLElement | null = null;

    const box = () => stage.getBoundingClientRect();
    // The bar's zoom (the field, the read-out, the slider, − + and Fit) in step with the view and the photo's size, in place:
    // the slider's ends, its value and its fill as the React one re-renders them.
    const syncZoom = () => {
      const said = percentOf(view, fitScale);
      readout.textContent = said;
      if (!editing) { field.value = said; field.defaultValue = said; }
      field.disabled = missing;
      const slide = zoomSlider.querySelector<HTMLInputElement>('.slider-input');
      if (slide) {
        const range = zoomSliderRange(fitScale);
        if (slide.min !== String(range.min)) slide.min = String(range.min);
        if (slide.max !== String(range.max)) slide.max = String(range.max);
        const at = zoomSliderAt(view.scale, fitScale);
        if (Number(slide.value) !== at) slide.value = String(at);
        if (slide.defaultValue !== String(at)) slide.defaultValue = String(at);
        slide.setAttribute('aria-valuetext', said);
        slide.disabled = missing;
        zoomSlider.querySelector<HTMLElement>('.slider-control')?.style.setProperty('--nurvus-slider-at', String(sliderAt(at, range.min, range.max)));
      }
      if (missing) zoomSlider.setAttribute('data-disabled', 'true'); else zoomSlider.removeAttribute('data-disabled');
      const { min, max } = limits();
      (zoomOut as HTMLButtonElement).disabled = missing || view.scale <= min * 1.0001;
      (zoomIn as HTMLButtonElement).disabled = missing || view.scale >= max * 0.9999;
      (fitButton as HTMLButtonElement).disabled = missing || view.scale === 1;
    };
    const show = (next: ImageView) => {
      view = next;
      if (picture) draw();
      else if (img) img.style.transform = transformOf(view);
      syncZoom();
      stage.setAttribute('data-zoomed', String(view.scale > 1));
      // A focused button just disabled (Fit, − at 100%) drops focus to the page: back to the viewer.
      if (root.isConnected && !root.contains(document.activeElement)) root.focus({ preventScroll: true });
    };
    const lose = () => {
      failed.add(image.src);
      missing = true;
      stage.setAttribute('data-missing', 'true');
      stage.replaceChildren(standIn());
      // The strip's copy of the same picture (no thumb of its own) is gone too.
      root.querySelectorAll<HTMLImageElement>('.image-viewer-thumb img, .image-viewer-tile img').forEach((el) => {
        if (el.getAttribute('src') === image.src) el.replaceWith(ImageFallback({ iconOnly: true, size: el.closest('.image-viewer-tile') ? 'large' : 'small', 'aria-hidden': 'true' }));
      });
      show(FIT);
    };
    const zoomTo = (scale: number, at?: { x: number; y: number }) => {
      const b = box();
      show(zoomAt(view, scale, at ? at.x - b.left : b.width / 2, at ? at.y - b.top : b.height / 2, b.width, b.height, limits()));
    };
    // In All Photos the tiles take the stage's place; the strip, the arrows, the aside and the zoom are put away.
    const toggleAll = () => {
      all = !all;
      const away = [stage, caption, asideEl, controlsEl, zoomOut, zoomSlider, zoomIn, field, readout, fitButton, ...actionButtons, ...root.querySelectorAll<HTMLElement>('.image-viewer-strip, .image-viewer-previous, .image-viewer-next')];
      away.forEach((el) => { if (el) el.hidden = all; });
      root.classList.toggle('image-viewer-with-aside', withAside && !all);
      count.textContent = all ? `${images.length} photos` : `${index + 1} of ${images.length}`;
      // The button's words are the text beside its icon.
      const words = allButton ? [...allButton.childNodes].find((n) => n.nodeType === Node.TEXT_NODE) : undefined;
      if (words) words.textContent = all ? 'Back to Photo' : 'All Photos';
      if (all) {
        allView = spawn<HTMLDivElement>({
          className: 'image-viewer-all',
          role: 'group',
          'aria-label': 'All photos',
          children: images.map((each, i) => ({
            tag: 'button',
            type: 'button',
            className: 'image-viewer-tile',
            'aria-current': i === index ? 'true' : undefined,
            events: { click: () => onIndexChange?.(i) },
            children: [thumbnail(each, 'large'), { tag: 'span', className: 'image-viewer-tile-name', children: each.alt }],
          })),
        });
        stage.before(allView);
        allView.querySelector<HTMLElement>('[aria-current="true"]')?.focus();
      } else {
        allView?.remove();
        allView = null;
        root.focus({ preventScroll: true });
      }
    };
    const toggleKeys = () => {
      showKeys = !showKeys;
      keysButton.setAttribute('aria-expanded', String(showKeys));
      if (showKeys) { panel = keysPanel(); root.append(panel); } else { panel?.remove(); panel = null; }
    };

    stage.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || missing) return;
      drag = { startX: event.clientX, startY: event.clientY, viewX: view.x, viewY: view.y, moved: false };
      stage.setPointerCapture?.(event.pointerId);
    });
    stage.addEventListener('pointermove', (event) => {
      pointer = { x: event.clientX, y: event.clientY };
      if (!drag) return;
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      if (!drag.moved && Math.hypot(dx, dy) < DRAG_SLOP) return;
      drag.moved = true;
      if (view.scale > 1) {
        const b = box();
        show(clampView({ ...view, x: drag.viewX + dx, y: drag.viewY + dy }, b.width, b.height, limits()));
      }
    });
    stage.addEventListener('pointerup', (event) => {
      const d = drag;
      drag = null;
      if (!d || d.moved) return;
      const to = clickZoomTo(view.scale, clickZoom, fitScale);
      if (to === null) show(FIT);
      else zoomTo(to, { x: event.clientX, y: event.clientY });
    });
    stage.addEventListener('pointercancel', () => { drag = null; });
    // Wheel and pinch zoom where the pointer is (wheelScale); not passive, so a pinch zooms the photo, not the page.
    stage.addEventListener('wheel', (event) => {
      if (missing) { if (event.deltaY !== 0) event.preventDefault(); return; }
      const scale = wheelScale(view.scale, event, false, limits());
      if (scale === null) return;
      event.preventDefault();
      zoomTo(scale, { x: event.clientX, y: event.clientY });
    }, { passive: false });

    const root = spawn<HTMLDivElement>({
      ...rest,
      className: classNames(className, 'image-viewer', CONSTANT.CLASS_PREFIX, { 'image-viewer-with-aside': withAside }),
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': label,
      tabindex: -1,
      events: {
        ...(events as object),
        keydown: (event: KeyboardEvent, node: HTMLElement) => {
          // Keys pressed in your controls, or in a field anywhere in it, are theirs (← → move a Slider, a "0" goes into a
          // field in the aside): there only Tab and Esc are the viewer's.
          if (viewerCommand(event) !== 'close' && keysAreTheirs(event.target)) { dialogKeydown(event, node, onClose); return; }
          const own = actions.find((a) => a.key.toLowerCase() === event.key.toLowerCase());
          if (own && !event.metaKey && !event.ctrlKey && !event.altKey) { event.preventDefault(); own.onAction(index); return; }
          const command = viewerCommand(event);
          if (command === 'close' && showKeys) { event.preventDefault(); toggleKeys(); return; }
          // Esc in All Photos goes back to the photo; nothing else pages or zooms under the tiles.
          if (all && command === 'close') { event.preventDefault(); toggleAll(); return; }
          if (all && command !== null && command !== 'keys') return;
          if (command === null || command === 'close') { dialogKeydown(event, node, onClose); return; }
          event.preventDefault();
          if (missing && command !== 'previous' && command !== 'next' && command !== 'keys') return;
          if (command === 'previous') go(-1);
          else if (command === 'next') go(1);
          else if (command === 'zoom-at-pointer') zoomTo(stepZoom(view.scale, 1, fitScale), pointer ?? undefined);
          else if (command === 'zoom-in') zoomTo(stepZoom(view.scale, 1, fitScale));
          else if (command === 'zoom-out') zoomTo(stepZoom(view.scale, -1, fitScale));
          else if (command === 'fit') show(FIT);
          else if (command === 'keys') toggleKeys();
        },
      },
      children: [
        {
          className: 'image-viewer-bar',
          children: [
            title && subtitle
              ? { tag: 'span', className: 'image-viewer-heading', children: [
                { tag: 'span', className: 'image-viewer-title', children: title },
                { tag: 'span', className: 'image-viewer-subtitle', children: subtitle },
              ] }
              : title ? { tag: 'span', className: 'image-viewer-title', children: title } : null,
            count,
            caption,
            {
              className: 'image-viewer-tools',
              children: [
                allButton,
                zoomOut, zoomSlider, zoomIn, field, readout, fitButton,
                ...actionButtons,
                keysButton,
                Button({ type: 'ghost', tone: 'muted', icon: 'close', 'aria-label': 'Close', onClick: () => onClose?.() }),
              ],
            },
            controlsEl,
          ],
        },
        stage,
        // Every photo, small, along the bottom: a click goes to it; the one shown is aria-current.
        images.length > 1
          ? {
            className: 'image-viewer-strip',
            role: 'group',
            'aria-label': 'All photos',
            children: images.map((each, i) => ({
              tag: 'button',
              type: 'button',
              className: 'image-viewer-thumb',
              'aria-label': each.alt,
              'aria-current': i === index ? 'true' : undefined,
              events: { click: () => onIndexChange?.(i) },
              children: thumbnail(each, 'small'),
            })),
          }
          : null,
        asideEl,
        ...(images.length > 1
          ? [
            Button({ className: 'image-viewer-previous', type: 'secondary', shape: 'round', icon: 'chevron-left', 'aria-label': 'Previous photo', onClick: () => go(-1) }),
            Button({ className: 'image-viewer-next', type: 'secondary', shape: 'round', icon: 'chevron-right', 'aria-label': 'Next photo', onClick: () => go(1) }),
          ]
          : []),
      ],
    });

    focusDialog(root);
    root.querySelector('.image-viewer-strip [aria-current="true"]')?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    return root;
  }, props);
}
