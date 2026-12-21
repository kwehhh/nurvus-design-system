#!/usr/bin/env node
// nurvus-vendor: copies the Respawn (plain DOM) parts a page uses out of @nurvus/ui's dist/browser/, for a site with no
// build step that serves its files as they are (johnyagiz.dev; John, 20 Dec 2026, picked "NURVUS ships browser-ready
// pieces"). Node's own modules only: nothing to install but @nurvus/ui.
//
//   npx -p @nurvus/ui nurvus-vendor --parts Button,Tag,Progress --theme tokyo-neon --out js/nurvus
//
// Writes into --out:
//   nurvus.js         the page's one import: export { default as Button } from './respawn/Button.js', … for each part
//   respawn/…, lib/…  the scripts those parts need, as dist/browser has them (minified ES modules, relative imports)
//   nurvus.css        the base (primitives, type roles, Apollo White) and the parts' styles, in nurvus.css's order
//   themes/<id>.css   each --theme
//   VERSION           the package version, what was asked for, and every file written (a second run replaces them)
// and prints the tags for the page's <head>, a <link rel="modulepreload"> per script so the browser fetches them all at
// once instead of one import at a time.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const pkgRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const HELP = `nurvus-vendor: copy the Respawn parts a page uses (from @nurvus/ui dist/browser) into a folder of your site.

  nurvus-vendor --parts Button,Tag,Progress --theme tokyo-neon --out js/nurvus [--base /js/nurvus/] [--theme-api]

  --parts      the parts, as @nurvus/ui/respawn names them (comma separated). --list shows them all.
  --theme      the themes besides Apollo White (always in nurvus.css), comma separated; "all" for themes/all.css.
  --out        the folder to write: empty, or one nurvus-vendor wrote (its files are replaced).
  --base       the address the folder is served at, for the printed tags (default: ./<folder name>/).
  --theme-api  also setTheme, initTheme, currentTheme… from nurvus.js, and a visitor's saved theme put back on load.
  --list       print the parts and the themes, and stop.`;

function fail(message) { console.error(`nurvus-vendor: ${message}`); process.exit(1); }

const args = process.argv.slice(2);
const opts = {};
for (let i = 0; i < args.length; i += 1) {
  const a = args[i];
  if (a === '--help' || a === '-h') { console.log(HELP); process.exit(0); }
  if (a === '--theme-api' || a === '--list') { opts[a.slice(2)] = true; continue; }
  const m = a.match(/^--(parts|theme|out|base)(?:=(.*))?$/);
  if (!m) fail(`unknown argument "${a}"\n\n${HELP}`);
  const value = m[2] !== undefined ? m[2] : args[++i];
  if (value === undefined || value.startsWith('--')) fail(`--${m[1]} needs a value`);
  opts[m[1]] = value;
}

const browser = path.join(pkgRoot, 'dist/browser');
const manifestFile = path.join(browser, 'manifest.json');
if (!fs.existsSync(manifestFile)) fail(`${manifestFile} is missing: in a NURVUS checkout, run npm run build first`);
const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
const version = JSON.parse(fs.readFileSync(path.join(pkgRoot, 'package.json'), 'utf8')).version;
const themeIds = manifest.themes.map((t) => path.basename(t, '.css'));
if (opts.list) {
  console.log(`@nurvus/ui ${version}\nparts: ${Object.keys(manifest.parts).join(', ')}\nthemes: ${themeIds.join(', ')}`);
  process.exit(0);
}
if (!opts.parts) fail(`--parts is needed\n\n${HELP}`);
if (!opts.out) fail(`--out is needed\n\n${HELP}`);

const list = (s) => (s || '').split(',').map((x) => x.trim()).filter(Boolean);
const parts = [...new Set(list(opts.parts))];
const unknown = parts.filter((p) => !manifest.parts[p]);
if (unknown.length) {
  const near = (u) => Object.keys(manifest.parts).find((p) => p.toLowerCase() === u.toLowerCase());
  fail(`unknown part${unknown.length > 1 ? 's' : ''}: ${unknown.map((u) => (near(u) ? `${u} (did you mean ${near(u)}?)` : u)).join(', ')}. The parts: ${Object.keys(manifest.parts).join(', ')}`);
}
const themes = [...new Set(list(opts.theme))];
const badTheme = themes.filter((t) => !themeIds.includes(t));
if (badTheme.length) fail(`unknown theme: ${badTheme.join(', ')}. The themes: ${themeIds.join(', ')}`);

// What to copy: each part's scripts (and the theme API's), the union, in the order asked.
const modules = parts.map((p) => manifest.parts[p]);
if (opts['theme-api']) {
  if (!manifest.theme) fail('this build has no theme API in its manifest');
  modules.push(manifest.theme);
}
const scripts = [...new Set(modules.flatMap((m) => m.js))];
const order = (manifest.cascade || []);
const css = [...manifest.base.css, ...[...new Set(parts.flatMap((p) => manifest.parts[p].css))].sort((a, b) => order.indexOf(a) - order.indexOf(b))];

// The folder: new, empty, or one we wrote before (then our files go, and the folders they leave empty).
const out = path.resolve(opts.out);
const versionFile = path.join(out, 'VERSION');
if (fs.existsSync(out)) {
  if (!fs.statSync(out).isDirectory()) fail(`${out} is not a folder`);
  const theirs = fs.readdirSync(out);
  if (theirs.length && !fs.existsSync(versionFile)) fail(`${out} has files nurvus-vendor didn't write: pick an empty folder, or a new one`);
  if (theirs.length) {
    const before = fs.readFileSync(versionFile, 'utf8');
    if (!/^@nurvus\/ui@/.test(before)) fail(`${versionFile} isn't one nurvus-vendor wrote: pick an empty folder, or a new one`);
    const files = before.split('\n').slice(before.split('\n').indexOf('files:') + 1).filter(Boolean);
    const dirs = new Set();
    for (const f of files) {
      const abs = path.join(out, f);
      if (!abs.startsWith(out + path.sep)) continue; // only inside the folder
      fs.rmSync(abs, { force: true });
      for (let d = path.dirname(abs); d.startsWith(out + path.sep); d = path.dirname(d)) dirs.add(d);
    }
    [...dirs].sort((a, b) => b.length - a.length).forEach((d) => { try { fs.rmdirSync(d); } catch (e) { /* not empty */ } });
  }
}

