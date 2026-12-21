import React from 'react';
import { Tag } from '@nurvus/ui';
import { RESPAWN, RESPAWN_WEBPACK_KB } from '../pages/bundleSizeData';
import './RespawnWays.scss';

// Bundle Size › Respawn › Who Picks the Parts, and When: the ways a page loads only the Respawn parts it uses, drawn
// as columns read from NURVUS down to a visitor's browser, one coloured arrow at the step where the parts get picked,
// and what each downloads as bars. First drawn for johnyagiz.dev (no build step) on 20 Dec 2026, when John asked "So?
// A and C mean my mac split the files? and B means they split on build time? would this be like an es6 bundle or
// soemthing or tree shaking? doesnt NURVUS already do this?"; then, of the drawings: "These diagrams are all really
// educational, can you add them all to the NURVUS docs" (20 Dec 2026). Docs only: nothing of it ships in @nurvus/ui.
//
// Two ways since 21 Dec 2026. John found the bundler (B then) the most consumer-friendly and the industry default,
// said of joining the pieces with esbuild (C) "dont do C then", and yes to making B the recommended way in the docs.
// So the bundler comes first, marked Recommended, in the accent; then the pieces, for a page with no bundler. No
// letters: a reader new to the page sees two names, not "B, A".
//
// Real text, not a picture of it: every box and every arrow's words are HTML, each way a list a screen reader reads in
// order, and the AI agents' copy of this page (mcp/build.mjs, which leaves out <svg>) gets them all. Only the arrows'
// shafts and heads are drawn, hidden from screen readers. Every size is bundleSizeData.js's (measured), never typed
// here. Colours are the theme's roles: the accent where the bundler picks the parts, at every deploy (the recommended
// way); the text colour where nurvus-vendor picks them once, before a push; border-strong's grey for the steps both
// ways share.

const ROW = Object.fromEntries(RESPAWN.map((r) => [r.key, r]));
const ONE_FILE = ROW.umd;
const PIECES = ROW.four;
const BUNDLED = ROW.vite;

const files = (n) => `${n} ${n === '1' ? 'file' : 'files'}`;
const kb = (n) => `${n.toFixed(1)} KB`;

/** What the page downloads, each way in the columns' order, then respawn.js, for scale. */
const BARS = [
  { key: 'bundler', tone: 'deploy', way: 'With a bundler', name: 'Vite or webpack 5', size: BUNDLED.size, meta: `${files(BUNDLED.files)} (webpack 5: ${kb(RESPAWN_WEBPACK_KB)})` },
  { key: 'pieces', tone: 'once', way: 'No bundler', name: 'the pieces', size: PIECES.size, meta: files(PIECES.files) },
  { key: 'umd', tone: 'same', way: 'For scale', name: <><code>respawn.js</code>, every part</>, size: ONE_FILE.size, meta: files(ONE_FILE.files) },
];
const MOST = Math.max(...BARS.map((b) => b.size));

const REPO = "Your site's repo";
const BROWSER = "The visitor's browser";
const PUSH = 'A push starts the deploy';
const VISIT = 'A visitor opens a page';
const AS_IS = 'Copies the files as they are: no build step.';

// Each way, top to bottom. A step's arrow leads to the next step: `tone` deploy (the accent), once (the text colour) or
// same (grey); the bundler's first arrow is the bracket at the side, from NURVUS straight to the deploy (`lane`).
const WAYS = [
  {
    key: 'bundler',
    name: 'With a bundler',
    recommended: true,
    who: <>Vite or webpack 5 tree-shakes <code>@nurvus/ui/respawn</code>: nothing to set up, and an update is a version change.</>,
    lane: true,
    steps: [
      { title: 'NURVUS', text: <>The npm package, <code>@nurvus/ui</code>.</>, arrow: { tone: 'deploy', lane: true, text: 'Straight to the deploy: installed and tree-shaken every time' } },
      { title: REPO, text: <><code>package.json</code> and your code, which imports from <code>@nurvus/ui/respawn</code>. No NURVUS files.</>, arrow: { tone: 'same', text: PUSH } },
      { title: 'Deploy', mark: 'deploy', text: <><code>npm install</code>, then Vite or webpack 5 keeps only the parts you import (<code>dist/esm/respawn/</code>).</>, arrow: { tone: 'same', text: VISIT } },
      { title: BROWSER, text: <>{ files(BUNDLED.files) }: { kb(BUNDLED.size) } with Vite, { kb(RESPAWN_WEBPACK_KB) } with webpack 5, { BUNDLED.note }.</> },
    ],
    facts: [
      ['When NURVUS updates', <>Change its version in <code>package.json</code>; the next deploy builds with it.</>],
      ['What it needs', 'Node and npm where you deploy, and a build at every deploy.'],
    ],
  },
  {
    key: 'pieces',
    name: 'No bundler',
    who: <><code>nurvus-vendor</code> copies only your parts into your site.</>,
    steps: [
      { title: 'NURVUS', text: <><code>dist/browser/</code>: every part its own ES module, as a browser loads it.</>, arrow: { tone: 'once', text: <><code>nurvus-vendor</code> copies only your parts</> } },
      { title: REPO, text: <><code>js/nurvus/</code>: your parts&apos; scripts, one <code>nurvus.css</code> and <code>VERSION</code>.</>, arrow: { tone: 'same', text: PUSH } },
      { title: 'Deploy', text: AS_IS, arrow: { tone: 'same', text: VISIT } },
      { title: BROWSER, text: <>Fetches the small files together (a <code>modulepreload</code> each): { kb(PIECES.size) } in { files(PIECES.files) }.</> },
    ],
    facts: [
      ['When NURVUS updates', <>Run <code>nurvus-vendor</code> again and commit what changed.</>],
      ['What it needs', 'Nothing at the deploy: the files go up as they are.'],
    ],
  },
];

