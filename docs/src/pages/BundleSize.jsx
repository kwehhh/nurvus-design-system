import React from 'react';
import { BarList, SunburstChart, Table, Tag } from '@nurvus/ui';
import Example from '../examples/Example';
import RespawnWays from '../components/RespawnWays';
import { href } from '../router';
import { BY_PARTS, DOWNLOADS, RESPAWN, THEME_API_KB } from './bundleSizeData';
import './Guides.scss';

// John, 17 Dec 2026: "lets build this.. and add this on the NURVUS Docs page how to enable it.. and why". Renamed from
// "Only What You Import" on 18 Dec ("just keep Bundle Size", "Ala cart style"), with the bundle analyzer's sunburst at
// the top ("use the example I shared"). The numbers: ./bundleSizeData.js.
const SETUPS = [
  { key: 'bundler', setup: 'Vite, webpack 5', gets: 'pieces', note: 'Nothing to turn on: they read the package\'s "exports" and pick the pieces, from @nurvus/ui and from @nurvus/ui/respawn. Tested on every change to NURVUS.' },
  // Measured 17 Dec 2026 with esbuild 0.28: it drops the parts' scripts but keeps every part's CSS (CSS imported from a
  // script it leaves out still comes along). Three parts: 29.5 KB gzipped, against 86.9 KB for the one file.
  { key: 'esbuild', setup: 'esbuild', gets: 'script', note: 'The script holds only what you import, but esbuild keeps the styles of every part, even those it leaves out: 29.5 KB instead of 86.9 KB for three parts.' },
  { key: 'others', setup: 'Rollup, Parcel 2 and others', gets: 'untested', note: 'Not tested yet. A bundler that reads "exports" and drops the styles of parts it leaves out gets only what you import.' },
  { key: 'node', setup: 'Node, Vitest, Jest, server rendering', gets: 'whole', note: 'The one file, as before: the pieces import their CSS, which only a bundler can load.' },
  { key: 'require', setup: 'require(\'@nurvus/ui\'), webpack 4', gets: 'whole', note: 'The one file, as before.' },
  // 20 Dec 2026 (phase 2, for johnyagiz.dev): Respawn as browser-ready ES modules, dist/browser.
  { key: 'browser', setup: 'Respawn in a browser, no bundler', gets: 'pieces', note: 'dist/browser: each part its own ES module, as a browser loads it. nurvus-vendor copies the parts a page uses into your site (Respawn, below).' },
  { key: 'script', setup: 'A <script> tag, no bundler', gets: 'whole', note: 'dist/index.js (React) or dist/respawn.js (Respawn), as before.' },
];

const GETS = {
  pieces: <Tag tone="success">Only what you import</Tag>,
  script: <Tag tone="warning">Script only</Tag>,
  untested: <Tag tone="warning">Not tested</Tag>,
  whole: <Tag tone="info">Everything</Tag>,
};

const kb = (n) => `${(n / 1024).toFixed(1)} KB`;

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

// Respawn in pieces: the command, and the page it prints the tags for (20 Dec 2026).
const VENDOR = `npx -p @nurvus/ui nurvus-vendor --parts Button,Tag,Progress --theme tokyo-neon --out js/nurvus
# In a project that has @nurvus/ui installed: npx nurvus-vendor --parts …
# Every part and theme: npx -p @nurvus/ui nurvus-vendor --list`;

const VENDOR_PAGE = `<html data-theme="tokyo-neon">
<head>
  <link rel="stylesheet" href="/js/nurvus/nurvus.css">
  <link rel="stylesheet" href="/js/nurvus/themes/tokyo-neon.css">
  <link rel="modulepreload" href="/js/nurvus/nurvus.js">
  <link rel="modulepreload" href="/js/nurvus/respawn/Button.js">
  <!-- … a modulepreload for each script: nurvus-vendor prints them all -->
</head>
<body>
  <script type="module">
    import { Button, Tag, Progress } from '/js/nurvus/nurvus.js';
    document.body.append(Button({ children: 'Hello, World!' }));
  </script>
</body>
</html>`;

