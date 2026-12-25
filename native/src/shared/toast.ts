// COPIED by native/build.mjs from NURVUS's src/toast.ts, as it is but its imports (./styles/motion.json -> ./motion.json).
// Do not edit: change src/toast.ts, then `npm run copy` in native/.
// The toast store, shared by the React ToastHost and the Respawn one (no React here). Several can show at once: two
// stack, a third piles them behind the newest (toastStack.ts places them). At most TOAST_CAP; one more sends the oldest.

import type { IconName } from './icons';
import motion from './motion.json';

/** success, info, warning or danger: the icon and its color. The words say it either way (WCAG 1.4.1). */
export type ToastTone = 'success' | 'info' | 'warning' | 'danger';

/** Each tone's icon, shared by the React ToastHost and the Respawn one. */
export const TOAST_ICON: Record<ToastTone, IconName> = {
  success: 'check-circle',
  info: 'info',
  warning: 'warning',
  danger: 'alert-circle',
};

export interface ToastItem {
  /** Goes up with every toast, so the same words twice are two toasts (and are said twice). */
  id: number;
  /** The words. Kept after it is dismissed, so it can animate out with them. */
  message: string;
  tone: ToastTone;
  /** False while it leaves: still drawn, no longer reached or heard. */
  shown: boolean;
  /** One thing to do about it, as a button after the words: Undo. Pressing it runs `onPress` and sends the toast away. */
  action?: ToastAction;
}

/** A toast's one action: its words (`Undo`) and what a press does. */
export interface ToastAction {
  label: string;
  onPress: () => void;
}

/** What a toast can take besides its words. */
export interface ToastOptions {
  /** One thing to do about it: `{ label: 'Undo', onPress }`. The toast stays at least TOAST_ACTION_MS. */
  action?: ToastAction;
}

export interface ToastState {
  /** Oldest first; the newest is the front one. */
  items: ToastItem[];
  /** The newest toast's words and id, for the one status region screen readers listen to. */
  said: { id: number; message: string } | null;
}

/** The shortest a toast stays, unless a pointer or the keyboard is on it: time to read a few words. */
export const TOAST_MS = 3000;

/** Longer words stay longer: this much a word, once that beats TOAST_MS (eight words or more). */
export const TOAST_MS_PER_WORD = 400;

/** How long these words stay: 3 s, or 0.4 s a word for a longer message. */
export const toastMsFor = (message: string): number =>
  Math.max(TOAST_MS, message.trim().split(/\s+/).filter(Boolean).length * TOAST_MS_PER_WORD);

/** The shortest a toast with an action stays: time to read it, reach its button and press (WCAG 2.2.1). */
export const TOAST_ACTION_MS = 8000;

/** How many show at once: one more sends the oldest away. */
export const TOAST_CAP = 5;

/** Let go of a stack that was held: each goes after what it had left, never sooner than this, so the oldest goes first. */
export const TOAST_AFTER_MS = 1500;

/** How long one takes to leave: it is dropped from the list after it. From the one copy, src/styles/motion.json (toast.leave), which ToastHost.scss reads too. */
export const TOAST_LEAVE_MS: number = motion.toast.leave.ms;

let state: ToastState = { items: [], said: null };
let next = 1;
let held = false;
const listeners = new Set<(next: ToastState) => void>();
// Each shown toast's clock: what it has left, and its timer while it runs.
const clocks = new Map<number, { left: number; started: number; timer: ReturnType<typeof setTimeout> | null }>();

const set = (changes: Partial<ToastState>) => {
  state = { ...state, ...changes };
  listeners.forEach((listener) => listener(state));
};

const run = (id: number) => {
  const clock = clocks.get(id);
  if (!clock || held || clock.timer !== null) return;
  clock.started = Date.now();
  clock.timer = setTimeout(() => toastStore.dismiss(id), clock.left);
};

const pause = (id: number) => {
  const clock = clocks.get(id);
  if (!clock || clock.timer === null) return;
  clearTimeout(clock.timer);
  clock.timer = null;
  clock.left = Math.max(TOAST_AFTER_MS, clock.left - (Date.now() - clock.started));
};

const leave = (ids: number[]) => {
  if (!ids.length) return;
  ids.forEach((id) => {
    const clock = clocks.get(id);
    if (clock?.timer) clearTimeout(clock.timer);
    clocks.delete(id);
  });
  set({ items: state.items.map((t) => (ids.includes(t.id) ? { ...t, shown: false } : t)) });
  // The last one gone: nothing to hold, so the next comes fresh.
  if (!state.items.some((t) => t.shown)) held = false;
  setTimeout(() => set({ items: state.items.filter((t) => t.shown || !ids.includes(t.id)) }), TOAST_LEAVE_MS);
};

export const toastStore = {
  get: (): ToastState => state,
  /** Calls `listener` on every change; returns the way to stop. */
  subscribe(listener: (next: ToastState) => void): () => void {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  },
  show(message: string, tone: ToastTone, options: ToastOptions = {}) {
    const { action } = options;
    const id = next;
    next += 1;
    // Past the cap, the oldest start to leave.
    const shown = state.items.filter((t) => t.shown);
    const over = shown.slice(0, Math.max(0, shown.length + 1 - TOAST_CAP)).map((t) => t.id);
    // Screen readers hear that there is something to press: the words, then the action's.
    set({ items: [...state.items, { id, message, tone, shown: true, action }], said: { id, message: action ? `${message} ${action.label} available.` : message } });
    clocks.set(id, { left: action ? Math.max(TOAST_ACTION_MS, toastMsFor(message)) : toastMsFor(message), started: 0, timer: null });
    run(id);
    leave(over);
  },
  /** Runs a toast's action, once, and sends the toast away. */
  act(id: number) {
    const item = state.items.find((t) => t.id === id && t.shown);
    if (!item?.action) return;
    leave([id]);
    item.action.onPress();
  },
  /** Sends one away, or all of them without an id. */
  dismiss(id?: number) {
    leave(state.items.filter((t) => t.shown && (id === undefined || t.id === id)).map((t) => t.id));
  },
  /** A pointer or focus is on the stack, or it is open: none leaves (WCAG 2.2.1). */
  hold() {
    if (held) return;
    held = true;
    clocks.forEach((_clock, id) => pause(id));
  },
  /** Let go: each takes what it had left, never under TOAST_AFTER_MS. */
  release() {
    if (!held) return;
    held = false;
    clocks.forEach((_clock, id) => run(id));
  },
};

/**
 * Say that something finished, from anywhere: `toast.success('Saved')`,
 * `toast.info('Link copied')`, `toast.warning('Saved, but the map is off')`,
 * `toast.error('Could not save. Try again.')`. Needs one ToastHost on the page.
 * With something to take back, a second argument adds one button:
 * `toast.success('Note moved to Trash', { action: { label: 'Undo', onPress: restore } })`.
 */
export const toast = {
  success: (message: string, options?: ToastOptions) => toastStore.show(message, 'success', options),
  info: (message: string, options?: ToastOptions) => toastStore.show(message, 'info', options),
  warning: (message: string, options?: ToastOptions) => toastStore.show(message, 'warning', options),
  error: (message: string, options?: ToastOptions) => toastStore.show(message, 'danger', options),
  /** Sends every toast away. */
  dismiss: () => toastStore.dismiss(),
};
