/**
 * ImageViewer's rulers and guides (React and Respawn mount the same one): a ruler along the stage's top and left edge,
 * numbered in the photo's own pixels, and guides: straight lines dropped on the photo to see what lines up.
 *
 * - Drag out of the top ruler for a line across the photo; out of the left ruler for a line down it.
 * - Drag a guide to move it; drag it back into its ruler to take it away.
 * - Each guide says where it is, in the photo's pixels, in its ruler; between two neighbours the ruler says how far apart.
 * - By keys: Enter on a ruler drops a guide in the middle of what is in view; on a guide the arrows move it 1 (Shift: 10)
 *   and Delete takes it away.
 *
 * Guides are kept in the photo's pixels (whole numbers), so they stay where they are at any zoom, and two pictures of
 * one size can share them. The rulers are drawn as the photo is (each frame of an ease), from the view they are given.
 */
import type { PictureView } from './imageViewer';

/** The guides: `x` are lines down the photo (px from its left), `y` lines across it (px from its top). */
export interface ViewerGuides { x: number[]; y: number[] }

export const NO_GUIDES: ViewerGuides = { x: [], y: [] };

/** How thick a ruler is, in px: 24, the least a pointer target should be. */
export const RULER_SIZE = 24;
/** A guide's line is 1 wide; it is taken by a strip this wide around it. */
export const GUIDE_REACH = 9;
/** The least room, in screen px, between two numbered ticks. */
export const RULER_LABEL_ROOM = 64;

const STEPS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000];

/**
 * The ruler's ticks at a zoom: a numbered one every `major` of the photo's px (the smallest round number that leaves
 * RULER_LABEL_ROOM between two), and a small one every `minor` (a fifth or a half of it, 5 screen px apart or more;
 * never a part of a pixel).
 */
export function rulerSteps(scale: number): { major: number; minor: number } {
  const s = scale > 0 ? scale : 1;
  const major = STEPS.find((step) => step * s >= RULER_LABEL_ROOM) || STEPS[STEPS.length - 1];
  const fits = (part: number) => Number.isInteger(part) && part * s >= 5;
  const minor = fits(major / 10) ? major / 10 : fits(major / 5) ? major / 5 : fits(major / 2) ? major / 2 : major;
  return { major, minor };
}

/** A guide's place kept on the photo: a whole pixel from 0 to its size. */
/** Whether a ruler's number, from `at` and `width` wide, lies under any of the spans [from, to] the guides' numbers take. */
export const rulerNumberCovered = (at: number, width: number, taken: number[][]): boolean => taken.some(([from, to]) => at < to && at + width > from);

export const guideAt = (value: number, size: number): number => Math.min(Math.max(0, Math.round(size)), Math.max(0, Math.round(value)));

/** Guides in order, each once, each on the photo. */
export function tidyGuides(guides: ViewerGuides, width: number, height: number): ViewerGuides {
  const tidy = (list: number[], size: number) => Array.from(new Set(list.map((v) => guideAt(v, size)))).sort((a, b) => a - b);
  return { x: tidy(guides.x || [], width), y: tidy(guides.y || [], height) };
}

/** How far apart each two neighbours are: where the gap's middle is, and its size, in the photo's px. */
export function guideGaps(list: number[]): Array<{ at: number; gap: number }> {
  const sorted = [...list].sort((a, b) => a - b);
  return sorted.slice(1).map((v, i) => ({ at: (v + sorted[i]) / 2, gap: v - sorted[i] }));
}

/** What a guide says of itself (aria-valuetext). */
export const guideSays = (axis: 'x' | 'y', value: number): string => `${value} px from the ${axis === 'x' ? 'left' : 'top'}`;

export interface ViewerRulers {
  /** Draw for a view (where the photo is now); null: nothing to measure yet. */
  draw: (view: PictureView | null) => void;
  /** Take new guides (from outside). */
  set: (guides: ViewerGuides) => void;
  destroy: () => void;
}

interface RulerOptions {
  guides: ViewerGuides;
  /** Called with the guides whenever the person changes them. */
  onChange: (guides: ViewerGuides) => void;
}

type Axis = 'x' | 'y';

