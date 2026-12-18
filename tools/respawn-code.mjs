// An example's Respawn version, made from its React code (18 Dec 2026, John: "on the component examples.. we need
// a React / React Native / Respawn tabs", then "ok, go for it.. add it all.."; and on keeping two copies of
// anything: "this is really dangerous.. we dont want drift"). The docs site (docs/plugins/nurvus-docs.js) and the
// MCP (mcp/build.mjs) both call it, on the same .md files, every build: an example is written once, in React, and
// its Respawn code is made from it, so the two can't drift apart.
//
//   <Panel title="People" actions={ <Tag>New</Tag> }>Hi</Panel>
//     → Panel({ title: 'People', actions: Tag({ children: 'New' }), children: 'Hi' })
//   <div style={ { gap: 8 } }>…</div>          → spawn({ tag: 'div', style: { gap: 8 }, children: … })
//   <>…</>, <React.Fragment key={ k }>…</React.Fragment>  → […]
//   the last top-level JSX                     → document.getElementById('app').append(…)
//
// It rewrites the JSX only: everything else (data, helpers, comments, formatting) is the example's own text. The
// text between tags follows React's whitespace rules, `key` is dropped (a list needs none in plain DOM), and the
// import becomes `@nurvus/ui/respawn`, naming every NURVUS part the code uses.
//
// An example that keeps state (React hooks) can't be made this way: it carries a hand-written ```js respawn block
// right after its ```jsx block, which the docs show as that example's Respawn code (docs/src/examples/markdown.js).
// The docs probe (probeCodeTabs.js) runs every example both ways and compares what each draws.
import fs from 'node:fs';
import path from 'node:path';
import babel from '@babel/core';

/** The code blocks in a component's .md: the same pattern as docs/src/examples/markdown.js. */
export const FENCE = /```(jsx|js|javascript)?[ \t]*([a-z ]*)\n([\s\S]*?)\n```/g;
const HOOK = /\b(?:React\.)?use(?:State|Effect|LayoutEffect|InsertionEffect|Ref|Memo|Callback|Id|Reducer|Context|Transition|DeferredValue|SyncExternalStore|ImperativeHandle)\s*\(/;
const WIDTH = 110;
const IDENT = /^[A-Za-z_$][\w$]*$/;

/** Every name `@nurvus/ui/respawn` exports (src/respawn/index.ts), values only. */
export function respawnExports(root) {
  const index = fs.readFileSync(path.join(root, 'src/respawn/index.ts'), 'utf8');
  const names = new Set();
  for (const m of index.matchAll(/^export \{([^}]*)\}\s*from/gm)) {
    m[1].split(',').map((s) => s.trim()).filter(Boolean).forEach((spec) => {
      const parts = spec.split(/\s+as\s+/);
      names.add((parts[1] || parts[0]).trim());
    });
  }
  return names;
}

const quote = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n').replace(/\u00a0/g, '\\u00a0')}'`;

/** React's rule for the text between tags (babel's cleanJSXElementLiteralChild). */
function jsxText(value) {
  const lines = value.split(/\r\n|\n|\r/);
  let lastNonEmpty = 0;
  lines.forEach((line, i) => { if (/[^ \t]/.test(line)) lastNonEmpty = i; });
  let out = '';
  lines.forEach((line, i) => {
    let t = line.replace(/\t/g, ' ');
    if (i !== 0) t = t.replace(/^[ ]+/, '');
    if (i !== lines.length - 1) t = t.replace(/[ ]+$/, '');
    if (t) {
      if (i !== lastNonEmpty) t += ' ';
      out += t;
    }
  });
  return out;
}


/** Makes one example's Respawn code. Returns { code } or { error } (why it can't be made). */
export function respawnCode(source, exportsOf) {
  if (HOOK.test(source)) return { error: 'keeps state (React hooks): needs a hand-written ```js respawn block' };
  let ast;
  try {
    ast = babel.parseSync(source, { babelrc: false, configFile: false, sourceType: 'module', parserOpts: { plugins: ['jsx'] } });
  } catch (error) {
    return { error: `does not parse: ${error.message}` };
  }
  try {
    return { code: build(source, ast.program, exportsOf) };
  } catch (error) {
    return { error: error.message };
  }
}

