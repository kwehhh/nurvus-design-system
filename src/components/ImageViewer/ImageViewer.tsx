import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Button from '../Button/Button';
import ImageFallback from '../ImageFallback/ImageFallback';
import Kbd from '../Kbd/Kbd';
import Slider from '../Slider/Slider';
import Title from '../Title/Title';
import type { IconName } from '../../icons';
import { dialogKeydown, focusDialog, restoreFocus } from '../../dialog';
import {
  ClickZoom, DRAG_SLOP, FIT, ImageView, KeptZoom, keptView, LightCopy, MinimapMode, MinimapPlacement, MinimapSize, ViewerKey, VIEWER_KEYS, RULERS_KEY, centreOn, clampView, clickZoomTo,
  fitPicture, lightShows, minimapBox, minimapRoom, minimapViewBox, MinimapGeometry, parseZoomPercent, pictureFits, pictureScaleOf, pictureTransformOf, realScaleOf, stepZoom, keysAreTheirs,
  transformOf, viewerCommand, visiblePart, visibleWords, wheelScale, zoomAt, zoomLimits, zoomOfSlider, zoomReadoutText, ViewerPress,
  Pinch, PictureView, pinchOf, pinchView, pictureViewOf, ZoomBar, zoomBarShown,
} from '../../imageViewer';
import { newFieldId } from '../../fieldId';
import { MotionKind, markCopy, mirrorLayers, viewerMotion } from '../../imageViewerMotion';
import { lightSrc, lightsOf, openHuge } from '../../imageViewerLight';
import { ViewerOpenFrom, originFor, viewerEnter, viewerLeave } from '../../imageViewerOpen';
import './ImageViewer.scss';

import { NO_GUIDES, ViewerGuides, ViewerRulers, viewerRulers } from '../../imageViewerRulers';

export interface ImageViewerImage {
  /** What to draw. */
  src: string;
  /** What the photo shows, for screen readers. */
  alt: string;
  /** A line in the bar while it is shown: its name, a place, a time. */
  caption?: React.ReactNode;
  /** A small copy for the strip along the bottom; `src` when there is none. */
  thumb?: string;
}

/** A row of the Keys panel: the keys, and what they do. */
export type ImageViewerKey = ViewerKey;
/** Where a click on the photo zooms: 'double' (twice Fit) or 'actual' (the photo's own size). */
export type ImageViewerClickZoom = ClickZoom;
/** Where the viewer opens from and closes to: an element (the picture pressed), its place on the screen, or a function of the photo's index. */
export type ImageViewerOpenFrom = ViewerOpenFrom;
/** When the minimap shows: 'auto' (while the photo doesn't fit), 'on' (always) or 'off'. */
export type ImageViewerMinimap = MinimapMode;
/** Which corner of the stage the minimap sits over: 'bottom-right' or 'top-right'. */
export type ImageViewerMinimapPlacement = MinimapPlacement;
/** How big the minimap may be: 'small' (128 × 192 at most) or 'medium' (192 × 288). */
export type ImageViewerMinimapSize = MinimapSize;
/** Who a press on the picture belongs to: 'viewer' (a click zooms, a drag moves) or 'layers' (your layers take it). */
export type ImageViewerPress = ViewerPress;
/** Where the picture is drawn now: `scale` (screen px for one of its px), its left and top in the stage (`x`, `y`), its own `width` and `height`, and the `zoom` of Fit. */
export type ImageViewerView = PictureView;
/** Whether a huge picture gets a lighter copy, drawn while it zooms and wherever it is as sharp: 'auto' or 'off'. */
export type ImageViewerLightCopy = LightCopy;

/** Guides on the photo, in its own pixels: lines down it (`x`, from its left) and across it (`y`, from its top). */
export type ImageViewerGuides = ViewerGuides;

export interface ImageViewerAction {
  /** The key that does it (one character, e.g. "D"), shown in the Keys panel and as aria-keyshortcuts. */
  key: string;
  /** Its words on the button and in the Keys panel. */
  label: string;
  /** An icon before the words. */
  icon?: IconName;
  /** Called with the photo shown. */
  onAction: (index: number) => void;
}