/** Mounts the rulers and guides in a stage. */
export function viewerRulers(stage: HTMLElement, options: RulerOptions): ViewerRulers {
  const doc = stage.ownerDocument;
  const make = <T extends HTMLElement>(tag: string, className: string, attrs: Record<string, string> = {}): T => {
    const el = doc.createElement(tag) as T;
    el.className = className;
    Object.keys(attrs).forEach((k) => el.setAttribute(k, attrs[k]));
    return el;
  };
  const root = make<HTMLDivElement>('div', 'image-viewer-rulers');
  const lines = make<HTMLDivElement>('div', 'image-viewer-guides');
  // The top ruler measures across (x) and gives lines across the photo (y guides); the left one the other way.
  const ruler = (measures: Axis) => {
    const gives: Axis = measures === 'x' ? 'y' : 'x';
    const button = make<HTMLButtonElement>('button', 'image-viewer-ruler', {
      type: 'button',
      'data-measures': measures,
      'aria-label': measures === 'x'
        ? 'Top ruler. Drag down from it for a guide across the photo, or press Enter to drop one in the middle.'
        : 'Left ruler. Drag right from it for a guide down the photo, or press Enter to drop one in the middle.',
    });
    const canvas = make<HTMLCanvasElement>('canvas', 'image-viewer-ruler-ticks', { 'aria-hidden': 'true' });
    const notes = make<HTMLSpanElement>('span', 'image-viewer-ruler-notes', { 'aria-hidden': 'true' });
    button.append(canvas, notes);
    return { button, canvas, notes, measures, gives };
  };
  const top = ruler('x');
  const left = ruler('y');
  const corner = make<HTMLSpanElement>('span', 'image-viewer-ruler-corner', { 'aria-hidden': 'true' });
  const said = make<HTMLSpanElement>('span', 'image-viewer-rulers-said', { 'aria-live': 'polite' });
  root.append(top.button, left.button, corner, lines, said);
  stage.appendChild(root);

  let view: PictureView | null = null;
  let guides: ViewerGuides = { x: [...(options.guides.x || [])], y: [...(options.guides.y || [])] };
  // A guide being dragged: which, where it is now (photo px), and whether it would be dropped back in its ruler.
  let held: { axis: Axis; from: number | null; value: number; away: boolean } | null = null;
  let ink: { tick: string; text: string; font: string } | null = null;
  let inkAt = 0;

  const box = () => stage.getBoundingClientRect();
  const size = (axis: Axis) => (view ? (axis === 'x' ? view.width : view.height) : 0);
  const origin = (axis: Axis) => (view ? (axis === 'x' ? view.x : view.y) : 0);
  /** A photo px along an axis, as px from the stage's edge. */
  const toStage = (axis: Axis, value: number) => origin(axis) + value * (view ? view.scale : 1);
  /** A pointer's place as a photo px along an axis. */
  const toPhoto = (axis: Axis, event: { clientX: number; clientY: number }) => {
    const b = box();
    const at = axis === 'x' ? event.clientX - b.left : event.clientY - b.top;
    return guideAt((at - origin(axis)) / (view ? view.scale : 1), size(axis));
  };
  /** Whether the pointer is over the ruler a guide of this axis comes out of (dropped there, the guide is taken away). */
  const overRuler = (axis: Axis, event: { clientX: number; clientY: number }) => {
    const b = box();
    return axis === 'x' ? event.clientX - b.left < RULER_SIZE : event.clientY - b.top < RULER_SIZE;
  };
  const tell = () => options.onChange({ x: [...guides.x], y: [...guides.y] });
  const tidy = () => { if (view) guides = tidyGuides(guides, view.width, view.height); };

  // The ticks' colours and face, read from the stage (a theme can change while it is open: read again each second).
  const inkNow = () => {
    const now = Date.now();
    if (ink && now - inkAt < 1000) return ink;
    const cs = getComputedStyle(root);
    ink = { tick: cs.getPropertyValue('--image-viewer-ruler-tick').trim() || cs.color, text: cs.color, font: `10px ${cs.fontFamily}` };
    inkAt = now;
    return ink;
  };

  // The guides whose numbers sit in the rulers now (one being dragged too): a ruler leaves out its own number where a
  // guide's covers it, so the two are never read on top of each other.
  let chips: Record<Axis, number[]> = { x: [], y: [] };

  const paint = (r: ReturnType<typeof ruler>) => {
    const b = box();
    const long = Math.max(0, (r.measures === 'x' ? b.width : b.height) - RULER_SIZE);
    const ratio = (doc.defaultView && doc.defaultView.devicePixelRatio) || 1;
    const w = r.measures === 'x' ? long : RULER_SIZE; const h = r.measures === 'x' ? RULER_SIZE : long;
    if (r.canvas.width !== Math.round(w * ratio) || r.canvas.height !== Math.round(h * ratio)) {
      r.canvas.width = Math.round(w * ratio); r.canvas.height = Math.round(h * ratio);
      r.canvas.style.width = `${w}px`; r.canvas.style.height = `${h}px`;
    }
    const g = r.canvas.getContext('2d');
    if (!g) return;
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.clearRect(0, 0, w, h);
    if (!view) return;
    const { tick, text, font } = inkNow();
    const { major, minor } = rulerSteps(view.scale);
    const start = origin(r.measures) - RULER_SIZE; // the photo's 0, in px along the ruler (the ruler starts after the corner)
    const first = Math.max(0, Math.floor((-start / view.scale) / minor) * minor);
    const last = Math.min(size(r.measures), Math.ceil(((long - start) / view.scale) / minor) * minor);
    g.strokeStyle = tick; g.fillStyle = text; g.font = font; g.lineWidth = 1; g.textBaseline = 'top';
    // A guide's number: from 2 after its line, as wide as its digits and its padding (4 each side).
    const scale = view.scale;
    const taken = chips[r.measures].map((value) => { const from = start + value * scale + 2; return [from - 2, from + g.measureText(String(value)).width + 8 + 2]; });
    g.beginPath();
    for (let v = first; v <= last; v += minor) {
      const at = Math.round(start + v * view.scale) + 0.5;
      const big = v % major === 0;
      const len = big ? RULER_SIZE : v % (major / 2) === 0 ? 10 : 6;
      if (r.measures === 'x') { g.moveTo(at, RULER_SIZE); g.lineTo(at, RULER_SIZE - len); } else { g.moveTo(RULER_SIZE, at); g.lineTo(RULER_SIZE - len, at); }
      if (big && !rulerNumberCovered(at + 3, g.measureText(String(v)).width, taken)) {
        if (r.measures === 'x') g.fillText(String(v), at + 3, 2);
        else { g.save(); g.translate(2, at + 3); g.rotate(Math.PI / 2); g.fillText(String(v), 0, -9); g.restore(); }
      }
    }
    g.stroke();
  };

  // The guides' lines, their numbers in the rulers, and the gaps between neighbours: built again whenever the guides
  // change, and only moved when the view does.
  let drawn = '';
  const build = () => {
    const shown: Array<{ axis: Axis; value: number; ghost?: boolean }> = [];
    (['x', 'y'] as Axis[]).forEach((axis) => guides[axis].forEach((value) => { if (!(held && held.axis === axis && held.from === value)) shown.push({ axis, value }); }));
    if (held) shown.push({ axis: held.axis, value: held.value, ghost: true });
    const key = JSON.stringify([shown, guides]);
    if (key !== drawn) {
      drawn = key;
      chips = { x: shown.filter((each) => each.axis === 'x').map((each) => each.value), y: shown.filter((each) => each.axis === 'y').map((each) => each.value) };
      if (view) { paint(top); paint(left); }
      const focused = doc.activeElement && lines.contains(doc.activeElement) ? { axis: (doc.activeElement as HTMLElement).dataset.axis, value: (doc.activeElement as HTMLElement).dataset.value } : null;
      lines.textContent = '';
      shown.forEach((each) => {
        const el = make<HTMLDivElement>('div', 'image-viewer-guide', {
          role: 'slider', tabindex: '0', 'data-axis': each.axis, 'data-value': String(each.value),
          'aria-orientation': each.axis === 'x' ? 'horizontal' : 'vertical',
          'aria-label': each.axis === 'x' ? 'Guide down the photo' : 'Guide across the photo',
          'aria-valuemin': '0', 'aria-valuemax': String(size(each.axis)), 'aria-valuenow': String(each.value), 'aria-valuetext': guideSays(each.axis, each.value),
        });
        if (each.ghost) { el.setAttribute('data-held', ''); if (held && held.away) el.setAttribute('data-away', ''); }
        const at = make<HTMLSpanElement>('span', 'image-viewer-guide-at', { 'aria-hidden': 'true' });
        at.textContent = String(each.value);
        el.appendChild(at);
        lines.appendChild(el);
      });
      [top, left].forEach((r) => {
        r.notes.textContent = '';
        // The top ruler measures across: the gaps between the lines down the photo (x guides) are said there.
        const list = shown.filter((each) => each.axis === r.measures && !(each.ghost && held && held.away)).map((each) => each.value);
        guideGaps(list).forEach((gap) => {
          const el = make<HTMLSpanElement>('span', 'image-viewer-guide-gap', { 'data-at': String(gap.at), 'data-gap': String(gap.gap) });
          el.textContent = String(gap.gap);
          r.notes.appendChild(el);
        });
      });
      if (focused) (lines.querySelector(`[data-axis="${focused.axis}"][data-value="${focused.value}"]`) as HTMLElement | null)?.focus({ preventScroll: true });
    }
    place();
  };
  const place = () => {
    if (!view) return;
    const b = box();
    Array.from(lines.children).forEach((node) => {
      const el = node as HTMLElement;
      const axis = el.dataset.axis as Axis;
      const at = toStage(axis, Number(el.dataset.value));
      const long = axis === 'x' ? b.width : b.height;
      // Not drawn under its own ruler, nor off the stage.
      el.hidden = at < RULER_SIZE - 0.5 || at > long + 0.5;
      el.style.transform = axis === 'x' ? `translateX(${Math.round(at) - (GUIDE_REACH - 1) / 2}px)` : `translateY(${Math.round(at) - (GUIDE_REACH - 1) / 2}px)`;
    });
    [top, left].forEach((r) => Array.from(r.notes.children).forEach((node) => {
      const el = node as HTMLElement;
      const at = toStage(r.measures, Number(el.dataset.at)) - RULER_SIZE;
      const room = Number(el.dataset.gap) * (view as PictureView).scale;
      // Said only where there is room for it between the two numbers.
      el.hidden = room < 72 || at < 12;
      el.style.transform = r.measures === 'x' ? `translateX(${Math.round(at)}px) translateX(-50%)` : `translateY(${Math.round(at)}px) translateY(-50%)`;
    }));
  };

  const draw = (next: PictureView | null) => {
    view = next;
    root.hidden = !view;
    if (!view) return;
    tidy();
    paint(top); paint(left);
    build();
  };

  // A drag out of a ruler drops a guide; a drag on a guide moves it; let go over its ruler and it is gone.
  const follow = (event: PointerEvent) => {
    if (!held) return;
    held.value = toPhoto(held.axis, event);
    held.away = overRuler(held.axis, event);
    build();
  };
  const letGo = (event: PointerEvent) => {
    if (!held) return;
    follow(event);
    const { axis, from, value, away } = held;
    held = null;
    const rest = guides[axis].filter((v) => v !== from);
    guides = { ...guides, [axis]: away ? rest : [...rest, value] };
    tidy();
    said.textContent = away ? (from === null ? '' : 'Guide removed') : `Guide ${guideSays(axis, value)}`;
    build();
    if (!(away && from === null)) tell();
    // The guide just dropped or moved keeps the focus, so the arrows go on from the drag.
    if (!away) (lines.querySelector(`[data-axis="${axis}"][data-value="${value}"]`) as HTMLElement | null)?.focus({ preventScroll: true });
  };
  const take = (axis: Axis, from: number | null, event: PointerEvent) => {
    if (event.button !== 0 || !view) return;
    // The stage does not take this press (it would move the photo).
    event.stopPropagation();
    event.preventDefault();
    held = { axis, from, value: from === null ? toPhoto(axis, event) : from, away: from === null };
    // Followed on the window, before anything else hears of it: the guide is built again as it moves (nothing to hold
    // the pointer by), and the stage must not take the move or the release for its own.
    win.addEventListener('pointermove', onMove, true);
    win.addEventListener('pointerup', onUp, true);
    win.addEventListener('pointercancel', onCancel, true);
    build();
  };
  const onDown = (event: PointerEvent) => {
    const target = event.target as HTMLElement;
    const guide = target.closest<HTMLElement>('.image-viewer-guide');
    if (guide && !guide.hasAttribute('data-held')) { take(guide.dataset.axis as Axis, Number(guide.dataset.value), event); return; }
    const from = target.closest<HTMLElement>('.image-viewer-ruler');
    if (from) take(from.dataset.measures === 'x' ? 'y' : 'x', null, event);
  };
  const win = doc.defaultView as Window;
  const drop = () => { win.removeEventListener('pointermove', onMove, true); win.removeEventListener('pointerup', onUp, true); win.removeEventListener('pointercancel', onCancel, true); };
  function onMove(event: PointerEvent) { if (held) { event.stopPropagation(); follow(event); } }
  function onUp(event: PointerEvent) { if (held) { event.stopPropagation(); drop(); letGo(event); } }
  function onCancel() { drop(); if (held) { held = null; build(); } }
  // A click on a ruler or a guide is not the stage's (it would zoom).
  const onClick = (event: MouseEvent) => { event.stopPropagation(); };

  const onKey = (event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey || !view) return;
    const target = event.target as HTMLElement;
    const from = target.closest<HTMLElement>('.image-viewer-ruler');
    if (from && (event.key === 'Enter' || event.key === ' ')) {
      // In the middle of what is in view, of the axis this ruler gives lines for.
      const axis: Axis = from.dataset.measures === 'x' ? 'y' : 'x';
      const b = box();
      const long = axis === 'x' ? b.width : b.height;
      const value = guideAt((RULER_SIZE + (long - RULER_SIZE) / 2 - origin(axis)) / view.scale, size(axis));
      event.preventDefault(); event.stopPropagation();
      guides = { ...guides, [axis]: [...guides[axis], value] };
      tidy();
      said.textContent = `Guide ${guideSays(axis, value)}`;
      build(); tell();
      (lines.querySelector(`[data-axis="${axis}"][data-value="${value}"]`) as HTMLElement | null)?.focus({ preventScroll: true });
      return;
    }
    const guide = target.closest<HTMLElement>('.image-viewer-guide');
    if (!guide) return;
    const axis = guide.dataset.axis as Axis;
    const value = Number(guide.dataset.value);
    const by = event.shiftKey ? 10 : 1;
    const step = ({ ArrowLeft: -by, ArrowUp: -by, ArrowRight: by, ArrowDown: by, Home: -Infinity, End: Infinity } as Record<string, number>)[event.key];
    const gone = event.key === 'Delete' || event.key === 'Backspace';
    if (step === undefined && !gone) return;
    // The viewer's own ← → (previous / next photo) are not for a guide.
    event.preventDefault(); event.stopPropagation();
    const rest = guides[axis].filter((v) => v !== value);
    if (gone) {
      guides = { ...guides, [axis]: rest };
      said.textContent = 'Guide removed';
      build(); tell();
      (axis === 'x' ? left.button : top.button).focus({ preventScroll: true });
      return;
    }
    const next = guideAt(step === -Infinity ? 0 : step === Infinity ? size(axis) : value + step, size(axis));
    if (next === value) return;
    guides = { ...guides, [axis]: [...rest, next] };
    guide.dataset.value = String(next); // so the focus is found again after the build
    tidy(); build(); tell();
    (lines.querySelector(`[data-axis="${axis}"][data-value="${next}"]`) as HTMLElement | null)?.focus({ preventScroll: true });
  };

  root.addEventListener('pointerdown', onDown);
  root.addEventListener('click', onClick);
  root.addEventListener('keydown', onKey);

  return {
    draw,
    set(next: ViewerGuides) {
      guides = { x: [...(next.x || [])], y: [...(next.y || [])] };
      if (view) { tidy(); build(); }
    },
    destroy() {
      drop();
      // A ruler or a guide that has the focus hands it to the viewer, so its keys (Esc among them) still work.
      const inside = doc.activeElement && root.contains(doc.activeElement);
      root.remove();
      if (inside) (stage.closest('[role="dialog"]') as HTMLElement | null)?.focus({ preventScroll: true });
    },
  };
}
