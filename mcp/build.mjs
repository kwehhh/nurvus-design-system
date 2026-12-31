// Builds data.json for @nurvus/mcp from this repo: what an agent needs to write
// UI with @nurvus/ui, in the same words as https://design.nurvus.ai.
//
//   node mcp/build.mjs      (from the repo root, after `npm ci`)
//
// - components: every src/components/<Name>/<Name>.tsx, read the way the docs
//   site reads them (docs/plugins/nurvus-docs.js): react-docgen for the
//   description and props, the <Name>.md for the guidance and examples.
// - themes and role tokens: src/themes/*.json, roles.json.
// - icons, spacing, breakpoints: loaded from the package source.
// - guides: the docs site's own pages (Writing, Actions, Applying a theme…),
//   rendered to text with React on the server, so the words match the site.
//   Code examples come out as code (the live editors are swapped for <pre>).
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parse, makeFsImporter } from 'react-docgen';
import { createServer } from 'vite';
import { respawnExports, markdownWithRespawn } from '../tools/respawn-code.mjs';
import { nativeExports, markdownWithNative } from '../tools/native-code.mjs';
import { raisedOf, shadeOf } from '../tools/contrast.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const componentsDir = path.join(root, 'src/components');
const SITE = 'https://design.nurvus.ai/';
const page = (...parts) => `${SITE}#/${parts.map(encodeURIComponent).join('/')}`;

// Components ---------------------------------------------------------------
const sourceOf = (name) => [`${name}.tsx`, `${name}.jsx`].map((f) => path.join(componentsDir, name, f)).find((f) => fs.existsSync(f));
const respawnIndex = fs.readFileSync(path.join(root, 'src/respawn/index.ts'), 'utf8');
const respawnNames = respawnExports(root);
const nativeNames = nativeExports(root);
// Other names people know a component by (a toast, a popup, a chip): list_components and search answer to them.
const keywords = JSON.parse(fs.readFileSync(path.join(componentsDir, 'keywords.json'), 'utf8')).components;
const components = fs.readdirSync(componentsDir).filter((n) => sourceOf(n)).sort().map((name) => {
  const file = sourceOf(name);
  let doc = {};
  try {
    // A part that draws into <body> (Sheet, Modal) returns ReactDOM.createPortal(element, …): read as returning the
    // element, as the docs do, so its props are here.
    const source = fs.readFileSync(file, 'utf8').replace(/ReactDOM\.createPortal\((\w+),[^)]*\)/g, '$1');
    doc = parse(source, { filename: file, importer: makeFsImporter() })[0] || {};
  } catch (error) {
    doc = { parseError: error.message };
  }
  const md = path.join(componentsDir, name, `${name}.md`);
  // The .md's own opening line (`<!-- lede: … -->`), as the docs page opens with it: it leads the description here.
  const LEDE_RE = /^<!-- lede: (.+?) -->[ \t]*\n?/m;
  const mdText = fs.existsSync(md) ? fs.readFileSync(md, 'utf8') : '';
  const lede = (mdText.match(LEDE_RE) || [])[1] || '';
  const props = Object.entries(doc.props || {}).map(([prop, p]) => ({
    name: prop,
    // IconName's own spelling (src/icons.ts), so the type says what to look up: list_icons.
    type: (p.tsType ? (p.tsType.raw || p.tsType.name) : p.flowType ? (p.flowType.raw || p.flowType.name) : p.type ? (p.type.raw || p.type.name) : '')
      .replace(/keyof typeof DEFS/g, 'IconName (see list_icons)'),
    required: !!p.required,
    default: p.defaultValue ? p.defaultValue.value : undefined,
    description: (p.description || '').trim(),
  }));
  // Its docs section: "@category Visualizations" in its docblock for a chart, Components without one.
  const category = ((doc.description || '').match(/^@category\s+(\w+)/m) || [])[1] || 'Components';
  return {
    name,
    category,
    keywords: keywords[name] || [],
    description: [lede, (doc.description || '').replace(/^@\w+.*$/gm, '').trim()].filter(Boolean).join('\n\n'),
    props,
    parseError: doc.parseError || undefined,
    // Each example in React, then in Respawn (```js respawn): made from the React code by tools/respawn-code.mjs, or
    // the .md's own for one that keeps state; then, for a part @nurvus/native has, in React Native (```jsx native, made
    // by tools/native-code.mjs). The docs show the same behind each example's React | React Native | Respawn switch.
    markdown: fs.existsSync(md) ? ((text) => (nativeNames.native.has(name) ? markdownWithNative(text, nativeNames) : text))(markdownWithRespawn(mdText.replace(LEDE_RE, ''), respawnNames)) : '',
    // Respawn: the same component as plain DOM, when the package has one.
    respawn: new RegExp(`\\b${name}\\b`).test(respawnIndex),
    // React Native: the same component in @nurvus/native, when it has one.
    native: nativeNames.native.has(name),
    url: page(category, name),
  };
});