function build(src, program, exportsOf) {
  const lineIndent = (pos) => {
    const start = src.lastIndexOf('\n', pos - 1) + 1;
    return src.slice(start).match(/^[ \t]*/)[0];
  };
  // A multi-line piece of the example moved to another indent: its later lines keep their place relative to its
  // first line's.
  const rebase = (text, from, to) => text.split('\n').map((line, i) => {
    if (i === 0 || from === to) return line;
    return line.startsWith(from) ? to + line.slice(from.length) : line.trim() ? to + line.trimStart() : '';
  }).join('\n');
  // A JSX node's range with the parentheses round it: `return (\n  <X />\n);` becomes `return X();`.
  const range = (node) => {
    if (!node.extra || !node.extra.parenthesized) return [node.start, node.end];
    let end = node.end;
    while (/\s/.test(src[end])) end += 1;
    return src[end] === ')' ? [node.extra.parenStart, end + 1] : [node.start, node.end];
  };
  // The example's text from start to end, every JSX in it made Respawn, in the example's own indentation.
  const spliced = (start, end) => {
    const inner = [];
    // The outermost JSX wholly inside [start, end); JSX the range is inside (a prop's value) is looked into.
    const collect = (n) => {
      if (!n || typeof n.type !== 'string') return;
      if (n.end <= start || n.start >= end) return;
      if ((n.type === 'JSXElement' || n.type === 'JSXFragment') && n.start >= start && n.end <= end) { inner.push(n); return; }
      Object.keys(n).forEach((key) => {
        if (key === 'loc' || key === 'extra' || /Comments$/.test(key)) return;
        const v = n[key];
        if (Array.isArray(v)) v.forEach(collect);
        else if (v && typeof v.type === 'string') collect(v);
      });
    };
    collect(program);
    let text = '';
    let at = start;
    inner.sort((a, b) => a.start - b.start).forEach((node) => {
      const [s, e] = range(node);
      const from = Math.max(s, start);
      text += src.slice(at, from) + element(node, lineIndent(from));
      at = Math.min(e, end);
    });
    return text + src.slice(at, end);
  };
  // An expression (a prop's value, a child) placed at `indent`.
  const expression = (node, indent) => rebase(spliced(...range(node)), lineIndent(range(node)[0]), indent);

  const call = (callee, props, indent) => {
    if (!props.length) return `${callee}()`;
    const one = `${callee}({ ${props.join(', ')} })`;
    if (!one.includes('\n') && indent.length + one.length <= WIDTH) return one;
    return `${callee}({\n${props.map((p) => `${indent}  ${p},`).join('\n')}\n${indent}})`;
  };
  const list = (items, indent) => {
    const one = `[${items.join(', ')}]`;
    if (!one.includes('\n') && indent.length + one.length <= WIDTH) return one;
    return `[\n${items.map((item) => `${indent}  ${item},`).join('\n')}\n${indent}]`;
  };
  const nameOf = (n) => {
    if (n.type === 'JSXIdentifier') return n.name;
    if (n.type === 'JSXMemberExpression') return `${nameOf(n.object)}.${nameOf(n.property)}`;
    throw new Error(`a <${n.namespace.name}:${n.name.name}> tag`);
  };
  // A tag's children, as code at `indent`: text, expressions and elements.
  const childNodes = (node) => node.children.filter((c) => {
    if (c.type === 'JSXText') return jsxText(c.value) !== '';
    if (c.type === 'JSXExpressionContainer') return c.expression.type !== 'JSXEmptyExpression';
    if (c.type === 'JSXSpreadChild') throw new Error('a {...spread} child');
    return true;
  });
  const child = (c, indent) => {
    if (c.type === 'JSXText') return quote(jsxText(c.value));
    if (c.type === 'JSXExpressionContainer') return expression(c.expression, indent);
    return element(c, indent);
  };
  function element(node, indent) {
    const isFragment = node.type === 'JSXFragment' || ['React.Fragment', 'Fragment'].includes(nameOf(node.openingElement.name));
    const kids = childNodes(node);
    if (isFragment) return list(kids.map((c) => child(c, `${indent}  `)), indent);
    const name = nameOf(node.openingElement.name);
    const plain = /^[a-z]/.test(name);
    const props = plain ? [`tag: ${quote(name)}`] : [];
    const at = `${indent}  `;
    node.openingElement.attributes.forEach((attr) => {
      if (attr.type === 'JSXSpreadAttribute') { props.push(`...${expression(attr.argument, at)}`); return; }
      const key = attr.name.type === 'JSXNamespacedName' ? `${attr.name.namespace.name}:${attr.name.name.name}` : attr.name.name;
      if (key === 'key') return;
      if (key === 'ref') throw new Error('a ref');
      const v = attr.value;
      let value;
      if (v === null) value = 'true';
      else if (v.type === 'StringLiteral') value = quote(v.value);
      else if (v.type === 'JSXExpressionContainer') {
        if (v.expression.type === 'JSXEmptyExpression') return;
        value = expression(v.expression, at);
      } else value = element(v, at);
      const k = IDENT.test(key) ? key : quote(key);
      props.push(value === k && IDENT.test(k) ? k : `${k}: ${value}`);
    });
    if (kids.length === 1) props.push(`children: ${child(kids[0], at)}`);
    else if (kids.length > 1) props.push(`children: ${list(kids.map((c) => child(c, `${at}  `)), at)}`);
    return call(plain ? 'spawn' : name, props, indent);
  }

  // The example: its imports, its own code, then the JSX it ends with.
  const body = program.body;
  const imports = body.filter((s) => s.type === 'ImportDeclaration');
  const last = body[body.length - 1];
  if (!last || last.type !== 'ExpressionStatement' || !['JSXElement', 'JSXFragment'].includes(last.expression.type)) {
    throw new Error('does not end with JSX');
  }
  const named = [];
  imports.forEach((imp) => {
    const from = imp.source.value;
    if (from === 'react' || from === 'react-dom') return;
    if (from !== '@nurvus/ui') throw new Error(`imports "${from}"`);
    imp.specifiers.forEach((s) => {
      if (s.type !== 'ImportSpecifier') throw new Error('a default or namespace import of @nurvus/ui');
      named.push(s.local.name);
    });
  });
  const codeStart = imports.length ? imports[imports.length - 1].end : 0;
  const middle = spliced(codeStart, last.start).replace(/^\s*\n/, '').replace(/\s+$/, '');
  const root = last.expression;
  const declared = new Set([...src.matchAll(/\b(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)/g)].map((m) => m[1]));
  const elName = declared.has('el') ? 'example' : 'el';
  let mount;
  const isFragment = root.type === 'JSXFragment' || ['React.Fragment', 'Fragment'].includes(nameOf(root.openingElement.name));
  if (isFragment) {
    const items = childNodes(root).map((c) => child(c, '  '));
    const one = `document.getElementById('app').append(${items.join(', ')});`;
    mount = !one.includes('\n') && one.length <= WIDTH ? one : `document.getElementById('app').append(\n${items.map((i) => `  ${i},`).join('\n')}\n);`;
  } else {
    const made = element(root, '');
    const one = `document.getElementById('app').append(${made});`;
    mount = !one.includes('\n') && one.length <= WIDTH ? one : `const ${elName} = ${made};\ndocument.getElementById('app').append(${elName});`;
  }
  const code = [middle, mount].filter(Boolean).join('\n\n');
  if (/\bReact\b/.test(code.replace(/'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"/g, ''))) throw new Error('uses React itself');

  // Import every NURVUS name the code uses: the example's own imports first, then any it relied on the docs for.
  const used = new Set();
  const usedAst = babel.parseSync(code, { babelrc: false, configFile: false, sourceType: 'module' });
  const refs = (n, parent, key) => {
    if (!n || typeof n.type !== 'string') return;
    if (n.type === 'Identifier') {
      const isKey = (parent.type === 'ObjectProperty' && key === 'key' && !parent.computed) || (parent.type === 'MemberExpression' && key === 'property' && !parent.computed);
      if (!isKey) used.add(n.name);
      return;
    }
    Object.keys(n).forEach((k) => {
      if (k === 'loc' || k === 'extra' || /Comments$/.test(k)) return;
      const v = n[k];
      if (Array.isArray(v)) v.forEach((x) => refs(x, n, k));
      else if (v && typeof v.type === 'string') refs(v, n, k);
    });
  };
  refs(usedAst.program, usedAst, 'program');
  const names = [];
  named.forEach((n) => {
    if (!exportsOf.has(n)) throw new Error(`${n} has no Respawn version`);
    if (!names.includes(n)) names.push(n);
  });
  [...used].filter((n) => exportsOf.has(n) && !declared.has(n) && !names.includes(n) && n !== 'spawn').sort().forEach((n) => names.push(n));
  if (used.has('spawn') && !declared.has('spawn') && !names.includes('spawn')) names.push('spawn');
  const importLine = `import { ${names.join(', ')} } from '@nurvus/ui/respawn';`;
  return `${importLine}\n\n${code}\n`;
}

/**
 * Every example's Respawn code in a component's .md, keyed by the example's React code: the hand-written block
 * after it when it has one, else the made one. `{ code, hand }` or `{ error }`.
 */
export function respawnForMarkdown(markdown, exportsOf) {
  const blocks = [...markdown.matchAll(FENCE)].map((m) => ({ lang: m[1] || '', flags: m[2].trim().split(/\s+/), code: m[3] }));
  const out = {};
  blocks.forEach((block, i) => {
    if (block.lang === 'jsx' && !block.flags.includes('static')) {
      const next = blocks[i + 1];
      if (next && next.flags.includes('respawn')) out[block.code] = { code: next.code.endsWith('\n') ? next.code : `${next.code}\n`, hand: true };
      else out[block.code] = respawnCode(block.code, exportsOf);
    }
  });
  return out;
}

/** The .md with every example's Respawn code in a ```js respawn block after it (for the MCP): hand-written or made. */
export function markdownWithRespawn(markdown, exportsOf) {
  const made = respawnForMarkdown(markdown, exportsOf);
  return markdown.replace(FENCE, (whole, lang, flags, code, offset, all) => {
    if ((lang || '') !== 'jsx' || flags.includes('static')) return whole;
    const after = all.slice(offset + whole.length);
    if (/^\s*```js[ \t]+respawn/.test(after)) return whole;
    const r = made[code];
    return r && r.code ? `${whole}\n\n\`\`\`js respawn\n${r.code.replace(/\n$/, '')}\n\`\`\`` : whole;
  });
}
