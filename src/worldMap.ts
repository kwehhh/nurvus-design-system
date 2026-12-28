// WorldMap's rules, shared by the React and the Respawn WorldMap (no React here): the steps a value falls in, the words
// for each place, where each lit place's middle is, and the pointer (the tooltip over a place, the keys along them).
//
// For maps like "Where in the world": visits by country. The chart rules it keeps: one hue in five steps (a place with
// more is further from the ground: darker in a light theme, brighter in a dark one), a place with nothing stays the
// ground's own grey; the steps are named in a key under the map; every lit place says its number in words (a screen
// reader, the tooltip) and every number is in a table, so colour and the tooltip only add.
import { keyboardFocus } from './tooltip';
import { floatStart, floatShift } from './floatFit';

/** One place's shape: its code (ISO 3166-1, two letters; '' for a shape that is never shaded), its name in English, its path. */
export type WorldMapShape = [code: string, name: string, path: string];

/** A map WorldMap can draw: its size, a shape for each place, and a dot (x, y, name) for each place too small to draw. */
export interface WorldMapShapes {
  width: number;
  height: number;
  shapes: WorldMapShape[];
  dots: Record<string, [x: number, y: number, name: string]>;
}

/** One place's number: its code (ISO 3166-1, two letters: "US") and a value of 0 or more. */
export interface WorldMapDatum {
  code: string;
  value: number;
}

/**
 * Where each of the five steps starts, for a largest value: 1, 2, 4, 8 and 16 up to 31, and those times 5, 10, 50 … for
 * more ([1, 100, 200, 400, 800] for 1,000), so the last step is always reached. The first is always 1: anything above
 * zero is lit.
 */
export function worldMapSteps(max: number): number[] {
  const rough = max / 16;
  if (!(rough >= 2)) return [1, 2, 4, 8, 16];
  const power = 10 ** Math.floor(Math.log10(rough));
  const base = [5, 2, 1].map((k) => k * power).find((s) => s <= rough) as number;
  return [1, base * 2, base * 4, base * 8, base * 16];
}

/** The step a value falls in: 0 for nothing, 1 to 5 by where the steps start. */
export function worldMapStep(value: number, steps: number[]): number {
  if (!(value > 0)) return 0;
  let at = 1;
  steps.forEach((from, i) => { if (value >= from) at = i + 1; });
  return at;
}

/** A place that is lit, as both versions draw it. */
export interface WorldMapPlace {
  code: string;
  name: string;
  value: number;
  /** 1 to 5. */
  step: number;
  /** Its shape's path, or none for a place drawn as a dot. */
  path?: string;
  /** Its middle on the map's grid (a dot is drawn here; the focus ring and the tooltip go here). */
  x: number;
  y: number;
  /** The same, as shares of the map ("41.2%"). */
  left: string;
  top: string;
  /** What a screen reader reads for it: "United States: 31 visits, 37%". */
  say: string;
  /** Its tooltip, the number first: "31 visits · United States · 37%". */
  tip: string;
  /** Its value as a number in the reader's language, for the table. */
  figure: string;
  /** Its share of the total, for the table: "37%". */
  share: string;
  /** The tab stop (one for the map). */
  focus: boolean;
}

export interface WorldMapModel {
  /** Every place with nothing, as one path. */
  land: string;
  /** The lit places, the largest first: shapes, then dots are told apart by `path`. */
  places: WorldMapPlace[];
  /** Places with a number that this map has neither a shape nor a dot for: in the table, and named under the map. */
  missing: { code: string; name: string; figure: string; share: string }[];
  /** The key: each step's words ("2–3 visits"). */
  key: { step: number; text: string }[];
  /** True when a lit place is drawn as a dot (the key then says what a dot is). */
  dots: boolean;
  total: number;
}

const middles = new WeakMap<WorldMapShapes, Map<string, [number, number]>>();