// Themes and tokens --------------------------------------------------------
const themesDir = path.join(root, 'src/themes');
const roles = JSON.parse(fs.readFileSync(path.join(themesDir, 'roles.json'), 'utf8'));
const themes = fs.readdirSync(themesDir).filter((f) => f.endsWith('.json') && f !== 'roles.json' && f !== 'look.json')
  .map((f) => JSON.parse(fs.readFileSync(path.join(themesDir, f), 'utf8')))
  .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
  // raised and shade: worked out from bg and surface, not roles; every theme's CSS has them as --nv-raised and --nv-shade.
  .map((t) => ({ ...t, raised: raisedOf(t.colors), shade: shadeOf(t.colors), url: page('Themes', t.name) }));

// The package source and the docs pages, through the docs site's own Vite setup.
// Example and CodeEditor become plain <pre>: their code goes into an editor only in a browser. An example with Respawn
// code too (Patterns › Sign In) gives both, React first.
const STUB = '\0nurvus-mcp-code';
const vite = await createServer({
  configFile: path.join(root, 'docs/vite.config.js'),
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
  logLevel: 'error',
  cacheDir: path.join(here, '.vite-cache'),
  // The docs dedupe React, and Vite never leaves a deduped package to Node: say so, or React is bundled as CommonJS.
  ssr: { external: ['react', 'react-dom'] },
  plugins: [{
    name: 'nurvus-mcp-code-as-text',
    enforce: 'pre',
    resolveId(id, importer) {
      if (importer && /\/(Example|CodeEditor)(\.jsx)?$/.test(id) && /docs\/src/.test(importer)) return STUB;
      return undefined;
    },
    load(id) {
      if (id !== STUB) return undefined;
      return `import React from 'react';
export default function Code({ code, value, lang = 'jsx', respawn }) {
  const react = React.createElement('pre', { 'data-lang': lang }, React.createElement('code', null, code ?? value ?? ''));
  if (!respawn) return react;
  return React.createElement(React.Fragment, null, react, React.createElement('p', null, 'The same in Respawn:'), React.createElement('pre', { 'data-lang': 'js' }, React.createElement('code', null, respawn)));
}`;
    },
  }],
});

