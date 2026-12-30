import React from 'react';
import { Icon, Kbd } from '@nurvus/ui';
import { navSections } from '../nav';
import { t } from '../i18n';
import { getFramework } from '../framework';
import { href } from '../router';
import { matchKeyword } from '../lib/keywords';
import { components } from 'virtual:nurvus-docs';
import { localMarkdown } from '../i18n/pages';

/** A section's pages, flat: a group's (Components › Overlays) under the group's name. */
const flatItems = (items, group) => items.flatMap((item) => (item.items
  ? flatItems(item.items, `${group} › ${item.name}`)
  : [{ name: item.name, href: item.href, group, hint: item.hint || '', keywords: item.keywords || [] }]));

/** Every page the sidebar lists, flat, with the section it belongs to (components in the reader's framework). */
const pages = (framework) => [
  { name: t('Overview'), href: href(), group: t('Get Started') },
  ...navSections(framework).flatMap((s) => [
    ...(s.href && s.href !== href() ? [{ name: s.name, href: s.href, group: s.name }] : []),
    ...flatItems(s.items, s.name),
  ]),
];

/** A heading's address on its page, as the page's own list of sections writes it (PageAnchor). */
const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** A .md's section headings (## and ###), in order, outside its code samples. */
const headings = (markdown) => markdown.replace(/```[\s\S]*?```/g, '').split('\n').filter((line) => /^#{2,3} \S/.test(line)).map((line) => line.replace(/^#+ /, '').replace(/`/g, '').trim());
const MARKDOWN = Object.fromEntries(components.map((c) => [c.name, c.markdown || '']));

/**
 * The sections of the component pages in `list` (Secondary on Button): each opens its page at that section. Named in
 * the reader's language where the page is translated; the address is always the English heading's.
 */
const sections = (list) => list.flatMap((p) => {
  const markdown = MARKDOWN[p.name];
  if (!markdown) return [];
  const english = headings(markdown);
  const local = headings(localMarkdown(p.name, markdown));
  // The trail ends at the section itself (Components › Button › Secondary): the whole way there, read in one line.
  return english.map((title, i) => {
    const name = local.length === english.length ? local[i] : title;
    return { name, english: title, href: `${p.href}#${slug(title)}`, group: `${p.group.split(' › ')[0]} › ${p.name} › ${name}`, section: true };
  });
});

const MAX = 8;
const MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

/**
 * Pages matching `query`: names that start with it first, then names that contain it, then a component known by it
 * (its keywords: "toast" finds ToastHost, "popup" every part that opens over the page), then hints that contain it.
 * A page found by another name carries it as `called`, so the list can say which.
 */
export function searchPages(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const score = (p) => {
    const name = p.name.toLowerCase();
    if (name.startsWith(q)) return 0;
    if (name.split(/[\s()]+/).some((w) => w.startsWith(q))) return 1;
    if (name.includes(q)) return 2;
    const other = matchKeyword(p.keywords, q);
    if (other) return 3 + other.rank;
    if ((p.hint || '').toLowerCase().includes(q)) return 6;
    return -1;
  };
  const all = pages(getFramework());
  // A section of a component page, after the pages themselves: its name starts with what was typed, or a word in it does.
  const part = (p) => [p.name.toLowerCase().replace(/\u0307/g, ''), p.english.toLowerCase()].reduce((best, name) => Math.min(best, name.startsWith(q) ? 7 : name.split(/[\s(),]+/).some((w) => w.startsWith(q)) ? 8 : q.length > 2 && name.includes(q) ? 9 : 99), 99);
  const found = [
    ...all.map((p) => ({ p, s: score(p) })).filter((r) => r.s >= 0),
    ...sections(all).map((p) => ({ p, s: part(p) })).filter((r) => r.s < 99),
  ];
  return found.sort((a, b) => a.s - b.s).slice(0, MAX)
    .map((r) => (r.s >= 3 && r.s < 6 ? { ...r.p, called: matchKeyword(r.p.keywords, q).keyword } : r.p));
}

/** The page name with the matched part marked. */
function Highlight({ text, query }) {
  const i = text.toLowerCase().indexOf(query.trim().toLowerCase());
  if (!query.trim() || i < 0) return text;
  const end = i + query.trim().length;
  return <>{ text.slice(0, i) }<mark>{ text.slice(i, end) }</mark>{ text.slice(end) }</>;
}

/**
 * Search every page (a WAI-ARIA combobox): type to filter, ↑ / ↓ to move,
 * Enter to open, Esc to close. ⌘K / Ctrl+K focuses it from anywhere (only the
 * header one listens: `shortcut`). No single-key shortcut such as "/": WCAG
 * 2.1.4 needs one to be possible to turn off, and a key with ⌘ / Ctrl is exempt.
 *
 * `onQuery` hears what is typed, as it is typed, and '' when it is cleared (Esc, the Clear button, or a page
 * opened from the list): the header's search filters the side menu with it, so one field does both jobs.
 */
export default function Search({ id = 'dx-search', shortcut = false, onNavigate, onQuery, className = '', inDrawer = false }) {
  const [query, setQueryOnly] = React.useState('');
  const setQuery = (next) => { setQueryOnly(next); if (onQuery) onQuery(next); };
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(0);
  const input = React.useRef(null);
  const results = React.useMemo(() => searchPages(query), [query]);
  const listId = `${id}-list`;
  const optionId = (i) => `${id}-option-${i}`;

  React.useEffect(() => {
    if (!shortcut) return undefined;
    const onKey = (e) => {
      // Only a search that is showing answers (the front page hides the header's behind its own).
      const field = input.current;
      if (!field || !field.offsetParent || getComputedStyle(field).visibility !== 'visible') return;
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey) {
        e.preventDefault();
        field.focus();
        field.select();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [shortcut]);

  const go = (page) => {
    if (!page) return;
    window.location.hash = page.href;
    setQuery('');
    setOpen(false);
    input.current.blur();
    if (onNavigate) onNavigate();
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) { setOpen(true); return; }
      if (!results.length) return;
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive((i) => (i + step + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      go(results[active] || results[0]);
    } else if (e.key === 'Escape') {
      if (open && query) setOpen(false);
      else {
        setQuery('');
        // In the phone drawer, Esc goes on to the drawer, which shuts and puts focus back on
        // its button; blurring here first would leave focus on the page's <body>.
        if (!inDrawer) input.current.blur();
      }
    }
  };

  const expanded = open && query.trim() !== '';
  return (
    <div className={ `dx-search ${className}` }>
      <svg className="dx-search-icon" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10.5 10.5 14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <input
        ref={ input }
        className="dx-search-input"
        type="text"
        role="combobox"
        aria-label={ t('Search the docs') }
        aria-autocomplete="list"
        aria-expanded={ expanded }
        aria-controls={ listId }
        aria-activedescendant={ expanded && results[active] ? optionId(active) : undefined }
        placeholder={ t('Search components, themes, guides') }
        autoComplete="off"
        spellCheck="false"
        value={ query }
        onChange={ (e) => { setQuery(e.target.value); setActive(0); setOpen(true); } }
        onFocus={ () => setOpen(true) }
        onBlur={ () => setOpen(false) }
        onKeyDown={ onKeyDown }
      />
      { shortcut && !query && <Kbd className="dx-search-kbd" keys={ [MAC ? '⌘' : 'Ctrl', 'K'] } aria-hidden="true" /> }
      { query ? (
        // mousedown keeps the field's focus, so the list does not flicker shut; the click clears and stays in the field.
        <button type="button" className="dx-search-clear" aria-label={ t('Clear search') } onMouseDown={ (e) => e.preventDefault() } onClick={ () => { setQuery(''); setActive(0); input.current.focus(); } }>
          <Icon name="close" />
        </button>
      ) : null }
      <ul id={ listId } className="dx-search-list" role="listbox" aria-label={ t('Pages') } hidden={ !expanded }>
        { results.map((page, i) => (
          <li
            key={ page.href }
            id={ optionId(i) }
            role="option"
            aria-selected={ i === active }
            className="dx-search-option"
            // mousedown, not click: it runs before the input's blur closes the list.
            onMouseDown={ (e) => { e.preventDefault(); go(page); } }
            onMouseMove={ () => setActive(i) }
          >
            <span className="dx-search-name">
              <Highlight text={ page.name } query={ query } />
              { page.called ? <span className="dx-search-called"> also called: <Highlight text={ page.called } query={ query } /></span> : null }
            </span>
            <span className="dx-search-group">{ page.group }</span>
          </li>
        )) }
        { !results.length && <li className="dx-search-empty" role="presentation">Nothing matches “{ query.trim() }”.</li> }
      </ul>
    </div>
  );
}
