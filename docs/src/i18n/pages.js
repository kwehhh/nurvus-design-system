import { DEFAULT, getLang } from './index';

/**
 * A page's own text in another language (pages/<Name>.json), section by section. Each entry keeps the English it was
 * translated from (`en`): a section is shown translated only while its English is still word for word that text. The
 * day the English changes, that one section goes back to English by itself, so a translation can fall behind but can
 * never say something the page no longer says. Code examples are never part of a translation: they are the English
 * page's own, shown under whichever words.
 *
 * Drafts: written by machine, each waits for a read by someone who speaks the language.
 */
const files = import.meta.glob('./pages/*.json', { eager: true });
const PAGES = Object.fromEntries(Object.entries(files).map(([file, mod]) => [file.replace(/^.*\/|\.json$/g, ''), mod.default || mod]));

const same = (a, b) => String(a || '').replace(/\s+/g, ' ').trim() === String(b || '').replace(/\s+/g, ' ').trim();

// A translated section title -> its English one: a section keeps its English address (#/ja/Components/Tag#code-words)
// in every language, so one link works in all of them (PageAnchor asks englishTitle()).
const english = new Map();
export const englishTitle = (label) => english.get(label) || label;
/** Says that a heading shown as `label` is `title` in English (a hand-written page's headings: T.jsx). */
export const nameEnglish = (label, title) => { english.set(label, title); };

/**
 * A component's description as [opening line, the rest] in the language in use, or null (not translated, or stale).
 * `mdLede` is the .md's own opening line, where it has one: the page shows it in place of the description's first
 * sentence, so the translation's opening line is of it, and is current only while it too is unchanged.
 */
export function localDescription(name, description, mdLede) {
  const lang = getLang(); const entry = PAGES[name] && PAGES[name].description;
  if (lang === DEFAULT || !entry || !entry[lang] || !same(entry.en, description) || !same(entry.enLede, mdLede)) return null;
  return [entry[lang].lede, entry[lang].rest || ''];
}

/**
 * A component's .md in the language in use: each `### Title` and the words under it swapped for their translation where
 * there is one and it is current; everything else (the code, sections not translated yet) as it is.
 */
export function localMarkdown(name, markdown) {
  const lang = getLang(); const sections = PAGES[name] && PAGES[name].sections;
  if (lang === DEFAULT || !sections) return markdown;
  // Code fences are kept whole; only the prose between them is looked at.
  return markdown.split(/(^```[\s\S]*?^```[ \t]*$)/m).map((piece, i) => {
    if (i % 2) return piece;
    return piece.split(/^(?=### )/m).map((block) => {
      const m = /^### (.+)\n?([\s\S]*)$/.exec(block);
      if (!m) return block;
      const [, title, body] = m; const entry = sections[title.trim()];
      if (!entry || !entry[lang] || !same(entry.en, body)) return block;
      english.set(entry[lang].title, title.trim());
      return `### ${entry[lang].title}\n${entry[lang].text}\n${/\n\s*$/.test(body) ? '' : ''}`;
    }).join('');
  }).join('');
}
