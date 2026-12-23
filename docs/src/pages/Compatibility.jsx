import React from 'react';
import { Table, Tag } from '@nurvus/ui';
import { href } from '../router';
import './Guides.scss';

const ROWS = [
  { key: 'react', what: 'React 16.8, 17, 18, 19', level: 'full', how: "import { Button } from '@nurvus/ui'", note: 'Every component, with TypeScript types. Tested on React 16.14, 18.3 and 19.3.' },
  { key: 'respawn', what: 'Respawn', level: 'full', how: "import { Button } from '@nurvus/ui/respawn'", note: 'Every component as plain DOM, same props and markup as React. No React needed.' },
  { key: 'html', what: 'No framework (plain HTML and JavaScript)', level: 'full', how: '<script src=".../dist/respawn.js">', note: 'The Respawn build works on any page: window.nurvusRespawn has every component.' },
  { key: 'ts', what: 'TypeScript', level: 'full', how: "import type { ButtonProps } from '@nurvus/ui'", note: 'Types ship with the package, for both React and Respawn.' },
  { key: 'other', what: 'Vue, Svelte, Angular, Solid and others', level: 'styles', how: "@nurvus/ui/nurvus.css + themes/<id>.css", note: 'The themes, the CSS and the theme API (@nurvus/ui/theme). No components wrapped for these frameworks yet; the Respawn elements can be mounted by hand.' },
  { key: 'native', what: 'React Native (iPhone, Android)', level: 'native', how: "import { Button } from '@nurvus/native'", note: 'The same parts, props, themes and sizes, drawn with React Native views; not every part yet (Get Started › React Native). Design tools take the theme colors as data: @nurvus/ui/themes/<id>.json.' },
];

const LEVEL = {
  full: <Tag tone="success">Full</Tag>,
  styles: <Tag tone="info">Themes and styles</Tag>,
  colors: <Tag tone="info">Colors</Tag>,
  native: <Tag tone="info">Its own package</Tag>,
  pieces: <Tag tone="success">Only what you import</Tag>,
  script: <Tag tone="warning">Script only</Tag>,
  untested: <Tag tone="warning">Not tested</Tag>,
  whole: <Tag tone="info">Everything</Tag>,
};

// The Bundle Size page has the why and the numbers; here, what each bundler gets (measured 17 Dec 2026).
const BUNDLERS = [
  { key: 'pieces', what: 'Vite, webpack 5', level: 'pieces', note: 'Your app downloads only the parts it imports, with nothing to turn on. Tested on every change to NURVUS.' },
  { key: 'esbuild', what: 'esbuild', level: 'script', note: 'The script holds only what you import; the styles of every part come along.' },
  { key: 'others', what: 'Rollup, Parcel 2 and others', level: 'untested', note: 'Not tested yet.' },
  { key: 'whole', what: 'require(\'@nurvus/ui\'), webpack 4, a <script> tag', level: 'whole', note: 'The one file, with every part.' },
];

const columns = (first) => [
  { dataKey: 'what', title: first },
  { dataKey: 'level', title: 'Support', render: (v) => LEVEL[v] },
];

/** Get started › Compatibility: what NURVUS UI works with, stated up front (was "Supported Libraries"). */
export default function Compatibility() {
  return (
    <div className="dx-page gd">
      <h1 className="dx-page-title">Compatibility</h1>
      <p className="dx-lede">
        What NURVUS UI works with, before you install it: frameworks, browsers, bundlers and server rendering. The
        components come in two versions with the same props, <a href={ href('Guides', 'React') }>React</a> and
        {' '}<a href={ href('Respawn') }>Respawn</a> (plain DOM, no React). The themes work everywhere.
      </p>

      <h2 className="gd-h2">Frameworks</h2>
      <div className="dx-table-scroll" data-label="Frameworks">
        <Table
          className="gd-api"
          columns={ [
            ...columns('Framework'),
            { dataKey: 'how', title: 'How', render: (v) => <code>{ v }</code> },
            { dataKey: 'note', title: 'Notes' },
          ] }
          data={ ROWS }
        />
      </div>

      <h2 className="gd-h2">Browsers</h2>
      <p className="gd-p">
        Current Chrome and Edge (111 and newer), Safari (16.2 and newer) and Firefox (113 and newer). The CSS uses
        {' '}<code>color-mix()</code> and <code>:where()</code>, which older browsers don&apos;t have.
      </p>

      <h2 className="gd-h2">Bundlers</h2>
      <p className="gd-p">
        What a production build of your app downloads of NURVUS. Why, and how much it saves:{' '}
        <a href={ href('Guides', 'Bundle size') }>Bundle Size</a>.
      </p>
      <div className="dx-table-scroll" data-label="Bundlers">
        <Table className="gd-api" columns={ [...columns('Bundler'), { dataKey: 'note', title: 'Notes' }] } data={ BUNDLERS } />
      </div>

      <h2 className="gd-h2">Server Rendering</h2>
      <p className="gd-p">
        Next.js, Remix and other server rendering aren&apos;t tested yet. On the server the package skips its
        browser-only theme restore, and Node, Vitest and Jest get the one file (<code>dist/index.js</code>), which
        needs no bundler.
      </p>

      <h2 className="gd-h2">What You Install</h2>
      <ul className="gd-list">
        <li><strong>React apps:</strong> React and React DOM are peer dependencies (you bring your own, 16.8 to 19). The package&apos;s other dependencies are <code>classnames</code> and the two fonts below.</li>
        <li><strong>Everyone else:</strong> nothing else. The Respawn build and the CSS import nothing (the fonts come only with <code>fonts.css</code>).</li>
        <li><strong>Fonts:</strong> <code>{ "import '@nurvus/ui/fonts.css';" }</code> loads Inter (one variable file, every weight) and JetBrains Mono from <code>@fontsource-variable/inter</code> and <code>@fontsource/jetbrains-mono</code>, which it installs. Without that import the system font is used.</li>
      </ul>
    </div>
  );
}