export interface ImageViewerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onKeyDown'> {
  /** The photos, in order. */
  images: ImageViewerImage[];
  /** Which photo is shown; null (or out of range) and the viewer is closed. */
  index: number | null;
  /** Called with the photo to show, from ← → and the arrows. The viewer is controlled: set `index` to it. */
  onIndexChange?: (index: number) => void;
  /** Called on Esc and on Close. */
  onClose?: () => void;
  /** Its name for screen readers, e.g. "Photos of Wall Sign". */
  label?: string;
  /**
   * A title at the start of the bar, before the count: the app or the set being looked at ("Image Diff"), when the
   * viewer is the whole page.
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
   * The picture on the page it opens from: the element pressed (an `<img>`, or what holds it), its place on the
   * screen (`{ left, top, width, height }`), or a function of the photo's index returning either (the viewer may
   * close on another photo than it opened on). The viewer fades in while the picture grows from there, and closing, the
   * picture goes back while the viewer fades; with nothing there any more, or less motion asked for, a fade alone.
   * Not set: it opens and closes at once.
   */
  openFrom?: ImageViewerOpenFrom;
  /**
   * The minimap: the whole photo, small, over a corner of the stage, with a box round the part in view. A press on it
   * goes there, a drag moves the box, and with focus on it the arrow keys move what you see (Page Up / Down a screen,
   * Home / End the top and bottom). 'auto' (the default) shows it while the photo doesn't fit the stage (zoomed in) and
   * hides it at Fit; 'on' shows it at Fit too; 'off' never. Made for tall pages: a quick way to
   * scroll to a part, and a reference point.
   */
  minimap?: ImageViewerMinimap;
  /** Which corner the minimap sits over: 'bottom-right' (the default) or 'top-right'. Never over the previous / next arrow. */
  minimapPlacement?: ImageViewerMinimapPlacement;
  /** How big the minimap may be: 'small' (the default; the photo fitted in 128 × 192) or 'medium' (192 × 288). */
  minimapSize?: ImageViewerMinimapSize;
  /**
   * A huge picture's lighter copy: 'auto' (the default) makes one, in the browser,
   * of any picture over 16 million px (the photo's, and the pictures among its layers), with 8 million at most, and draws
   * it while the photo zooms and wherever it is as sharp as the screen (zoomed out, at Fit); still and zoomed in closer,
   * the picture itself. A zoom on such a picture no longer waits for the browser to open it again. 'off': the picture
   * itself, always. The minimap draws the copy too.
   */
  lightCopy?: ImageViewerLightCopy;
  /** Commands of your own, each with a key: Download (D), a tag (T). In the bar and in the Keys panel. */
  actions?: ImageViewerAction[];
  /**
   * Keys of your own that are not buttons in the bar, for the Keys panel (?): `[{ keys: ['1'], does: 'Slide' }]`, after
   * the viewer's own and your actions'. You handle them (a keydown listener on the page); this only says them, as
   * a photo viewer lists its keys.
   */
  keys?: ImageViewerKey[];
  /**
   * A panel at the right, beside the photo, about the one shown: its details, its tags. 20rem wide on a window of
   * 60rem or more; not drawn on a narrower one, so what it holds must be reachable from the page as well.
   */
  aside?: React.ReactNode;
  /** Offer All Photos in the bar: every photo at once, as tiles; a click opens one. Esc goes back to the photo. */
  grid?: boolean;
  /**
   * Layers over the photo shown, drawn in its own pixels: a box as big as the photo (its natural width and height), so
   * they zoom and move with it. An `<img>`, `<canvas>`, `<svg>` or `<video>` among them fills that box
   * (another picture of the same size, a canvas marking the changes); anything else is placed as you style it, in the
   * photo's pixels. `--nurvus-image-viewer-scale` is how many screen px one of the photo's px is now: a line
   * `calc(2px / var(--nurvus-image-viewer-scale))` wide stays 2px at any zoom. They let every press through, so a click
   * or a drag on them zooms and moves the photo. For a photo that can't be loaded they are not drawn.
   */
  children?: React.ReactNode;
  /**
   * Who a press on the picture belongs to. 'viewer' (the default): a click zooms and a drag moves, and the layers let
   * every press through. 'layers': your layers take the presses on the picture (a canvas being drawn on: its own
   * pointerdown, pointermove and pointerup), and the viewer neither zooms nor moves by them; the wheel and a pinch still
   * zoom where the pointer is, and the bar, the keys and the minimap work as ever. Switch between the two from your
   * controls (Draw and Move) so a zoomed picture can still be dragged.
   */
  press?: ImageViewerPress;
  /**
   * Called with where the picture is drawn, whenever that changes (a zoom, a move, the window's size, another photo):
   * how many screen px one of its px is (`scale`), its left and top edge in the stage (`x`, `y`), its own `width` and
   * `height`, and the `zoom` of Fit. For a layer that draws itself (a canvas): draw again at `scale` times the screen's
   * own px ratio and it stays sharp at any zoom. It is told where the picture is going; the viewer eases it there.
   */
  onViewChange?: (view: ImageViewerView) => void;
  /**
   * Buttons of your own at the end of the bar's tools, after your `actions` and before Keys and Close: a primary Done.
   * Any nodes; put away in All Photos.
   */
  tools?: React.ReactNode;
  /**
   * Controls of your own for what is drawn over the photo (a SegmentedControl, a Slider): a row in the bar, under its
   * tools, on every width; not zoomed, and put away in All Photos. Keys pressed in them are theirs (← → move a Slider):
   * there only Tab and Esc are the viewer's.
   */
  controls?: React.ReactNode;
  /**
   * Offer rulers and guides: a Rulers button in the bar (and the R key) shows a ruler along the top and the left of the
   * photo, numbered in its own pixels. Drag out of a ruler to drop a guide, drag a guide to move it, drag it back into
   * its ruler to take it away; each guide says where it is, and the ruler says how far apart two neighbours are. For
   * seeing what lines up: two screenshots, a layout against its drawing.
   */
  rulers?: boolean;
  /** Whether the rulers are showing, when you keep that yourself (with `onRulersShownChange`). Left out, the viewer keeps it: not showing at first. */
  rulersShown?: boolean;
  /** Called with whether the rulers should show: the Rulers button or the R key. */
  onRulersShownChange?: (shown: boolean) => void;
  /**
   * The guides, when you keep them yourself (with `onGuidesChange`): `x` are lines down the photo, in px from its left,
   * `y` lines across it, in px from its top. Left out, the viewer keeps them, the same for every photo in it.
   */
  guides?: ImageViewerGuides;
  /** Called with the guides whenever one is dropped, moved or taken away. */
  onGuidesChange?: (guides: ImageViewerGuides) => void;
  /** Custom class name. */
  className?: string;
}

/**
 * The zoom as a field, as image editors draw it: it reads "200%"; taking focus it drops the % and
 * selects it all, so a number typed replaces it; Enter, Tab or a click away sets it, about the photo's middle; Esc leaves
 * the zoom as it was. The percent is of the photo's own size (100%, its real pixels; Fit is whatever percent fits it). Enter and Esc then hand focus to the viewer, so its keys work at once and a second
 * Esc closes it. Only what was typed is set: focus and leave again and the zoom doesn't move (Image Slicer: at 73.664%,
 * a click in and out had set 73.66%). What is set is read from the field itself, never a state a render behind it.
 */
function ZoomField({ scale, fitScale, held, disabled, onZoom, onDone }: {
  scale: number; fitScale: number | null; held?: string | null; disabled: boolean; onZoom: (scale: number) => void; onDone: () => void;
}) {
  // `held`: the percent kept from the photo before, while this one's size isn't known yet (zoomBarShown).
  const text = held ? held.replace(/%$/, '') : zoomReadoutText(realScaleOf(scale, fitScale));
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  // Refs, not state: blur runs in the same moment as the key or the click that causes it, before a render.
  const typed = useRef(false);
  const abandoned = useRef(false);
  const byMouse = useRef(false);
  // Select it all as editing starts (from the keyboard, in the same commit as the % going, so nothing typed lands between).
  useLayoutEffect(() => {
    if (editing && document.activeElement === ref.current) ref.current?.select();
  }, [editing]);
  return (
    <input
      ref={ ref }
      type="text"
      className="image-viewer-zoom"
      inputMode="decimal"
      autoComplete="off"
      aria-label="Zoom percent"
      disabled={ disabled }
      value={ editing ? draft : `${text}%` }
      onChange={ (e) => { typed.current = true; setDraft(e.target.value); } }
      // A click puts a caret where it lands, after focus has selected it all: the press that focuses it selects it again.
      onMouseDown={ (e) => { if (document.activeElement !== e.currentTarget) byMouse.current = true; } }
      onMouseUp={ (e) => { if (byMouse.current) { byMouse.current = false; e.preventDefault(); e.currentTarget.select(); } } }
      onFocus={ () => { typed.current = false; abandoned.current = false; setDraft(text); setEditing(true); } }
      onBlur={ (e) => {
        const next = typed.current && !abandoned.current ? parseZoomPercent(e.currentTarget.value, fitScale) : null;
        typed.current = false;
        abandoned.current = false;
        byMouse.current = false;
        setEditing(false);
        setDraft('');
        if (next !== null) onZoom(next);
      } }
      onKeyDown={ (e) => {
        if (e.key !== 'Enter' && e.key !== 'Escape') return;
        // The field's own: Esc here leaves the zoom as it was, and doesn't close the viewer.
        e.preventDefault();
        e.stopPropagation();
        if (e.key === 'Escape') abandoned.current = true;
        onDone();
      } }
    />
  );
}

/**
 * Photos, full screen, to look at closely: zoom in where you click and drag
 * to move around; − and +, a zoom slider, the zoom as a field to type a percent in, and Fit in the bar; ← → for the next photo, or a
 * click on one in the strip along the bottom; keys for everything (? shows them). A modal dialog: Tab stays inside, Esc
 * closes, and focus goes back to what opened it.
 *
 * Controlled, like a Sheet: it shows `images[index]`, and asks for another
 * through `onIndexChange`. Each new photo starts at Fit.
 *
 * A photo that can't be loaded shows ImageFallback in its place, named "<alt>: not available", with the zoom put
 * away; its thumbnail and its tile show the stand-in too. Closing forgets what failed, so the next open tries again.
 */