/** The middle of a shape's largest part (by the box round it): a country's mainland, not the point between it and its islands. */
function middleOf(path: string): [number, number] {
  let best: [number, number] = [0, 0];
  let area = -1;
  path.split('M').forEach((ring) => {
    if (!ring) return;
    const [start, steps = ''] = ring.replace(/z$/i, '').split('l');
    let [x, y] = start.split(',').map(Number);
    let [x0, x1, y0, y1] = [x, x, y, y];
    steps.split(' ').forEach((s) => {
      if (!s) return;
      const [dx, dy] = s.split(',').map(Number);
      x += dx; y += dy;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    });
    const a = (x1 - x0) * (y1 - y0);
    if (a > area) { area = a; best = [(x0 + x1) / 2, (y0 + y1) / 2]; }
  });
  return best;
}

/** A place's name in the reader's language (the browser's own list of regions), or the map's English one. */
function namer(lang: string): (code: string, fallback: string) => string {
  let names: Intl.DisplayNames | undefined;
  try { names = new Intl.DisplayNames([lang], { type: 'region' }); } catch (e) { names = undefined; }
  return (code, fallback) => {
    try { const n = names && code ? names.of(code) : undefined; return n && n !== code ? n : fallback || code; } catch (e) { return fallback || code; }
  };
}

/** The words for a step in the key: "1", "2–3", "16+". */
export const worldMapRange = (from: number, to: number | null, lang: string): string => {
  const n = (v: number) => v.toLocaleString(lang);
  return to === null ? `${n(from)}+` : to === from ? n(from) : `${n(from)}\u2013${n(to)}`;
};

export interface WorldMapModelOptions {
  data: WorldMapDatum[];
  map: WorldMapShapes;
  lang: string;
  steps?: number[];
  valueLabel?: (value: number) => string;
  rangeLabel?: (from: number, to: number | null) => string;
  nameLabel?: (code: string, name: string) => string;
}

export function worldMapModel({ data, map, lang, steps, valueLabel, rangeLabel, nameLabel }: WorldMapModelOptions): WorldMapModel {
  const values = new Map<string, number>();
  data.forEach((d) => { if (d.value > 0) values.set(d.code.toUpperCase(), (values.get(d.code.toUpperCase()) || 0) + d.value); });
  const total = [...values.values()].reduce((a, b) => a + b, 0);
  const max = Math.max(0, ...values.values());
  const bounds = steps && steps.length ? steps : worldMapSteps(max);
  const figure = (v: number) => v.toLocaleString(lang);
  const words = valueLabel || figure;
  const share = (v: number) => `${total ? Math.round((v / total) * 100) : 0}%`;
  const localName = namer(lang);
  const name = (code: string, fallback: string) => (nameLabel ? nameLabel(code, localName(code, fallback)) : localName(code, fallback));
  let mids = middles.get(map);
  if (!mids) { mids = new Map(); middles.set(map, mids); }

  const land: string[] = [];
  const places: WorldMapPlace[] = [];
  const seen = new Set<string>();
  const place = (code: string, fallback: string, x: number, y: number, path?: string): WorldMapPlace => {
    const value = values.get(code) as number;
    const called = name(code, fallback);
    return {
      code, name: called, value, step: worldMapStep(value, bounds), path, x, y,
      left: `${Math.round((x / map.width) * 1000) / 10}%`, top: `${Math.round((y / map.height) * 1000) / 10}%`,
      say: `${called}: ${words(value)}, ${share(value)}`, tip: `${words(value)} \u00b7 ${called} \u00b7 ${share(value)}`,
      figure: figure(value), share: share(value), focus: false,
    };
  };
  map.shapes.forEach(([code, fallback, path]) => {
    if (!code || !values.has(code)) { land.push(path); return; }
    let mid = mids!.get(code);
    if (!mid) { mid = middleOf(path); mids!.set(code, mid); }
    seen.add(code);
    places.push(place(code, fallback, mid[0], mid[1], path));
  });
  Object.keys(map.dots).forEach((code) => {
    if (!values.has(code) || seen.has(code)) return;
    const [x, y, fallback] = map.dots[code];
    seen.add(code);
    places.push(place(code, fallback, x, y));
  });
  places.sort((a, b) => b.value - a.value || a.name.localeCompare(b.name, lang));
  if (places.length) places[0].focus = true;
  const missing = [...values.keys()].filter((code) => !seen.has(code))
    .map((code) => ({ code, name: name(code, code), figure: figure(values.get(code) as number), share: share(values.get(code) as number), value: values.get(code) as number }))
    .sort((a, b) => b.value - a.value)
    .map(({ value, ...rest }) => rest);
  const range = rangeLabel || ((from: number, to: number | null) => worldMapRange(from, to, lang));
  const key = bounds.map((from, i) => ({ step: i + 1, text: range(from, i === bounds.length - 1 ? null : Math.max(from, bounds[i + 1] - 1)) }));
  return { land: land.join(''), places, missing, key, dots: places.some((p) => !p.path), total };
}

