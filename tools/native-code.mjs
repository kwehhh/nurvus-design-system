// An example's React Native version, made from its React code (18 Dec 2026, the @nurvus/native pilot; John: "on the
// component examples.. we need a React / React Native / Respawn tabs", and on two copies of anything: "this is really
// dangerous.. we dont want drift"). As tools/respawn-code.mjs does for Respawn: the docs site
// (docs/plugins/nurvus-docs.js) calls it on every .md, every build, so an example is written once, in React.
//
// @nurvus/native has the same parts, names and props as @nurvus/ui, so the JSX stays as it is. What changes:
//   onClick={ … }                  → onPress={ … }          (React Native's press)
//   <Text as="h2">                 → <Text role="heading">   (a phone's screen reader has headings, not levels; as="p",
//                                    "span"… go: a phone has no elements)
//   <SummaryRow> after a SummaryRow → <SummaryRow divided>     (the hairline the web's CSS draws between two rows)
//   import … from '@nurvus/ui'      → `import { … } from '@nurvus/native'`, naming every part the code uses
//
// An example it can't make honestly says why, and the docs show that instead of drawing something else: a part with no
// native version yet (Panel), an HTML element (<div>), a web-only prop (href, className), web CSS a phone ignores
// (whiteSpace: React Native has numberOfLines), or words straight in a Layout (React Native needs them in a Text).
// There is no hand-written React Native copy of an example: a second copy is what drifts.
import fs from 'node:fs';
import path from 'node:path';
import babel from '@babel/core';
import { FENCE } from './respawn-code.mjs';

/** The value names an index file exports: `export { default as Button, badgeText } from …`. */
function exportsOf(file) {
  const names = new Set();
  for (const m of fs.readFileSync(file, 'utf8').matchAll(/^export \{([^}]*)\}\s*from/gm)) {
    m[1].split(',').map((s) => s.trim()).filter(Boolean).forEach((spec) => {
      const parts = spec.split(/\s+as\s+/);
      names.add((parts[1] || parts[0]).trim());
    });
  }
  return names;
}

/** What @nurvus/native exports (native/src/index.ts), and what @nurvus/ui does (src/index.ts). */
export function nativeExports(root) {
  return { native: exportsOf(path.join(root, 'native/src/index.ts')), ui: exportsOf(path.join(root, 'src/index.ts')) };
}

/** The props a phone has no use for, by part (native/test/props.mjs lists why). */
const WEB_ONLY = { '*': ['className', 'href', 'htmlType', 'target', 'rel'] };
/** One of those a native part takes after all (20 Dec 2026: a Link's href, which a press opens with Linking on a phone; a SummaryRow's, the same). */
const NATIVE_TAKES = { Link: ['href'], SummaryRow: ['href'] };
/**
 * A prop value only the web part has yet, by part: the docs say so instead of drawing something else (19 Dec 2026: the
 * native Menu draws navigation and actions; its tree is not in React Native yet).
 */
const WEB_ONLY_VALUES = { Menu: { kind: ['tree'] } };
const HEADING = /^h([1-6])$/;
/** Web CSS with no React Native style: a phone ignores it, so the docs would draw what an app never does. */
const WEB_CSS = { textOverflow: 'numberOfLines', whiteSpace: 'numberOfLines', wordBreak: null, overflowWrap: null, cursor: null, transition: null, gridTemplateColumns: null, gridTemplateRows: null, float: null };
const NATIVE_IMPORT = '\u0000native-import\u0000';

/** Every node of a babel AST, depth first, with its parent. */
function walk(node, visit, parent = null) {
  if (!node || typeof node.type !== 'string') return;
  visit(node, parent);
  for (const key of Object.keys(node)) {
    if (key === 'loc' || key === 'extra') continue;
    const value = node[key];
    if (Array.isArray(value)) value.forEach((child) => walk(child, visit, node));
    else if (value && typeof value.type === 'string') walk(value, visit, node);
  }
}

/**
 * `source` (an example's React code) as React Native code: { code } or { notYet: [what it uses that isn't native] }.
 */