const written = [];
const write = (rel, data) => { const abs = path.join(out, rel); fs.mkdirSync(path.dirname(abs), { recursive: true }); fs.writeFileSync(abs, data); written.push(rel); };
const read = (rel) => fs.readFileSync(path.join(browser, rel));

const about = `@nurvus/ui ${version}: ${parts.join(', ')}${opts['theme-api'] ? ', the theme API' : ''}. Made by nurvus-vendor; run it again rather than edit.`;
const lines = modules.map((m) => `export { ${m.exports.join(', ')} } from './${m.entry}';`);
write('nurvus.js', `// ${about}\n// Import from this file only, at one address: a second copy of NURVUS (respawn.js too, or these files at another\n// address) counts field ids on its own, and ids collide.\n${lines.join('\n')}\n`);
for (const s of scripts) write(s, read(s));
write('nurvus.css', `/* ${about} */\n${css.map((c) => read(c).toString().trim()).join('\n')}\n`);
for (const t of themes) write(`themes/${t}.css`, read(`themes/${t}.css`));
const command = `nurvus-vendor --parts ${parts.join(',')}${themes.length ? ` --theme ${themes.join(',')}` : ''}${opts['theme-api'] ? ' --theme-api' : ''} --out ${opts.out}`;
const files = [...written, 'VERSION'];
fs.writeFileSync(versionFile, `@nurvus/ui@${version}\nparts: ${parts.join(', ')}\nthemes: ${themes.length ? themes.join(', ') : 'none (Apollo White is in nurvus.css)'}\ntheme API: ${opts['theme-api'] ? 'yes' : 'no'}\nmade by: ${command}\nfiles:\n${files.join('\n')}\n`);

const base = (opts.base || `./${path.basename(out)}/`).replace(/\/?$/, '/');
const size = (rel) => fs.statSync(path.join(out, rel)).size;
const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
const jsBytes = ['nurvus.js', ...scripts].reduce((n, f) => n + size(f), 0);
const cssBytes = size('nurvus.css') + themes.reduce((n, t) => n + size(`themes/${t}.css`), 0);
const named = modules.flatMap((m) => m.exports.map((e) => e.split(' as ').pop()));
console.log(`@nurvus/ui ${version} → ${out}
${parts.length} part${parts.length === 1 ? '' : 's'} (${parts.join(', ')})${opts['theme-api'] ? ' + the theme API' : ''}; ${files.length} files: ${1 + scripts.length} scripts ${kb(jsBytes)}, CSS ${kb(cssBytes)} (before gzip)

In the page's <head>:
  <link rel="stylesheet" href="${base}nurvus.css">
${themes.map((t) => `  <link rel="stylesheet" href="${base}themes/${t}.css">\n`).join('')}${['nurvus.js', ...scripts].map((s) => `  <link rel="modulepreload" href="${base}${s}">`).join('\n')}

Then, in a module script:
  <script type="module">
    import { ${named.join(', ')} } from '${base}nurvus.js';
  </script>`);
