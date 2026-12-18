import React from 'react';
import { Table, Tag } from '@nurvus/ui';
import Example from '../examples/Example';
import { href } from '../router';
import './Guides.scss';

// John, 17 Dec 2026: "lets build this.. and add this on the NURVUS Docs page how to enable it.. and why". The numbers
// are the gate's own (probePieces): a tiny app with OptionCard, ThemeSwatch and ImageFallback, built for production.
const SIZES = [
  { key: 'vite', what: 'Vite (or Rollup)', size: '15.7 KB', note: 'Script 12.3 KB, styles 3.4 KB, as two files.' },
  { key: 'webpack', what: 'webpack 5', size: '13.3 KB', note: 'The styles ride in the script (style-loader).' },
  { key: 'whole', what: 'Before: the whole package in one file', size: '76.7 KB', note: 'Every component and all its styles, whatever the app used.' },
];

const SETUPS = [
  { key: 'bundler', setup: 'Vite, webpack 5', gets: 'pieces', note: 'Nothing to turn on: they read the package\'s "exports" and pick the pieces. Tested on every change to NURVUS.' },
  // Measured 17 Dec 2026 with esbuild 0.28: it drops the parts' scripts but keeps every part's CSS (CSS imported from a
  // script it leaves out still comes along). Three parts: 29.5 KB gzipped, against 86.9 KB for the one file.
  { key: 'esbuild', setup: 'esbuild', gets: 'script', note: 'The script holds only what you import, but esbuild keeps the styles of every part, even those it leaves out: 29.5 KB instead of 86.9 KB for three parts.' },
  { key: 'others', setup: 'Rollup, Parcel 2 and others', gets: 'untested', note: 'Not tested yet. A bundler that reads "exports" and drops the styles of parts it leaves out gets only what you import.' },
  { key: 'node', setup: 'Node, Vitest, Jest, server rendering', gets: 'whole', note: 'The one file, as before: the pieces import their CSS, which only a bundler can load.' },
  { key: 'require', setup: 'require(\'@nurvus/ui\'), webpack 4', gets: 'whole', note: 'The one file, as before.' },
  { key: 'script', setup: 'A <script> tag, no bundler', gets: 'whole', note: 'dist/index.js (React) or dist/respawn.js (Respawn), as before.' },
];

const GETS = {
  pieces: <Tag tone="success">Only what you import</Tag>,
  script: <Tag tone="warning">Script only</Tag>,
  untested: <Tag tone="warning">Not tested</Tag>,
  whole: <Tag tone="info">Everything</Tag>,
};

const USE = `// Import from the package, as always: a production build keeps only these three.
import { OptionCard, ThemeSwatch, ImageFallback } from '@nurvus/ui';`;

// Checked 17 Dec 2026 with Vite: nurvus.ThemeSwatch from `import * as nurvus` adds 8.8 KB, the same as a named import;
// Object.keys(nurvus) adds 102.7 KB. So the namespace import is fine; what costs is a part picked while the app runs.
const NOT = `// These bring the whole package:
import '@nurvus/ui/dist/index.js';         // the one file, by its path
const { Button } = require('@nurvus/ui');  // require gets the one file
const Part = nurvus[name];                 // a part picked by name while the app runs`;

const CHECK = `npx vite build
# Vite lists each file it wrote, with its size gzipped. NURVUS's styles are in the .css file;
# the parts you import are in the .js files, with your app and React.`;

/** Get started › Only What You Import: tree shaking, what turns it on, and why. */
export default function OnlyWhatYouImport() {
  return (
    <div className="dx-page gd">
      <h1 className="dx-page-title">Only What You Import</h1>
      <p className="dx-lede">
        Your app downloads only the NURVUS parts it imports. With Vite or webpack 5 there is nothing to turn on: import
        from <code>@nurvus/ui</code> as usual and build for production.
      </p>

      <h2 className="gd-h2">Why</h2>
      <p className="gd-p">
        NURVUS used to ship as one file with every component and all their styles inside. A bundler can&apos;t see
        into that file, so every app downloaded all of it, even for one button. Now the package also ships each part
        as its own file, with its own styles beside it. Your bundler follows your imports and leaves the rest out (this
        is called tree shaking). Splitting your app into lazily loaded pages doesn&apos;t do this: it changes when a
        file downloads, not what is in it.
      </p>
      <p className="gd-p">
        What it saves, for an app that uses three parts (OptionCard, ThemeSwatch and ImageFallback), gzipped:
      </p>
      <div className="dx-table-scroll" data-label="What NURVUS adds to an app">
        <Table
          className="gd-api"
          columns={ [
            { dataKey: 'what', title: 'Built with' },
            { dataKey: 'size', title: 'NURVUS adds', render: (v) => <strong>{ v }</strong> },
            { dataKey: 'note', title: 'Notes' },
          ] }
          data={ SIZES }
        />
      </div>
      <p className="gd-p">
        The parts look exactly the same either way: the test suite builds that app both ways and compares every pixel,
        in all nine themes.
      </p>

      <h2 className="gd-h2">How to Turn It On</h2>
      <p className="gd-p">It is on when Vite or webpack 5 builds your app. What each setup gets:</p>
      <div className="dx-table-scroll" data-label="What each setup gets">
        <Table
          className="gd-api"
          columns={ [
            { dataKey: 'setup', title: 'Your setup' },
            { dataKey: 'gets', title: 'Gets', render: (v) => GETS[v] },
            { dataKey: 'note', title: 'Notes' },
          ] }
          data={ SETUPS }
        />
      </div>
      <Example owner="Guide" code={ USE } mode="static" />
      <ul className="gd-list">
        <li><strong>Build for production.</strong> A dev server loads more; the production build is what visitors download.</li>
        <li><strong>Use <code>import</code>, not <code>require</code>.</strong></li>
        <li>
          <strong>Import parts by name</strong>, from <code>@nurvus/ui</code>, not from a file inside the package.{' '}
          <code>import * as nurvus</code> works too, as long as the code says which part (<code>nurvus.Button</code>).
        </li>
        <li><strong>Leave your bundler&apos;s <code>sideEffects</code> setting on</strong> (it is, unless you turned it off).</li>
      </ul>
      <Example owner="Guide" code={ NOT } mode="static" />

      <h2 className="gd-h2">What Always Comes Along</h2>
      <ul className="gd-list">
        <li>
          <strong>The core styles</strong>: the spacing and type tokens and the default theme, Apollo White. Every
          part is drawn with them. Other themes stay their own small files:{' '}
          <a href={ href('Themes', 'Applying a theme') }>Applying a theme</a>.
        </li>
        <li>
          <strong>The saved-theme restore</strong>, with the list of themes it checks a saved choice against (about
          5 KB). A visitor&apos;s theme still comes back by itself on load.
        </li>
        <li>
          <strong>What a part is made of</strong>: OptionCard brings Icon, and Icon brings its icons (all of them, for
          now: about 5 KB).
        </li>
      </ul>

      <h2 className="gd-h2">Check It</h2>
      <p className="gd-p">
        Build for production and read the sizes your bundler prints. Only the parts you import should be in it: search
        the built files for a part you don&apos;t use (its class name, such as <code>image-viewer</code>) and it
        isn&apos;t there.
      </p>
      <Example owner="Guide" code={ CHECK } mode="static" lang="text" />

      <h2 className="gd-h2">Respawn</h2>
      <p className="gd-p">
        <a href={ href('Respawn') }>Respawn</a> (<code>@nurvus/ui/respawn</code>) is still one file, with every
        component, whatever you use.
      </p>
    </div>
  );
}
