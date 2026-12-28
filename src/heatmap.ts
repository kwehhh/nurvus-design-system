// Heatmap's rules, shared by the React and the Respawn Heatmap (no React here): which months and days it draws, how
// dark each day is, what each day is called, where a key moves the focus, and what the pointer does (the tooltip, a
// press, a slide). The date math is Calendar's (month.ts), so the two read a day the same way.
//
// From FieldRun's "How busy the next three months are", which reads like GitHub's contribution graph.
import { keyboardFocus } from './tooltip';
import { floatStart, floatShift, floatKeep } from './floatFit';

// The rules with no browser in them (months, shades, names, keys): src/heatmapModel.ts.
export type { HeatmapMark, HeatmapLegend, HeatmapCell, HeatmapMonth, HeatmapModelInput } from './heatmapModel';
export { HEATMAP_STEPS, heatmapMonths, heatmapRange, heatmapFocus, heatmapSteps, heatmapShade, heatmapStepShade, heatmapStepWords, heatmapModel, heatmapWeekdays, heatmapKey } from './heatmapModel';
// Calendar's own date math, handed on as it is (never a copy).
export { parseDay, todayOf, toYmd } from './components/Calendar/month';

/** What a heatmap's pointer does, once it is on the page: what the controller is told, and what it can be asked. */
export interface HeatmapPointer {
  /** Show the tooltip over this day (YYYY-MM-DD), as a press leaves it. */
  show: (day: string) => void;
  hide: () => void;
  /** Stops listening. */
  detach: () => void;
}

const live = new WeakMap<HTMLElement, HeatmapPointer>();

/** The pointer of a heatmap on the page (Respawn asks it to show the tooltip again after a rebuild). */
export const heatmapPointerOf = (root: Element | null): HeatmapPointer | undefined => (root ? live.get(root as HTMLElement) : undefined);

/**
 * The tooltip and the pointer, on a heatmap's element (the same for React and Respawn). The tooltip is NURVUS's
 * Tooltip bubble, one for the whole heatmap: it says the day under the pointer, or the focused day when the focus came
 * from the keyboard, above it and kept inside the window. It meets 1.4.13: Esc hides it without moving the focus, the
 * pointer can move onto it, and it stays until the pointer or the focus leaves.
 *
 * A press shows the day under it; sliding along the days (left or right: up and down still scroll the page) moves to
 * the one under the finger; letting go chooses it, and the tooltip stays over it. A click (or a screen reader's)
 * chooses the day it is on. `choose` gets the day, YYYY-MM-DD.
 */
