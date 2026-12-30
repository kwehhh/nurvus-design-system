// Vite plugin: `import { components, modules } from 'virtual:nurvus-docs'`.
//
// For every src/components/<Name>/<Name>.tsx (or .jsx) it provides:
//   - the API from react-docgen (description + props: type, default, required),
//     read from the component's PropTypes and docblocks (what styleguidist used);
//   - the raw <Name>.md (prose + ```jsx examples), unchanged from styleguidist;
//   - each example's Respawn code (tools/respawn-code.mjs: made from the React code, or the .md's hand-written
//     ```js respawn block for one that keeps state), keyed by the example's React code;
//   - its other names (src/components/keywords.json: a ToastHost is a toast, a snackbar), which the search matches.
// `modules` holds every module an example imports, keyed "<Name>::<specifier>",
// so the live examples can `import` exactly what the .md file says.
import fs from 'node:fs';
import path from 'node:path';
import { parse, makeFsImporter } from 'react-docgen';
import { respawnExports, respawnForMarkdown } from '../../tools/respawn-code.mjs';
import { nativeExports, nativeForMarkdown } from '../../tools/native-code.mjs';

const VIRTUAL = 'virtual:nurvus-docs';
const RESOLVED = `\0${VIRTUAL}`;
const IMPORT_RE = /^\s*import\s+[\s\S]*?from\s+['"]([^'"]+)['"];?/gm;
// A .md's own opening line for its page: `<!-- lede: … -->` on a line of its own.
const LEDE_RE = /^<!-- lede: (.+?) -->[ \t]*\n?/m;
// A .md's own tagline, a light line over its opening one: `<!-- tagline: … -->` on a line of its own.
const TAGLINE_RE = /^<!-- tagline: (.+?) -->[ \t]*\n?/m;

export default function nurvusDocs({ root }) {
  const componentsDir = path.join(root, 'src/components');
  // A component is a folder with <Name>.tsx (or the older <Name>.jsx) in it.
  const sourceOf = (name) => [`${name}.tsx`, `${name}.jsx`].map((f) => path.join(componentsDir, name, f)).find((f) => fs.existsSync(f));

  function build() {
    const imports = [];
    const modules = [];
    const respawnNames = respawnExports(root);
    const nativeNames = nativeExports(root);
    const names = fs.readdirSync(componentsDir)
      .filter((name) => sourceOf(name))
      .sort();
    // The parts @nurvus/native has (its other exports are helpers: NurvusProvider, themes, mix…).
    // Other names people know a component by: the search and the Components page match them as they do its name.
    const keywords = JSON.parse(fs.readFileSync(path.join(componentsDir, 'keywords.json'), 'utf8')).components;
    const nativeParts = names.filter((name) => nativeNames.native.has(name));

    const components = names.map((name) => {
      const dir = path.join(componentsDir, name);
      const file = sourceOf(name);
      const mdFile = path.join(dir, `${name}.md`);
      let doc = {};
      try {
        // The fs importer follows imports, so a type from another file (Layout's
        // Spacing, in spacing.ts) is expanded in the props table too. A part that draws into <body> (Sheet, Modal)
        // returns ReactDOM.createPortal(element, …), which react-docgen does not take for a component: read as
        // returning the element, as native/test/props.mjs does, so its props show.
        const source = fs.readFileSync(file, 'utf8').replace(/ReactDOM\.createPortal\((\w+),[^)]*\)/g, '$1');
        doc = parse(source, { filename: file, importer: makeFsImporter() })[0] || {};
      } catch (error) {
        doc = { parseError: error.message };
      }
      // The page's opening line, when the .md gives one (`<!-- lede: … -->`, a line of its own): what the part is for,
      // in the reader's words. Without one it is the docblock's first sentence, which is written for someone at the code.
      const mdSource = fs.existsSync(mdFile) ? fs.readFileSync(mdFile, 'utf8') : '';
      const lede = (mdSource.match(LEDE_RE) || [])[1] || '';
      const tagline = (mdSource.match(TAGLINE_RE) || [])[1] || '';
      const markdown = mdSource.replace(LEDE_RE, '').replace(TAGLINE_RE, '');
      const specs = new Set([...markdown.matchAll(IMPORT_RE)].map((m) => m[1]));
      specs.forEach((spec) => {
        const target = spec.startsWith('.') ? path.resolve(dir, spec) : spec;
        const id = `m${imports.length}`;
        imports.push(`import * as ${id} from ${JSON.stringify(target)};`);
        modules.push(`${JSON.stringify(`${name}::${spec}`)}: ${id}`);
      });
      return {
        name,
        // Its sidebar section: "@category Visualizations" in its docblock puts a chart there, where charts are easier to
        // follow; Components without one.
        category: ((doc.description || '').match(/^@category\s+(\w+)/m) || [])[1] || 'Components',
        // JSDoc tags (@returns …) are for code readers, not the docs page.
        description: (doc.description || '').replace(/^@\w+.*$/gm, '').trim(),
        lede,
        tagline,
        keywords: keywords[name] || [],
        props: doc.props || {},
        parseError: doc.parseError || null,
        markdown,
        respawn: respawnForMarkdown(markdown, respawnNames),
        // Its React Native code (tools/native-code.mjs) for the React Native tab; a part @nurvus/native doesn't have yet
        // still has the tab, which says so and names the parts it has (so the gap is said, not hidden).
        native: nativeNames.native.has(name) ? nativeForMarkdown(markdown, nativeNames) : { missing: true, has: nativeParts },
      };
    });

    return [
      ...imports,
      `export const modules = { ${modules.join(', ')} };`,
      `export const components = ${JSON.stringify(components)};`,
    ].join('\n');
  }

  return {
    name: 'nurvus-docs',
    resolveId(id) {
      return id === VIRTUAL ? RESOLVED : undefined;
    },
    load(id) {
      if (id !== RESOLVED) return undefined;
      // Not imported by anything, so nothing else watches it: a changed keywords.json rebuilds the docs data.
      this.addWatchFile(path.join(componentsDir, 'keywords.json'));
      return build();
    },
    // A changed component or example: rebuild the docs data and reload.
    handleHotUpdate({ file, server }) {
      const respawnSide = file === path.join(root, 'tools/respawn-code.mjs') || file === path.join(root, 'src/respawn/index.ts')
        || file === path.join(root, 'tools/native-code.mjs') || file === path.join(root, 'native/src/index.ts');
      if (!respawnSide && file !== path.join(componentsDir, 'keywords.json') && (!file.startsWith(componentsDir) || !/\.(md|jsx|tsx)$/.test(file))) return undefined;
      const mod = server.moduleGraph.getModuleById(RESOLVED);
      if (mod) server.moduleGraph.invalidateModule(mod);
      server.ws.send({ type: 'full-reload' });
      return [];
    },
  };
}
