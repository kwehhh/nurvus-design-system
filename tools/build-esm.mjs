// dist/esm/: the React package as ES modules, one file per source file, each part with its own CSS beside it, so an
// app's bundler (Vite, webpack 5, Rollup, esbuild) keeps only the parts the app imports (tree shaking). John, 17 Dec
// 2026: "can we update nurvus bundles to have a mode to only provide things that we use... lets build this".
//
// package.json points bundlers here ("exports" → "import"); Node and test runners keep dist/index.js ("node"), because
// these files import their CSS (`import './Button.css'`), which only a bundler can load. Files end in .js, not .mjs:
// webpack 5 reads .mjs strictly and then refuses `import { useState } from 'react'` (React is CommonJS).
//
// Walks the imports from src/index.ts. Per file: TypeScript and JSX compiled by Babel (the presets the UMD build uses,
// for the browsers Vite builds for by default), then every relative import made exact: './Icon' → './Icon/Icon.js', './x.scss' →
// './x.css' (compiled by Sass, nothing shared repeated: the partials hold only variables), './x.json' → './x.json.js'
// (any bundler reads it). `react`, `react-dom` and `classnames` stay imports: the app has them once.
//
// Respawn in pieces (phase 2 of the load-in-pieces plan; John picked "NURVUS ships browser-ready pieces", 20 Dec 2026,
// for johnyagiz.dev, a static site with no build step). Two more outputs from src/respawn/index.ts:
//   dist/esm/respawn/  the same tree as above (the code React and Respawn share is one file), for bundler apps:
//                      "exports" → "./respawn" → "import".
//   dist/browser/      the same tree again, for a page with no bundler: no CSS imports (the page links the CSS), the
//                      one dependency, classnames, as a file of its own (lib/classnames.js, its MIT notice kept),
//                      every import a relative path ending in .js, minified (Terser) with the comments taken out.
//                      Beside it the CSS, one file per stylesheet, the base (styles/theme.css: the primitives, the type
//                      roles and Apollo White), themes/*.css, and manifest.json: per part, the scripts it needs (for
//                      <link rel="modulepreload">) and its CSS files in src/css.ts's order, so a page that links only
//                      some of them keeps nurvus.css's cascade. tools/vendor-respawn.mjs copies a page's parts from it.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import babel from '@babel/core';
import * as sass from 'sass';
import { minify } from 'terser';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');
const EXTERNAL = new Set(['react', 'react-dom', 'classnames']);
const CODE = ['.ts', '.tsx', '.js', '.jsx'];
const posix = (p) => p.split(path.sep).join('/');
const write = (file, text) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); };
const relative = (from, to) => { const r = posix(path.relative(path.dirname(from), to)); return r.startsWith('.') ? r : `./${r}`; };

// A relative import, as a source file: './Icon' is './Icon.tsx' or './Icon/index.ts'.
function find(spec, from) {
  const base = path.resolve(path.dirname(from), spec);
  for (const c of [base, ...CODE.map((e) => base + e), ...CODE.map((e) => path.join(base, 'index' + e))]) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  }
  throw new Error(`${path.relative(root, from)}: can't find "${spec}"`);
}

// dist/browser is minified, every comment out (classnames' MIT notice is put back on its file).
const TERSER = { module: true, ecma: 2020, format: { comments: false } };

const presets = [
  // Vite's own default build target: an app's bundler compiles further down if it targets older browsers. Every one of
  // these browsers loads ES modules, so dist/browser uses the same.
  ['@babel/preset-env', { modules: false, bugfixes: true, targets: { chrome: '87', edge: '88', firefox: '78', safari: '14' } }],
  ['@babel/preset-react', { useSpread: true }],
  '@babel/preset-typescript',
];
// The language once per source file (types gone, so type-only imports are gone too); each output then makes the imports exact.
const plain = new Map();
const language = (file) => {
  if (!plain.has(file)) plain.set(file, babel.transformSync(fs.readFileSync(file, 'utf8'), { filename: file, babelrc: false, configFile: false, presets, plugins: ['@babel/plugin-proposal-class-properties'] }).code);
  return plain.get(file);
};
const sassCss = new Map();
const compileCss = (file) => {
  if (!sassCss.has(file)) {
    // Sass: each file on its own; the old @import of the variable partials is what the UMD build compiles too.
    sassCss.set(file, file.endsWith('.scss')
      ? sass.compile(file, { style: 'compressed', silenceDeprecations: ['import', 'global-builtin', 'mixed-decls'], logger: sass.Logger.silent }).css
      : fs.readFileSync(file, 'utf8'));
  }
  return sassCss.get(file);
};

/**
 * Writes every module `entries` reach into `out`, one .js per source file, each import made exact. Returns the graph,
 * by path inside `out`: what each module imports (scripts, and CSS in import order), plus each entry's re-exports.
 * `lib` (dist/browser): the bare imports allowed, each rewritten to a file of ours, and the CSS imports dropped.
 */
