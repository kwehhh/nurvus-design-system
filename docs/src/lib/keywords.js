/**
 * A component's other names (src/components/keywords.json: a ToastHost is a toast, a snackbar, a popup), matched as
 * the search matches a page's name: the one that starts with `query`, else one with a word that does, else one that
 * holds it. Returns the name that matched and how well (0 best), or null.
 */
export function matchKeyword(keywords, query) {
  const q = query.trim().toLowerCase();
  if (!q || !keywords || !keywords.length) return null;
  const starts = keywords.find((k) => k.startsWith(q));
  if (starts) return { keyword: starts, rank: 0 };
  const word = keywords.find((k) => k.split(/[\s-]+/).some((w) => w.startsWith(q)));
  if (word) return { keyword: word, rank: 1 };
  const holds = keywords.find((k) => k.includes(q));
  return holds ? { keyword: holds, rank: 2 } : null;
}
