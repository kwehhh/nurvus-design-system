// What an UploadCard says, the same in React and Respawn.

/** The line under the bar: "Uploading the photo · 40% · 2 more". */
export function uploadDetail(percent: number, kind: string, more: number): string {
  return `Uploading the ${kind} · ${percent}%${more > 0 ? ` · ${more} more` : ''}`;
}

/** What screen readers hear when it starts, or the next one does: not every percent. */
export function uploadSaid(name: string, more: number): string {
  return `Uploading ${name}.${more > 0 ? ` ${more} more waiting.` : ''}`;
}