async function emit(entries, { out, external, lib = null, minified = false }) {
  const target = (file, ext) => path.join(out, path.relative(src, file)).replace(/\.[^.\/]+$/, ext);
  const key = (file) => posix(path.relative(out, file));
  const graph = new Map();
  const exportsOf = new Map();
  const styles = new Set();
  const data = new Set();
  const externals = new Set();
  const queue = [...entries];
  const seen = new Set();
  while (queue.length) {
    const file = queue.shift();
    if (seen.has(file)) continue;
    seen.add(file);
    const out1 = target(file, '.js');
    const node = { js: [], css: [] };
    graph.set(key(out1), node);
    const reexports = [];
    const js = (k) => node.js.push(k);
    const css = (k) => node.css.push(k);
    const map = (spec) => {
      if (!spec.startsWith('.')) {
        const name = spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0];
        if (!external.has(name)) throw new Error(`${path.relative(root, file)}: imports "${spec}", ${lib ? 'a package a page with no bundler can\'t load' : 'not a dependency of @nurvus/ui'}`);
        externals.add(name);
        if (!lib) return spec;
        js(lib[name]);
        return relative(out1, path.join(out, lib[name]));
      }
      const abs = path.resolve(path.dirname(file), spec);
      if (/\.s?css$/.test(spec)) { styles.add(abs); css(key(target(abs, '.css'))); return spec.replace(/\.scss$/, '.css'); }
      if (spec.endsWith('.json')) { data.add(abs); js(key(path.join(out, path.relative(src, abs)) + '.js')); return `${spec}.js`; }
      const dep = find(spec, file);
      queue.push(dep);
      js(key(target(dep, '.js')));
      return relative(out1, target(dep, '.js'));
    };
    // Babel plugin: every import, export-from and import() made exact, and what it reaches queued. Without a bundler a
    // stylesheet can't be imported: the line goes (its file is still recorded, for the manifest).
    const exact = () => ({
      visitor: {
        'ImportDeclaration|ExportNamedDeclaration|ExportAllDeclaration'(p) {
          const source = p.node.source;
          if (!source) return;
          const from = source.value;
          source.value = map(from);
          if (p.node.type === 'ExportNamedDeclaration') reexports.push({ from: source.value, names: p.node.specifiers.map((s) => (s.local.name === s.exported.name ? s.local.name : `${s.local.name} as ${s.exported.name}`)) });
          if (lib && /\.s?css$/.test(from)) p.remove();
        },
        CallExpression(p) {
          const [arg] = p.node.arguments;
          if (p.node.callee.type === 'Import' && arg && arg.type === 'StringLiteral') arg.value = map(arg.value);
        },
      },
    });
    let code = babel.transformSync(language(file), { filename: file, babelrc: false, configFile: false, sourceType: 'module', plugins: [exact] }).code;
    if (minified) code = (await minify(code, TERSER)).code;
    if (entries.includes(file)) exportsOf.set(key(out1), reexports);
    write(out1, code + '\n');
  }
  for (const file of styles) write(target(file, '.css'), compileCss(file) + '\n');
  for (const file of data) {
    // Without its "about" notes: they say what the numbers are to who edits the file, and a bundler can't drop them
    // from a default export, so every app that imports a part reading the file would carry them.
    const text = `export default ${JSON.stringify(JSON.parse(fs.readFileSync(file, 'utf8')), (k, v) => (k === 'about' && typeof v === 'string' ? undefined : v), 2)};\n`;
    const name = path.join(out, path.relative(src, file)) + '.js';
    graph.set(key(name), { js: [], css: [] });
    write(name, minified ? (await minify(text, TERSER)).code + '\n' : text);
  }
  return { graph, exportsOf, modules: seen.size, styles: styles.size, stylesheets: [...styles], data: data.size, externals: [...externals] };
}

// src/css.ts's stylesheets, in its order: what dist/nurvus.css holds, and the cascade the pieces keep.
const listed = [...fs.readFileSync(path.join(src, 'css.ts'), 'utf8').matchAll(/^import '\.\/(.+)\.s?css';$/gm)].map((m) => `${m[1]}.css`);

// 1. dist/esm: React and Respawn in one tree (the code both reach is one file, so an app using both has one copy).
const esm = path.join(root, 'dist/esm');
fs.rmSync(esm, { recursive: true, force: true });
const forBundlers = await emit([path.join(src, 'index.ts'), path.join(src, 'respawn/index.ts')], { out: esm, external: EXTERNAL });
console.log(`dist/esm: ${forBundlers.modules} modules (React and Respawn), ${forBundlers.styles} CSS files, ${forBundlers.data} JSON; imports kept: ${forBundlers.externals.join(', ')}`);

