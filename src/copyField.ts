// CopyField's rules, shared by the React and the Respawn CopyField. Its time is src/styles/motion.json's (copyField).

import motion from './styles/motion.json';

/** How long the button says Copied, in ms. */
export const COPIED_MS: number = motion.copyField.copied.ms;

/**
 * Puts `text` on the clipboard: the browser's clipboard where the page may use it (https, or localhost), else the old
 * way (a hidden field, selected and copied), which works on plain http. Resolves true when it is there.
 */
export function copyText(text: string): Promise<boolean> {
  // No async/await here: the library's builds carry no runtime for it.
  if (typeof navigator !== 'undefined' && navigator.clipboard && typeof window !== 'undefined' && window.isSecureContext) {
    // Refused (no permission, not focused): the old way.
    return navigator.clipboard.writeText(text).then(() => true, () => copyByHand(text));
  }
  return Promise.resolve(copyByHand(text));
}

/** The old way: a hidden field, selected and copied. */
function copyByHand(text: string): boolean {
  if (typeof document === 'undefined') return false;
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.setAttribute('aria-hidden', 'true');
  field.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none';
  const before = document.activeElement as HTMLElement | null;
  document.body.append(field);
  field.select();
  let done = false;
  try { done = document.execCommand('copy'); } catch { done = false; }
  field.remove();
  before?.focus?.();
  return done;
}

/** The status that says "Copied": on the page for screen readers, not drawn. */
export const COPY_FIELD_SAID = { position: 'absolute', width: '1px', height: '1px', margin: '-1px', padding: '0', overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: '0' } as const;
