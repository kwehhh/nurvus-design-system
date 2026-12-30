// Which words of the docs' hand-written pages (docs/src/i18n/text/<File>.json, read by <T> and tx()) have fallen
// behind. A passage's key is its English: change the English and the old entry is left behind, the passage shows in
// English, and nothing says so. This opens every hand-written page of a running docs dev server (`npm run docs`),
// reads the keys each page asked for (window.__nvText, kept in development only) and lists:
//   - asked but not translated: a passage with no entry, or an entry missing one of the five languages
//   - orphans: entries no visited page asked for (possibly stale: some passages are only asked for after a press)
// Usage: node tools/i18n-text-check.mjs [url] [--strict] [--full]
//        url: the dev server (default http://127.0.0.1:6081/, or NURVUS_DOCS_URL)
//        --strict: exit 1 when anything is asked but not translated (otherwise exit 0 always, as i18n-check does)
//        --full: do not shorten the keys listed
// Playwright is not a dependency here: the repo's own is used when there is one, else PLAYWRIGHT_PATH, else a copy
// in a sibling repo.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const textDir = path.join(root, 'docs/src/i18n/text');
const componentsDir = path.join(root, 'src/components');
const LANGS = ['ja', 'tr', 'ru', 'zh', 'pt'];
const PLAYWRIGHT_FALLBACK = '/Users/jcage/Documents/git/imageslicer/node_modules/playwright';
const args = process.argv.slice(2);
const strict = args.includes('--strict'); const full = args.includes('--full');
const base = (args.find((a) => /^https?:/.test(a)) || process.env.NURVUS_DOCS_URL || 'http://127.0.0.1:6081/').replace(/#.*$/, '').replace(/\/?$/, '/');
const short = (key) => (full || key.length <= 90 ? key : `${key.slice(0, 89)}…`);

async function loadPlaywright() {
  try { const m = await import('playwright'); return m.chromium ? m : m.default; } catch (e) { /* not installed here */ }
  const require = createRequire(import.meta.url);
  for (const p of [process.env.PLAYWRIGHT_PATH, PLAYWRIGHT_FALLBACK].filter(Boolean)) { try { return require(p); } catch (e) { /* next */ } }
  return null;
}

// The files, in the order T.jsx's glob reads them: a passage its own page's file lacks is found in the first file with it.
const files = fs.readdirSync(textDir).filter((f) => f.endsWith('.json')).sort().map((name) => {
  const { '@page': page, ...rows } = JSON.parse(fs.readFileSync(path.join(textDir, name), 'utf8'));
  return { name, pages: [].concat(page === undefined ? [] : page), rows };
});
const BY_PAGE = {}; const ALL = {};
files.forEach((file) => {
  file.pages.forEach((p) => { BY_PAGE[p.toLowerCase()] = file; });
  Object.keys(file.rows).forEach((k) => { if (!(k in ALL)) ALL[k] = file; });
});
/** The file a route's passage is read from, as T.jsx's rowOf does it; undefined when no file has it. */
const fileFor = (route, key) => {
  const page = route.split('/').slice(0, 2).join('/').toLowerCase();
  const own = BY_PAGE[page] || BY_PAGE[`${page.split('/')[0]}/*`];
  return own && own.rows[key] ? own : ALL[key];
};

// "Respawn/*" is one file for a page per component: three of them stand for the rest.
const componentNames = fs.existsSync(componentsDir) ? fs.readdirSync(componentsDir).filter((n) => fs.existsSync(path.join(componentsDir, n, `${n}.md`))).sort() : [];
const sample = [...['Button', 'Calendar', 'Tag'].filter((n) => componentNames.includes(n)), ...componentNames].slice(0, 3);
const routes = [...new Set(['', ...files.flatMap((f) => f.pages.flatMap((p) => (p.endsWith('/*') ? sample.map((n) => `${p.slice(0, -1)}${n}`) : [p])))])];
const urlOf = (route) => `${base}#/${route.split('/').filter(Boolean).map(encodeURIComponent).join('/')}`;
const nameOf = (route) => route || '(home)';

try { const res = await fetch(base); if (!res.ok) throw new Error(`HTTP ${res.status}`); } catch (e) {
  console.error(`The docs dev server is not reachable at ${base} (${e.message}).\nStart it with "npm run docs", or pass its address: node tools/i18n-text-check.mjs http://127.0.0.1:6080/`);
  process.exit(2);
}
const playwright = await loadPlaywright();
if (!playwright) {
  console.error(`Playwright was not found: not in this repo's node_modules, and not at ${process.env.PLAYWRIGHT_PATH || PLAYWRIGHT_FALLBACK}.\nInstall it (npm i --no-save playwright) or set PLAYWRIGHT_PATH to a copy's folder.`);
  process.exit(2);
}

/** The keys one route asks for: a fresh page each time (the list is the window's, and is never emptied). */
async function keysOf(context, route) {
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).split('\n')[0].slice(0, 160)));
  try {
    await page.goto(urlOf(route), { waitUntil: 'load', timeout: 45000 });
    const size = () => page.evaluate(() => (window.__nvText ? window.__nvText.size : -1));
    // Settled: the list has stopped growing for a second (lazy pages draw late).
    const settle = async (max) => { let last = -2; let still = 0; for (let waited = 0; waited < max && still < 4; waited += 250) { await page.waitForTimeout(250); const n = await size(); still = n === last && n > 0 ? still + 1 : 0; last = n; } };
    await settle(20000);
    // Down the page once, a screen at a time: some parts are drawn when they come into view.
    await page.evaluate(async () => {
      const boxes = [document.scrollingElement, ...document.querySelectorAll('*')].filter((el) => el && el.scrollHeight > el.clientHeight + 200 && /auto|scroll/.test(el === document.scrollingElement ? 'auto' : getComputedStyle(el).overflowY));
      for (const el of boxes) { for (let y = 0, turns = 0; y < el.scrollHeight && turns < 80; y += Math.max(300, el.clientHeight * 0.8), turns += 1) { el.scrollTop = y; await new Promise((r) => setTimeout(r, 60)); } el.scrollTop = el.scrollHeight; }
    });
    await settle(8000);
    const keys = await page.evaluate(() => (window.__nvText ? [...window.__nvText] : null));
    return { keys, errors };
  } catch (e) { return { keys: null, errors: [...errors, String(e).split('\n')[0].slice(0, 160)] }; } finally { await page.close(); }
}