// The guard: every stylesheet a part imports, React's or Respawn's, is in src/css.ts, so dist/nurvus.css styles every
// part. Calendar's and DownloadCard's were not (until 21 Dec 2026): a page that linked nurvus.css alone drew them bare,
// while respawn.js and index.js, which load each part's own stylesheet, drew them right.
const unlisted = forBundlers.stylesheets.map((f) => posix(path.relative(src, f)).replace(/\.scss$/, '.css')).filter((c) => !listed.includes(c)).sort();
if (unlisted.length) {
  throw new Error(`src/css.ts is missing ${unlisted.join(', ')}: dist/nurvus.css would draw ${unlisted.length === 1 ? 'that part' : 'those parts'} unstyled. Import ${unlisted.length === 1 ? 'it' : 'each'} in src/css.ts (as './${unlisted[0].replace(/\.css$/, '.scss')}'), after the stylesheets it builds on.`);
}

// 2. dist/browser: Respawn for a page with no bundler.
const browser = path.join(root, 'dist/browser');
fs.rmSync(browser, { recursive: true, force: true });
// classnames is CommonJS (module.exports): the same file run with a module object of its own, then exported.
const req = createRequire(path.join(root, 'package.json'));
const cnFile = req.resolve('classnames');
const cnVersion = JSON.parse(fs.readFileSync(path.join(path.dirname(cnFile), 'package.json'), 'utf8')).version;
const cnSource = fs.readFileSync(cnFile, 'utf8');
const cnNotice = (cnSource.match(/^\/\*![\s\S]*?\*\//) || [''])[0];
if (!/MIT/.test(cnNotice)) throw new Error('classnames: its MIT notice was not found at the top of its file');
const cnWrapped = (await minify(`const classNames = (function () { var module = { exports: {} }; ${cnSource.slice(cnNotice.length)}\nreturn module.exports; })();\nexport default classNames;\n`, TERSER)).code;
write(path.join(browser, 'lib/classnames.js'), `${cnNotice.replace(/^\/\*!/, `/*! classnames ${cnVersion}, as an ES module for @nurvus/ui.`)}\n${cnWrapped}\n`);
const respawnEntry = path.join(src, 'respawn/index.ts');
const noBundler = await emit([respawnEntry], { out: browser, external: new Set(['classnames']), lib: { classnames: 'lib/classnames.js' }, minified: true });
noBundler.graph.set('lib/classnames.js', { js: [], css: [] });
// The theme files, as dist/themes has them.
const themeDir = path.join(src, 'themes/css');
const themeFiles = fs.readdirSync(themeDir).filter((f) => f.endsWith('.css')).sort();
for (const f of themeFiles) write(path.join(browser, 'themes', f), fs.readFileSync(path.join(themeDir, f), 'utf8'));

// The cascade: nurvus.css's order (src/css.ts), which lists every stylesheet (the guard above).
const cascade = listed;
const byCascade = (a, b) => cascade.indexOf(a) - cascade.indexOf(b);

// What a module needs: every script it reaches, and every stylesheet they import.
const needs = (start) => {
  const js = []; const css = new Set();
  const go = (k) => {
    if (js.includes(k)) return;
    js.push(k);
    const n = noBundler.graph.get(k);
    if (!n) throw new Error(`manifest: ${k} was not built`);
    n.css.forEach((c) => css.add(c));
    n.js.forEach(go);
  };
  go(start);
  return { js, css: [...css].sort(byCascade) };
};
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const indexNode = noBundler.graph.get('respawn/index.js');
const reexports = noBundler.exportsOf.get('respawn/index.js');
const parts = {};
let theme = null;
for (const { from, names } of reexports) {
  const entry = posix(path.join('respawn', from));
  const part = names.find((n) => n.startsWith('default as '));
  if (part) parts[part.slice('default as '.length)] = { entry, exports: names, ...needs(entry) };
  else if (entry === 'theme.js') theme = { entry, exports: names, ...needs(entry) };
}
const manifest = {
  name: pkg.name,
  version: pkg.version,
  about: 'Respawn (plain DOM) in pieces, for a page with no bundler. Link base.css, then the css of the parts you use, in cascade order (nurvus-vendor joins them into one nurvus.css), and import each part from its entry; js lists what to modulepreload. The saved-theme restore comes with theme.entry. Load every piece from one place: a second copy (respawn.js too, or these files at a second address) counts field ids on its own, and ids collide.',
  base: { css: indexNode.css },
  themes: themeFiles.map((f) => `themes/${f}`),
  cascade,
  theme,
  parts,
};
write(path.join(browser, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`dist/browser: ${noBundler.modules} modules + lib/classnames.js (minified), ${noBundler.styles} CSS files + ${themeFiles.length} themes, ${noBundler.data} JSON; manifest: ${Object.keys(parts).length} parts`);
