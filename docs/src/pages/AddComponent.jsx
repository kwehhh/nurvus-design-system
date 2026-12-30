import React from 'react';
import { Panel, Tag } from '@nurvus/ui';
// The real Tag files, read at build time, so this guide never drifts from them.
import tagTsx from '../../../src/components/Tag/Tag.tsx?raw';
import tagRespawn from '../../../src/respawn/Tag.ts?raw';
import tagScss from '../../../src/components/Tag/Tag.scss?raw';
import tagMd from '../../../src/components/Tag/Tag.md?raw';
import CodeEditor from '../examples/CodeEditor';
import { href } from '../router';
import { t } from '../i18n';
import T, { tx } from '../i18n/T';
import { nameEnglish } from '../i18n/pages';
import './AddComponent.scss';

// Each file in a component folder, and the part of its page it becomes.
const MAP = [
  { file: 'Tag.tsx', from: 'the docblock above the function', to: 'the description under the page title' },
  { file: 'Tag.tsx', from: 'TagProps, with a comment on each prop', to: 'the Props table: type, default, required, description' },
  { file: 'Tag.tsx', from: 'defaults in the parameter list', to: 'the Default column' },
  { file: 'Tag.md', from: 'each ```jsx block', to: 'a live example you can edit' },
  { file: 'Tag.scss', from: 'styles that use theme roles only', to: 'a component that fits every theme' },
  { file: 'src/index.ts', from: 'export { default as Tag } … and its type', to: 'the npm package, and in scope in every example' },
  { file: 'src/css.ts', from: 'one import line for Tag.scss', to: 'its styles in dist/nurvus.css' },
  { file: 'src/respawn/Tag.ts', from: 'the same markup, as plain DOM', to: 'the Respawn page and @nurvus/ui/respawn' },
  { file: 'docs/src/a11y.js', from: 'what it meets, criterion by criterion', to: 'the Accessibility tags on its page' },
];

