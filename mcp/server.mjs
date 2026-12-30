#!/usr/bin/env node
// @nurvus/mcp: the NURVUS design system for coding agents, over MCP (stdio).
// Components with their props and examples, themes and role tokens, icons,
// spacing, and the guides, in the words of https://design.nurvus.ai.
// No dependencies: JSON-RPC 2.0, one message per line, on stdin and stdout.
// Anything for people goes to stderr; stdout carries only protocol messages.
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(fs.readFileSync(path.join(here, 'package.json'), 'utf8'));
let data;
try {
  data = JSON.parse(fs.readFileSync(path.join(here, 'data.json'), 'utf8'));
} catch (e) {
  process.stderr.write('@nurvus/mcp: data.json is missing. In the repo, run `node mcp/build.mjs` first.\n');
  process.exit(1);
}

const PROTOCOLS = ['2025-06-18', '2025-03-26', '2024-11-05'];
const INSTRUCTIONS = [
  'NURVUS UI (npm @nurvus/ui) is a React 16.8-19 component library with plain-DOM twins (Respawn) and nine themes built on 41 role tokens. Some components also come for React Native (npm @nurvus/native, same names and props).',
  'Before writing UI with it: call get_component for every component you use (its props, rules and examples), and get_guide("writing") and get_guide("actions") for labels and button placement.',
  'Style with the role tokens (var(--nv-accent), var(--nv-text)…, see get_tokens) and the spacing scale (get_guide("spacing")), never raw hex or off-grid pixels.',
  `Data built from ${data.builtFrom.repo}@${data.builtFrom.commit || '?'} on ${data.builtFrom.date}; the live docs are ${data.site}.`,
].join(' ');

// Helpers ------------------------------------------------------------------
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
const findComponent = (name) => data.components.find((c) => norm(c.name) === norm(name));
const findTheme = (id) => data.themes.find((t) => norm(t.id) === norm(id) || norm(t.name) === norm(id));
const findGuide = (id) => data.guides.find((g) => norm(g.id) === norm(id) || norm(g.title) === norm(id));
/** Letters to change to turn a into b (Levenshtein). */
function distance(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    const row = [i];
    for (let j = 1; j <= b.length; j += 1) row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = row;
  }
  return prev[b.length];
}
/** The names `want` probably meant: a typo away, or one inside the other. */
function close(want, names) {
  const w = norm(want);
  const near = names.filter((n) => { const x = norm(n); return x.includes(w) || w.includes(x) || distance(w, x) <= Math.max(1, Math.floor(x.length / 4)); });
  return near.length ? `Did you mean ${near.slice(0, 5).join(', ')}?` : '';
}
const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n+/g, ' ');

class ToolError extends Error {}

// Tools --------------------------------------------------------------------
// A component's line in list_components.
const called = (c) => (c.keywords && c.keywords.length ? c.keywords.join(', ') : '');
const line = (c) => `- **${c.name}**: ${c.description.split('\n')[0] || '(no description)'}${called(c) ? ` Also called: ${called(c)}.` : ''}${[c.respawn && 'Respawn', c.native && 'React Native'].filter(Boolean).length ? ` (also ${[c.respawn && 'Respawn', c.native && 'React Native'].filter(Boolean).join(', ')})` : ''}`;

