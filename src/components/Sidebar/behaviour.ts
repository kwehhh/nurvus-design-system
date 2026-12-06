// What a Sidebar does beyond its markup, shared by React and Respawn: Esc
// closes the phone drawer, and ⌘B / Ctrl+B shows and hides it when asked.

/** Below this the 'auto' sidebar is a drawer (the docs' phone width). */
export const SIDEBAR_DRAWER = '(max-width: 760px)';

/** A number is pixels; a string goes through as it is. */
export const sidebarSize = (value: number | string) => (typeof value === 'number' ? `${value}px` : value);

interface Live {
  get: () => { open: boolean; shortcut: boolean; mode: 'auto' | 'docked' | 'drawer' };
  change: (open: boolean) => void;
}

/** Listens for the keys; returns the function that stops listening. */
export function sidebarBehaviour(el: HTMLElement | null, live: Live): () => void {
  if (!el || typeof document === 'undefined') return () => {};
  const mac = /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent);
  const isDrawer = (mode: string) => mode === 'drawer' || (mode === 'auto' && window.matchMedia(SIDEBAR_DRAWER).matches);
  const onKey = (event: KeyboardEvent) => {
    const { open, shortcut, mode } = live.get();
    const t = event.target as HTMLElement | null;
    const typing = !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    if (shortcut && !typing && (mac ? event.metaKey : event.ctrlKey) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 'b') {
      event.preventDefault();
      live.change(!open);
      return;
    }
    if (event.key === 'Escape' && open && isDrawer(mode)) live.change(false);
  };
  document.addEventListener('keydown', onKey);
  return () => document.removeEventListener('keydown', onKey);
}
