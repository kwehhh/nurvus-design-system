// The rules of a modal dialog (role="dialog"), shared by the React and the Respawn FullPageModal, Sheet and Modal (no React
// here): what can take focus inside, Tab kept inside, Esc to close.

const FOCUSABLE = [
  'a[href]', 'area[href]', 'button:not([disabled])', 'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])', 'textarea:not([disabled])', 'iframe', '[contenteditable="true"]', '[tabindex]',
].join(',');

/** The elements Tab can reach inside `root`, in order (shown ones, not tabindex="-1"). */
export function focusables(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE))
    .filter((el) => el.tabIndex >= 0 && el.getClientRects().length > 0);
}

/**
 * The keys of a modal dialog (the WAI-ARIA dialog pattern): Tab and
 * Shift+Tab go round the dialog's own controls and never leave it; Esc calls
 * onClose. Returns true when it used the key.
 */
export function dialogKeydown(event: KeyboardEvent, dialog: HTMLElement, onClose?: () => void): boolean {
  if (event.key === 'Escape') {
    if (!onClose) return false;
    event.preventDefault();
    onClose();
    return true;
  }
  if (event.key !== 'Tab') return false;
  const stops = focusables(dialog);
  if (!stops.length) { event.preventDefault(); dialog.focus(); return true; }
  const first = stops[0];
  const last = stops[stops.length - 1];
  const at = document.activeElement;
  if (event.shiftKey && (at === first || at === dialog)) { event.preventDefault(); last.focus(); return true; }
  if (!event.shiftKey && at === last) { event.preventDefault(); first.focus(); return true; }
  return false;
}

/** Moves focus to the dialog itself once it shows (screen readers then say its name and "dialog"). */
export function focusDialog(dialog: HTMLElement): void {
  const go = () => { if (dialog.isConnected) dialog.focus({ preventScroll: true }); };
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(go); else go();
}

/** Gives focus back to what had it before the dialog opened, if it is still on the page. */
export function restoreFocus(opener: Element | null): void {
  if (opener && (opener as HTMLElement).focus && opener.isConnected) (opener as HTMLElement).focus({ preventScroll: true });
}

let locks = 0;
let before = '';

/**
 * What a modal (a Sheet, a Modal) does when it opens: the page behind stops scrolling, focus moves into it. Returns
 * what to call when it closes: the page scrolls again (once no other modal is open) and focus goes back to what had
 * it, usually the button that opened it. One count for every modal on the page, so a Modal over a Sheet keeps the
 * page still until both have closed.
 */
export function modalOpened(dialog: HTMLElement): () => void {
  const opener = document.activeElement;
  const root = document.documentElement;
  if (locks === 0) {
    before = root.style.overflow;
    root.style.overflow = 'hidden';
  }
  locks += 1;
  focusDialog(dialog);
  return () => {
    locks -= 1;
    if (locks === 0) root.style.overflow = before;
    restoreFocus(opener);
  };
}

/**
 * On the scroll of what scrolls under a head that stays (a Sheet's body, a Modal's): says whether it has scrolled
 * (data-scrolled), so the line where its rows are cut shows (variables.scss, cut-line). Back at its top it goes.
 */
export const markScrolled = (body: HTMLElement): void => {
  const scrolled = String(body.scrollTop > 0);
  if (body.getAttribute('data-scrolled') !== scrolled) body.setAttribute('data-scrolled', scrolled);
};