const browser = await playwright.chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const asked = {}; const problems = [];
const queue = [...routes];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let route = queue.shift(); route !== undefined; route = queue.shift()) {
    const { keys, errors } = await keysOf(context, route);
    if (keys === null) problems.push(`${nameOf(route)}: no list of passages (window.__nvText): is this a dev server (not a build)? ${errors.join('; ')}`);
    else if (errors.length) problems.push(`${nameOf(route)}: page error: ${errors[0]}`);
    asked[route] = keys || [];
  }
}));
await browser.close();

const used = new Map(files.map((f) => [f.name, new Set()]));
const untranslated = {}; const count = Object.fromEntries(LANGS.map((l) => [l, { translated: 0, missing: 0 }]));
let passages = 0;
routes.forEach((route) => asked[route].forEach((key) => {
  passages += 1;
  const file = fileFor(route, key); const row = file && file.rows[key];
  if (file) used.get(file.name).add(key);
  const lacks = LANGS.filter((l) => !(row && typeof row[l] === 'string' && row[l].trim()));
  LANGS.forEach((l) => { count[l][lacks.includes(l) ? 'missing' : 'translated'] += 1; });
  if (lacks.length) (untranslated[route] = untranslated[route] || []).push(`${short(key)}${lacks.length < LANGS.length ? `  (no ${lacks.join(', ')})` : ''}`);
}));
const orphans = files.map((f) => [f, Object.keys(f.rows).filter((k) => !used.get(f.name).has(k))]).filter(([, keys]) => keys.length);
const total = (lists) => lists.reduce((n, list) => n + list.length, 0);
const nUntranslated = total(Object.values(untranslated)); const nOrphans = total(orphans.map(([, keys]) => keys));

console.log(`Hand-written page text, ${routes.length} pages opened at ${base} (${files.length} files, ${total(files.map((f) => Object.keys(f.rows)))} entries):`);
LANGS.forEach((l) => console.log(`  ${l}: ${count[l].translated} passages translated, ${count[l].missing} not translated (shown in English)`));
console.log(`  ${passages} passages asked for; ${nUntranslated} asked but not translated; ${nOrphans} entries no page asked for`);
if (problems.length) { console.log('\nPages that did not read cleanly:'); problems.forEach((p) => console.log(`  ${p}`)); }
if (nUntranslated) {
  console.log('\nAsked but not translated (shown in English; some are measured-number lines left in English on purpose):');
  routes.filter((r) => untranslated[r]).forEach((r) => { console.log(`  ${nameOf(r)} (${untranslated[r].length})`); untranslated[r].forEach((k) => console.log(`    ${k}`)); });
}
if (nOrphans) {
  console.log('\nOrphans, possibly stale (no visited page asked for them: the English may have changed, or the passage only\nshows after a press, in a failing state, or on a page not opened here):');
  orphans.forEach(([f, keys]) => { console.log(`  ${f.name} (${keys.length} of ${Object.keys(f.rows).length})${f.pages.some((p) => p.endsWith('/*')) ? `  [opened: ${sample.join(', ')}]` : ''}`); keys.forEach((k) => console.log(`    ${short(k)}`)); });
}
process.exit(strict && nUntranslated ? 1 : 0);
