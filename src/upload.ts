// What an UploadCard says, the same in React and Respawn.

/** The line under the bar: "Uploading the photo · 40% · 2 more". */
export function uploadDetail(percent: number, kind: string, more: number): string {
  return `Uploading the ${kind} · ${percent}%${more > 0 ? ` · ${more} more` : ''}`;
}

/**
 * How long after the card appears its status gets its words. Some screen
 * readers skip a status that arrives on the page already holding words; one
 * that is there empty first and then filled is heard. 100 ms, as React Aria's
 * live announcer waits.
 */
export const UPLOAD_SAY_MS = 100;

/** What screen readers hear when it starts, or the next one does: not every percent. */
export function uploadSaid(name: string, more: number): string {
  return `Uploading ${name}.${more > 0 ? ` ${more} more waiting.` : ''}`;
}