export default function ImageViewer({
  images, index, onIndexChange, onClose, label = 'Photo viewer', title, subtitle, clickZoom = 'actual', openFrom, minimap = 'auto', minimapPlacement = 'bottom-right', minimapSize = 'small', lightCopy = 'auto',
  actions = [], keys = [], aside, grid = false, children, press = 'viewer', onViewChange, tools, controls, keepZoom = false, rulers = false, rulersShown, onRulersShownChange, guides, onGuidesChange, className, ...restProps
}: ImageViewerProps) {
  const image = index !== null && index >= 0 && index < images.length ? images[index] : null;
  const [view, setView] = useState<ImageView>(FIT);
  const [showKeys, setShowKeys] = useState(false);
  // Rulers and guides (src/imageViewerRulers.ts): whether they show and the guides, kept here unless the page keeps them.
  const [rulersOwn, setRulersOwn] = useState(false);
  const [guidesOwn, setGuidesOwn] = useState<ViewerGuides>(NO_GUIDES);
  const rulersOn = rulers && (rulersShown === undefined ? rulersOwn : rulersShown);
  const guidesNow = guides === undefined ? guidesOwn : guides;
  const toggleRulers = () => { const next = !rulersOn; if (rulersShown === undefined) setRulersOwn(next); onRulersShownChange?.(next); };
  const rulersRef = useRef<ViewerRulers | null>(null);
  const rulersWith = useRef<{ fit: ImageView; w: number; h: number } | null>(null);
  const onGuidesRef = useRef(onGuidesChange);
  onGuidesRef.current = onGuidesChange;
  const guidesKept = useRef(guides !== undefined);
  guidesKept.current = guides !== undefined;
  // All Photos: every photo at once. Closed with the viewer, and by picking one.
  const [all, setAll] = useState(false);
  const allRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const drag = useRef<{ startX: number; startY: number; viewX: number; viewY: number; moved: boolean } | null>(null);
  // The fingers down now, and for a pinch the view and the fingers when the second one landed.
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ from: ImageView; start: Pinch } | null>(null);
  const opener = useRef<Element | null>(null);
  const open = image !== null;
  // Pictures that could not be loaded, by address: drawn as ImageFallback. Forgotten on close (see below).
  const [failed, setFailed] = useState<ReadonlySet<string>>(() => new Set());
  const missing = image !== null && failed.has(image.src);
  // Only from a picture still on the page: one taken away (the viewer closed, another photo shown) can still report.
  const fail = (src: string) => (event: React.SyntheticEvent<HTMLImageElement>) => {
    if (!event.currentTarget.isConnected) return;
    setFailed((f) => (f.has(src) ? f : new Set(f).add(src)));
  };
  // Layers (children): the photo and they are drawn in its own pixels, in a box moved by its fit and the view. Its size
  // is known once it has loaded, the stage's once it is laid out; until both are, the box is not drawn.
  const layered = React.Children.toArray(children).length > 0;
  const [natural, setNatural] = useState<{ src: string; w: number; h: number } | null>(null);
  const [stageSize, setStageSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const pictureRef = useRef<HTMLImageElement>(null);
  // The sizes of the photos seen while it is open, by address: one paged back to has its percent at once, before it loads again.
  const sizes = useRef(new Map<string, { src: string; w: number; h: number }>());
  const measure = (img: HTMLImageElement | null) => {
    if (!img || !img.complete || !img.isConnected) return;
    const src = img.getAttribute('src') || '';
    if (img.naturalWidth > 0 && img.naturalHeight > 0) sizes.current.set(src, { src, w: img.naturalWidth, h: img.naturalHeight });
    setNatural((n) => (n && n.src === src && n.w === img.naturalWidth && n.h === img.naturalHeight ? n : { src, w: img.naturalWidth, h: img.naturalHeight }));
  };
  // The percent is of the photo's own size (100% = its pixels, Fit whatever fits it): fitScale is how many screen px one
  // of its px is at Fit, from its size and the stage's; null until both are known (then the percent is of Fit).
  const sized = image ? (natural && natural.src === image.src ? natural : sizes.current.get(image.src) ?? null) : null;
  const known = sized && sized.w > 0 && sized.h > 0 ? sized : null;
  const fitScale = known && !missing && stageSize.w > 0 && stageSize.h > 0 ? fitPicture(known.w, known.h, stageSize.w, stageSize.h).scale : null;
  const limits = zoomLimits(fitScale);
  // Where the photo itself sits in the stage at Fit (its size known): the view keeps it on the stage by it (clampView).
  const pictureFit = known && !missing && stageSize.w > 0 && stageSize.h > 0 ? fitPicture(known.w, known.h, stageSize.w, stageSize.h) : FIT;
  // For the wheel's listener, made once per photo: the limits and the photo's place as they are now.
  const limitsRef = useRef(limits);
  limitsRef.current = limits;
  const pictureFitRef = useRef(pictureFit);
  pictureFitRef.current = pictureFit;
  // Where the picture is drawn, told to onViewChange whenever it changes (the latest function, without telling again for a new one).
  const onViewRef = useRef(onViewChange);
  onViewRef.current = onViewChange;
  const knownW = known ? known.w : 0;
  const knownH = known ? known.h : 0;
  useEffect(() => {
    if (!open || missing || !(knownW > 0 && knownH > 0) || !(stageSize.w > 0 && stageSize.h > 0)) return;
    onViewRef.current?.(pictureViewOf(view, pictureFit, knownW, knownH));
  }, [open, missing, knownW, knownH, stageSize.w, stageSize.h, view.scale, view.x, view.y, pictureFit.scale, pictureFit.x, pictureFit.y]);

  /*
   * How the photo moves (src/imageViewerMotion.ts): `view` is where it is going (the bar, the field and the slider say it);
   * the motion draws it there, eased a frame at a time (a step, a glide) or at once (a drag, a new photo), a huge
   * picture's lighter copy drawn in its place while it zooms (data-light). React does not write the photo's transform:
   * the motion does (draw), so an ease is never undone by a render. viewRef is the view to go on from, for listeners made
   * once.
   */
  const viewRef = useRef<ImageView>(FIT);
  // The photo `view` is of (set as each photo starts at Fit), and the bar's zoom as it was last shown for a photo whose size is known.
  const viewOf = useRef<number | null>(index);
  const lastBar = useRef<ZoomBar | null>(null);
  viewRef.current = view;
  // keepZoom: the zoom of the photo `view` is of, as it is now (its size known), and the one a new photo waits to take
  // (until its own size is known).
  const lastZoom = useRef<KeptZoom | null>(null);
  const carry = useRef<KeptZoom | null>(null);
  if (index === null) { lastZoom.current = null; carry.current = null; }
  else if (viewOf.current === index && !carry.current && fitScale !== null && known) lastZoom.current = { real: view.scale * fitScale, view, w: known.w, h: known.h };
  const copyRef = useRef<HTMLElement | null>(null);
  const copyLayersRef = useRef<HTMLDivElement>(null);
  const layersRef = useRef<HTMLDivElement>(null);
  const mirror = useRef<{ el: HTMLElement; copy: HTMLElement; fresh: () => void; redo: () => void; destroy: () => void } | null>(null);
  // The lighter copies (src/imageViewerLight.ts): whether they can stand in for the photo's pictures, and how sharp they
  // are; a copy just made renders again (lightsOf, below).
  const lights = useRef<{ ready: boolean; scale: number }>({ ready: false, scale: 0 });
  const [, setLightTick] = useState(0);
  // What draw() needs of the latest render: the photo's place, and the minimap's.
  const drawWith = useRef<{ layered: boolean; fit: ImageView | null; map: MinimapGeometry | null }>({ layered: false, fit: null, map: null });
  const draw = (to: ImageView) => {
    const at = drawWith.current;
    const stage = stageRef.current;
    if (!stage) return;
    const els = at.layered ? stage.querySelectorAll<HTMLElement>(':scope > .image-viewer-picture') : stage.querySelectorAll<HTMLElement>(':scope > .image-viewer-image');
    els.forEach((el) => {
      if (at.layered) {
        if (!at.fit) return;
        el.style.transform = pictureTransformOf(to, at.fit);
        el.style.setProperty('--nurvus-image-viewer-scale', String(pictureScaleOf(to, at.fit)));
      } else el.style.transform = transformOf(to);
    });
    const rw = rulersWith.current;
    if (rulersRef.current) rulersRef.current.draw(rw ? pictureViewOf(to, rw.fit, rw.w, rw.h) : null);
    const box = at.map ? minimapViewBox(to, at.map) : null;
    const el = box ? mapRef.current?.querySelector<HTMLElement>('.image-viewer-minimap-view') : null;
    if (el && box) Object.assign(el.style, { transform: `translate(${box.left}px, ${box.top}px)`, width: `${box.width}px`, height: `${box.height}px` });
  };
  const motion = useRef<ReturnType<typeof viewerMotion> | null>(null);
  if (!motion.current) {
    const dpr = () => (typeof window !== 'undefined' && window.devicePixelRatio > 0 ? window.devicePixelRatio : 1);
    motion.current = viewerMotion({
      stage: () => stageRef.current,
      root: () => dialogRef.current,
      draw: (v) => draw(v),
      light: (v, zooming) => lights.current.ready && lightShows(pictureScaleOf(v, pictureFitRef.current) * dpr(), lights.current.scale, zooming),
      open: () => openHuge(pictureRef.current, layersRef.current ? layersRef.current.querySelectorAll('img') : []),
    }, FIT);
  }
  useEffect(() => () => { motion.current?.destroy(); mirror.current?.destroy(); mirror.current = null; }, []);
  // Rulers and guides: mounted in the stage while they show (not in All Photos, nor for a photo that can't be loaded),
  // and drawn as the photo is (draw, above), from where it sits at Fit and its own size.
  rulersWith.current = knownW > 0 && knownH > 0 && stageSize.w > 0 && stageSize.h > 0 ? { fit: pictureFit, w: knownW, h: knownH } : null;
  const rulersUp = open && rulersOn && !all && !missing;
  const guidesRef = useRef(guidesNow);
  guidesRef.current = guidesNow;
  const drawRulers = () => { const rw = rulersWith.current; rulersRef.current?.draw(rw ? pictureViewOf(viewRef.current, rw.fit, rw.w, rw.h) : null); };
  useEffect(() => {
    const stage = stageRef.current;
    if (!rulersUp || !stage) return undefined;
    const made = viewerRulers(stage, {
      guides: guidesRef.current,
      onChange: (next) => { if (!guidesKept.current) setGuidesOwn(next); onGuidesRef.current?.(next); },
    });
    rulersRef.current = made;
    drawRulers();
    return () => { made.destroy(); rulersRef.current = null; };
  }, [rulersUp]);
  const guidesKey = `${guidesNow.x.join()}|${guidesNow.y.join()}`;
  useEffect(() => { rulersRef.current?.set(guidesRef.current); }, [guidesKey]);
  useEffect(() => { drawRulers(); }, [knownW, knownH, stageSize.w, stageSize.h, pictureFit.scale, pictureFit.x, pictureFit.y]);
  // Goes to a view (kept on the stage already): drawn by the motion first, then said by the bar.
  const apply = (next: ImageView, kind: MotionKind) => {
    viewRef.current = next;
    motion.current?.go(next, kind);
    setView(next);
  };
  // The previous / next arrow on the minimap's side (its top and bottom in the stage), which it keeps clear of.
  const [arrow, setArrow] = useState<{ top: number; bottom: number } | null>(null);
  // The minimap: a drag on it (where in its box it was taken), and what its keys last said.
  const mapDrag = useRef<{ dx: number; dy: number } | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const [mapSaid, setMapSaid] = useState('');
  // The minimap's hint, named by id (aria-describedby); React and Respawn share the count.
  const [hintId] = useState(() => newFieldId('image-viewer-minimap'));
  // The page's text size over 16: the minimap's sizes are rem, as its frame's are.
  const [textScale, setTextScale] = useState(1);

  // All Photos opens on the photo that was shown: its tile has focus, in view.
  useEffect(() => {
    if (all) (allRef.current?.querySelector('[aria-current="true"]') as HTMLElement | null)?.focus({ preventScroll: false });
  }, [all]);
  useEffect(() => {
    if (index === null) {
      setAll(false);
      // Closed: what failed is forgotten, so opening again tries once more (a network that came back).
      setFailed((f) => (f.size ? new Set() : f));
      sizes.current.clear();
      lastBar.current = null;
    }
  }, [index]);

  // Each photo starts at Fit, and its thumbnail in the strip is in view. keepZoom: a photo paged to from a zoomed one
  // keeps that view until its own size is known, then takes the same percent (below).
  useEffect(() => {
    viewOf.current = index;
    const from = keepZoom && index !== null ? lastZoom.current : null;
    carry.current = from && from.view.scale !== 1 ? from : null;
    // Kept: the new photo's picture is drawn where the last one was until its size is known.
    if (carry.current) motion.current?.go(viewRef.current, 'jump'); else apply(FIT, 'jump');
    setMapSaid('');
    stripRef.current?.querySelector('[aria-current="true"]')?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }, [index]);

  // keepZoom: the new photo's size is known (or it could not be loaded): it takes the last one's percent, and its place
  // where the two are the same size (keptView).
  useEffect(() => {
    const kept = carry.current;
    if (!kept || viewOf.current !== index) return;
    if (missing) { carry.current = null; apply(FIT, 'jump'); return; }
    if (fitScale === null || !(stageSize.w > 0 && stageSize.h > 0)) return;
    carry.current = null;
    apply(keptView(kept, fitScale, knownW, knownH, stageSize.w, stageSize.h, limits, pictureFit), 'jump');
  }, [index, missing, fitScale, knownW, knownH, stageSize.w, stageSize.h]);

  // openFrom: it fades in as its picture grows from the place it was pressed, and goes back there as it closes
  // (src/imageViewerOpen.ts). Before the browser draws, so the viewer is never seen whole for a frame first. Closed, the
  // viewer is off the page already: what was kept of it (the element, where it sat, the photo shown) is what leaves.
  const kept = useRef<{ root: HTMLElement; parent: Node | null; index: number; src: string } | null>(null);
  const stopEnter = useRef<(() => void) | null>(null);
  const openFromRef = useRef(openFrom);
  openFromRef.current = openFrom;
  useLayoutEffect(() => {
    const from = openFromRef.current;
    if (from === undefined) return;
    if (open) {
      // One opening at a time: React's StrictMode runs this twice when the viewer is put on the page open, and a second
      // copy of the picture flew over the first.
      stopEnter.current?.();
      if (image && index !== null) stopEnter.current = viewerEnter(dialogRef.current, originFor(from, index), image.thumb ?? image.src);
    } else if (kept.current) {
      stopEnter.current?.();
      stopEnter.current = null;
      const was = kept.current;
      kept.current = null;
      viewerLeave(was.root, was.parent, originFor(from, was.index), was.src);
    }
  }, [open]);

  // Taken off the page while it opens: the opening stops with it.
  useLayoutEffect(() => () => { stopEnter.current?.(); stopEnter.current = null; }, []);

  useEffect(() => {
    if (open) {
      // What had focus before it opened, never the viewer itself (an effect run a second time finds focus in it already).
      if (!opener.current || !dialogRef.current?.contains(document.activeElement)) opener.current = document.activeElement;
      if (dialogRef.current) focusDialog(dialogRef.current);
    } else if (opener.current) {
      restoreFocus(opener.current);
      opener.current = null;
    }
  }, [open]);

  // Taken off the page while open (an app that draws it only once a photo is picked): focus goes back all the same.
  useEffect(() => () => {
    if (opener.current) restoreFocus(opener.current);
    opener.current = null;
  }, []);

  /*
   * A button that turns disabled while it has focus (Fit, or − back at 100%)
   * drops focus to the page, and then Esc and the keys reach nothing. Focus
   * goes back to the viewer instead.
   */
  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && dialog && !dialog.contains(document.activeElement)) dialog.focus({ preventScroll: true });
  }, [open, view, showKeys, all, missing]);

  /*
   * Wheel and pinch zoom where the pointer is (wheelScale). A listener of its own,
   * not onWheel: React's is passive, so it cannot stop a pinch zooming the whole page.
   */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const onWheel = (event: WheelEvent) => {
      if (event.deltaY === 0) return;
      event.preventDefault();
      // Nothing to zoom in a photo that can't be shown; the page still doesn't zoom.
      if (missing) return;
      const rect = stage.getBoundingClientRect();
      const v = viewRef.current;
      const scale = wheelScale(v.scale, event, false, limitsRef.current);
      if (scale === null) return;
      apply(zoomAt(v, scale, event.clientX - rect.left, event.clientY - rect.top, rect.width, rect.height, limitsRef.current, pictureFitRef.current), 'glide');
    };
    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, [open, index, missing]);

  // The stage's size, as it is laid out and whenever it changes (a window resized, the controls wrapping): the layers'
  // box is placed by it, and the percent of the photo's own size read from it. One size watcher for the viewer's life,
  // moved only when the stage itself is another element: made anew each time the layers changed, a watcher
  // that started while the browser was handing out sizes (Image Diff's Highlight: the layers change as a row appears
  // under the photo, the stage 40 px shorter) made it warn "ResizeObserver loop completed with undelivered
  // notifications", its size a frame late (Firefox each time, Chrome 4 in 20, WebKit as an iPhone 10 in 20 runs). A
  // change now only reads the stage again.
  const sizeWatch = useRef<{ watch: ResizeObserver; read: () => void; on: Element | null } | null>(null);
  useEffect(() => () => { sizeWatch.current?.watch.disconnect(); sizeWatch.current = null; }, []);
  useEffect(() => {
    const stage = stageRef.current;
    const held = sizeWatch.current;
    if (!open || !stage) {
      if (held?.on) { held.watch.unobserve(held.on); held.on = null; }
      return undefined;
    }
    const read = () => {
      const { top, width, height } = stage.getBoundingClientRect();
      setStageSize((s) => (s.w === width && s.h === height ? s : { w: width, h: height }));
      // The arrow on the minimap's side: the next photo's (both sit at the middle; the minimap is at the right).
      const next = dialogRef.current?.querySelector('.image-viewer-next')?.getBoundingClientRect();
      const band = next && next.height > 0 ? { top: next.top - top, bottom: next.bottom - top } : null;
      setArrow((a) => (a === band || (a && band && a.top === band.top && a.bottom === band.bottom) ? a : band));
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
      if (rem > 0) setTextScale(rem);
    };
    read();
    measure(pictureRef.current);
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', read);
      return () => window.removeEventListener('resize', read);
    }
    const w = held ?? (sizeWatch.current = { watch: new ResizeObserver(() => sizeWatch.current?.read()), read, on: null });
    w.read = read;
    if (w.on !== stage) {
      if (w.on) w.watch.unobserve(w.on);
      w.watch.observe(stage);
      w.on = stage;
    }
    return undefined;
  }, [open, layered, index, all, missing]);

  // After every render: the photo and its copy placed where the motion has it (React leaves their transform alone), the
  // copy kept from people, its layers a copy of the photo's (mirrorLayers) from their lighter copies, and whether the
  // lighter copies can stand in (lightsOf): the stage carries data-light-ready while they can (the copy is not drawn at
  // all till then, so a huge picture is never drawn twice), and the motion says again whether they are drawn.
  useLayoutEffect(() => {
    if (dialogRef.current && image && index !== null) kept.current = { root: dialogRef.current, parent: dialogRef.current.parentNode, index, src: image.thumb ?? image.src };
    if (motion.current) draw(motion.current.shown());
    markCopy(copyRef.current);
    const el = layersRef.current;
    const copy = copyLayersRef.current;
    if (mirror.current && (mirror.current.el !== el || mirror.current.copy !== copy || !el || !copy)) { mirror.current.destroy(); mirror.current = null; }
    if (!mirror.current && el && copy && el.isConnected) {
      const m = mirrorLayers(el, copy, () => !!stageRef.current?.hasAttribute('data-moving'), lightSrc);
      mirror.current = { el, copy, ...m };
    }
    const stage = stageRef.current;
    const pictures = layered && layersRef.current ? layersRef.current.querySelectorAll('img') : [];
    const next = lightCopy === 'off' || missing || !stage ? { ready: false, scale: 0 } : lightsOf(pictureRef.current, pictures, () => setLightTick((t) => t + 1));
    const was = lights.current;
    lights.current = next;
    if (stage && stage.hasAttribute('data-light-ready') !== next.ready) {
      if (next.ready) stage.setAttribute('data-light-ready', ''); else stage.removeAttribute('data-light-ready');
    }
    if (next.ready !== was.ready || next.scale !== was.scale) {
      if (next.ready) mirror.current?.redo();
      motion.current?.relight();
    }
  });

  // A picture among the layers that loads (Image Diff's After) may be one that needs a lighter copy: look again.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const loaded = (event: Event) => {
      const t = event.target as Element | null;
      if (t && t.localName === 'img' && !t.closest('.image-viewer-copy, .image-viewer-minimap')) setLightTick((n) => n + 1);
    };
    stage.addEventListener('load', loaded, true);
    return () => stage.removeEventListener('load', loaded, true);
  }, [open, index, layered, missing, all]);

  if (!image || index === null) return null;

  const box = () => {
    const rect = stageRef.current?.getBoundingClientRect();
    return { left: rect?.left ?? 0, top: rect?.top ?? 0, width: rect?.width ?? 0, height: rect?.height ?? 0 };
  };
  // A zoom about a point of the screen (the stage's middle when none): a step, or a glide (the slider).
  const zoomTo = (scale: number, at?: { x: number; y: number }, kind: MotionKind = 'step') => {
    const b = box();
    const px = at ? at.x - b.left : b.width / 2;
    const py = at ? at.y - b.top : b.height / 2;
    apply(zoomAt(viewRef.current, scale, px, py, b.width, b.height, limits, pictureFit), kind);
  };
  const toFit = () => apply(FIT, 'step');
  const go = (step: 1 | -1) => {
    if (images.length < 2) return;
    onIndexChange?.((index + step + images.length) % images.length);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    // Keys pressed in your controls, or in a field anywhere in it, are theirs (← → move a Slider, a "0" goes into a field
    // in the aside): there only Tab and Esc are the viewer's.
    if (viewerCommand(event) !== 'close' && keysAreTheirs(event.target)) {
      if (dialogRef.current) dialogKeydown(event.nativeEvent, dialogRef.current, onClose);
      return;
    }
    const own = actions.find((a) => a.key.toLowerCase() === event.key.toLowerCase());
    if (own && !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      own.onAction(index);
      return;
    }
    const command = viewerCommand(event);
    if (command === 'close' && showKeys) { event.preventDefault(); setShowKeys(false); return; }
    // Esc in All Photos goes back to the photo; nothing else pages or zooms under the tiles.
    if (all && command === 'close') { event.preventDefault(); setAll(false); return; }
    if (all && command !== null && command !== 'keys') return;
    if (command === null || command === 'close') {
      if (dialogRef.current) dialogKeydown(event.nativeEvent, dialogRef.current, onClose);
      return;
    }
    event.preventDefault();
    if (missing && command !== 'previous' && command !== 'next' && command !== 'keys') return;
    if (command === 'previous') go(-1);
    else if (command === 'next') go(1);
    else if (command === 'zoom-at-pointer') zoomTo(stepZoom(view.scale, 1, fitScale), pointer.current ?? undefined);
    else if (command === 'zoom-in') zoomTo(stepZoom(view.scale, 1, fitScale));
    else if (command === 'zoom-out') zoomTo(stepZoom(view.scale, -1, fitScale));
    else if (command === 'fit') toFit();
    else if (command === 'keys') setShowKeys((s) => !s);
    else if (command === 'rulers' && rulers) toggleRulers();
  };

  // Two fingers on a touch screen pinch and move the photo (pinchView), whoever the presses belong to.
  const fingersNow = (): Pinch => {
    const b = box();
    const [a, c] = Array.from(fingers.current.values());
    return pinchOf({ x: a.x - b.left, y: a.y - b.top }, { x: c.x - b.left, y: c.y - b.top });
  };
  const endFinger = (event: React.PointerEvent<HTMLDivElement>): boolean => {
    if (event.pointerType !== 'touch') return false;
    fingers.current.delete(event.pointerId);
    if (!pinch.current) return false;
    if (fingers.current.size < 2) {
      pinch.current = null;
      stageRef.current?.removeAttribute('data-pinching');
    }
    return true;
  };
  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') {
      fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (fingers.current.size === 2 && !missing) {
        // The second finger: a drag or a click under way is dropped, and the photo is taken up where it is drawn.
        drag.current = null;
        const from = motion.current ? motion.current.hold() : viewRef.current;
        viewRef.current = from;
        pinch.current = { from, start: fingersNow() };
        stageRef.current?.setAttribute('data-pinching', '');
        return;
      }
      if (fingers.current.size > 2) return;
    }
    if (event.button !== 0 || missing) return;
    // press="layers": a press on the picture's layers is theirs (a canvas drawn on); beside the picture it is the viewer's.
    if (press === 'layers' && (event.target as Element | null)?.closest?.('.image-viewer-layers')) return;
    drag.current = { startX: event.clientX, startY: event.clientY, viewX: view.x, viewY: view.y, moved: false };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    pointer.current = { x: event.clientX, y: event.clientY };
    if (event.pointerType === 'touch' && fingers.current.has(event.pointerId)) {
      fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pinch.current && fingers.current.size >= 2) {
        const b = box();
        apply(pinchView(pinch.current.from, pinch.current.start, fingersNow(), b.width, b.height, limits, pictureFit), 'drag');
        return;
      }
    }
    const d = drag.current;
    if (!d) return;
    const dx = event.clientX - d.startX;
    const dy = event.clientY - d.startY;
    if (!d.moved && Math.hypot(dx, dy) < DRAG_SLOP) return;
    const first = !d.moved;
    d.moved = true;
    if (view.scale > 1) {
      // Taken up while it eases: from where it is drawn, so it doesn't jump; then it follows the pointer at once.
      if (first && motion.current) { const from = motion.current.hold(); viewRef.current = from; d.viewX = from.x; d.viewY = from.y; }
      const b = box();
      apply(clampView({ ...viewRef.current, x: d.viewX + dx, y: d.viewY + dy }, b.width, b.height, limits, pictureFit), 'drag');
    }
  };
  // A click (no drag) zooms in where it was (twice Fit, or with clickZoom 'actual' its own size), or goes back to Fit.
  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    // A finger of a pinch lifting is not a click.
    if (endFinger(event)) { drag.current = null; return; }
    const d = drag.current;
    drag.current = null;
    if (!d || d.moved) return;
    const to = clickZoomTo(view.scale, clickZoom, fitScale);
    if (to === null) toFit();
    else zoomTo(to, { x: event.clientX, y: event.clientY });
  };
  // Zoomed in: it moves under a drag. Fit: the whole photo, as it opens.
  const zoomed = view.scale > 1;
  /*
   * The bar's zoom (the slider, the field, what is read out). A photo just paged to starts at Fit: in the one render before
   * that is set, the bar already says Fit, not the last photo's zoom of this one. And while this photo's size isn't known
   * (it is loading), the bar keeps what it showed last (zoomBarShown), so the slider never jumps to "100% of Fit" between two photos.
   */
  const barView = viewOf.current === index ? view : FIT;
  const waiting = fitScale === null && !missing;
  const bar = zoomBarShown(barView, fitScale, waiting, lastBar.current);
  if (!waiting) lastBar.current = bar;
  const heldBar = waiting && bar === lastBar.current;
  const atFit = view.scale === 1;
  const offerAll = grid && images.length > 1;
  const withAside = aside !== undefined && aside !== null && !all;
  // With layers: the photo and its layers in a box of the photo's own size, moved by its fit and the view together.
  // A picture with no size of its own (an SVG without width and height) is given the stage's, and fills it as before.
  const picture = () => {
    const own = natural && natural.src === image.src ? natural : null;
    const ready = !!own && stageSize.w > 0 && stageSize.h > 0;
    const w = own && own.w > 0 && own.h > 0 ? own.w : stageSize.w;
    const h = own && own.w > 0 && own.h > 0 ? own.h : stageSize.h;
    drawWith.current.fit = ready ? fitPicture(w, h, stageSize.w, stageSize.h) : null;
    // Its place (transform) is the motion's to write (draw), not React's.
    const size = ready ? { width: w, height: h } : undefined;
    return (
      <>
        <div className="image-viewer-picture" hidden={ !ready } style={ size }>
          <img key={ image.src } ref={ pictureRef } className="image-viewer-image" src={ image.src } alt={ image.alt } draggable={ false } onLoad={ (e) => measure(e.currentTarget) } onError={ fail(image.src) } />
          <div ref={ layersRef } className="image-viewer-layers">{ children }</div>
        </div>
        <div ref={ (el) => { copyRef.current = el; } } className="image-viewer-picture image-viewer-copy" hidden={ !ready } style={ size }>
          <img key={ image.src } className="image-viewer-image" src={ lightSrc(image.src) } alt="" draggable={ false } />
          <div ref={ copyLayersRef } className="image-viewer-layers" />
        </div>
      </>
    );
  };
  /*
   * The minimap: the whole photo, small, over a corner of the stage, with a box round the part in view (visiblePart). It
   * draws the photo itself (src), so it is the photo whatever the strip shows, from its lighter copy when it has one: on
   * Image Diff's 1179 × 28980 page, drawn from the picture itself, a drag on the photo came at half the frame rate (the
   * minimap's picture drawn again for each move of its box); off, or from the copy, on time. Its box moves by transform,
   * in a layer of its own, so the picture under it isn't drawn again. Shown while the photo doesn't fit ('auto'), at Fit
   * too ('on'), never over the arrow beside it.
   */
  const stageKnown = !!known && !missing && !all && stageSize.w > 0 && stageSize.h > 0;
  const mapWanted = stageKnown && minimap !== 'off' && (minimap === 'on' || !pictureFits(view, pictureFit, stageSize.w, stageSize.h));
  const mapBox = mapWanted && known ? minimapBox(known.w, known.h, minimapSize, minimapRoom(stageSize.h, minimapPlacement, arrow, textScale), textScale) : null;
  // The part in view and the box round it, as drawn now (part way through an ease, the motion moves the box each frame).
  const drawn = motion.current ? motion.current.shown() : view;
  const inView = known && stageKnown ? visiblePart(drawn, pictureFit, stageSize.w, stageSize.h, known.w, known.h) : null;
  const mapGeometry: MinimapGeometry | null = mapBox && known && stageKnown ? { box: mapBox, w: known.w, h: known.h, picture: pictureFit, width: stageSize.w, height: stageSize.h, k: textScale } : null;
  drawWith.current.map = mapGeometry;
  drawWith.current.layered = layered && !missing;
  const viewBox = mapGeometry && inView ? minimapViewBox(drawn, mapGeometry) : null;
  // Centre the view on the point of the photo under (x, y) of the screen, less where in the box it was taken.
  const mapGo = (x: number, y: number, grab: { dx: number; dy: number }) => {
    const pic = mapRef.current?.querySelector('.image-viewer-minimap-picture')?.getBoundingClientRect();
    if (!pic || !known || !(pic.width > 0 && pic.height > 0)) return;
    const px = ((x - grab.dx - pic.left) / pic.width) * known.w;
    const py = ((y - grab.dy - pic.top) / pic.height) * known.h;
    const b = box();
    apply(centreOn(viewRef.current, px, py, pictureFit, b.width, b.height, limits), 'glide');
  };
  // A press on the minimap is its own (no zoom, no drag of the photo): in the box it takes the box where it was pressed;
  // anywhere else the box jumps there, centred, and the drag goes on from there.
  const onMapDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.stopPropagation();
    if (event.button !== 0 || !viewBox) return;
    const pic = mapRef.current?.querySelector('.image-viewer-minimap-picture')?.getBoundingClientRect();
    if (!pic) return;
    const cx = pic.left + viewBox.left + viewBox.width / 2;
    const cy = pic.top + viewBox.top + viewBox.height / 2;
    const inBox = Math.abs(event.clientX - cx) <= viewBox.width / 2 && Math.abs(event.clientY - cy) <= viewBox.height / 2;
    mapDrag.current = inBox ? { dx: event.clientX - cx, dy: event.clientY - cy } : { dx: 0, dy: 0 };
    event.currentTarget.setPointerCapture?.(event.pointerId);
    if (!inBox) mapGo(event.clientX, event.clientY, mapDrag.current);
  };
  const onMapMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!mapDrag.current) return;
    event.stopPropagation();
    mapGo(event.clientX, event.clientY, mapDrag.current);
  };
  const onMapUp = (event: React.PointerEvent<HTMLDivElement>) => {
    event.stopPropagation();
    mapDrag.current = null;
  };
  // Its keys, with focus on it: the arrows move what you see a tenth of the stage, Page Up / Down nine tenths, Home / End
  // to the top and the bottom; it says where that is. Any other key is the viewer's (+ − 0 Esc ?).
  const onMapKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.metaKey || event.ctrlKey || event.altKey || !known || !inView) return;
    const b = box();
    const by = (dx: number, dy: number) => clampView({ ...view, x: view.x + dx, y: view.y + dy }, b.width, b.height, limits, pictureFit);
    const across = inView.x + inView.width / 2;
    const next = ({
      ArrowLeft: () => by(b.width / 10, 0),
      ArrowRight: () => by(-b.width / 10, 0),
      ArrowUp: () => by(0, b.height / 10),
      ArrowDown: () => by(0, -b.height / 10),
      PageUp: () => by(0, (b.height * 9) / 10),
      PageDown: () => by(0, (-b.height * 9) / 10),
      Home: () => centreOn(view, across, 0, pictureFit, b.width, b.height, limits),
      End: () => centreOn(view, across, known.h, pictureFit, b.width, b.height, limits),
    } as Record<string, () => ImageView>)[event.key];
    if (!next) return;
    event.preventDefault();
    event.stopPropagation();
    const to = next();
    apply(to, 'step');
    setMapSaid(visibleWords(visiblePart(to, pictureFit, b.width, b.height, known.w, known.h), known.w, known.h));
  };
  const minimapEl = mapBox && viewBox ? (
    <div
      ref={ mapRef }
      className="image-viewer-minimap"
      data-placement={ minimapPlacement }
      data-size={ minimapSize }
      role="application"
      aria-roledescription="minimap"
      aria-label="Where you are in the photo"
      aria-describedby={ hintId }
      tabIndex={ 0 }
      onPointerDown={ onMapDown }
      onPointerMove={ onMapMove }
      onPointerUp={ onMapUp }
      onPointerCancel={ onMapUp }
      onKeyDown={ onMapKey }
    >
      <div className="image-viewer-minimap-picture" style={ { width: mapBox.width, height: mapBox.height } }>
        <img src={ lightSrc(image.src) } alt="" draggable={ false } />
        <div className="image-viewer-minimap-view" style={ { transform: `translate(${viewBox.left}px, ${viewBox.top}px)`, width: viewBox.width, height: viewBox.height } } />
      </div>
      <span id={ hintId } className="image-viewer-minimap-hint">Arrow keys move what you see; Page Up and Page Down a screen; Home and End to the top and the bottom.</span>
      <span className="image-viewer-minimap-said" aria-live="polite">{ mapSaid }</span>
    </div>
  ) : null;

  // A thumbnail in the strip or a tile in All Photos: its picture, or the stand-in, drawn only (its button keeps the photo's name).
  const thumbnail = (each: ImageViewerImage, size: 'small' | 'large') => {
    const src = each.thumb ?? each.src;
    return failed.has(src)
      ? <ImageFallback iconOnly size={ size } aria-hidden="true" />
      : <img src={ src } alt="" draggable={ false } onError={ fail(src) } />;
  };

  return (
    <div
      ref={ dialogRef }
      className={ classNames(className, 'image-viewer', CONSTANT.CLASS_PREFIX, { 'image-viewer-with-aside': withAside }) }
      role="dialog"
      aria-modal="true"
      aria-label={ label }
      tabIndex={ -1 }
      onKeyDown={ onKeyDown }
      { ...restProps }
    >
      <div className="image-viewer-bar">
        { title && subtitle ? (
          <span className="image-viewer-heading">
            <span className="image-viewer-title">{ title }</span>
            <span className="image-viewer-subtitle">{ subtitle }</span>
          </span>
        ) : title ? <span className="image-viewer-title">{ title }</span> : null }
        <span className="image-viewer-count">{ all ? `${images.length} photos` : `${index + 1} of ${images.length}` }</span>
        { image.caption && !all ? <span className="image-viewer-caption">{ image.caption }</span> : null }
        <div className="image-viewer-tools">
          { offerAll ? (
            <Button type="ghost" size="small" icon="grid" onClick={ () => setAll((a) => !a) }>{ all ? 'Back to Photo' : 'All Photos' }</Button>
          ) : null }
          { all ? null : (
            <>
              <Button type="ghost" tone="muted" icon="zoom-out" aria-label="Zoom out" disabled={ missing || view.scale <= limits.min * 1.0001 } onClick={ () => zoomTo(stepZoom(view.scale, -1, fitScale)) } />
              <Slider
                className="image-viewer-zoom-slider"
                label="Zoom"
                hideLabel
                min={ bar.min }
                max={ bar.max }
                step={ bar.step }
                value={ bar.value }
                format={ () => bar.text }
                disabled={ missing }
                onChange={ (value) => zoomTo(zoomOfSlider(value, fitScale), undefined, 'glide') }
              />
              <Button type="ghost" tone="muted" icon="zoom-in" aria-label="Zoom in" disabled={ missing || view.scale >= limits.max * 0.9999 } onClick={ () => zoomTo(stepZoom(view.scale, 1, fitScale)) } />
              <ZoomField scale={ barView.scale } fitScale={ fitScale } held={ heldBar ? bar.text : null } disabled={ missing } onZoom={ (scale) => zoomTo(scale) } onDone={ () => dialogRef.current?.focus({ preventScroll: true }) } />
              <output className="image-viewer-zoom-said" aria-live="polite">{ bar.text }</output>
              <Button type="ghost" size="small" disabled={ missing || atFit } onClick={ toFit }>Fit</Button>
            </>
          ) }
          { all ? null : actions.map((action) => (
            <Button key={ action.key } type="ghost" size="small" icon={ action.icon } aria-keyshortcuts={ action.key } onClick={ () => action.onAction(index) }>
              { action.label }
            </Button>
          )) }
          { all || tools === undefined || tools === null ? null : <span className="image-viewer-own-tools">{ tools }</span> }
          { rulers && !all && !missing ? <Button type="ghost" size="small" icon="ruler" aria-pressed={ rulersOn } aria-keyshortcuts="R" onClick={ toggleRulers }>Rulers</Button> : null }
          <Button type="ghost" tone="muted" icon="help" aria-label="Keys" aria-expanded={ showKeys } onClick={ () => setShowKeys((s) => !s) } />
          <Button type="ghost" tone="muted" icon="close" aria-label="Close" onClick={ () => onClose?.() } />
        </div>
        { controls !== undefined && controls !== null && !all ? <div className="image-viewer-controls">{ controls }</div> : null }
      </div>
      { all ? (
        <div ref={ allRef } className="image-viewer-all" role="group" aria-label="All photos">
          { images.map((each, i) => (
            <button
              key={ i }
              type="button"
              className="image-viewer-tile"
              aria-current={ i === index ? 'true' : undefined }
              onClick={ () => { setAll(false); onIndexChange?.(i); } }
            >
              <span className="image-viewer-tile-picture">
                { thumbnail(each, 'large') }
                { i === index ? <span className="image-viewer-tile-current" aria-hidden="true">Current</span> : null }
              </span>
              <span className="image-viewer-tile-name">{ each.alt }</span>
            </button>
          )) }
        </div>
      ) : null }
      <div
        ref={ stageRef }
        hidden={ all }
        className="image-viewer-stage"
        data-zoomed={ zoomed ? 'true' : 'false' }
        data-missing={ missing ? 'true' : undefined }
        data-press={ press === 'layers' ? 'layers' : undefined }
        onPointerDown={ onPointerDown }
        onPointerMove={ onPointerMove }
        onPointerUp={ onPointerUp }
        onPointerCancel={ (event) => { endFinger(event); drag.current = null; } }
      >
        { missing
          ? <ImageFallback className="image-viewer-fallback" size="large" label={ `${image.alt}: not available` } />
          : layered ? picture() : (
            <>
              <img key={ image.src } ref={ pictureRef } className="image-viewer-image" src={ image.src } alt={ image.alt } draggable={ false } onLoad={ (e) => measure(e.currentTarget) } onError={ fail(image.src) } />
              <img key={ `copy ${image.src}` } ref={ (el) => { copyRef.current = el; } } className="image-viewer-image image-viewer-copy" src={ lightSrc(image.src) } alt="" draggable={ false } />
            </>
          ) }
        { minimapEl }
      </div>
      { images.length > 1 && !all ? (
        <div ref={ stripRef } className="image-viewer-strip" role="group" aria-label="All photos">
          { images.map((each, i) => (
            <button
              key={ i }
              type="button"
              className="image-viewer-thumb"
              aria-label={ each.alt }
              aria-current={ i === index ? 'true' : undefined }
              onClick={ () => onIndexChange?.(i) }
            >
              { thumbnail(each, 'small') }
            </button>
          )) }
        </div>
      ) : null }
      { withAside ? <aside className="image-viewer-aside" aria-label="About this photo">{ aside }</aside> : null }
      { images.length > 1 && !all ? (
        <>
          <Button className="image-viewer-previous" type="secondary" shape="round" icon="chevron-left" aria-label="Previous photo" onClick={ () => go(-1) } />
          <Button className="image-viewer-next" type="secondary" shape="round" icon="chevron-right" aria-label="Next photo" onClick={ () => go(1) } />
        </>
      ) : null }
      { showKeys ? (
        <div className="image-viewer-keys">
          <Title level={ 3 }>Keys</Title>
          <dl>
            { [...VIEWER_KEYS, ...(rulers ? [RULERS_KEY] : []), ...actions.map((a) => ({ keys: [a.key.toUpperCase()], does: a.label })), ...keys].map((row) => (
              <div key={ row.does } className="image-viewer-key">
                <dt><Kbd keys={ row.keys } /></dt>
                <dd>{ row.does }</dd>
              </div>
            )) }
          </dl>
        </div>
      ) : null }
    </div>
  );
}
