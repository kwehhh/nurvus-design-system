import classNames from 'classnames';
import CONSTANT from '../constants';
import type { IconName } from '../icons';
import { dialogKeydown, focusDialog, restoreFocus } from '../dialog';
import {
  ClickZoom, DRAG_SLOP, FIT, ImageView, KeptZoom, keptView, LightCopy, MinimapGeometry, MinimapMode, MinimapPlacement, MinimapSize, ViewerKey, VIEWER_KEYS, RULERS_KEY, centreOn, clampView, clickZoomTo,
  fitPicture, lightShows, minimapBox, minimapRoom, minimapViewBox, parseZoomPercent, percentOf, pictureFits, pictureScaleOf, pictureTransformOf, realScaleOf, stepZoom, keysAreTheirs,
  transformOf, viewerCommand, visiblePart, visibleWords, wheelScale, zoomAt, zoomLimits, zoomOfSlider, zoomReadoutText, ViewerPress, ZoomBar, zoomBarShown,
  Pinch, PictureView, pinchOf, pinchView, pictureViewOf,
} from '../imageViewer';
import { newFieldId } from '../fieldId';
import { MotionKind, markCopy, mirrorLayers, viewerMotion } from '../imageViewerMotion';
import { lightSrc, lightsOf, openHuge } from '../imageViewerLight';
import { NO_GUIDES, ViewerGuides, ViewerRulers, viewerRulers } from '../imageViewerRulers';
import { sliderAt } from '../slider';
import Button from './Button';
import ImageFallback from './ImageFallback';
import Kbd from './Kbd';
import Slider from './Slider';
import Title from './Title';
import { spawn, Child, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import { ViewerOpenFrom, originFor, viewerEnter, viewerLeave } from '../imageViewerOpen';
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
/** When the minimap shows: 'auto' (while the photo doesn't fit), 'on' (always) or 'off'. */
export type ImageViewerMinimap = MinimapMode;
/** Which corner of the stage the minimap sits over: 'bottom-right' or 'top-right'. */
export type ImageViewerMinimapPlacement = MinimapPlacement;
/** How big the minimap may be: 'small' (128 × 192 at most) or 'medium' (192 × 288). */
export type ImageViewerMinimapSize = MinimapSize;
/** Whether a huge picture gets a lighter copy, drawn while it zooms and wherever it is as sharp: 'auto' or 'off'. */
export type ImageViewerLightCopy = LightCopy;
/** Who a press on the picture belongs to: 'viewer' (a click zooms, a drag moves) or 'layers' (your layers take it). */
export type ImageViewerPress = ViewerPress;
/** Where the picture is drawn now: `scale` (screen px for one of its px), its left and top in the stage, its own size, and the `zoom` of Fit. */
export type ImageViewerView = PictureView;

/** Guides on the photo, in its own pixels: lines down it (`x`, from its left) and across it (`y`, from its top). */
export type ImageViewerGuides = ViewerGuides;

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
   * viewer is the whole page: it reads as the page's title, at the top left.
   */
  title?: string;
  /**
   * A muted line under the title, what the page is for: Image Diff's "Two pictures on top of each other. Nothing leaves
   * this browser." Only with a title; hidden under 40rem, where the bar has no room.
   */
  subtitle?: string;
  /**
   * Where a click on the photo zooms: 'actual' (the default), the photo's own size (100%) where it was clicked, and a
   * click at or over it back to Fit; 'double', twice Fit where it was, and a second click back to Fit (clickZoomTo). A
   * photo smaller than the window has no bigger real size, so a click there doubles either way.
   */
  clickZoom?: ImageViewerClickZoom;
  /**
   * Keeps the zoom when the photo changes (the arrows, ← →, a thumbnail): the next photo opens at the same percent of
   * its own size, at the same place where it has the same pixel size (two versions of one picture, flipped between),
   * else from its middle. Fit stays Fit. Left out, each photo starts at Fit.
   */
  keepZoom?: boolean;
  /**
   * Offer rulers and guides: a Rulers button in the bar (and the R key) shows a ruler along the top and the left of the
   * photo, numbered in its own pixels. Drag out of a ruler to drop a guide, drag a guide to move it, drag it back into
   * its ruler to take it away; each guide says where it is, and the ruler says how far apart two neighbours are.
   */
  rulers?: boolean;
  /** Whether the rulers are showing: not at first, unless you say so. The viewer keeps what the person chooses, across updates. */
  rulersShown?: boolean;
  /** Called with whether the rulers should show: the Rulers button or the R key. */
  onRulersShownChange?: (shown: boolean) => void;
  /**
   * The guides to start from: `x` are lines down the photo, in px from its left, `y` lines across it, in px from its
   * top. The viewer keeps what the person does to them, across updates, the same for every photo; `onGuidesChange` tells you.
   */
  guides?: ImageViewerGuides;
  /** Called with the guides whenever one is dropped, moved or taken away. */
  onGuidesChange?: (guides: ImageViewerGuides) => void;
  /**
   * The picture on the page it opens from: the element pressed (an `<img>`, or what holds it), its place on the
   * screen (`{ left, top, width, height }`), or a function of the photo's index returning either. The viewer fades in
   * while the picture grows from there, and closing (update({ index: null })), the picture goes back while the viewer
   * fades; with nothing there any more, or less motion asked for, a fade alone. Not set: it opens and closes at once.
   */
  openFrom?: ViewerOpenFrom;
  /**
   * The minimap, as the React one's: the whole photo, small, over a corner of the stage, with a box round the part in
   * view; a press goes there, a drag moves the box, the arrow keys move what you see. 'auto' (the default) while the photo
   * doesn't fit the stage; 'on' at Fit too; 'off' never.
   */
  minimap?: ImageViewerMinimap;
  /** Which corner the minimap sits over: 'bottom-right' (the default) or 'top-right'. */
  minimapPlacement?: ImageViewerMinimapPlacement;
  /** How big the minimap may be: 'small' (the default; 128 × 192 at most) or 'medium' (192 × 288). */
  minimapSize?: ImageViewerMinimapSize;
  /**
   * A huge picture's lighter copy, as the React one's: 'auto' (the default) makes one of any picture over 16 million px,
   * drawn while the photo zooms and wherever it is as sharp as the screen; 'off', the picture itself, always.
   */
  lightCopy?: ImageViewerLightCopy;
  /** Commands of your own, each with a key. */
  actions?: ImageViewerAction[];
  /**
   * Keys of your own that are not buttons in the bar, for the Keys panel (?): `[{ keys: ['1'], does: 'Slide' }]`, after
   * the viewer's own and your actions'. You handle them (a keydown listener on the page); this only says them, as
   * FieldRun's photo viewer lists its keys.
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
  /** Who a press on the picture belongs to: 'viewer' (a click zooms, a drag moves) or 'layers' (your layers take it; as the React one's). */
  press?: ImageViewerPress;
  /** Called with where the picture is drawn whenever that changes, for a layer that draws itself (as the React one's). */
  onViewChange?: (view: ImageViewerView) => void;
  /** Buttons of your own at the end of the bar's tools, after your actions and before Keys and Close (as the React one's). */
  tools?: Child;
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
  // openFrom: the viewer on the page now and the photo it shows, so closing can send its picture back (src/imageViewerOpen.ts).
  let live: { root: HTMLElement; index: number; src: string } | null = null;
  // The bar's zoom as it was last shown for a photo whose size was known, kept across updates: the next photo's bar starts
  // from it and keeps it till its own size is known (zoomBarShown), so the slider never jumps to "100% of Fit" between two.
  let lastBar: ZoomBar | null = null;
  // keepZoom: the zoom of the photo shown, kept across updates, for the next photo to take once its size is known.
  let lastZoom: KeptZoom | null = null;
  let stopEnter: (() => void) | null = null;
  return updatable((current: ImageViewerProps, keep) => {
    const {
      images = [], index = null, onIndexChange, onClose, label = 'Photo viewer', title, subtitle, clickZoom = 'actual', openFrom, minimap = 'auto', minimapPlacement = 'bottom-right',
      minimapSize = 'small', lightCopy = 'auto', actions = [], keys = [], aside, grid = false, children, press = 'viewer', onViewChange, tools, controls, keepZoom = false, rulers = false, rulersShown, onRulersShownChange, guides, onGuidesChange, className, events, ...rest
    } = current;
    const image = index !== null && index >= 0 && index < images.length ? images[index] : null;
    if (!image || index === null) {
      if (live && openFrom !== undefined) {
        stopEnter?.();
        viewerLeave(live.root, live.root.parentNode, originFor(openFrom, live.index), live.src);
      }
      live = null;
      stopEnter = null;
      if (opener) { restoreFocus(opener); opener = null; }
      failed.clear();
      lastBar = null;
      lastZoom = null;
      return spawn<HTMLDivElement>({ className: classNames(className, 'image-viewer', CONSTANT.CLASS_PREFIX), hidden: true });
    }

    if (!opener && typeof document !== 'undefined') opener = document.activeElement;

    let view: ImageView = FIT;
    // keepZoom: what this photo takes from the last one, until its own size is known (measureFit); nothing from Fit.
    let carry: KeptZoom | null = keepZoom && lastZoom && lastZoom.view.scale !== 1 ? lastZoom : null;
    if (!keepZoom) lastZoom = null;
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
    // Where the photo itself sits in the stage at Fit (its size known): the view keeps it on the stage by it (clampView).
    let pictureFit: ImageView = FIT;
    let natural: { w: number; h: number } | null = null;
    const limits = () => zoomLimits(fitScale);
    // The bar's zoom as shown now: this photo's, or the last one's while this one's size isn't known.
    const barNow = (): ZoomBar => {
      const waiting = fitScale === null && !missing;
      const bar = zoomBarShown(view, fitScale, waiting, lastBar);
      if (!waiting) lastBar = bar;
      return bar;
    };
    const firstBar = zoomBarShown(FIT, null, !missing, lastBar);
    // Where the picture is drawn, told to onViewChange whenever it changes (not twice for the same place).
    let told = '';
    const tell = () => {
      if (!onViewChange || !natural || missing) return;
      const at = pictureViewOf(view, pictureFit, natural.w, natural.h);
      const key = `${at.scale} ${at.x} ${at.y} ${at.width} ${at.height}`;
      if (key === told) return;
      told = key;
      onViewChange(at);
    };
    const zoomOut = Button({ type: 'ghost', tone: 'muted', icon: 'zoom-out', 'aria-label': 'Zoom out', disabled: missing, onClick: () => zoomTo(stepZoom(view.scale, -1, fitScale)) });
    // The zoom as a field, as the React one's ZoomField (see there): "200%"; focus selects the number, Enter, Tab or a click
    // away sets what was typed, Esc leaves it. Read from the field itself.
    let editing = false;
    let typed = false;
    let abandoned = false;
    let byMouse = false;
    const field = spawn<HTMLInputElement>({
      tag: 'input', type: 'text', className: 'image-viewer-zoom', inputmode: 'decimal', autocomplete: 'off', 'aria-label': 'Zoom percent', value: firstBar.text, disabled: missing,
    });
    field.addEventListener('mousedown', () => { if (document.activeElement !== field) byMouse = true; });
    field.addEventListener('mouseup', (event) => { if (byMouse) { byMouse = false; event.preventDefault(); field.select(); } });
    field.addEventListener('focus', () => { editing = true; typed = false; abandoned = false; field.value = zoomReadoutText(realScaleOf(view.scale, fitScale)); field.select(); });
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
    const readout = spawn({ tag: 'output', className: 'image-viewer-zoom-said', 'aria-live': 'polite', children: firstBar.text });
    // The slider, in tenths of a doubling of the photo's own size (zoomSliderRange), about the photo's middle. Kept in step in place by show(): an
    // update() would make a new one, and a drag or the focus on it would be lost.
    const zoomSlider = Slider({
      className: 'image-viewer-zoom-slider', label: 'Zoom', hideLabel: true, min: firstBar.min, max: firstBar.max, step: firstBar.step,
      value: firstBar.value, format: (value: number) => (fitScale === null && !missing && lastBar && value === lastBar.value ? lastBar.text : percentOf({ ...FIT, scale: zoomOfSlider(value, fitScale) }, fitScale)), disabled: missing,
      onChange: (value: number) => zoomTo(zoomOfSlider(value, fitScale), undefined, 'glide'),
    });
    const zoomIn = Button({ type: 'ghost', tone: 'muted', icon: 'zoom-in', 'aria-label': 'Zoom in', disabled: missing, onClick: () => zoomTo(stepZoom(view.scale, 1, fitScale)) });
    const fitButton = Button({ type: 'ghost', size: 'small', disabled: true, onClick: () => toFit(), children: 'Fit' });
    // Rulers and guides (src/imageViewerRulers.ts): mounted in the stage while they show, drawn as the photo is.
    // What the person changes is kept in the props without building the viewer again (keep), so it is still so after the
    // next update(), and told to the page.
    let rulersNow = !!rulersShown;
    let guidesNow: ViewerGuides = guides || NO_GUIDES;
    const rulersOn = () => rulers && rulersNow;
    let ruling: ViewerRulers | null = null;
    const drawRulers = (at: ImageView = view) => { if (ruling) ruling.draw(natural && stageSize.w > 0 && stageSize.h > 0 ? pictureViewOf(at, pictureFit, natural.w, natural.h) : null); };
    const rule = () => {
      const want = rulersOn() && !all && !missing;
      if (want && !ruling) ruling = viewerRulers(stage, { guides: guidesNow, onChange: (next) => { guidesNow = next; keep({ guides: next }); onGuidesChange?.(next); } });
      if (!want && ruling) { ruling.destroy(); ruling = null; }
      drawRulers();
    };
    const toggleRulers = () => {
      const next = !rulersOn();
      rulersNow = next;
      keep({ rulersShown: next });
      rulersButton?.setAttribute('aria-pressed', String(next));
      rule();
      onRulersShownChange?.(next);
    };
    const rulersButton = rulers && !missing ? Button({ type: 'ghost', size: 'small', icon: 'ruler', 'aria-pressed': rulersOn(), 'aria-keyshortcuts': 'R', onClick: () => toggleRulers(), children: 'Rulers' }) : null;
    const keysButton = Button({ type: 'ghost', tone: 'muted', icon: 'help', 'aria-label': 'Keys', 'aria-expanded': false, onClick: () => toggleKeys() });
    const allButton = offerAll ? Button({ type: 'ghost', size: 'small', icon: 'grid', onClick: () => toggleAll(), children: 'All Photos' }) : null;
    const actionButtons = actions.map((action) => Button({
      type: 'ghost', size: 'small', icon: action.icon, 'aria-keyshortcuts': action.key, onClick: () => action.onAction(index), children: action.label,
    }));
    const count = spawn({ tag: 'span', className: 'image-viewer-count', children: `${index + 1} of ${images.length}` });
    const caption = image.caption ? spawn({ tag: 'span', className: 'image-viewer-caption', children: image.caption }) : null;
    const asideEl = withAside ? spawn({ tag: 'aside', className: 'image-viewer-aside', 'aria-label': 'About this photo', children: aside }) : null;
    // Your own buttons at the end of the tools: in a box that takes no room of its own, so they sit in the row as the others do.
    const toolsEl = tools !== undefined && tools !== null ? spawn({ tag: 'span', className: 'image-viewer-own-tools', children: tools }) : null;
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
    const ownLayers = spawn<HTMLDivElement>({ className: 'image-viewer-layers', children: [...layers.childNodes] });
    const picture = layered && img ? spawn<HTMLDivElement>({ className: 'image-viewer-picture', hidden: true, children: [img, ownLayers] }) : null;
    // A huge picture's lighter copy (src/imageViewerMotion.ts): the photo once more, after it, drawn while it zooms.
    const copyLayers = spawn<HTMLDivElement>({ className: 'image-viewer-layers' });
    const copyImg = img ? spawn<HTMLImageElement>({ tag: 'img', className: picture ? 'image-viewer-image' : 'image-viewer-image image-viewer-copy', src: lightSrc(image.src), alt: '', draggable: false, style: layered ? undefined : { transform: transformOf(FIT) } }) : null;
    const copy = picture && copyImg ? spawn<HTMLDivElement>({ className: 'image-viewer-picture image-viewer-copy', hidden: true, children: [copyImg, copyLayers] }) : copyImg;
    markCopy(copy);
    const stage = spawn<HTMLDivElement>({ className: 'image-viewer-stage', 'data-zoomed': 'false', ...(missing ? { 'data-missing': 'true' } : {}), ...(press === 'layers' ? { 'data-press': 'layers' } : {}), children: missing ? standIn() : [picture ?? img, copy] });
    const mirror = picture ? mirrorLayers(ownLayers, copyLayers, () => stage.hasAttribute('data-moving'), lightSrc) : null;
    // Whether the lighter copies can stand in for the photo's pictures (lightsOf), as the React one: data-light-ready on
    // the stage (the copy is not drawn at all till then), the copy and the minimap from them, and the motion told.
    let lights = { ready: false, scale: 0 };
    const relight = () => {
      if (!img || !stage.isConnected) return;
      const next = lightCopy === 'off' || missing ? { ready: false, scale: 0 } : lightsOf(img, picture ? ownLayers.querySelectorAll('img') : [], () => relight());
      const changed = next.ready !== lights.ready || next.scale !== lights.scale;
      lights = next;
      if (stage.hasAttribute('data-light-ready') !== next.ready) {
        if (next.ready) stage.setAttribute('data-light-ready', ''); else stage.removeAttribute('data-light-ready');
      }
      if (!changed) return;
      if (copyImg && copyImg.getAttribute('src') !== lightSrc(image.src)) copyImg.src = lightSrc(image.src);
      if (mapImg.getAttribute('src') !== lightSrc(image.src)) mapImg.src = lightSrc(image.src);
      if (next.ready) mirror?.redo();
      motion.relight();
    };
    // A picture among the layers that loads may be one that needs a lighter copy: look again.
    stage.addEventListener('load', (event) => {
      const t = event.target as Element | null;
      if (t && t.localName === 'img' && !t.closest('.image-viewer-copy, .image-viewer-minimap')) relight();
    }, true);
    // The picture's place: its own size (or the stage's, for one with none), fitted in the stage, then the view as drawn
    // (part way through an ease, the motion draws each frame), and the minimap's box with it.
    let fit: ImageView | null = null;
    let mapGeometry: MinimapGeometry | null = null;
    const draw = (at: ImageView = motion.shown()) => {
      if (picture && copy && fit) {
        [picture, copy].forEach((el) => {
          el.style.transform = pictureTransformOf(at, fit as ImageView);
          el.style.setProperty('--nurvus-image-viewer-scale', String(pictureScaleOf(at, fit as ImageView)));
        });
      } else if (!picture && img && copy) [img, copy].forEach((el) => { el.style.transform = transformOf(at); });
      drawRulers(at);
      if (mapGeometry && map.isConnected) {
        const b = minimapViewBox(at, mapGeometry);
        Object.assign(mapView.style, { transform: `translate(${b.left}px, ${b.top}px)`, width: `${b.width}px`, height: `${b.height}px` });
      }
    };
    const dpr = () => (typeof window !== 'undefined' && window.devicePixelRatio > 0 ? window.devicePixelRatio : 1);
    const motion = viewerMotion({
      stage: () => stage,
      root: () => root,
      draw: (at) => draw(at),
      light: (at, zooming) => lights.ready && lightShows(pictureScaleOf(at, pictureFit) * dpr(), lights.scale, zooming),
      open: () => openHuge(img, picture ? ownLayers.querySelectorAll('img') : []),
    }, FIT);
    const place = () => {
      if (!picture || !img || !img.complete || !picture.isConnected) return;
      const { width: W, height: H } = stage.getBoundingClientRect();
      if (!(W > 0 && H > 0)) return;
      const sized = img.naturalWidth > 0 && img.naturalHeight > 0;
      const w = sized ? img.naturalWidth : W;
      const h = sized ? img.naturalHeight : H;
      fit = fitPicture(w, h, W, H);
      [picture, copy as HTMLElement].forEach((el) => {
        el.style.width = `${w}px`;
        el.style.height = `${h}px`;
      });
      draw();
      picture.hidden = false;
      (copy as HTMLElement).hidden = false;
    };
    // The photo's own size against the stage's: the percent of its real size, kept in step with the bar.
    const measureFit = () => {
      if (!img || missing || !img.complete || !img.isConnected) return;
      const { width: W, height: H } = stage.getBoundingClientRect();
      stageSize = { w: W, h: H };
      const sized = img.naturalWidth > 0 && img.naturalHeight > 0 && W > 0 && H > 0;
      natural = sized ? { w: img.naturalWidth, h: img.naturalHeight } : null;
      pictureFit = sized ? fitPicture(img.naturalWidth, img.naturalHeight, W, H) : FIT;
      const next = sized ? pictureFit.scale : null;
      if (next !== fitScale) {
        fitScale = next;
        syncZoom();
      }
      // keepZoom: its size known, it takes the last photo's percent, and its place where the two are the same size.
      if (carry && fitScale !== null && natural) {
        const kept = carry;
        carry = null;
        show(keptView(kept, fitScale, natural.w, natural.h, W, H, limits(), pictureFit), 'jump');
      }
      if (keepZoom && !carry && fitScale !== null && natural) lastZoom = { real: view.scale * fitScale, view, w: natural.w, h: natural.h };
      drawMap();
      relight();
      rule();
      tell();
    };
    /*
     * The minimap (as the React one's): the whole photo, small, over a corner of the stage, with a box round the part in
     * view. Made once with the photo, drawn by drawMap() whenever the view or the stage changes, hidden while not wanted.
     */
    // Its hint, named by id (aria-describedby); React and Respawn share the count.
    const hintId = newFieldId('image-viewer-minimap');
    let stageSize = { w: 0, h: 0 };
    let textScale = 1;
    let arrow: { top: number; bottom: number } | null = null;
    let mapDrag: { dx: number; dy: number } | null = null;
    let viewBox: { left: number; top: number; width: number; height: number } | null = null;
    const mapView = spawn({ className: 'image-viewer-minimap-view' });
    const mapImg = spawn<HTMLImageElement>({ tag: 'img', src: lightSrc(image.src), alt: '', draggable: false });
    const mapPicture = spawn({ className: 'image-viewer-minimap-picture', children: [mapImg, mapView] });
    const mapSaid = spawn({ tag: 'span', className: 'image-viewer-minimap-said', 'aria-live': 'polite' });
    const map = spawn<HTMLDivElement>({
      className: 'image-viewer-minimap',
      'data-placement': minimapPlacement,
      'data-size': minimapSize,
      role: 'application',
      'aria-roledescription': 'minimap',
      'aria-label': 'Where you are in the photo',
      'aria-describedby': hintId,
      tabindex: 0,
      children: [
        mapPicture,
        { tag: 'span', id: hintId, className: 'image-viewer-minimap-hint', children: 'Arrow keys move what you see; Page Up and Page Down a screen; Home and End to the top and the bottom.' },
        mapSaid,
      ],
    });
    const drawMap = () => {
      const { w: W, h: H } = stageSize;
      const wanted = !!img && !missing && !all && !!natural && W > 0 && H > 0 && minimap !== 'off' && (minimap === 'on' || !pictureFits(view, pictureFit, W, H));
      const size = wanted && natural ? minimapBox(natural.w, natural.h, minimapSize, minimapRoom(H, minimapPlacement, arrow, textScale), textScale) : null;
      // On the stage only while it shows, as the React one (none at Fit, 'auto').
      if (!size || !natural) {
        viewBox = null;
        mapGeometry = null;
        if (map.isConnected) map.remove();
        return;
      }
      mapPicture.style.width = `${size.width}px`;
      mapPicture.style.height = `${size.height}px`;
      // The box, never under 8 by 8, about the same middle (minimapViewBox), round the part in view as drawn.
      mapGeometry = { box: size, w: natural.w, h: natural.h, picture: pictureFit, width: W, height: H, k: textScale };
      viewBox = minimapViewBox(motion.shown(), mapGeometry);
      Object.assign(mapView.style, { transform: `translate(${viewBox.left}px, ${viewBox.top}px)`, width: `${viewBox.width}px`, height: `${viewBox.height}px` });
      if (!map.isConnected) stage.append(map);
    };
    // Centre the view on the point of the photo under (x, y) of the screen, less where in the box it was taken.
    const mapGo = (x: number, y: number, grab: { dx: number; dy: number }) => {
      const pic = mapPicture.getBoundingClientRect();
      if (!natural || !(pic.width > 0 && pic.height > 0)) return;
      const b = box();
      show(centreOn(view, ((x - grab.dx - pic.left) / pic.width) * natural.w, ((y - grab.dy - pic.top) / pic.height) * natural.h, pictureFit, b.width, b.height, limits()), 'glide');
    };
    // A press on it is its own: in the box it takes the box; anywhere else the box jumps there, and the drag goes on.
    map.addEventListener('pointerdown', (event) => {
      event.stopPropagation();
      if (event.button !== 0 || !viewBox) return;
      const pic = mapPicture.getBoundingClientRect();
      const cx = pic.left + viewBox.left + viewBox.width / 2;
      const cy = pic.top + viewBox.top + viewBox.height / 2;
      const inBox = Math.abs(event.clientX - cx) <= viewBox.width / 2 && Math.abs(event.clientY - cy) <= viewBox.height / 2;
      mapDrag = inBox ? { dx: event.clientX - cx, dy: event.clientY - cy } : { dx: 0, dy: 0 };
      map.setPointerCapture?.(event.pointerId);
      if (!inBox) mapGo(event.clientX, event.clientY, mapDrag);
    });
    map.addEventListener('pointermove', (event) => {
      if (!mapDrag) return;
      event.stopPropagation();
      mapGo(event.clientX, event.clientY, mapDrag);
    });
    const mapUp = (event: PointerEvent) => { event.stopPropagation(); mapDrag = null; };
    map.addEventListener('pointerup', mapUp);
    map.addEventListener('pointercancel', mapUp);
    // Its keys: the arrows a tenth of the stage, Page Up / Down nine tenths, Home / End the top and the bottom; it says
    // where that is. Any other key is the viewer's.
    map.addEventListener('keydown', (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey || !natural) return;
      const b = box();
      const part = visiblePart(view, pictureFit, b.width, b.height, natural.w, natural.h);
      const by = (dx: number, dy: number) => clampView({ ...view, x: view.x + dx, y: view.y + dy }, b.width, b.height, limits(), pictureFit);
      const across = part.x + part.width / 2;
      const h = natural.h;
      const next = ({
        ArrowLeft: () => by(b.width / 10, 0),
        ArrowRight: () => by(-b.width / 10, 0),
        ArrowUp: () => by(0, b.height / 10),
        ArrowDown: () => by(0, -b.height / 10),
        PageUp: () => by(0, (b.height * 9) / 10),
        PageDown: () => by(0, (-b.height * 9) / 10),
        Home: () => centreOn(view, across, 0, pictureFit, b.width, b.height, limits()),
        End: () => centreOn(view, across, h, pictureFit, b.width, b.height, limits()),
      } as Record<string, () => ImageView>)[event.key];
      if (!next) return;
      event.preventDefault();
      event.stopPropagation();
      show(next(), 'step');
      mapSaid.textContent = visibleWords(visiblePart(view, pictureFit, b.width, b.height, natural.w, natural.h), natural.w, natural.h);
    });

    if (img) {
      // The stage's size as it is laid out and whenever it changes (the layers' box, the percent, the minimap's room); let
      // go of once the viewer is off the page.
      const onSize = () => {
        const { top, width, height } = stage.getBoundingClientRect();
        stageSize = { w: width, h: height };
        const next = root.isConnected ? root.querySelector('.image-viewer-next')?.getBoundingClientRect() : undefined;
        arrow = next && next.height > 0 ? { top: next.top - top, bottom: next.bottom - top } : null;
        textScale = (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) / 16;
        place();
        measureFit();
      };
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
          children: [...VIEWER_KEYS, ...(rulers ? [RULERS_KEY] : []), ...actions.map((a) => ({ keys: [a.key.toUpperCase()], does: a.label })), ...keys].map((row) => ({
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
      const bar = barNow();
      const said = bar.text;
      readout.textContent = said;
      if (!editing) { field.value = said; field.defaultValue = said; }
      field.disabled = missing;
      const slide = zoomSlider.querySelector<HTMLInputElement>('.slider-input');
      if (slide) {
        const range = bar;
        if (slide.min !== String(range.min)) slide.min = String(range.min);
        if (slide.max !== String(range.max)) slide.max = String(range.max);
        const at = bar.value;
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
    // Goes to a view (where the bar says it is): drawn there by the motion, eased or at once by `kind`.
    const show = (next: ImageView, kind: MotionKind) => {
      view = next;
      if (keepZoom && !carry && fitScale !== null && natural) lastZoom = { real: view.scale * fitScale, view, w: natural.w, h: natural.h };
      motion.go(next, kind);
      syncZoom();
      stage.setAttribute('data-zoomed', String(view.scale > 1));
      drawMap();
      tell();
      // A focused button just disabled (Fit, − at 100%) drops focus to the page: back to the viewer.
      if (root.isConnected && !root.contains(document.activeElement)) root.focus({ preventScroll: true });
    };
    const lose = () => {
      failed.add(image.src);
      missing = true;
      if (ruling) { ruling.destroy(); ruling = null; }
      if (rulersButton) rulersButton.hidden = true;
      stage.setAttribute('data-missing', 'true');
      stage.replaceChildren(standIn());
      // The strip's copy of the same picture (no thumb of its own) is gone too.
      root.querySelectorAll<HTMLImageElement>('.image-viewer-thumb img, .image-viewer-tile img').forEach((el) => {
        if (el.getAttribute('src') === image.src) el.replaceWith(ImageFallback({ iconOnly: true, size: el.closest('.image-viewer-tile') ? 'large' : 'small', 'aria-hidden': 'true' }));
      });
      carry = null;
      show(FIT, 'jump');
    };
    // A zoom about a point of the screen (the stage's middle when none): a step, or a glide (the wheel, the slider).
    const zoomTo = (scale: number, at?: { x: number; y: number }, kind: MotionKind = 'step') => {
      const b = box();
      show(zoomAt(view, scale, at ? at.x - b.left : b.width / 2, at ? at.y - b.top : b.height / 2, b.width, b.height, limits(), pictureFit), kind);
    };
    const toFit = () => show(FIT, 'step');
    // In All Photos the tiles take the stage's place; the strip, the arrows, the aside and the zoom are put away.
    const toggleAll = () => {
      all = !all;
      const away = [stage, caption, asideEl, controlsEl, zoomOut, zoomSlider, zoomIn, field, readout, fitButton, ...actionButtons, toolsEl, rulersButton, ...root.querySelectorAll<HTMLElement>('.image-viewer-strip, .image-viewer-previous, .image-viewer-next')];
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
            children: [
              { tag: 'span', className: 'image-viewer-tile-picture', children: [
                thumbnail(each, 'large'),
                i === index ? { tag: 'span', className: 'image-viewer-tile-current', 'aria-hidden': 'true', children: 'Current' } : null,
              ] },
              { tag: 'span', className: 'image-viewer-tile-name', children: each.alt },
            ],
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

    // Two fingers on a touch screen pinch and move the photo (pinchView), whoever the presses belong to: the fingers down
    // now, and the view and the fingers when the second one landed.
    const fingers = new Map<number, { x: number; y: number }>();
    let pinch: { from: ImageView; start: Pinch } | null = null;
    const fingersNow = (): Pinch => {
      const b = box();
      const [a, c] = Array.from(fingers.values());
      return pinchOf({ x: a.x - b.left, y: a.y - b.top }, { x: c.x - b.left, y: c.y - b.top });
    };
    const endFinger = (event: PointerEvent): boolean => {
      if (event.pointerType !== 'touch') return false;
      fingers.delete(event.pointerId);
      if (!pinch) return false;
      if (fingers.size < 2) {
        pinch = null;
        stage.removeAttribute('data-pinching');
      }
      return true;
    };
    stage.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'touch') {
        fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (fingers.size === 2 && !missing) {
          // The second finger: a drag or a click under way is dropped, and the photo is taken up where it is drawn.
          drag = null;
          const from = motion.hold();
          view = from;
          pinch = { from, start: fingersNow() };
          stage.setAttribute('data-pinching', '');
          return;
        }
        if (fingers.size > 2) return;
      }
      if (event.button !== 0 || missing) return;
      // press="layers": a press on the picture's layers is theirs (a canvas drawn on); beside the picture it is the viewer's.
      if (press === 'layers' && (event.target as Element | null)?.closest?.('.image-viewer-layers')) return;
      drag = { startX: event.clientX, startY: event.clientY, viewX: view.x, viewY: view.y, moved: false };
      stage.setPointerCapture?.(event.pointerId);
    });
    stage.addEventListener('pointermove', (event) => {
      pointer = { x: event.clientX, y: event.clientY };
      if (event.pointerType === 'touch' && fingers.has(event.pointerId)) {
        fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (pinch && fingers.size >= 2) {
          const b = box();
          show(pinchView(pinch.from, pinch.start, fingersNow(), b.width, b.height, limits(), pictureFit), 'drag');
          return;
        }
      }
      if (!drag) return;
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      if (!drag.moved && Math.hypot(dx, dy) < DRAG_SLOP) return;
      const first = !drag.moved;
      drag.moved = true;
      if (view.scale > 1) {
        // Taken up while it eases: from where it is drawn, so it doesn't jump; then it follows the pointer at once.
        if (first) { const from = motion.hold(); view = from; drag.viewX = from.x; drag.viewY = from.y; }
        const b = box();
        show(clampView({ ...view, x: drag.viewX + dx, y: drag.viewY + dy }, b.width, b.height, limits(), pictureFit), 'drag');
      }
    });
    stage.addEventListener('pointerup', (event) => {
      // A finger of a pinch lifting is not a click.
      if (endFinger(event)) { drag = null; return; }
      const d = drag;
      drag = null;
      if (!d || d.moved) return;
      const to = clickZoomTo(view.scale, clickZoom, fitScale);
      if (to === null) toFit();
      else zoomTo(to, { x: event.clientX, y: event.clientY });
    });
    stage.addEventListener('pointercancel', (event) => { endFinger(event); drag = null; });
    // Wheel and pinch zoom where the pointer is (wheelScale); not passive, so a pinch zooms the photo, not the page.
    stage.addEventListener('wheel', (event) => {
      if (missing) { if (event.deltaY !== 0) event.preventDefault(); return; }
      const scale = wheelScale(view.scale, event, false, limits());
      if (scale === null) return;
      event.preventDefault();
      zoomTo(scale, { x: event.clientX, y: event.clientY }, 'glide');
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
          else if (command === 'fit') toFit();
          else if (command === 'keys') toggleKeys();
          else if (command === 'rulers' && rulers) toggleRulers();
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
                toolsEl,
                rulersButton,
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

    // Opened just now (not another photo of an open viewer): it fades in as its picture grows from openFrom, once it is on the page.
    const opening = !live;
    live = { root, index, src: image.thumb ?? image.src };
    if (opening && openFrom !== undefined) {
      const origin = originFor(openFrom, index);
      const src = image.thumb ?? image.src;
      root.style.opacity = '0';
      Promise.resolve().then(() => { root.style.opacity = ''; stopEnter = viewerEnter(root, origin, src); });
    }
    focusDialog(root);
    root.querySelector('.image-viewer-strip [aria-current="true"]')?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    return root;
  }, props);
}
