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
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import babel from '@babel/core';
import * as sass from 'sass';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');
const out = path.join(root, 'dist/esm');
const EXTERNAL = new Set(['react', 'react-dom', 'classnames']);
const CODE = ['.ts', '.tsx', '.js', '.jsx'];

fs.rmSync(out, { recursive: true, force: true });
const target = (file, ext) => path.join(out, path.relative(src, file)).replace(/\.[^.\/]+$/, ext);
const write = (file, text) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); };
const relative = (from, to) => { const r = path.relative(path.dirname(from), to).split(path.sep).join('/'); return r.startsWith('.') ? r : `./${r}`; };

// A relative import, as a source file: './Icon' is './Icon.tsx' or './Icon/index.ts'.
function find(spec, from) {
  const base = path.resolve(path.dirname(from), spec);
  for (const c of [base, ...CODE.map((e) => base + e), ...CODE.map((e) => path.join(base, 'index' + e))]) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  }
  throw new Error(`${path.relative(root, from)}: can't find "${spec}"`);
}

const queue = [path.join(src, 'index.ts')];
const seen = new Set();
const styles = new Set();
const data = new Set();
const externals = new Set();

// Babel plugin: every import, export-from and import() made exact, and what it reaches queued.
const exact = (from) => () => ({
  visitor: {
    'ImportDeclaration|ExportNamedDeclaration|ExportAllDeclaration'(p) { if (p.node.source) p.node.source.value = map(p.node.source.value, from); },
    CallExpression(p) {
      const [arg] = p.node.arguments;
      if (p.node.callee.type === 'Import' && arg && arg.type === 'StringLiteral') arg.value = map(arg.value, from);
    },
  },
});

function map(spec, from) {
  if (!spec.startsWith('.')) {
    const name = spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0];
    if (!EXTERNAL.has(name)) throw new Error(`${path.relative(root, from)}: imports "${spec}", not a dependency of @nurvus/ui`);
    externals.add(name);
    return spec;
  }
  const abs = path.resolve(path.dirname(from), spec);
  if (/\.s?css$/.test(spec)) { styles.add(abs); return spec.replace(/\.scss$/, '.css'); }
  if (spec.endsWith('.json')) { data.add(abs); return `${spec}.js`; }
  const file = find(spec, from);
  queue.push(file);
  return relative(target(from, '.js'), target(file, '.js'));
}

const presets = [
  // Vite's own default build target: an app's bundler compiles further down if it targets older browsers.
  ['@babel/preset-env', { modules: false, bugfixes: true, targets: { chrome: '87', edge: '88', firefox: '78', safari: '14' } }],
  ['@babel/preset-react', { useSpread: true }],
  '@babel/preset-typescript',
];
while (queue.length) {
  const file = queue.shift();
  if (seen.has(file)) continue;
  seen.add(file);
  const code = fs.readFileSync(file, 'utf8');
  // First the language (types gone, so type-only imports are gone too), then the imports made exact.
  const plain = babel.transformSync(code, { filename: file, babelrc: false, configFile: false, presets, plugins: ['@babel/plugin-proposal-class-properties'] }).code;
  const done = babel.transformSync(plain, { filename: file, babelrc: false, configFile: false, sourceType: 'module', plugins: [exact(file)] }).code;
  write(target(file, '.js'), done + '\n');
}

// Sass: each file on its own; the old @import of the variable partials is what the UMD build compiles too.
for (const file of styles) {
  const css = file.endsWith('.scss')
    ? sass.compile(file, { style: 'compressed', silenceDeprecations: ['import', 'global-builtin', 'mixed-decls'], logger: sass.Logger.silent }).css
    : fs.readFileSync(file, 'utf8');
  write(target(file, '.css'), css + '\n');
}
for (const file of data) write(path.join(out, path.relative(src, file)) + '.js', `export default ${fs.readFileSync(file, 'utf8').trim()};\n`);

console.log(`dist/esm: ${seen.size} modules, ${styles.size} CSS files, ${data.size} JSON; imports kept: ${[...externals].join(', ')}`);