/** Where a key moves the tab stop along the places (largest first): the next index, or null for a key that isn't the map's. */
export function worldMapKey(key: string, at: number, n: number): number | null {
  if (!n) return null;
  if (key === 'ArrowRight' || key === 'ArrowDown') return Math.min(n - 1, at + 1);
  if (key === 'ArrowLeft' || key === 'ArrowUp') return Math.max(0, at - 1);
  if (key === 'Home') return 0;
  if (key === 'End') return n - 1;
  return null;
}

export interface WorldMapPointer {
  /** Shows the tooltip over a place, by its code. */
  show: (code: string) => void;
  hide: () => void;
  detach: () => void;
}

const live = new WeakMap<HTMLElement, WorldMapPointer>();

/**
 * The tooltip, one for the map, over the lit place under a mouse, a pen or a finger, or the place with keyboard focus;
 * and the keys: one tab stop, ← → (↑ ↓) along the places from the largest down, Home and End to the ends. The place it
 * is on is outlined in the text colour. Esc hides the tooltip, and it stays hidden until the pointer moves; the pointer
 * can move onto it (1.4.13).
 */
export function worldMapPointer(root: HTMLElement): WorldMapPointer {
  const old = live.get(root);
  if (old) old.detach();
  const tip = root.querySelector<HTMLElement>('.world-map-tip');
  const bubble = tip && tip.querySelector<HTMLElement>('.tooltip-bubble');
  const items = () => [...root.querySelectorAll<HTMLElement>('.world-map-place')];
  const drawn = (code: string) => root.querySelector<SVGElement>(`.world-map-svg [data-code="${code}"]`);
  const codeAt = (target: EventTarget | null) => {
    const el = target instanceof Element ? target.closest<HTMLElement | SVGElement>('[data-code]') : null;
    return el && root.contains(el) ? el.getAttribute('data-code') : null;
  };
  const ring = root.querySelector<SVGPathElement>('.world-map-ring');
  let shown: string | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let at = { x: -1, y: -1 };
  let quiet: { x: number; y: number } | null = null;

  const esc = (event: KeyboardEvent) => {
    if (!root.isConnected) { document.removeEventListener('keydown', esc); return; }
    if (event.key === 'Escape' && shown) { quiet = at; hide(); }
  };
  // Off a place, the tooltip waits a moment, so the pointer can cross to it (1.4.13).
  const later = () => { clearTimeout(timer); timer = setTimeout(hide, 200); };
  function hide() {
    clearTimeout(timer);
    shown = null;
    if (ring) ring.setAttribute('d', '');
    root.querySelectorAll('.world-map-svg [data-active]').forEach((c) => c.removeAttribute('data-active'));
    if (tip) tip.dataset.open = 'false';
    document.removeEventListener('keydown', esc);
  }
  function show(code: string) {
    const item = items().find((i) => i.dataset.code === code);
    const shape = drawn(code);
    if (!tip || !bubble || !item || !shape) return;
    clearTimeout(timer);
    root.querySelectorAll('.world-map-svg [data-active]').forEach((c) => c.removeAttribute('data-active'));
    shown = code;
    shape.setAttribute('data-active', 'true');
    // Its outline, drawn again over its neighbours so it shows whole (a dot is outlined itself).
    if (ring) ring.setAttribute('d', shape.getAttribute('d') || '');
    bubble.textContent = item.dataset.tip || '';
    const box = root.getBoundingClientRect();
    const mid = item.getBoundingClientRect();
    const top = Math.min(mid.top, shape.getBoundingClientRect().top + 4);
    // Centred over the place's middle, kept 8 inside the window (every floating part's shift, src/floatFit.ts).
    const width = bubble.offsetWidth;
    const view = document.documentElement.clientWidth || window.innerWidth;
    const start = floatStart(mid.left, mid.right, width, 'center');
    const left = start + floatShift(start, width, view);
    tip.style.left = `${Math.round(left - box.left)}px`;
    tip.style.top = `${Math.round(Math.max(top, mid.top - 24) - box.top)}px`;
    tip.dataset.open = 'true';
    document.addEventListener('keydown', esc);
  }

  const over = (event: PointerEvent) => {
    if (quiet && Math.abs(event.clientX - quiet.x) < 2 && Math.abs(event.clientY - quiet.y) < 2) return;
    quiet = null;
    const code = event.target instanceof Element && event.target.closest('.world-map-svg') ? codeAt(event.target) : null;
    if (code) { clearTimeout(timer); if (code !== shown) show(code); return; }
    if (tip && tip.contains(event.target as Node)) { clearTimeout(timer); return; }
    const focused = codeAt(document.activeElement);
    if (focused && keyboardFocus(document.activeElement)) { if (focused !== shown) show(focused); } else if (shown) later();
  };
  const leave = () => {
    const focused = codeAt(document.activeElement);
    if (focused && keyboardFocus(document.activeElement)) show(focused); else if (shown) later();
  };
  const move = (event: PointerEvent) => { at = { x: event.clientX, y: event.clientY }; };
  const away = (event: PointerEvent) => {
    if (!root.isConnected) { document.removeEventListener('pointerdown', away); return; }
    if (shown && !root.contains(event.target as Node)) hide();
  };
  const focusin = (event: FocusEvent) => {
    const code = codeAt(event.target);
    if (code && keyboardFocus(event.target)) show(code);
  };
  const focusout = (event: FocusEvent) => { if (!codeAt(event.relatedTarget)) hide(); };
  const keydown = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement;
    if (!target.matches || !target.matches('.world-map-place')) return;
    const all = items();
    const next = worldMapKey(event.key, all.indexOf(target), all.length);
    if (next === null) return;
    event.preventDefault();
    all.forEach((el, i) => el.setAttribute('tabindex', i === next ? '0' : '-1'));
    all[next].focus();
  };

  root.addEventListener('pointerover', over);
  root.addEventListener('pointerleave', leave);
  root.addEventListener('pointermove', move);
  root.addEventListener('focusin', focusin);
  root.addEventListener('focusout', focusout);
  root.addEventListener('keydown', keydown);
  document.addEventListener('pointerdown', away);

  const api: WorldMapPointer = {
    show,
    hide,
    detach: () => {
      hide();
      root.removeEventListener('pointerover', over);
      root.removeEventListener('pointerleave', leave);
      root.removeEventListener('pointermove', move);
      root.removeEventListener('focusin', focusin);
      root.removeEventListener('focusout', focusout);
      root.removeEventListener('keydown', keydown);
      document.removeEventListener('pointerdown', away);
      live.delete(root);
    },
  };
  live.set(root, api);
  return api;
}
