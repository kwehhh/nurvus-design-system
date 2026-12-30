// Which of the docs' translated page text is current, stale or missing (docs/src/i18n/pages/<Name>.json).
// A section is shown translated only while the English it was made from (`en`) is still the page's text; this lists
// the ones that have fallen back to English, and what has no translation yet, so they can be translated again.
// Usage: node tools/i18n-check.mjs            (a summary and every stale section)
//        node tools/i18n-check.mjs --missing  (also every page and section with no translation)
// Exit 0 always: a stale section is shown in English, which is correct, only not translated.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pagesDir = path.join(root, 'docs/src/i18n/pages');
const componentsDir = path.join(root, 'src/components');
const LANGS = ['ja', 'tr', 'ru', 'zh', 'pt'];
const same = (a, b) => String(a || '').replace(/\s+/g, ' ').trim() === String(b || '').replace(/\s+/g, ' ').trim();

/** A component's .md as { title: the words under it } (code left out), as the docs split it. */
function sectionsOf(markdown) {
  const out = {};
  markdown.replace(/^<!-- lede: .+? -->[ \t]*\n?/m, '').replace(/^<!-- tagline: .+? -->[ \t]*\n?/m, '').split(/(^```[\s\S]*?^```[ \t]*$)/m).forEach((piece, i) => {
    if (i % 2) return;
    piece.split(/^(?=### )/m).forEach((block) => { const m = /^### (.+)\n?([\s\S]*)$/.exec(block); if (m) out[m[1].trim()] = m[2]; });
  });
  return out;
}

/** The docblock over `export default function Name`, as the docs show it (JSDoc tags left out). */
function descriptionOf(name) {
  const file = ['tsx', 'jsx'].map((x) => path.join(componentsDir, name, `${name}.${x}`)).find((f) => fs.existsSync(f));
  if (!file) return '';
  const m = new RegExp(`/\\*\\*((?:(?!\\*/)[\\s\\S])*)\\*/\\s*(?:export default function ${name}\\b|(?:export )?(?:const|function) ${name}\\b)`).exec(fs.readFileSync(file, 'utf8'));
  return m ? m[1].split('\n').map((l) => l.replace(/^\s*\* ?/, '')).join('\n').replace(/^@\w+.*$/gm, '').trim() : '';
}

const names = fs.readdirSync(componentsDir).filter((n) => fs.existsSync(path.join(componentsDir, n, `${n}.md`))).sort();
const count = Object.fromEntries(LANGS.map((l) => [l, { current: 0, stale: 0, missing: 0 }]));
const stale = []; const missing = [];
names.forEach((name) => {
  const file = path.join(pagesDir, `${name}.json`);
  const page = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  const english = { ...sectionsOf(fs.readFileSync(path.join(componentsDir, name, `${name}.md`), 'utf8')) };
  const md = fs.readFileSync(path.join(componentsDir, name, `${name}.md`), 'utf8');
  const mdLede = (/^<!-- lede: (.+?) -->[ \t]*$/m.exec(md) || [])[1] || '';
  // The opening is current while both the description and the .md's own opening line (if any) are unchanged.
  const opening = page.description && same(page.description.enLede, mdLede) ? page.description : page.description && { ...page.description, en: '\u0000' };
  const rows = [['(opening)', descriptionOf(name), opening], ...Object.keys(english).map((t) => [t, english[t], page.sections && page.sections[t]])];
  rows.forEach(([title, en, entry]) => LANGS.forEach((lang) => {
    if (!entry || !entry[lang]) { count[lang].missing += 1; missing.push(`${name} › ${title} (${lang})`); return; }
    if (same(entry.en, en)) count[lang].current += 1; else { count[lang].stale += 1; stale.push(`${name} › ${title} (${lang})`); }
  }));
});
console.log(`Page text, ${names.length} component pages:`);
LANGS.forEach((l) => console.log(`  ${l}: ${count[l].current} sections current, ${count[l].stale} stale (shown in English), ${count[l].missing} not translated`));
if (stale.length) { console.log('\nStale (the English changed since the translation):'); stale.forEach((s) => console.log(`  ${s}`)); }
if (process.argv.includes('--missing')) { console.log('\nNot translated:'); missing.forEach((s) => console.log(`  ${s}`)); }
