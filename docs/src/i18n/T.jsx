import React from 'react';
import { DEFAULT, getLang } from './index';
import { nameEnglish } from './pages';
import { parseHash } from '../router';

/**
 * The words of a hand-written page (Foundations, Patterns, the guides) in the language in use.
 *
 *   <p><T>Press Add for one; hold it for ten. See <a href={ … }>Button</a>.</T></p>
 *
 * The English stays in the page, as it is written. Its translations are in text/<page>.json, keyed by that English
 * with each element in it numbered: "Press Add for one; hold it for ten. See <1>Button</1>." A translation keeps the
 * numbers and moves them where its own grammar wants them; the elements themselves (the link, the <code>) are the
 * page's, so an address or a prop is never retyped. Change the English and its key no longer matches: that one
 * passage shows in English until it is translated again, so a translation can fall behind but never say something
 * the page no longer says.
 *
 * Drafts: written by machine, each waits for a read by someone who speaks the language.
 */
const files = import.meta.glob('./text/*.json', { eager: true });
// Each file is one page's, and says which ("@page": "Patterns/Press and hold"): a passage is looked up in the file of the
// page being shown first, so a short heading two pages share ("The Words in It") can mean a different thing on each. A
// passage its own page's file does not have (a part shown on several pages) is looked up in all of them.
const BY_PAGE = {}; const ALL = {};
Object.values(files).forEach((mod) => { const { '@page': page, ...rows } = mod.default || mod; [].concat(page === undefined ? [] : page).forEach((p) => { BY_PAGE[p.toLowerCase()] = rows; }); /* '' is the home page; a list, a file two pages share */ Object.keys(rows).forEach((k) => { if (!(k in ALL)) ALL[k] = rows[k]; }); });
const rowOf = (key) => {
  const page = typeof window === 'undefined' ? '' : parseHash(window.location.hash).slice(0, 2).join('/').toLowerCase();
  // "Respawn/*": one file for every page under a section (a page per component), where no page has its own.
  const own = BY_PAGE[page] || BY_PAGE[`${page.split('/')[0]}/*`];
  return (own && own[key]) || ALL[key];
};

const squash = (s) => s.replace(/\s+/g, ' ');
// In development every passage asked for is listed (window.__nvText), which is where a translator's list comes from.
const seen = (key) => { if (import.meta.env.DEV && typeof window !== 'undefined') (window.__nvText = window.__nvText || new Set()).add(key); return key; };

/** Children as the key: their text, each element as <n>its text</n> (or <n/> when it has none), numbered in order. */
function keyOf(children, parts) {
  return React.Children.toArray(children).map((child) => {
    if (typeof child === 'string' || typeof child === 'number') return String(child);
    if (!React.isValidElement(child)) return '';
    const n = parts.push(child);
    const inner = child.props.children;
    return inner === undefined || inner === null ? `<${n}/>` : `<${n}>${keyOf(inner, parts)}</${n}>`;
  }).join('');
}

/** A translation back into elements: <n>…</n> is the page's nth element around those words. */
function build(text, parts) {
  const out = []; const re = /<(\d+)\/>|<(\d+)>([\s\S]*?)<\/\2>/g; let last = 0; let m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const part = parts[(m[1] || m[2]) - 1];
    if (part) out.push(m[1] ? React.cloneElement(part, { key: out.length }) : React.cloneElement(part, { key: out.length }, ...build(m[3], parts)));
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** A plain string of a hand-written page (a table's cell, a label), from the same files. */
export function tx(text) {
  const lang = getLang(); const row = rowOf(seen(squash(String(text)).trim()));
  return (lang !== DEFAULT && row && row[lang]) || text;
}

export default function T({ children }) {
  const lang = getLang();
  if (lang === DEFAULT && !import.meta.env.DEV) return children;
  const parts = []; const key = seen(squash(keyOf(children, parts)).trim());
  const row = rowOf(key);
  if (lang === DEFAULT || !row || !row[lang]) return children;
  // A heading keeps its English address in every language (PageAnchor asks for the English of what it reads).
  if (!parts.length) nameEnglish(row[lang], key);
  return build(row[lang], parts);
}
