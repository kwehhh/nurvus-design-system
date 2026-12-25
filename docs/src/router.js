import React from 'react';

/** "#/Themes/Tokyo%20Neon" -> ['Themes', 'Tokyo Neon']. A query ("#/Components?q=popup") is not part of the path. */
export function parseHash(hash) {
  return hash.replace(/^#!?\/?/, '').replace(/[#?].*$/, '').split('/').filter(Boolean).map((part) => {
    try { return decodeURIComponent(part); } catch (e) { return part; }
  });
}

/**
 * A section of a page, after a second #: "#/Components/Button#outline" is Button's Outline section. The page's part
 * routes as before; the docs' "On this page" scrolls to the section once the page is drawn, and writes it here when a
 * section is picked, so the address in the bar is a link straight to it.
 */
export const sectionOf = (hash) => { const m = /^#[^#]*#(.+)$/.exec(hash); if (!m) return ''; try { return decodeURIComponent(m[1]); } catch (e) { return m[1]; } };

/**
 * A page's query, after a ?: "#/Components?q=popup" is the Components page with its filter filled in, so a filtered
 * list is a link like any other. Returns the value of `key`, or ''.
 */
export const queryOf = (hash, key = 'q') => {
  const m = /^#[^#?]*\?([^#]*)/.exec(hash);
  return m ? new URLSearchParams(m[1]).get(key) || '' : '';
};

/** "#/Themes/Tokyo%20Neon" from ['Themes', 'Tokyo Neon']. */
export const href = (...parts) => `#/${parts.map((p) => encodeURIComponent(p)).join('/')}`;

/** The current route as path parts; follows hash changes. */
export function useRoute() {
  const [hash, setHash] = React.useState(window.location.hash);
  React.useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return parseHash(hash);
}
