// Shared by the React and the Respawn DateField (no React here). TimeField no longer uses it: since 21 Dec 2026 its
// clock opens NURVUS's own list of times (TimeField/list.ts).

/**
 * Opens the browser's own picker for the date field in `box`: where DateField
 * keeps the system's calendar (`calendar={ false }`, and a touch screen), a
 * click anywhere on the field does, not only on the browser's small button (on
 * the text, a click only put the caret in "mm"). Typing still works, and
 * there is still one control to tab to. A browser without showPicker keeps
 * the typing.
 */
export function openPicker(box: HTMLElement): void {
  const input = box.querySelector('input');
  if (!input || input.disabled || input.readOnly) return;
  try {
    input.showPicker();
  } catch {
    // Not offered here, or not from this event: the field still takes typing.
  }
}

/** DateField's name for it, kept: the same function. */
export const openDatePicker = openPicker;