// C under Who Picks the Parts (21 Dec 2026): the pieces nurvus-vendor copied, joined into one file by esbuild (not part
// of NURVUS). Checked with esbuild 0.28.2 on the four parts: the same pixels as the pieces in all nine themes.
const JOIN = `npx -p @nurvus/ui nurvus-vendor --parts Button,Tag,Progress --out js/nurvus
npx esbuild js/nurvus/nurvus.js --bundle --minify --format=esm --outfile=js/nurvus.min.js
# The page imports from /js/nurvus.min.js and keeps its link to nurvus.css`;

const ANALYZER = `// vite.config.js, after: npm install --save-dev rollup-plugin-visualizer
import { visualizer } from 'rollup-plugin-visualizer';

export default {
  plugins: [visualizer({ template: 'sunburst', gzipSize: true, open: true })],
};`;

/** Get started › Bundle Size: tree shaking (NURVUS à la carte), what it saves, what turns it on, and why. */
export default function BundleSize() {
  return (
    <div className="dx-page gd">
      <h1 className="dx-page-title">Bundle Size</h1>
      <p className="dx-lede">
        NURVUS is à la carte: your app downloads only the parts it imports. With Vite or webpack 5 there is nothing to
        turn on: import from <code>@nurvus/ui</code> as usual and build for production.
      </p>

      <SunburstChart
        label="What a 3-part app downloads"
        data={ DOWNLOADS }
        sort="none"
        size={ 320 }
        centerLabel="Downloaded"
        format={ kb }
        valueLabel={ (n) => `${(n / 1024).toFixed(1)} kilobytes` }
        locale="en-US"
      />
      <p className="gd-p">
        An app that imports OptionCard, ThemeSwatch and ImageFallback downloads 13.5 KB of NURVUS&apos;s 62.8 KB. The
        three parts are 2.1 KB of it; the rest is what always comes along (below). Point
        at an arc, or Tab to the chart, for its name and size. It is the sunburst Vite&apos;s bundle analyzer draws, from
        two production builds of 0.1.0-alpha.86, gzipped. Check It, below, draws your own app&apos;s.
      </p>

      <h2 className="gd-h2">By What You Import</h2>
      <BarList
        label="What NURVUS adds to an app"
        data={ BY_PARTS }
        sort="none"
        format={ (n) => `${n.toFixed(1)} KB` }
        valueLabel={ (n) => `${n.toFixed(1)} kilobytes` }
        locale="en-US"
      />
      <p className="gd-p">
        Which parts counts more than how many. Every app gets what always comes along, about 8 KB, and 3.5 KB more when
        a part it imports draws an icon. Past that, each part adds its own: from 0.1 KB (Link) to 3.5 KB (Menu).
        webpack 5 gets the same, its styles inside the script. WordMe.sh moved to this on 18 Dec 2026: its sign-in page
        went from 229.9 KB to 170.4 KB (NURVUS&apos;s share from 75.1 KB to 15.4 KB), and every page looks exactly the same.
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
        The parts look exactly the same either way: the test suite builds a three-part app both ways and compares every
        pixel, in all nine themes.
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
          <strong>The core</strong> (2.8 KB): the spacing and type tokens and the default theme, Apollo White, that every
          part is drawn with, and a little shared code. Other themes stay their own small files:{' '}
          <a href={ href('Themes', 'Applying a theme') }>Applying a theme</a>.
        </li>
        <li>
          <strong>The saved-theme restore</strong> (5.0 KB): a visitor&apos;s theme comes back by itself on load. Most
          of it is the nine themes&apos; colours, which it checks a saved choice against.
        </li>
        <li>
          <strong>Icon&apos;s icons</strong> (3.5 KB), when a part you import draws one (OptionCard does): Icon brings
          every icon, for now.
        </li>
      </ul>

      <h2 className="gd-h2">Check It</h2>
      <p className="gd-p">
        Build for production and read the sizes your bundler prints. Only the parts you import should be in it: search
        the built files for a part you don&apos;t use (its class name, such as <code>image-viewer</code>) and it
        isn&apos;t there.
      </p>
      <Example owner="Guide" code={ CHECK } mode="static" lang="text" />
      <p className="gd-p">
        To see your own app as rings like the chart above, add the analyzer to Vite; the next production build opens
        it. It gzips each file on its own, so its total reads a little higher than what visitors download. With
        webpack, <code>webpack-bundle-analyzer</code> draws the same as boxes.
      </p>
      <Example owner="Guide" code={ ANALYZER } mode="static" />

      <h2 className="gd-h2">Respawn</h2>
      <p className="gd-p">
        <a href={ href('Respawn') }>Respawn</a> (<code>@nurvus/ui/respawn</code>) comes in pieces too. With Vite or
        webpack 5 nothing changes: import parts by name and the build keeps only those. A page with no bundler has two
        ways: <code>dist/respawn.js</code>, one file with every part, or <code>dist/browser/</code>, the same parts as
        ES modules a browser loads as they are, each its own file, every import inside a relative path (no import
        map).
      </p>
      <div className="dx-table-scroll" data-label="What a Respawn page downloads">
        <Table
          className="gd-api"
          columns={ [
            { dataKey: 'how', title: 'How' },
            { dataKey: 'parts', title: 'Parts' },
            { dataKey: 'size', title: 'Gzipped', render: (v, k, row) => `${v.toFixed(1)} KB${row.note ? `, ${row.note}` : ''}` },
            { dataKey: 'files', title: 'Files' },
          ] }
          data={ RESPAWN }
        />
      </div>
      <p className="gd-p">
        Each file is gzipped on its own, as a server sends it, with no theme file (Tokyo Neon&apos;s is 0.6 KB more).
        With most of the parts, <code>respawn.js</code> is the smaller download. The test suite draws four parts from
        the pieces, from Vite and webpack 5, and from <code>respawn.js</code>, and compares every pixel, in all nine
        themes.
      </p>
      <p className="gd-p">
        <code>nurvus-vendor</code> copies the parts a page uses into a folder of your site: their scripts, one{' '}
        <code>nurvus.css</code> with the core and their styles, the themes you name, and a <code>VERSION</code>{' '}
        file. Run it again for a new version or other parts: it replaces its own files.
      </p>
      <Example owner="Guide" code={ VENDOR } mode="static" lang="text" />
      <p className="gd-p">
        It prints the tags for the page. A <code>modulepreload</code> for each script lets the browser fetch them
        all at once, instead of finding one import at a time.
      </p>
      <Example owner="Guide" code={ VENDOR_PAGE } mode="static" />
      <ul className="gd-list">
        <li>
          <strong>One copy.</strong> Load the pieces or <code>respawn.js</code>, not both, and every piece from one
          address. A second copy counts field ids on its own, and two fields get the same id. For a new version, use
          a new folder name (<code>js/nurvus-0.1</code>), not <code>?v=</code> on some of the files.
        </li>
        <li>
          <strong>The saved theme.</strong> <code>respawn.js</code> and the bundler builds put a visitor&apos;s saved
          theme back on load. The pieces do with <code>--theme-api</code>, which adds <code>setTheme</code> and the
          rest from <code>nurvus.js</code> ({ THEME_API_KB } KB: the nine themes&apos; colours come with it). A page
          with one theme sets <code>data-theme</code> in its HTML and needs none of it.
        </li>
        <li>
          <strong>The order of the styles.</strong> <code>nurvus.css</code> keeps the order of the whole{' '}
          <code>nurvus.css</code>. Linking the files yourself, take them in the order of{' '}
          <code>cascade</code> in <code>dist/browser/manifest.json</code>, which lists each part&apos;s scripts and
          styles.
        </li>
      </ul>

      <h3 className="gd-h3">Who Picks the Parts, and When</h3>
      <p className="gd-p">
        Tree shaking is a bundler&apos;s work: Vite or webpack 5 follows your imports, leaves out the parts you
        don&apos;t use and writes the bundle, at every build. NURVUS ships one file per part for it, the React parts
        and the Respawn parts alike, so an app with a bundler already gets only what it imports (B, below). A page with
        no build step has no bundler, so NURVUS&apos;s own build splits the parts for it: <code>dist/browser/</code>,
        which a browser loads as it is (A). Joining those pieces into one file (C) takes a bundler again, run by you,
        once.
      </p>
      <RespawnWays />
      <p className="gd-p">
        NURVUS has no command for C. After <code>nurvus-vendor</code>, one esbuild line joins the pieces; the page then
        imports from that file in place of <code>nurvus.js</code>, keeps its <code>nurvus.css</code> link, and needs
        no <code>modulepreload</code> tags. Run both again for each new version.
      </p>
      <Example owner="Guide" code={ JOIN } mode="static" lang="text" />
    </div>
  );
}