const TOOLS = [
  {
    name: 'list_components',
    title: 'List NURVUS components',
    description: 'Every component in @nurvus/ui, with what it is for and the other names it goes by (a toast, a popup, a chip). Start here, then call get_component for the ones you use.',
    inputSchema: { type: 'object', properties: {} },
    run: () => [
      `# @nurvus/ui components (${data.components.length})`,
      '',
      // The charts last, under their own heading, as the docs' sidebar has them (Visualizations).
      ...data.components.filter((c) => c.category !== 'Visualizations').map(line),
      '',
      ...(data.components.some((c) => c.category === 'Visualizations')
        ? ['## Visualizations (charts)', '', ...data.components.filter((c) => c.category === 'Visualizations').map(line), '']
        : []),
      'Import from `@nurvus/ui` (React) or `@nurvus/ui/respawn` (plain DOM). Call get_component for props, rules and examples.',
    ].join('\n'),
  },
  {
    name: 'get_component',
    title: 'Get a NURVUS component',
    description: 'One component: what it is, its props (type, default, required), the rules for using it, and its examples, as on the docs site: each in React (```jsx), then the same in Respawn, plain DOM (```js respawn), then, for a component @nurvus/native has, in React Native (```jsx native).',
    inputSchema: { type: 'object', properties: { name: { type: 'string', description: 'The component, e.g. "Button", "TextField", "Sheet".' } }, required: ['name'] },
    run: ({ name }) => {
      const c = findComponent(name);
      if (!c) throw new ToolError(`No component "${name}". ${close(name, data.components.map((x) => x.name)) || 'Call list_components for the names.'}`);
      const props = c.props.length
        ? ['| Prop | Type | Default | Required | Description |', '|---|---|---|---|---|', ...c.props.map((p) => `| \`${p.name}\` | \`${cell(p.type)}\` | ${p.default === undefined ? '' : `\`${cell(p.default)}\``} | ${p.required ? 'yes' : ''} | ${cell(p.description)} |`)].join('\n')
        : (c.parseError ? `(the props could not be read: ${c.parseError})` : '(no props)');
      return [
        `# ${c.name}`,
        '',
        c.description,
        '',
        ...(called(c) ? [`Also called: ${called(c)}.`, ''] : []),
        `\`\`\`js\nimport { ${c.name} } from '@nurvus/ui';${c.respawn ? `\n// without React: import { ${c.name} } from '@nurvus/ui/respawn';` : ''}${c.native ? `\n// React Native: import { ${c.name} } from '@nurvus/native';` : ''}\n\`\`\``,
        '',
        '## Props',
        '',
        props,
        '',
        '## Usage and examples',
        '',
        c.markdown.replace(/```(\w+) static/g, '```$1').trim() || '(none)',
        '',
        `Docs page: ${c.url}`,
      ].join('\n');
    },
  },
  {
    name: 'list_themes',
    title: 'List NURVUS themes',
    description: 'The nine themes: id, light or dark, what each is for, and how to load and switch them.',
    inputSchema: { type: 'object', properties: {} },
    run: () => [
      '# Themes',
      '',
      ...data.themes.map((t) => `- **${t.name}** (\`${t.id}\`, ${t.mode}${t.status ? `, ${t.status}` : ''}): ${t.summary || ''} Best for: ${t.bestFor || ''}`),
      '',
      'Apollo White is in the core CSS and needs no setup. Any other theme is its own file: `import \'@nurvus/ui/themes/<id>.css\'` (or `themes/all.css`), then `<html data-theme="<id>">` or `setTheme(\'<id>\')` from `@nurvus/ui`. Themes nest: `data-theme` on any element.',
      'Call get_theme for one theme\'s token values, get_guide("applying-a-theme") for the step by step.',
    ].join('\n'),
  },
  {
    name: 'get_theme',
    title: 'Get a NURVUS theme',
    description: 'One theme: its description and the value of every role token in it.',
    inputSchema: { type: 'object', properties: { id: { type: 'string', description: 'The theme id or name, e.g. "tokyo-neon" or "Apollo White".' } }, required: ['id'] },
    run: ({ id }) => {
      const t = findTheme(id);
      if (!t) throw new ToolError(`No theme "${id}". The themes: ${data.themes.map((x) => x.id).join(', ')}.`);
      const values = t.colors || t.roles || t.tokens || {};
      const rows = Object.entries(values).map(([role, v]) => `| \`--nv-${role}\` | \`${typeof v === 'object' ? JSON.stringify(v) : v}\` | ${cell(data.roles[role]?.use)} |`);
      if (t.raised) rows.push(`| \`--nv-raised\` | \`${t.raised}\` | Worked out, not a role: the lighter of bg and surface, the color a thing lifted off the page takes (an outline Button). |`);
      if (t.shade) rows.push(`| \`--nv-shade\` | \`${t.shade}\` | Worked out, not a role: the darker of bg and surface, where a card that fades ends (Panel variant="gradient"). |`);
      const rest = Object.fromEntries(Object.entries(t).filter(([k]) => !['colors', 'roles', 'tokens', 'raised', 'shade', 'description', 'url'].includes(k)));
      return [
        `# ${t.name} (\`${t.id}\`)`,
        '',
        t.description || '',
        '',
        `Load: \`import '@nurvus/ui/themes/${t.id}.css';\`${t.id === 'apollo-white' ? ' (not needed: it is the default, in the core CSS)' : ''} Apply: \`<html data-theme="${t.id}">\` or \`setTheme('${t.id}')\`.`,
        '',
        rows.length ? ['| Token | Value | Use |', '|---|---|---|', ...rows].join('\n') : '',
        '',
        '```json',
        JSON.stringify(rest, null, 2),
        '```',
        '',
        `Docs page: ${t.url}`,
      ].join('\n');
    },
  },
  {
    name: 'get_tokens',
    title: 'Get the NURVUS role tokens',
    description: 'The 41 role tokens every theme fills (--nv-bg, --nv-text, --nv-accent…): what each is for and the contrast it is checked at. Style with these, never raw colors.',
    inputSchema: { type: 'object', properties: {} },
    run: () => [
      '# Role tokens',
      '',
      'Every theme sets all of them. Use them as CSS variables: `var(--nv-<role>)`.',
      '',
      '| Token | Group | Use | Checked |',
      '|---|---|---|---|',
      ...Object.entries(data.roles).map(([role, r]) => `| \`--nv-${role}\` | ${cell(r.group)} | ${cell(r.use)} | ${r.check ? cell(`${r.check.min}:1 against ${(r.check.against || []).join(', ')}${r.check.note ? ` (${r.check.note})` : ''}`) : ''} |`),
      '',
      'Every theme also gets `--nv-raised`, worked out, not picked: the lighter of `--nv-bg` and `--nv-surface`, the color a thing lifted off the page takes (white in a light theme, the raised card in a dark one; an outline Button\'s fill), and `--nv-shade`, the darker of the two: where a card that fades ends (Panel `variant="gradient"` runs from raised at its top to shade at its foot).',
      '',
      `Spacing steps (px, as \`--space--<n>\` in rem): ${data.spacing.join(', ')}. Breakpoints: ${Object.entries(data.breakpoints).map(([k, v]) => `${k} ${v}px`).join(', ')}.`,
      ...(data.phone ? ['', `On a phone (a window under ${data.phone.below}px wide) the screen's edges and windows keep ${data.phone.edge ?? data.phone.frame.phone}: the page's frame (${data.phone.frame.desk} on a desk, ${data.phone.frame.phone} on a phone), a top bar's sides, a Modal's distance from the screen's edge and the padding inside a window (Modal, Sheet; a desk keeps the same inside them, so a window is framed alike on every side at every width), whose sections and fields stay as far apart as on a desk. Cards take ${data.phone.space} where a desk keeps ${data.phone.deskSpace}: the padding inside a card (Panel, StatTile), the gap of a grid of cards, the gap between blocks stacked down the page and between the rows of a list. Controls keep their sizes, their own padding and the 44px a finger gets; sections stay 24 apart. The parts do it themselves; for an app's own layout use \`PHONE\`, \`isPhone(width)\`, \`phoneSpace(16, width)\` (a card's step) and \`pageFrame(width)\` (the page's frame) from @nurvus/ui, @nurvus/ui/respawn or @nurvus/native (get_guide("spacing"), On a Phone). A sticky, blurred bar that a menu hangs from must not clip either axis (no overflow clip or hidden on it): iPhone Safari stops drawing the menu once it has opened.`] : []),
    ].join('\n'),
  },
  {
    name: 'list_icons',
    title: 'List NURVUS icons',
    description: 'The icon names for <Icon name="…"> and for Button\'s icon prop. Optionally filtered.',
    inputSchema: { type: 'object', properties: { query: { type: 'string', description: 'Only names containing this, e.g. "arrow".' } } },
    run: ({ query } = {}) => {
      const names = query ? data.icons.filter((n) => norm(n).includes(norm(query))) : data.icons;
      return names.length
        ? `${names.length} icon${names.length === 1 ? '' : 's'}${query ? ` matching "${query}"` : ''}: ${names.join(', ')}\n\nUse: \`<Icon name="${names[0]}" />\`, or \`<Button icon="${names[0]}">\`. Icons are 1em: they follow the text size.`
        : `No icon matching "${query}". ${data.icons.length} icons in all: call list_icons with no query to see them.`;
    },
  },
  {
    name: 'get_guide',
    title: 'Get a NURVUS guide',
    description: `A guide from the docs site, as text: ${data.guides.map((g) => `${g.id} (${g.summary})`).join('; ')}.`,
    inputSchema: { type: 'object', properties: { topic: { type: 'string', enum: data.guides.map((g) => g.id), description: 'The guide.' } }, required: ['topic'] },
    run: ({ topic }) => {
      const g = findGuide(topic);
      if (!g) throw new ToolError(`No guide "${topic}". The guides: ${data.guides.map((x) => x.id).join(', ')}.`);
      return `${g.text}\n\nOn the site: ${g.url}`;
    },
  },
  {
    name: 'search',
    title: 'Search the NURVUS docs',
    description: 'Search every component, guide and theme for words, e.g. "disabled", "confirm", "touch target", or a component by another name ("toast", "popup", "drawer"). Returns where each match is and the tool to read it.',
    inputSchema: { type: 'object', properties: { query: { type: 'string', description: 'Words to look for.' } }, required: ['query'] },
    run: ({ query }) => {
      const words = String(query || '').toLowerCase().split(/\s+/).filter(Boolean);
      if (!words.length) throw new ToolError('Give some words to search for.');
      const docs = [
        ...data.components.map((c) => ({ where: `component ${c.name}`, read: `get_component("${c.name}")`, called: called(c), text: `${c.name}\n${called(c)}\n${c.description}\n${c.props.map((p) => `${p.name} ${p.description}`).join('\n')}\n${c.markdown}` })),
        ...data.guides.map((g) => ({ where: `guide ${g.title}`, read: `get_guide("${g.id}")`, text: g.text })),
        ...data.themes.map((t) => ({ where: `theme ${t.name}`, read: `get_theme("${t.id}")`, text: JSON.stringify(t) })),
      ];
      const hits = [];
      for (const d of docs) {
        const low = d.text.toLowerCase();
        if (!words.every((w) => low.includes(w))) continue;
        // A word in its name, or in one of its other names ("toast" for ToastHost), puts it ahead of a page that only mentions it.
        const score = words.reduce((n, w) => n + low.split(w).length - 1, 0) + (words.some((w) => d.where.toLowerCase().includes(w)) ? 20 : 0) + (d.called && words.some((w) => d.called.includes(w)) ? 20 : 0);
        const at = low.indexOf(words[0]);
        const snippet = d.text.slice(Math.max(0, at - 120), at + 200).replace(/\s+/g, ' ').trim();
        hits.push({ ...d, score, snippet });
      }
      hits.sort((a, b) => b.score - a.score);
      return hits.length
        ? [`${hits.length} place${hits.length === 1 ? '' : 's'} mention "${query}"${hits.length > 8 ? ' (the 8 likeliest)' : ''}:`, '', ...hits.slice(0, 8).map((h) => `- **${h.where}** (read: ${h.read}): …${h.snippet}…`)].join('\n')
        : `Nothing mentions all of "${query}". Try fewer words, or list_components / get_guide.`;
    },
  },
];

// Protocol -----------------------------------------------------------------
const send = (msg) => process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', ...msg })}\n`);
const fail = (id, code, message) => send({ id, error: { code, message } });

function handle(msg) {
  const { id, method, params = {} } = msg;
  const isRequest = id !== undefined && id !== null;
  switch (method) {
    case 'initialize': {
      const asked = params.protocolVersion;
      return send({ id, result: {
        protocolVersion: PROTOCOLS.includes(asked) ? asked : PROTOCOLS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: 'nurvus', title: 'NURVUS design system', version: pkg.version },
        instructions: INSTRUCTIONS,
      } });
    }
    case 'ping':
      return isRequest ? send({ id, result: {} }) : undefined;
    case 'tools/list':
      return send({ id, result: { tools: TOOLS.map(({ run, ...t }) => t) } });
    case 'tools/call': {
      const tool = TOOLS.find((t) => t.name === params.name);
      if (!tool) return fail(id, -32602, `Unknown tool: ${params.name}`);
      try {
        return send({ id, result: { content: [{ type: 'text', text: tool.run(params.arguments || {}) }] } });
      } catch (e) {
        if (!(e instanceof ToolError)) process.stderr.write(`@nurvus/mcp: ${params.name} failed: ${e.stack || e}\n`);
        return send({ id, result: { content: [{ type: 'text', text: e.message }], isError: true } });
      }
    }
    default:
      // Notifications (initialized, cancelled…) need no answer; an unknown request gets "method not found".
      if (isRequest) return fail(id, -32601, `Method not found: ${method}`);
      return undefined;
  }
}

const lines = readline.createInterface({ input: process.stdin });
lines.on('line', (line) => {
  if (!line.trim()) return;
  let msg;
  try { msg = JSON.parse(line); } catch (e) { return fail(null, -32700, 'Parse error'); }
  if (Array.isArray(msg)) { msg.forEach(handle); return undefined; }
  return handle(msg);
});
lines.on('close', () => process.exit(0));
