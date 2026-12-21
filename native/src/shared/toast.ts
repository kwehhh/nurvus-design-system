// COPIED by native/build.mjs from NURVUS's src/toast.ts, as it is. Do not edit: change src/toast.ts, then `npm run copy` in native/.
// The toast store, shared by the React ToastHost and the Respawn one (no React
// here). One message at a time, on purpose: a queue of toasts is a log, and a
// log belongs on a page, not over one.

import type { IconName } from './icons';

/** success, info, warning or danger: the icon and its color. The words say it either way (WCAG 1.4.1). */
export type ToastTone = 'success' | 'info' | 'warning' | 'danger';

/** Each tone's icon, shared by the React ToastHost and the Respawn one. */
export const TOAST_ICON: Record<ToastTone, IconName> = {
  success: 'check-circle',
  info: 'info',
  warning: 'warning',
  danger: 'alert-circle',
};

export interface ToastState {
  /** The words. Kept after it is dismissed, so it can animate out with them. */
  message: string;
  tone: ToastTone;
  /** Shown or not. */
  shown: boolean;
  /** Goes up on every show, so the same words twice show (and are said) twice. */
  nonce: number;
}

/** How long a toast stays, unless a pointer or the keyboard is on it. */
export const TOAST_MS = 4000;

let state: ToastState = { message: '', tone: 'success', shown: false, nonce: 0 };
const listeners = new Set<(next: ToastState) => void>();
let timer: ReturnType<typeof setTimeout> | null = null;

const set = (changes: Partial<ToastState>) => {
  state = { ...state, ...changes };
  listeners.forEach((listener) => listener(state));
};

const stop = () => {
  if (timer) clearTimeout(timer);
  timer = null;
};

const start = () => {
  stop();
  timer = setTimeout(() => set({ shown: false }), TOAST_MS);
};

export const toastStore = {
  get: (): ToastState => state,
  /** Calls `listener` on every change; returns the way to stop. */
  subscribe(listener: (next: ToastState) => void): () => void {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  },
  show(message: string, tone: ToastTone) {
    set({ message, tone, shown: true, nonce: state.nonce + 1 });
    start();
  },
  dismiss() {
    stop();
    set({ shown: false });
  },
  /** A pointer or focus is on it: it stays (WCAG 2.2.1). */
  hold() {
    if (state.shown) stop();
  },
  /** Gone again: the full time starts over. */
  release() {
    if (state.shown) start();
  },
};

/**
 * Say that something finished, from anywhere: `toast.success('Saved')`,
 * `toast.info('Link copied')`, `toast.warning('Saved, but the map is off')`,
 * `toast.error('Could not save. Try again.')`. Needs one ToastHost on the page.
 */
export const toast = {
  success: (message: string) => toastStore.show(message, 'success'),
  info: (message: string) => toastStore.show(message, 'info'),
  warning: (message: string) => toastStore.show(message, 'warning'),
  error: (message: string) => toastStore.show(message, 'danger'),
  dismiss: () => toastStore.dismiss(),
};
