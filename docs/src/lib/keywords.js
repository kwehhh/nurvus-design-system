/**
 * A component's other names (src/components/keywords.json: a ToastHost is a toast, a snackbar, a popup), matched as
 * the search matches a page's name: the one that starts with `query`, else one with a word that does. Not one that
 * only holds it mid-word: "hr" (a Divider) is in "throbber" and "graph" in "paragraph", and neither is meant.
 * Returns the name that matched and how well (0 best), or null.
 */
export function matchKeyword(keywords, query) {
  const q = query.trim().toLowerCase();
  if (!q || !keywords || !keywords.length) return null;
  const starts = keywords.find((k) => k.startsWith(q));
  if (starts) return { keyword: starts, rank: 0 };
  const word = keywords.find((k) => k.split(/[\s-]+/).some((w) => w.startsWith(q)));
  return word ? { keyword: word, rank: 1 } : null;
}

/**
 * A component as a filter finds it: itself when its name holds `query` (or there is none), a copy that says which
 * other name matched (`called`) when one of its keywords does, else null. The Components page, the sidebar's filter
 * and the count on a component page's "Also called" chips all ask this, so they agree.
 */
export function foundBy(component, query) {
  const q = query.trim().toLowerCase();
  if (!q || component.name.toLowerCase().includes(q)) return component;
  const other = matchKeyword(component.keywords, q);
  return other ? { ...component, called: other.keyword } : null;
}

/** The Components page with its filter filled in: #/Components?q=popup. A link, so Back returns to where it was pressed. */
export const calledHref = (keyword) => `#/Components?q=${encodeURIComponent(keyword)}`;