export function heatmapPointer(root: HTMLElement, choose: (day: string) => void): HeatmapPointer {
  const tip = root.querySelector<HTMLElement>('.heatmap-tip');
  const bubble = tip && tip.querySelector<HTMLElement>('.tooltip-bubble');
  const cellAt = (target: EventTarget | null) => {
    const el = target instanceof Element ? target.closest<HTMLElement>('td[data-day]') : null;
    return el && root.contains(el) ? el : null;
  };
  let shown: HTMLElement | null = null;
  let pressed: HTMLElement | null = null;
  // When a press last chose a day: the click that follows it (if one does) is the same press.
  let pressedAt = 0;
  // Where the pointer was (a mouse or a pen), and where it was when Esc hid the tooltip: the day the hidden bubble
  // uncovers is not shown again until the pointer moves (1.4.13: dismissed stays dismissed).
  let at = { x: -1, y: -1 };
  let quiet: { x: number; y: number } | null = null;

  const esc = (event: KeyboardEvent) => {
    if (!root.isConnected) { document.removeEventListener('keydown', esc); return; }
    if (event.key === 'Escape') { quiet = at; hide(); }
  };
  function hide() {
    shown = null;
    if (tip) tip.dataset.open = 'false';
    document.removeEventListener('keydown', esc);
  }
  function showCell(cell: HTMLElement) {
    if (!tip || !bubble) return;
    shown = cell;
    bubble.textContent = cell.dataset.tip || cell.getAttribute('aria-label') || '';
    const box = root.getBoundingClientRect();
    const at = cell.getBoundingClientRect();
    // Centred over the day, then kept 8 inside the window (every floating part's shift, src/floatFit.ts) and between
    // the heatmap's own sides, since what holds a heatmap may cut what passes them: the bubble starts where the tooltip is put (data-align="start").
    const width = bubble.offsetWidth;
    const view = document.documentElement.clientWidth || window.innerWidth;
    const start = floatStart(at.left, at.right, width, 'center');
    const left = floatKeep(start + floatShift(start, width, view), width, box.left, box.right);
    tip.style.left = `${Math.round(left - box.left)}px`;
    tip.style.top = `${Math.round(at.top - box.top)}px`;
    tip.dataset.open = 'true';
    document.addEventListener('keydown', esc);
  }

  const over = (event: PointerEvent) => {
    if (event.pointerType === 'touch' || pressed) return;
    if (quiet && Math.abs(event.clientX - quiet.x) < 2 && Math.abs(event.clientY - quiet.y) < 2) return;
    quiet = null;
    const cell = cellAt(event.target);
    if (cell) { if (cell !== shown) showCell(cell); return; }
    // On the tooltip itself it stays (1.4.13: the pointer can move onto it); anywhere else in the heatmap it goes.
    if (tip && tip.contains(event.target as Node)) return;
    if (!root.contains(document.activeElement) || !keyboardFocus(document.activeElement)) hide();
  };
  // A finger lifting leaves the tooltip over the day it chose; only a mouse or a pen leaving hides it.
  const leave = (event: PointerEvent) => {
    if (pressed || event.pointerType === 'touch') return;
    const focused = cellAt(document.activeElement);
    if (focused && keyboardFocus(focused)) showCell(focused); else hide();
  };
  const down = (event: PointerEvent) => {
    if (event.button !== 0) return;
    const cell = cellAt(event.target);
    if (!cell) return;
    pressed = cell;
    // The rest of the press comes here, wherever it goes (and the finger's sideways slide is the heatmap's).
    try { root.setPointerCapture(event.pointerId); } catch (e) { /* an engine without capture: the cell's own events */ }
    showCell(cell);
  };
  const move = (event: PointerEvent) => {
    if (event.pointerType !== 'touch') at = { x: event.clientX, y: event.clientY };
    if (!pressed) return;
    const cell = cellAt(document.elementFromPoint(event.clientX, event.clientY));
    if (cell && cell !== shown) showCell(cell);
  };
  // Letting go chooses the day under the pointer (the one pressed, or the one slid to).
  const up = () => {
    if (!pressed) return;
    const end = shown || pressed;
    pressed = null;
    pressedAt = Date.now();
    choose(end.dataset.day as string);
  };
  const cancel = () => { pressed = null; hide(); };
  // A click with no press before it (the keyboard's, a screen reader's) chooses the day it is on.
  const click = (event: MouseEvent) => {
    if (Date.now() - pressedAt < 600) return;
    const cell = cellAt(event.target);
    if (cell) choose(cell.dataset.day as string);
  };
  const focusin = (event: FocusEvent) => {
    const cell = cellAt(event.target);
    if (cell && keyboardFocus(cell)) showCell(cell);
  };
  const focusout = (event: FocusEvent) => {
    if (!root.contains(event.relatedTarget as Node)) hide();
  };

  root.addEventListener('pointerover', over);
  root.addEventListener('pointerleave', leave);
  root.addEventListener('pointerdown', down);
  root.addEventListener('pointermove', move);
  root.addEventListener('pointerup', up);
  root.addEventListener('pointercancel', cancel);
  root.addEventListener('click', click);
  root.addEventListener('focusin', focusin);
  root.addEventListener('focusout', focusout);

  const api: HeatmapPointer = {
    show: (day) => { const cell = root.querySelector<HTMLElement>(`td[data-day="${day}"]`); if (cell) showCell(cell); },
    hide,
    detach: () => {
      hide();
      root.removeEventListener('pointerover', over);
      root.removeEventListener('pointerleave', leave);
      root.removeEventListener('pointerdown', down);
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerup', up);
      root.removeEventListener('pointercancel', cancel);
      root.removeEventListener('click', click);
      root.removeEventListener('focusin', focusin);
      root.removeEventListener('focusout', focusout);
      live.delete(root);
    },
  };
  live.set(root, api);
  return api;
}