const KEY = [
  ['deploy', 'Picks the parts at every deploy'],
  ['once', 'Picks the parts once, before a push'],
  ['same', 'The same both ways'],
];

/** An arrowhead, pointing down (or left), in the colour of its arrow. */
function Head({ left = false }) {
  return left ? (
    <svg className="rpw-head" viewBox="0 0 8 12" aria-hidden="true" focusable="false" data-left="">
      <path d="M8 0 L8 12 L0 6 Z" fill="currentColor" />
    </svg>
  ) : (
    <svg className="rpw-head" viewBox="0 0 12 8" aria-hidden="true" focusable="false">
      <path d="M0 0 L12 0 L6 8 Z" fill="currentColor" />
    </svg>
  );
}

function Arrow({ tone, lane, text }) {
  return (
    <div className="rpw-arrow" data-tone={ tone } data-lane={ lane ? '' : undefined }>
      { !lane && <span className="rpw-shaft" aria-hidden="true"><Head /></span> }
      <span className="rpw-arrow-words">{ text }</span>
    </div>
  );
}

/** B's bracket, at the side of its first three steps: out of NURVUS, down past the repo, into the deploy. */
const LANE = [['from', 'down'], ['down'], ['into']];

function Way({ way }) {
  return (
    <div className="rpw-way" data-way={ way.key } data-lane={ way.lane ? '' : undefined }>
      <div className="rpw-way-head">
        <p>
          <span className="rpw-way-name"><strong>{ way.name }</strong>{ way.recommended && <>{ ' ' }<Tag tone="accent">Recommended</Tag></> }</span>{ ' ' }
          <span>{ way.who }</span>
        </p>
      </div>
      <ol className="rpw-steps" aria-label={ `${way.name}: from NURVUS to the visitor's browser` }>
        { way.steps.map((step, i) => (
          <li key={ step.title } className="rpw-step">
            <span className="rpw-box" data-mark={ step.mark }>
              <strong>{ step.title }</strong>{ ' ' }
              <span>{ step.text }</span>
            </span>{ ' ' }
            { step.arrow && <Arrow { ...step.arrow } /> }
            { way.lane && LANE[i] && LANE[i].map((part) => (
              <span key={ part } className="rpw-lane" data-part={ part } aria-hidden="true">{ part === 'into' && <Head left /> }</span>
            )) }
          </li>
        )) }
      </ol>
      <dl className="rpw-facts">
        { way.facts.map(([term, text]) => (
          <div key={ term }>
            <dt>{ term }</dt>{ ' ' }
            <dd>{ text }</dd>
          </div>
        )) }
      </dl>
    </div>
  );
}

/** Bundle Size › Respawn: who picks the parts a page uses, and when, two ways (a bundler first); what each downloads. */
export default function RespawnWays() {
  return (
    <figure className="rpw" data-rpw="">
      <p className="rpw-title" id="rpw-bars-title">What a page with the same four parts downloads, gzipped</p>
      <ul className="rpw-bars" aria-labelledby="rpw-bars-title">
        { BARS.map((bar) => (
          <li key={ bar.key } className="rpw-bar" data-tone={ bar.tone }>
            <span className="rpw-bar-name"><strong>{ bar.way }</strong>: { bar.name }</span>{ ' ' }
            <span className="rpw-bar-track" aria-hidden="true"><span className="rpw-bar-fill" style={ { width: `${(bar.size / MOST) * 100}%` } } /></span>{ ' ' }
            <span className="rpw-bar-num">{ kb(bar.size) }</span>{ ' ' }
            <span className="rpw-bar-meta">{ bar.meta }</span>
          </li>
        )) }
      </ul>
      <ul className="rpw-key" aria-label="The arrows">
        { KEY.map(([tone, text]) => (
          <li key={ tone } data-tone={ tone }><i aria-hidden="true" />{ text }</li>
        )) }
      </ul>
      <div className="rpw-ways">
        { WAYS.map((way) => <Way key={ way.key } way={ way } />) }
      </div>
      <figcaption className="rpw-caption">
        The same four parts both ways ({ PIECES.parts.replace(/, (?=[^,]+$)/, ' and ') }), gzipped, each file on its own
        as a server sends it, with no theme file. Read each column top to bottom. The heavy arrow is where the parts get
        picked: at every deploy, by the bundler&apos;s tree shaking, or once, before a push, by{ ' ' }
        <code>nurvus-vendor</code>. The bundler&apos;s build also brings the saved-theme restore; the pieces add it
        with <code>--theme-api</code>.
      </figcaption>
    </figure>
  );
}
