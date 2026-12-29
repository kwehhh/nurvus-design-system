import React from 'react';
import { DEFAULT, getLang, isLanguage, setLang } from './i18n';

const parts = (hash) => hash.replace(/^#!?\/?/, '').replace(/[#?].*$/, '').split('/').filter(Boolean).map((part) => {
  try { return decodeURIComponent(part); } catch (e) { return part; }
});

/**
 * The language an address names, as its first part: "#/ja/Components/Tag" is Tag's page in Japanese. '' when it names
 * none (an English address, and every address written before the site had languages).
 */
export const langOf = (hash) => { const first = parts(hash)[0]; return first && isLanguage(first.toLowerCase()) ? first.toLowerCase() : ''; };

/**
 * "#/Themes/Tokyo%20Neon" -> ['Themes', 'Tokyo Neon']. A query ("#/Components?q=popup") is not part of the path, and
 * neither is the language ("#/ja/Themes" -> ['Themes']): every page routes the same in every language.
 */
export function parseHash(hash) {
  const all = parts(hash);
  return langOf(hash) ? all.slice(1) : all;
}

/** The same address in another language: "#/Components/Tag#sizes" -> "#/ja/Components/Tag#sizes". English has no prefix. */
export function hrefIn(code, hash = window.location.hash) {
  const rest = hash.replace(/^#!?\/?/, '').replace(langOf(hash) ? /^[^/#?]+\/?/ : /^/, '');
  return `#/${code === DEFAULT ? '' : `${code}${rest ? '/' : ''}`}${rest}`;
}

// The first address decides the language, before anything is drawn or any link is built.
if (typeof window !== 'undefined') setLang(langOf(window.location.hash) || DEFAULT);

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

/** "#/Themes/Tokyo%20Neon" from ['Themes', 'Tokyo Neon'], in the language in use ("#/ja/Themes/Tokyo%20Neon"). */
export const href = (...names) => `#/${[...(getLang() === DEFAULT ? [] : [getLang()]), ...names.map((p) => encodeURIComponent(p))].join('/')}`;

/** The current route as path parts; follows hash changes. */
export function useRoute() {
  const [hash, setHash] = React.useState(window.location.hash);
  React.useEffect(() => {
    const onChange = () => {
      const hash = window.location.hash;
      const named = langOf(hash);
      // An address that names a language changes to it. One that names none, met while reading in another language
      // (a link written by hand in a page, an old bookmark pasted in), keeps the reader's language: the address is
      // rewritten with it, in place. Only the switcher goes back to English (it says so before it moves: setLang).
      if (named) setLang(named);
      else if (getLang() !== DEFAULT) window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}${hrefIn(getLang(), hash)}`);
      // "#/en/…" is English, written without its prefix.
      if (named === DEFAULT) window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}${hrefIn(DEFAULT, hash)}`);
      setHash(window.location.hash);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return parseHash(hash);
}