let icons = []; let spacing = []; let breakpoints = {}; let phone = null;
const guides = [];
const failed = [];
try {
  const ui = await vite.ssrLoadModule('@nurvus/ui');
  icons = [...ui.ICON_NAMES];
  breakpoints = { ...ui.BREAKPOINTS };
  // A phone's spacing (src/phone.ts): 16 at the edges and in windows, 8 in cards, and where a phone ends.
  phone = ui.PHONE ? { below: ui.PHONE.below, space: ui.PHONE.space, deskSpace: ui.PHONE.deskSpace, edge: ui.PHONE.edge, frame: { ...ui.PHONE.frame } } : null;
  const sp = fs.readFileSync(path.join(root, 'src/spacing.ts'), 'utf8').match(/export type Spacing = ([^;]+);/);
  spacing = sp ? sp[1].split('|').map((s) => Number(s.trim())) : [];

  const React = (await import('react')).default;
  const server = await import('react-dom/server.js'); // React 16: no exports map, CommonJS
  const { renderToStaticMarkup } = server.default || server;
  // The guides, as the site's sidebar lists them. id: what get_guide takes.
  const PAGES = [
    ['react', 'React', 'ReactGuide', ['Guides', 'React'], 'Install, render, state, themes, TypeScript'],
    ['respawn', 'Respawn', 'RespawnGuide', ['Respawn'], 'Every component as plain DOM, no React'],
    ['react-native', 'React Native', 'NativeGuide', ['Guides', 'React Native'], 'iPhone and Android: @nurvus/native, the same parts and props; install, themes, fonts, what differs from the web'],
    ['compatibility', 'Compatibility', 'Compatibility', ['Guides', 'Compatibility'], 'Frameworks, browsers, bundlers, server rendering'],
    ['bundle-size', 'Bundle Size', 'BundleSize', ['Guides', 'Bundle size'], 'À la carte: your app downloads only the parts it imports: what it saves, how, and why'],
    ['applying-a-theme', 'Applying a Theme', 'ApplyingTheme', ['Themes', 'Applying a theme'], 'Default, switching, loading, nesting'],
    ['spacing', 'Spacing', 'Spacing', ['Foundations', 'Spacing'], 'An 8px grid with 4px half steps'],
    ['spacing-and-sizes', 'Spacing and Sizes', 'SpacingSizes', ['Foundations', 'Spacing and sizes'], 'Every component part\'s height, padding, gap and corners; each number off the scale, and why'],
    ['corners', 'Corners', 'Corners', ['Foundations', 'Corners'], 'Rounded corners: the scale, how they grow with size, nested corners (outer less the gap) and when the gap is bigger'],
    ['typography', 'Typography', 'Typography', ['Foundations', 'Typography'], 'Inter, the type scale, Text and Title; text under 14 and the two small roles, hint and eyebrow'],
    ['proportion', 'Proportion', 'Proportion', ['Foundations', 'Proportion'], 'The golden ratio, heights from a line, the 8px grid\'s own ratios'],
    ['card-grid', 'Card Grid', 'CardGrid', ['Foundations', 'Card grid'], 'A grid of cards from its width alone: as many 260 columns as fit, cards share the row, a cap (golden 421), two small columns on a phone, each card into the shortest column (cardGridColumns, cardGridPlaces)'],
    ['brand', 'Brand', 'Brand', ['Foundations', 'Brand'], 'The logo, its colors and letters, how it moves, the backgrounds'],
    ['motion', 'Motion', 'Motion', ['Foundations', 'Motion'], 'Animation: how each part comes and goes, its time and curve, and what less motion does'],
    ['writing', 'Writing', 'Writing', ['Patterns', 'Writing'], 'Word choices: Title Case, no three dots on a label or a message, Remove not Delete, confirms, messages'],
    ['actions', 'Actions', 'Actions', ['Patterns', 'Actions'], 'Where buttons go: the way out first, the action at the end; removes, confirms, sheets; 8 between buttons in a row'],
    ['loading', 'Loading', 'Loading', ['Patterns', 'Loading'], 'A page skeleton at once, kept 400 ms, then the page fades in; or a big Loader'],
    ['add-slot', 'Add Slot', 'AddSlot', ['Patterns', 'Add slot'], 'A dashed + the size of a thumbnail, right after the pictures it adds to'],
    ['picking-several-from-a-list', 'Picking Several from a List', 'PickList', ['Patterns', 'Picking several from a list'], 'A search, a row with a tick box for each thing (Checkbox with hint and trailing), what is ticked first, 50 rows at most, one action that says what it will do with the count; arrows, Space, Enter'],
    // A page file that holds several pages names the one it means after a #.
    ['copy-field', 'Copy Field', 'MotionPatterns#CopyFieldPattern', ['Patterns', 'Copy field'], 'A link or code to take away: read-only, the copy button inside the field, Copied for 1.5 s'],
    ['expand-from-origin', 'Expand from Origin', 'MotionPatterns#ExpandFromOrigin', ['Patterns', 'Expand from origin'], 'A panel grows out of the card that was pressed and shrinks back into it (Modal and ImageViewer openFrom)'],
    ['float-up', 'Float Up', 'MotionPatterns#FloatUpPattern', ['Patterns', 'Float up'], 'Content rises 28px into place as it fades in, once: sections scrolled to, a tab\'s content'],
    ['grow-from-the-button', 'Grow from the Button', 'MotionPatterns#PopFromButton', ['Patterns', 'Grow from the button'], 'A menu or popover grows from 65% out of its button and shrinks back; not a Tooltip'],
    ['choose-a-theme', 'Choose a Theme', 'ChooseTheme', ['Patterns', 'Choose a theme'], 'Each theme drawn in its own colors, Surprise me, and what happens'],
    ['account-panel', 'Account Panel', 'AccountPanel', ['Patterns', 'Account panel'], 'Who, what they use, how it looks, what\'s coming, then the ways out'],
    ['sign-in', 'Sign In', 'SignIn', ['Patterns', 'Sign in'], 'A bar lined up with one card; every alert in one place above Email; one button. Or a sign-in link first, no card (FieldRun)'],
    ['shot-list', 'Shot List', 'ShotList', ['Patterns', 'Shot list'], 'FieldRun\'s capture screen: shots, uploads, retakes, review and send'],
    ['reports-page', 'Reports Page', 'ReportsPage', ['Patterns', 'Reports page'], 'A whole page of NURVUS parts: side menu, tools, figures, charts, a to-do list'],
    ['add-a-component', 'Add a Component', 'AddComponent', ['Contributing', 'Add a component'], 'For people building the library'],
  ];
  // Spacing and Typography print the CSS variables' values (--space--8, --nv-type-body-size…) as the browser
  // computes them: here they come from the stylesheet that sets them, src/styles/theme.scss.
  const vars = {};
  for (const [, name, value] of fs.readFileSync(path.join(root, 'src/styles/theme.scss'), 'utf8').matchAll(/^\s*(--[\w-]+):\s*([^;]+);/gm)) if (!(name in vars)) vars[name] = value.trim();
  const READS_CSS = ['spacing', 'typography'];
  const quiet = console.error; // "useLayoutEffect does nothing on the server": true, and nothing to fix here
  console.error = (...a) => { if (!/useLayoutEffect does nothing on the server/.test(String(a[0]))) quiet(...a); };
  for (const [id, title, file, route, summary] of PAGES) {
    const css = READS_CSS.includes(id);
    if (css) {
      globalThis.document = { documentElement: {} };
      globalThis.getComputedStyle = () => ({ getPropertyValue: (n) => vars[n] || '' });
    }
    try {
      const [pageFile, pageName = 'default'] = file.split('#');
      const mod = await vite.ssrLoadModule(`/src/pages/${pageFile}.jsx`);
      const html = renderToStaticMarkup(React.createElement(mod[pageName]));
      guides.push({ id, title, summary, url: page(...route), text: htmlToText(html) });
    } catch (error) {
      failed.push(`${id}: ${String(error.message || error).split('\n')[0]}`);
    } finally {
      if (css) { delete globalThis.document; delete globalThis.getComputedStyle; }
    }
  }
  console.error = quiet;
} finally {
  await vite.close();
}

