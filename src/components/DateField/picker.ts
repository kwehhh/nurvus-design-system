// Shared by the React and the Respawn DateField (no React here).

/**
 * Opens the browser's own calendar for the date field in `box`: a click
 * anywhere on the field does, not only on the browser's small button (on
 * the text, a click only put the caret in "mm"). Typing still works, and
 * there is still one control to tab to. A browser without showPicker keeps
 * the typing.
 */
export function openDatePicker(box: HTMLElement): void {
  const input = box.querySelector('input');
  if (!input || input.disabled || input.readOnly) return;
  try {
    input.showPicker();
  } catch {
    // Not offered here, or not from this event: the field still takes typing.
  }
}
