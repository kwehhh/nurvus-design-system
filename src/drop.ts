// What a DropZone takes and says, the same in React and Respawn.

/** A drag carries files (not text or a link dragged from the page). */
export function carriesFiles(data: DataTransfer | null): boolean {
  return !!data && Array.from(data.types).includes('Files');
}

/**
 * Does this file match `accept`, written as an <input type="file"> accept is: types ("image/*",
 * "video/mp4") and extensions (".heic"), comma separated. Left out, every file matches.
 */
export function accepts(file: File, accept?: string): boolean {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept.split(',').map((part) => part.trim().toLowerCase()).filter(Boolean).some((part) => {
    if (part.startsWith('.')) return name.endsWith(part);
    if (part.endsWith('/*')) return type.startsWith(part.slice(0, -1));
    return type === part;
  });
}

/** The files a drop brought, split into those `accept` takes and those it turns away. */
export function sortDrop(files: FileList | File[], accept?: string): { taken: File[]; refused: File[] } {
  const all = Array.from(files);
  return { taken: all.filter((f) => accepts(f, accept)), refused: all.filter((f) => !accepts(f, accept)) };
}

/**
 * Watches one element for files dragged over it and dropped on it. `over` is told when the files come
 * in and when they leave: a count of entries and exits, because each child the pointer crosses fires
 * its own. Only a drag carrying files counts; text or a link dragged from the page is left alone.
 * Returns the function that stops watching.
 */
export function watchDrop(
  el: HTMLElement,
  { over, drop, disabled }: { over: (on: boolean) => void; drop: (files: File[]) => void; disabled: () => boolean },
): () => void {
  let depth = 0;
  const enter = (e: DragEvent) => {
    if (disabled() || !carriesFiles(e.dataTransfer)) return;
    e.preventDefault();
    depth += 1;
    if (depth === 1) over(true);
  };
  const move = (e: DragEvent) => {
    if (disabled() || !carriesFiles(e.dataTransfer)) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
  };
  const leave = (e: DragEvent) => {
    if (disabled() || !carriesFiles(e.dataTransfer)) return;
    depth = Math.max(0, depth - 1);
    if (depth === 0) over(false);
  };
  const land = (e: DragEvent) => {
    if (disabled() || !carriesFiles(e.dataTransfer)) return;
    e.preventDefault();
    depth = 0;
    over(false);
    const files = Array.from(e.dataTransfer?.files ?? []);
    if (files.length > 0) drop(files);
  };
  el.addEventListener('dragenter', enter);
  el.addEventListener('dragover', move);
  el.addEventListener('dragleave', leave);
  el.addEventListener('drop', land);
  return () => {
    el.removeEventListener('dragenter', enter);
    el.removeEventListener('dragover', move);
    el.removeEventListener('dragleave', leave);
    el.removeEventListener('drop', land);
  };
}