export function nativeCode(source, { native, ui }) {
  let ast;
  try {
    ast = babel.parseSync(source, { babelrc: false, configFile: false, sourceType: 'module', parserOpts: { plugins: ['jsx'] } });
  } catch (error) {
    return { notYet: [`does not parse: ${error.message}`] };
  }
  const notYet = new Set();
  const used = new Set();
  const edits = [];
  const declared = new Set();
  walk(ast.program, (node) => {
    if ((node.type === 'VariableDeclarator' || node.type === 'FunctionDeclaration') && node.id && node.id.type === 'Identifier') declared.add(node.id.name);
  });
  // The example's own imports: @nurvus/ui's becomes @nurvus/native's (below); React stays; anything else isn't here yet.
  ast.program.body.filter((node) => node.type === 'ImportDeclaration').forEach((node) => {
    const from = node.source.value;
    if (from === '@nurvus/ui') {
      edits.push([node.start, node.end, NATIVE_IMPORT]);
      // What it imports that isn't a part drawn as a tag (ToastHost's `toast`, `themes`): @nurvus/native's own, or not yet.
      node.specifiers.filter((spec) => spec.type === 'ImportSpecifier' && /^[a-z]/.test(spec.imported.name)).forEach((spec) => {
        if (native.has(spec.imported.name)) used.add(spec.imported.name);
        else notYet.add(spec.imported.name);
      });
    } else if (from !== 'react') notYet.add(`import from '${from}'`);
  });
  walk(ast.program, (node, parent) => {
    if (node.type === 'JSXOpeningElement') {
      const tag = node.name.type === 'JSXIdentifier' ? node.name.name : null;
      const member = node.name.type === 'JSXMemberExpression' ? `${node.name.object.name}.${node.name.property.name}` : null;
      if (member && member !== 'React.Fragment') notYet.add(`<${member}>`);
      if (tag && /^[a-z]/.test(tag)) notYet.add(`<${tag}>`);
      if (tag && /^[A-Z]/.test(tag) && !declared.has(tag)) {
        if (native.has(tag)) used.add(tag);
        else notYet.add(ui.has(tag) ? tag : `<${tag}>`);
      }
      for (const attr of node.attributes) {
        if (attr.type !== 'JSXAttribute' || attr.name.type !== 'JSXIdentifier') continue;
        const name = attr.name.name;
        const literal = attr.value && attr.value.type === 'StringLiteral' ? attr.value.value : null;
        if (WEB_ONLY['*'].includes(name) && !NATIVE_TAKES[tag]?.includes(name)) notYet.add(`${tag} ${name}`);
        else if (literal !== null && WEB_ONLY_VALUES[tag]?.[name]?.includes(literal)) notYet.add(`${tag} ${name}="${literal}"`);
        else if (name === 'onClick') edits.push([attr.name.start, attr.name.end, 'onPress']);
        else if (name === 'as' && tag === 'Text') {
          const value = attr.value && attr.value.type === 'StringLiteral' ? attr.value.value : null;
          const level = value && HEADING.exec(value);
          if (level) edits.push([attr.start, attr.end, 'role="heading"']);
          else if (value) edits.push([attr.start - (source[attr.start - 1] === ' ' ? 1 : 0), attr.end, '']);
          else notYet.add('Text as={ … }');
        }
      }
    }
    if (node.type === 'ObjectProperty' && node.key.type === 'Identifier' && node.key.name in WEB_CSS) {
      const instead = WEB_CSS[node.key.name];
      notYet.add(`web CSS ${node.key.name}${instead ? ` (React Native: ${instead})` : ''}`);
    }
    // A SummaryRow right after another: the web draws the hairline between them by itself (CSS); a phone's row is told.
    if (node.type === 'JSXElement' || node.type === 'JSXFragment') {
      let before = null;
      for (const child of node.children) {
        if (child.type === 'JSXText' && !child.value.trim()) continue;
        const name = child.type === 'JSXElement' && child.openingElement.name.type === 'JSXIdentifier' ? child.openingElement.name.name : null;
        if (name === 'SummaryRow' && before === 'SummaryRow' && !child.openingElement.attributes.some((attr) => attr.type === 'JSXAttribute' && attr.name.name === 'divided')) {
          edits.push([child.openingElement.name.end, child.openingElement.name.end, ' divided']);
        }
        before = name;
      }
    }
    // Words straight in a Layout: a phone needs them in a Text.
    if (node.type === 'JSXText' && node.value.trim() && parent && parent.type === 'JSXElement') {
      const name = parent.openingElement.name;
      if (name.type === 'JSXIdentifier' && name.name === 'Layout') notYet.add('words straight in a Layout (put them in a Text)');
    }
  });
  if (notYet.size) return { notYet: [...notYet] };

  let code = source;
  edits.sort((a, b) => b[0] - a[0]).forEach(([start, end, text]) => { code = code.slice(0, start) + text + code.slice(end); });
  const names = [...used].sort();
  const line = names.length ? `import { ${names.join(', ')} } from '@nurvus/native';` : '';
  // In the web import's place, or first when the example had none.
  if (code.includes(NATIVE_IMPORT)) code = code.replace(NATIVE_IMPORT, line).replace(/^\n+/, '');
  else if (line) code = `${line}\n\n${code}`;
  return { code: code.endsWith('\n') ? code : `${code}\n` };
}

/** Every example of a component's .md, keyed by its React code: its React Native code, or why it has none yet. */
export function nativeForMarkdown(markdown, names) {
  const out = {};
  for (const m of markdown.matchAll(FENCE)) {
    const flags = m[2].trim().split(/\s+/);
    if ((m[1] || '') === 'jsx' && !flags.includes('static')) out[m[3]] = nativeCode(m[3], names);
  }
  return out;
}

/**
 * The .md with each example's React Native code in a ```jsx native block after it (after its ```js respawn block, when
 * it has one), for the MCP: only the examples that convert; the docs show the rest as "not in React Native yet".
 */
export function markdownWithNative(markdown, names) {
  const blocks = [...markdown.matchAll(FENCE)].map((m) => ({ lang: m[1] || '', flags: m[2].trim().split(/\s+/), code: m[3], end: m.index + m[0].length }));
  const inserts = [];
  blocks.forEach((block, i) => {
    if (block.lang !== 'jsx' || block.flags.includes('static') || block.flags.includes('native')) return;
    const made = nativeCode(block.code, names);
    if (!made.code) return;
    const next = blocks[i + 1];
    const after = next && next.flags.includes('respawn') ? next.end : block.end;
    inserts.push([after, `\n\n\`\`\`jsx native\n${made.code.replace(/\n$/, '')}\n\`\`\``]);
  });
  let out = markdown;
  inserts.sort((a, b) => b[0] - a[0]).forEach(([at, text]) => { out = out.slice(0, at) + text + out.slice(at); });
  return out;
}