// The README's install and usage, for get_guide("getting-started").
const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
const start = readme.indexOf('### Installation'); const end = readme.indexOf('### Renamed in');
guides.unshift({ id: 'getting-started', title: 'Getting Started', summary: 'Install, render a first component, load a theme', url: SITE, text: readme.slice(start, end > start ? end : undefined).replace(/```(\w+) static/g, '```$1').trim() });

let commit = '';
try { commit = execSync('git rev-parse --short HEAD', { cwd: root }).toString().trim(); } catch (e) { /* not a checkout */ }
const data = {
  builtFrom: { repo: 'kwehhh/nurvus-design-system', commit, date: new Date().toISOString().slice(0, 10) },
  site: SITE,
  components, themes, roles, icons, spacing, breakpoints, phone, guides,
};
fs.writeFileSync(path.join(here, 'data.json'), JSON.stringify(data));
const kb = Math.round(fs.statSync(path.join(here, 'data.json')).size / 1024);
console.log(`data.json: ${components.length} components, ${themes.length} themes, ${Object.keys(roles).length} roles, ${icons.length} icons, ${guides.length} guides (${kb} KB, from ${commit || 'no commit'})`);
if (failed.length) { console.error(`guides not rendered:\n  ${failed.join('\n  ')}`); process.exit(1); }

/** The page's HTML as plain Markdown-ish text: headings, paragraphs, lists, tables, code. */
function htmlToText(html) {
  const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#x27': "'", '#39': "'" };
  const decode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => {
    if (entities[e] !== undefined) return entities[e];
    if (/^#x/i.test(e)) return String.fromCodePoint(parseInt(e.slice(2), 16));
    if (/^#/.test(e)) return String.fromCodePoint(Number(e.slice(1)));
    return m;
  });
  const blocks = [];
  let s = html
    .replace(/<(svg|canvas|style|script)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/<span[^>]*>(\d+)<\/span>(?=[A-Z])/g, '$1. ') // a numbered heading: "1. Buttons are…"
    .replace(/<pre[^>]*data-lang="(\w+)"[^>]*><code>([\s\S]*?)<\/code><\/pre>/gi, (m, lang, code) => { blocks.push(`\n\`\`\`${lang}\n${decode(code).trim()}\n\`\`\`\n`); return `\u0000${blocks.length - 1}\u0000`; })
    .replace(/<pre[^>]*>([\s\S]*?)<\/pre>/gi, (m, code) => { blocks.push(`\n\`\`\`\n${decode(code.replace(/<[^>]+>/g, '')).trim()}\n\`\`\`\n`); return `\u0000${blocks.length - 1}\u0000`; })
    .replace(/<h1[^>]*>/gi, '\n\n# ').replace(/<h2[^>]*>/gi, '\n\n## ').replace(/<h3[^>]*>/gi, '\n\n### ').replace(/<h4[^>]*>/gi, '\n\n#### ')
    .replace(/<\/h[1-4]>/gi, '\n')
    .replace(/<code[^>]*>/gi, '`').replace(/<\/code>/gi, '`')
    .replace(/<(strong|b)\b[^>]*>/gi, '**').replace(/<\/(strong|b)>/gi, '**')
    .replace(/<li[^>]*>/gi, '\n- ')
    .replace(/<tr[^>]*>/gi, '\n|').replace(/<\/t[dh]>/gi, ' |').replace(/<t[dh][^>]*>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|section|figure|figcaption|ul|ol|table|blockquote|dl|dt|dd)>/gi, '\n')
    .replace(/<(p|div|section|figure|ul|ol|table|blockquote)\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '');
  s = decode(s).split('\n').map((l) => l.replace(/[ \t]+/g, ' ').replace(/ +$/, '')).join('\n')
    .replace(/\*\*\s*\*\*/g, '').replace(/``/g, '');
  // The code last, so the cleanup above never touches it.
  return s.replace(/\u0000(\d+)\u0000/g, (m, i) => blocks[Number(i)]).replace(/\n{3,}/g, '\n\n').trim();
}