const STEPS = [
  {
    title: 'Make the folder',
    body: <>One folder per component under <code>src/components/</code>, with three files named after it. The names must match the folder: that is how this site finds it.</>,
  },
  {
    title: 'Write the component',
    body: <>A TypeScript function component (<code>Tag.tsx</code>) with a docblock above it, its defaults in the parameter list, and an exported <code>TagProps</code> interface with a comment on every prop. Extend the root element's HTML attributes and pass the rest of the props through to it.</>,
  },
  {
    title: 'Style it with theme roles',
    body: <>Use <code>var(--nv-surface)</code>, <code>var(--nv-text-muted)</code>, <code>var(--nv-accent)</code> and the other roles, never a hex value. Then every theme fits it without any extra work.</>,
  },
  {
    title: 'Write the examples',
    body: <>In <code>Tag.md</code>: text in Markdown, examples in <code>```jsx</code> blocks. The last JSX in a block renders. Add <code>noeditor</code> after <code>jsx</code> to hide the code, or <code>static</code> to show code only. <strong>The first example is the overview.</strong> It leads the page, above the words, so it shows what the part can do at a glance: its types and tones, with an icon and without, its sizes in a row, its states (disabled, working, an error). One size, one state or one edge case is a section of its own below it (Sizes, Disabled), never the first: a reader who sees only sizes first takes the part for less than it is.</>,
  },
  {
    title: 'Export it',
    body: <>Add the component and its props type to <code>src/index.ts</code>, and its stylesheet to <code>src/css.ts</code>. That puts it in the npm package, in <code>dist/nurvus.css</code>, and in scope in every example on this site.</>,
  },
  {
    title: 'Make the Respawn version',
    body: <>The same markup as plain DOM in <code>src/respawn/Tag.ts</code>, built with <code>spawn()</code> and made updatable, exported from <code>src/respawn/index.ts</code>. Give it a demo and its root element in <code>docs/src/pages/RespawnGuide.jsx</code>.</>,
  },
  {
    title: 'Say what it meets',
    body: <>An entry in <code>docs/src/a11y.js</code>: each WCAG criterion it meets and how, in a sentence. Its page shows them as tags.</>,
  },
  {
    title: 'See it, then ship it',
    body: <><code>npm run docs</code> opens this site at <code>localhost:6061</code>; the new page is in the sidebar and reloads as you save. A push to <code>main</code> redeploys this site, and publishes the next alpha to npm when the package changed.</>,
  },
];

// The tree: [branch drawing, name, class, note]. Notes line up in one column.
const TREE = [
  ['', 'nurvus-design-system/', 'ac-dim'],
  ['├─ ', 'src/', 'ac-dim'],
  ['│  ├─ ', 'components/', 'ac-dim'],
  ['│  │  ├─ ', 'Button/ … Text/', 'ac-dim'],
  ['│  │  └─ ', 'Tag/', 'ac-new', 'one folder per component'],
  ['│  │     ├─ ', 'Tag.tsx', 'ac-jsx', 'the component + TagProps'],
  ['│  │     ├─ ', 'Tag.scss', 'ac-scss', 'styles, theme roles only'],
  ['│  │     └─ ', 'Tag.md', 'ac-md', 'examples, live on this site'],
  ['│  ├─ ', 'respawn/', 'ac-dim'],
  ['│  │  ├─ ', 'Tag.ts', 'ac-jsx', 'the same markup, plain DOM'],
  ['│  │  └─ ', 'index.ts', 'ac-index', 'add one export line'],
  ['│  ├─ ', 'themes/*.json', 'ac-dim', 'the theme colors'],
  ['│  ├─ ', 'css.ts', 'ac-index', 'add its stylesheet'],
  ['│  └─ ', 'index.ts', 'ac-index', 'add its export + type'],
  ['└─ ', 'docs/src/', 'ac-dim'],
  ['   ├─ ', 'a11y.js', 'ac-index', 'what it meets'],
  ['   └─ ', 'pages/RespawnGuide.jsx', 'ac-index', 'its Respawn demo'],
];
const NOTE_COLUMN = 30;

function FileTree() {
  return (
    <pre className="ac-tree" aria-label={ tx('Files for a new component') }>
      { TREE.map(([branch, name, kind, note], i) => (
        // Keyed by row: two files are both index.ts (React warned of a duplicate key).
        <React.Fragment key={ `${i}-${name}` }>
          { branch }<span className={ kind }>{ name }</span>
          { note && <>{ ' '.repeat(Math.max(2, NOTE_COLUMN - branch.length - name.length)) }<span className="ac-note">{ tx(note) }</span></> }
          { i < TREE.length - 1 && '\n' }
        </React.Fragment>
      )) }
    </pre>
  );
}

/** How to add a component: the files, what each becomes, and a real one (Tag). */
export default function AddComponent() {
  // A heading with code in it keeps its English address in every language (as T does for a heading of plain words).
  nameEnglish(tx('<1>src/index.ts</1> and <2>src/css.ts</2> (the lines)').replace(/<\/?\d+>/g, ''), 'src/index.ts and src/css.ts (the lines)');
  return (
    <div className="dx-page ac">
      <h1 className="dx-page-title">{ t('Add a Component') }</h1>
      <p className="dx-lede"><T>
        A component is one folder with three files, plus a few lines elsewhere. This site finds the folder on its own: the
        API table comes from the code, and the examples come from a Markdown file. <a href={ href('Components', 'Tag') }>Tag</a> was added exactly this way,
        so it is the example below.
      </T></p>

      <div className="ac-visual">
        <Panel title={ tx('The Files') } padding="small">
          <FileTree />
        </Panel>
        <Panel title={ tx('What Each Part Becomes') } padding="small">
          <ul className="ac-map">
            { MAP.map((m) => (
              <li key={ m.from }>
                <Tag tone={ m.file.endsWith('.md') ? 'success' : m.file.endsWith('.scss') ? 'warning' : m.file.includes('index') ? 'info' : 'accent' }>{ m.file }</Tag>
                <span className="ac-from">{ tx(m.from) }</span>
                <span className="ac-arrow" aria-hidden="true">→</span>
                <span className="ac-to">{ tx(m.to) }</span>
              </li>
            )) }
          </ul>
        </Panel>
      </div>

      <h2 className="ac-h2"><T>Steps</T></h2>
      <ol className="ac-steps">
        { STEPS.map((s) => (
          <li key={ s.title }>
            <h3><T>{ s.title }</T></h3>
            <p><T>{ s.body }</T></p>
          </li>
        )) }
      </ol>

      <h2 className="ac-h2"><T>The Real Files: Tag</T></h2>
      <p className="dx-lede"><T>Read straight from the repository when this site is built.</T></p>
      <h3 className="ac-file"><code>src/components/Tag/Tag.tsx</code></h3>
      <div className="dx-example"><CodeEditor value={ tagTsx } readOnly label="Tag.tsx" /></div>
      <h3 className="ac-file"><code>src/components/Tag/Tag.scss</code></h3>
      <div className="dx-example"><CodeEditor value={ tagScss } readOnly lang="text" label="Tag.scss" /></div>
      <h3 className="ac-file"><code>src/components/Tag/Tag.md</code></h3>
      <div className="dx-example"><CodeEditor value={ tagMd } readOnly lang="text" label="Tag.md" /></div>
      <h3 className="ac-file"><T><code>src/index.ts</code> and <code>src/css.ts</code> (the lines)</T></h3>
      <div className="dx-example"><CodeEditor value={ "// src/index.ts\nexport { default as Tag } from './components/Tag/Tag';\nexport type { TagProps, TagTone } from './components/Tag/Tag';\n\n// src/css.ts\nimport './components/Tag/Tag.scss';" } readOnly label={ tx('index.ts and css.ts lines') } /></div>
      <h3 className="ac-file"><code>src/respawn/Tag.ts</code></h3>
      <div className="dx-example"><CodeEditor value={ tagRespawn } readOnly label="respawn/Tag.ts" /></div>

      <h2 className="ac-h2"><T>Before You Push</T></h2>
      <ul className="ac-checklist">
        <li><T>Every prop has a type in its props interface and a one-line comment, and <code>npm run typecheck</code> passes.</T></li>
        <li><T>The React and Respawn versions draw the same markup, and both are exported.</T></li>
        <li><T>No hex colors in the <code>.scss</code>: theme roles only. Check it in a light and a dark theme.</T></li>
        <li><T>The first example is the overview: every type, icons, sizes and states in one compact example. Then one example per variant, so each shows up on the page.</T></li>
        <li><T><code>npm run build</code> passes. It also re-checks every theme's contrast.</T></li>
      </ul>
    </div>
  );
}
