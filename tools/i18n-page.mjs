// A component page's English text, section by section, as the docs' translations key it; and the way a translation
// is put into docs/src/i18n/pages/<Name>.json with the English it was made from.
// Usage: node tools/i18n-page.mjs Select                 (prints { description, sections: { title: english } })
//   A page whose .md has its own opening line prints it as `lede`: the page shows it in place of the description's first
//   sentence, so the translation's `lede` is of that line and its `rest` of the description after its first sentence.
//        node tools/i18n-page.mjs Select words.json      (words.json: { ja: { description: { lede, rest }, sections: { title: { title, text } } }, … })
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [name, wordsFile] = process.argv.slice(2);
const dir = path.join(root, 'src/components', name);
const flat = (s) => String(s || '').replace(/\s+/g, ' ').trim();

const sections = {};
const mdLede = (/^<!-- lede: (.+?) -->[ \t]*$/m.exec(fs.readFileSync(path.join(dir, `${name}.md`), 'utf8')) || [])[1] || '';
fs.readFileSync(path.join(dir, `${name}.md`), 'utf8').replace(/^<!-- lede: .+? -->[ \t]*\n?/m, '').replace(/^<!-- tagline: .+? -->[ \t]*\n?/m, '').split(/(^```[\s\S]*?^```[ \t]*$)/m).forEach((piece, i) => {
  if (i % 2) return;
  piece.split(/^(?=### )/m).forEach((block) => { const m = /^### (.+)\n?([\s\S]*)$/.exec(block); if (m) sections[m[1].trim()] = m[2].trim(); });
});
const source = ['tsx', 'jsx'].map((x) => path.join(dir, `${name}.${x}`)).find((f) => fs.existsSync(f));
const doc = new RegExp(`/\\*\\*((?:(?!\\*/)[\\s\\S])*)\\*/\\s*(?:export default function ${name}\\b|(?:export )?(?:const|function) ${name}\\b)`).exec(fs.readFileSync(source, 'utf8'));
// Its own lines are kept (a list, a second paragraph): a translation keeps them too, so it is laid out the same.
const description = doc ? doc[1].split('\n').map((l) => l.replace(/^\s*\* ?/, '')).join('\n').replace(/^@\w+.*$/gm, '').trim() : '';

if (!wordsFile) { console.log(JSON.stringify({ ...(mdLede ? { lede: mdLede } : {}), description, sections }, null, 2)); process.exit(0); }

const words = JSON.parse(fs.readFileSync(wordsFile, 'utf8'));
const file = path.join(root, 'docs/src/i18n/pages', `${name}.json`);
const page = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
page.description = { ...(page.description || {}), en: description };
if (mdLede) page.description.enLede = mdLede; else delete page.description.enLede;
page.sections = page.sections || {};
Object.keys(words).forEach((lang) => {
  if (words[lang].description) page.description[lang] = words[lang].description;
  Object.entries(words[lang].sections || {}).forEach(([title, entry]) => {
    if (!(title in sections)) throw new Error(`${name} has no section "${title}"`);
    // Inline code must come through untouched: the same `…` pieces, in any order.
    const ticks = (s) => (s.match(/`[^`]+`/g) || []).sort().join(' ');
    if (ticks(entry.text) !== ticks(sections[title])) console.warn(`  ${name} › ${title} (${lang}): its code words differ from the English`);
    page.sections[title] = { ...(page.sections[title] || {}), en: sections[title], [lang]: entry };
  });
});
fs.writeFileSync(file, `${JSON.stringify(page, null, 2)}\n`);
console.log(`${name}: written (${Object.keys(words).join(', ')})`);
