import React from 'react';
import { Button, Icon, Table, themes } from '@nurvus/ui';
import Logo, { Wordmark, LOGO_MOTIONS } from '../components/Logo';
import MotionToggle from '../components/MotionToggle';
import { BACKDROPS, DEFAULT_BACKDROP, NO_BACKDROP, STRENGTH, BackdropPreview, setBackdrop, useBackdrop } from '../components/Backdrop';
import { useBrandFx, Burst } from '../components/brandFx';
import { href } from '../router';
import { t } from '../i18n';
import T, { tx } from '../i18n/T';
import './Guides.scss';
import './AnimatedType.scss'; // .at-controls, .at-replay
import './Brand.scss';

// The story: the name's meaning, told simply, with a section that explains the colors. Where the name came from is
// left out on purpose.

/** The mark, read: what each part stands for. */
const READING = [
  { part: 'A circle', means: 'An interconnected ecosystem: nothing in it stands alone.' },
  { part: 'Separate segments', means: 'Independent, reusable components. Each works on its own; together they make the whole.' },
  { part: 'A whirlpool', means: 'Energy, motion and continuous evolution.' },
  { part: 'Organic curves', means: 'Creativity, adaptability and imagination.' },
  { part: 'Two exact rings', means: 'Architecture, engineering and structure: the free curves follow two concentric rings.' },
  { part: 'An open center', means: 'Possibility: room to explore, to add and to grow.' },
  { part: 'Asymmetry', means: 'Personality inside an organized system.' },
  { part: 'The wordmark', means: 'Precision and confidence: wide, calm capitals that stay still while the mark moves.' },
];

/** The brand colors, picked from the mark's own gradients (and the wordmark's navy). */
const COLORS = [
  { name: 'Indigo', hex: '#4664EE', means: 'Engineering, intelligence and technical depth. Most of the ring settles into it.' },
  { name: 'Electric blue', hex: '#259CEA', means: 'Technology, precision and reliability.' },
  { name: 'Turquoise', hex: '#42E2C9', means: 'Adaptability, connection and life: the fresh edge of the currents.' },
  { name: 'Violet', hex: '#923CE9', means: 'Imagination, curiosity and experimentation.' },
  { name: 'Pink', hex: '#EE74B8', means: 'Personality, expression and creative energy.' },
  { name: 'Deep navy', hex: '#0B1326', means: 'Focus, depth and the unknown: the space the mark turns in, and the wordmark on light backgrounds.' },
];

const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];

/**
 * What NURVUS stands for, and where each shows in NURVUS UI: the four lines behind the front page's words.
 * Interconnection and Exploration live on in the proofs. Each card wears one of the logo's colors.
 */
const PILLARS = [
  {
    name: 'Human by design', icon: 'heart', color: '#EE74B8',
    means: 'Interfaces are for people first: easy to read, easy to reach, calm to use.',
    here: 'Accessibility tested on every component (the keyboard, and the names and roles screen readers read out), every theme checked for contrast, and motion that stops when people ask for less.',
  },
  {
    name: 'Intelligent by architecture', icon: 'layers', color: '#4664EE',
    means: 'Complexity made manageable: a predictable structure that people and AI agents can build on.',
    here: <>Every color is a theme token, so one change reaches every component; typed props, the same markup in React and Respawn, and <a href={ href('Guides', 'AI agents') }>@nurvus/mcp</a> gives AI agents the same docs you read.</>,
  },
  {
    name: 'Expressive by nature', icon: 'palette', color: '#923CE9',
    means: 'Technology should inspire, not merely function.',
    here: <>{ COUNT[themes.length] || themes.length } themes, an animated mark and motion with a purpose; <a href={ href('Themes', 'Theme Studio') }>Theme Studio</a> to make a theme of your own and check its contrast as you go.</>,
  },
  {
    name: 'Built to evolve', icon: 'refresh', color: '#42E2C9',
    means: 'Systems are never truly finished.',
    here: 'Small releases, each one tested before it ships.',
  },
];

/** The mark with its five readings around it (a static mark, so the labels stay on their parts). */
function Anatomy() {
  return (
    <figure className="br-anatomy">
      <div className="br-anatomy-grid">
        <div className="br-anatomy-mark">
          <Logo id="br-anatomy" />
          <span className="br-anatomy-core"><T>Open potential</T></span>
        </div>
        <ul className="br-anatomy-tags">
          <li data-at="tl"><strong><T>Interconnection</T></strong><span><T>One ring: every piece touches the next.</T></span></li>
          <li data-at="tr"><strong><T>Creative energy</T></strong><span><T>Violet and pink flare where the current turns.</T></span></li>
          <li data-at="bl"><strong><T>Continuous flow</T></strong><span><T>Currents that never stop moving.</T></span></li>
          <li data-at="br"><strong><T>Evolution</T></strong><span><T>Pieces of every size, still growing.</T></span></li>
        </ul>
      </div>
      <figcaption className="dx-sr-only"><T>The NURVUS mark, read from the outside in; at its open center, open potential.</T></figcaption>
    </figure>
  );
}

const FILES = [
  { file: 'nurvus-logo.svg', what: 'The logo: the mark with the wordmark in light lettering (#F4F5F8), for dark backgrounds.' },
  { file: 'nurvus-logo-dark.svg', what: 'The same, with the wordmark in dark navy (#0B1326), for light backgrounds.' },
  { file: 'favicon.svg', what: 'The mark alone, cropped square: app icons, favicons, avatars.' },
  { file: 'nurvus-mark-mono.svg', what: 'The alt mark for small sizes: one gradient, no specks, a touch bolder (the header\'s).' },
  { file: 'nurvus-wordmark.svg', what: 'The wordmark alone, light lettering.' },
  { file: 'nurvus-wordmark-dark.svg', what: 'The wordmark alone, dark navy lettering.' },
];

const SPECS = [
  { property: 'Letterforms', spec: 'Drawn as vector paths: an extended (wide) geometric sans-serif. No font is needed to show it.' },
  { property: 'Weight', spec: 'Medium to semibold (about 500 to 600): strokes are 15 units on 80-unit capitals.' },
  { property: 'Letter spacing', spec: 'Wide: about 0.2em between letters.' },
  { property: 'Case', spec: 'Capitals only.' },
  { property: 'Proportions', spec: '617 by 83 units: 7.43 to 1.' },
  { property: 'Colors', spec: '#F4F5F8 on dark backgrounds; #0B1326 (dark navy) on light ones. The mark keeps its own gradients on both.' },
  { property: '"NURVUS UI"', spec: 'The same six letters, a word space, the wordmark\'s U again and an I drawn to match. On this site it is filled with the theme\'s rainbow.' },
];

/** One motion: the mark moving, its name and what it does. Assemble can replay. */
function MotionCard({ motion }) {
  const [run, setRun] = React.useState(0);
  return (
    <figure className="br-motion" data-motion={ motion.id }>
      <div className="br-stage">
        <Logo key={ run } id={ `br-${motion.id}-${run}` } motion={ motion.id } className="br-mark" />
      </div>
      <figcaption>
        <span className="br-motion-head">
          <strong>{ motion.name }</strong>
          { motion.id === 'assemble' && <button type="button" className="at-replay" onClick={ () => setRun((n) => n + 1) }><T>Replay</T></button> }
        </span>
        <span>{ tx(motion.about) }</span>
      </figcaption>
    </figure>
  );
}

const FX = {
  hover: {
    name: 'Hover: spin up',
    about: 'The rings spin up to six times their speed, easing in, and the colors flow faster; when the pointer leaves they ease back down. Keyboard focus on the header logo does the same.',
    button: 'Spin up',
  },
  click: {
    name: 'Click: flare',
    about: 'A flare, like a shield recharging: the mark dips and springs back, two rings of light spread from it, a light sweeps across the letters and the rings whip round once.',
    button: 'Flare',
  },
};

/**
 * One of the logo's answers to the pointer, live: the header's lockup (mark +
 * "NURVUS UI") on the page's own background, so it looks as it does in the
 * header in this theme. The button plays it for keyboard and touch.
 */
function FxCard({ kind }) {
  const fx = useBrandFx();
  const [spun, setSpun] = React.useState(false);
  const pointer = kind === 'hover'
    ? { onMouseEnter: fx.onMouseEnter, onMouseLeave: () => { if (!spun) fx.onMouseLeave(); } }
    : { onClick: fx.onClick };
  const press = () => {
    if (kind === 'click') { fx.onClick(); return; }
    if (spun) fx.onMouseLeave(); else fx.onMouseEnter();
    setSpun(!spun);
  };
  return (
    <figure className="br-fx" data-fx-demo={ kind }>
      <div className="br-fx-stage nv-brand-fx" ref={ fx.ref } data-hover={ spun || undefined } { ...pointer }>
        <span className="nv-brand-mark-wrap"><Logo id={ `br-fx-${kind}` } motion="current" className="br-fx-mark" /><Burst /></span>
        <Wordmark />
      </div>
      <figcaption>
        <span className="br-motion-head">
          <strong>{ tx(FX[kind].name) }</strong>
          <button type="button" className="at-replay" onClick={ press } aria-pressed={ kind === 'hover' ? spun : undefined }>{ tx(FX[kind].button) }</button>
        </span>
        <span>{ tx(FX[kind].about) }</span>
      </figcaption>
    </figure>
  );
}

const SIZES = [16, 24, 32, 48, 64, 96];

// A button's label is Title Case (Patterns > Writing): "Pulse Field", "Show on the Front Page".
const titleCase = (name) => name.replace(/\b\w/g, (c) => c.toUpperCase());
const percent = (s) => `${Math.round(s * 100)}%`;

/**
 * Brand > Backgrounds, first: one wide preview of the front page's top, and under
 * it the bar that picks what it shows (the seven, or None) and how strong. The
 * pick shows here; "Show on the Front Page" puts it there, until a reload.
 */
function BackdropStudio() {
  const front = useBackdrop();
  const [pick, setPick] = React.useState(front.id);
  const [strength, setStrength] = React.useState(front.strength);
  const options = [BACKDROPS[0], NO_BACKDROP, ...BACKDROPS.slice(1)];
  const picked = options.find((o) => o.id === pick) || options[0];
  const none = pick === NO_BACKDROP.id;
  const onFront = front.id === pick && (none || front.strength === strength);
  const show = () => { setBackdrop(pick, strength); window.location.hash = href(); };
  return (
    <div className="br-studio" data-backdrop={ pick }>
      <BackdropPreview id={ pick } strength={ strength } big>
        <Logo id="br-bd-studio" className="bd-preview-mark" />
        <Wordmark />
      </BackdropPreview>
      <div className="br-bar">
        <div className="br-bar-row">
          <span className="br-bar-label" id="br-bar-label">{ tx('Background') }</span>
          <div className="br-bar-options" role="group" aria-labelledby="br-bar-label">
            { options.map((o) => (
              <Button key={ o.id } size="small" type={ o.id === pick ? 'primary' : 'secondary' } aria-pressed={ o.id === pick } onClick={ () => setPick(o.id) }>
                { o.id === NO_BACKDROP.id ? tx(titleCase(o.name)) : titleCase(o.name) }
              </Button>
            )) }
          </div>
        </div>
        <div className="br-bar-row">
          <span className="br-bar-strength">
            <label className="br-bar-label" htmlFor="br-bar-strength"><T>Strength</T></label>
            <input
              id="br-bar-strength"
              type="range"
              min={ STRENGTH.min }
              max={ STRENGTH.max }
              step={ STRENGTH.step }
              value={ strength }
              disabled={ none }
              aria-valuetext={ percent(strength) }
              onChange={ (e) => setStrength(Number(e.target.value)) }
            />
            <output htmlFor="br-bar-strength">{ none ? tx('None') : percent(strength) }</output>
          </span>
          { onFront
            ? <span className="br-backdrop-on"><T>On the front page</T></span>
            : <Button size="small" type="secondary" onClick={ show }><T>Show on the Front Page</T></Button> }
        </div>
        <p className="br-bar-about">{ tx(picked.about) }</p>
      </div>
    </div>
  );
}

/** One background, drawn live around a still mark and the name, with the button that puts it on the front page. */
function BackdropCard({ backdrop, front }) {
  const isDefault = backdrop.id === DEFAULT_BACKDROP;
  const show = () => { setBackdrop(backdrop.id, front.strength); window.location.hash = href(); };
  return (
    <figure className="br-backdrop" data-backdrop={ backdrop.id }>
      <BackdropPreview id={ backdrop.id }>
        <Logo id={ `br-bd-${backdrop.id}` } className="bd-preview-mark" />
        <Wordmark />
      </BackdropPreview>
      <figcaption>
        <span className="br-motion-head">
          <strong>{ backdrop.name }{ isDefault && <span className="br-backdrop-default"> <T>(default)</T></span> }</strong>
          { front.id === backdrop.id
            ? <span className="br-backdrop-on"><T>On the front page</T></span>
            : <Button size="small" type="secondary" onClick={ show }><T>Show on the Front Page</T></Button> }
        </span>
        <span>{ tx(backdrop.about) }</span>
      </figcaption>
    </figure>
  );
}

function Backgrounds() {
  const front = useBackdrop();
  return (
    <>
      <BackdropStudio />
      <h3 className="gd-h3"><T>All Seven</T></h3>
      <div className="br-backdrops">
        { BACKDROPS.map((b) => <BackdropCard key={ b.id } backdrop={ b } front={ front } />) }
      </div>
    </>
  );
}

/** The NURVUS logo: the files, the wordmark's letters, how it moves, and how to use it. */
export default function Brand() {
  return (
    <div className="dx-page gd br">
      <h1 className="dx-page-title">{ t('Brand') }</h1>
      <p className="dx-lede"><T>
        What NURVUS means, how it looks and how it moves: the story behind the name, the mark and its colors, then
        the files and how to use them.
      </T></p>

      <section className="br-statement" aria-label={ tx('NURVUS in one paragraph') }>
        <p className="br-tagline"><T>Creativity meets structure.</T></p>
        <p><T>
          NURVUS is where engineering, design and imagination meet, and keep evolving. Its mark is a ring of
          independent parts working as one: free, organic shapes for creativity, an exact order underneath for
          structure. It is a place to build, to experiment, and to find out what is possible when technology and
          imagination work together.
        </T></p>
      </section>

      <h2 className="gd-h2"><T>The Name</T></h2>
      <p className="gd-p br-say"><T>Say it like <em>nervous</em>.</T></p>
      <p className="gd-p br-prose"><T>
        A nervous system is a network. It carries signals between many separate parts so they act as one body: a
        touch in one place, a response everywhere it matters. That is the idea behind NURVUS, and it is what a design
        system does for a product. Change one color or one component, and every screen that uses it answers together.
      </T></p>
      <p className="gd-p br-prose"><T>
        NURVUS isn&apos;t a dictionary word. Its meaning comes from its sound, from the work built under it, and from
        how that work is put together: independent pieces that connect into something larger.
      </T></p>
      <p className="gd-p br-prose"><T>
        It is also where the site&apos;s line comes from, <strong>Every pixel has a pulse.</strong> Nothing on the
        screen stands alone: each part is wired to the system behind it, and answers when it changes.
      </T></p>

      <h2 className="gd-h2"><T>The Mark</T></h2>
      <p className="gd-p br-prose"><T>
        A ring of currents around an open center. Its curves are free, but they follow two exact rings: creativity
        on the surface, structure underneath. Read it from the outside in.
      </T></p>
      <Anatomy />
      <h3 className="gd-h3"><T>What Each Part Stands For</T></h3>
      <Table className="br-reading" columns={ [{ dataKey: 'part', title: tx('In the mark') }, { dataKey: 'means', title: tx('It stands for') }] } data={ READING.map((r) => ({ part: tx(r.part), means: tx(r.means), key: r.part })) } />
      <p className="gd-p br-prose"><T>
        Each segment can also be read as a project: NURVUS UI is one, and more grow around it. The whole is greater
        than the sum of its parts.
      </T></p>

      <h2 className="gd-h2"><T>The Colors</T></h2>
      <p className="gd-p br-prose"><T>
        Picked from the mark&apos;s own gradients. The palette is expressive on purpose, not the usual corporate
        blue: it holds both the engineer and the designer. The cool colors carry the structure, the warm ones the
        creativity, and they meet in one current.
      </T></p>
      <div className="br-spectrum" aria-hidden="true">
        <span className="br-spectrum-bar" />
        <span className="br-spectrum-ends"><span><T>Structure</T></span><span><T>Creativity</T></span></span>
      </div>
      <ul className="br-colors">
        { COLORS.map((c) => (
          <li key={ c.hex }>
            <span className="br-chip" style={ { background: c.hex } } aria-hidden="true" />
            <span className="br-color-text">
              <span className="br-color-head"><strong>{ tx(c.name) }</strong> <code>{ c.hex }</code></span>
              <span>{ tx(c.means) }</span>
            </span>
          </li>
        )) }
      </ul>
      <p className="gd-p br-prose"><T>
        The logo keeps these colors in every theme. The interface takes its colors from the theme you choose
        (see <a href={ href('Themes') }>Themes</a>), and the rainbow in “NURVUS UI” on this site is that theme&apos;s
        own accent, info, success, warning and danger, so it is checked for contrast in each one.
      </T></p>

      <h2 className="gd-h2"><T>What It Stands For</T></h2>
      <p className="br-pair"><T>Human by design. Intelligent by architecture.</T></p>
      <ul className="br-pillars">
        { PILLARS.map((p) => (
          <li key={ p.name } style={ { '--br-c': p.color } }>
            <span className="br-pillar-icon" aria-hidden="true"><Icon name={ p.icon } size={ 20 } /></span>
            <strong>{ tx(p.name) }</strong>
            <span className="br-pillar-means">{ tx(p.means) }</span>
            <span className="br-pillar-here"><span className="br-pillar-in"><T>In NURVUS UI:</T></span> <T>{ p.here }</T></span>
          </li>
        )) }
      </ul>
      <p className="br-closing"><T>
        NURVUS doesn&apos;t ask you to choose between being a serious engineer and a creative, playful technologist.
        It gives both sides one identity.
      </T></p>

      <h2 className="gd-h2"><T>The Logo</T></h2>
      <div className="br-pair">
        <div className="br-panel br-panel-dark"><Logo id="br-logo-dark" wordmark title="NURVUS" className="br-logo" /></div>
        <div className="br-panel br-panel-light"><Logo id="br-logo-light" wordmark title="NURVUS" className="br-logo" /></div>
      </div>
      <p className="gd-p"><T>
        On a light background the wordmark is dark navy; the mark is the same on both. On this site the wordmark is
        drawn in the page's text color, so it follows every theme.
      </T></p>
      <h3 className="gd-h3"><T>Files</T></h3>
      <ul className="br-files">
        { FILES.map((f) => (
          <li key={ f.file }>
            <a href={ f.file } download>{ f.file }</a>
            <span>{ tx(f.what) }</span>
          </li>
        )) }
      </ul>

      <h2 className="gd-h2"><T>The Logo at Every Size</T></h2>
      <p className="gd-p"><T>
        The full drawing has 18 pieces and fine gradients: beautiful from about 48 pixels, busy below. Under that, use
        the <strong>alt mark</strong>: one blue-to-violet gradient over the whole ring, the three smallest pieces left
        out, every piece a touch bolder. The header&apos;s mark is the alt one at <strong>28 pixels</strong>.
      </T></p>
      <div className="br-sizes" role="table" aria-label={ tx('The logo at every size') }>
        <div className="br-sizes-row br-sizes-head" role="row">
          <span role="columnheader">{ tx('Mark') }</span>
          { SIZES.map((s) => <span key={ s } role="columnheader">{ s }px</span>) }
        </div>
        { [['full', 'Full drawing', '#ffffff'], ['full', 'Full drawing', '#0b1326'], ['mono', 'Alt mark', '#ffffff'], ['mono', 'Alt mark', '#0b1326']].map(([tone, name, bg], r) => (
          <div key={ r } className="br-sizes-row" role="row" style={ { background: bg, color: bg === '#ffffff' ? '#0b1326' : '#f4f5f8' } }>
            <span role="rowheader">{ tx(name) }<small>{ tx(bg === '#ffffff' ? 'on white' : 'on dark') }</small></span>
            { SIZES.map((s) => (
              <span key={ s } role="cell" data-use={ (tone === 'mono') === (s <= 32) ? 'yes' : 'no' }>
                <span className="br-size-box" style={ { width: s, height: s } }><Logo id={ `br-size-${r}-${s}` } tone={ tone } className="br-size-mark" /></span>
              </span>
            )) }
          </div>
        )) }
      </div>
      <p className="gd-note"><T>“Use” marks the one for each size: the alt mark up to 32 pixels, the full drawing from 48.</T></p>

      <h2 className="gd-h2"><T>The Wordmark</T></h2>
      <div className="br-panel br-panel-dark br-wordmark-panel">
        <img src="nurvus-wordmark.svg" alt="NURVUS" className="br-wordmark-img" />
      </div>
      <Table className="br-specs" columns={ [{ dataKey: 'property', title: tx('Property') }, { dataKey: 'spec', title: tx('Specification') }] } data={ SPECS.map((s) => ({ property: tx(s.property), spec: tx(s.spec), key: s.property })) } />
      <p className="gd-p"><T>The site's own name, in those letters and the theme's rainbow:</T></p>
      <div className="br-ui"><Wordmark /></div>

      <h2 className="gd-h2"><T>Motion</T></h2>
      <p className="gd-p"><T>
        Six ways the mark can move, each in plain CSS. The home page uses Current; the header Assembles when the site
        opens, then turns; the Loader is Pulse. All of them stop when the system asks for less motion, and under Pause
        motion (except the Loader's light: see Loader).
      </T></p>
      <div className="at-controls"><MotionToggle /></div>
      <div className="br-motions">
        { LOGO_MOTIONS.map((m) => <MotionCard key={ m.id } motion={ m } />) }
      </div>

      <h2 className="gd-h2"><T>Hover and Click</T></h2>
      <p className="gd-p"><T>
        The logo in the header and the title on the home page answer the pointer. Point at these, click them, or use
        the buttons. Nothing moves when the system asks for less motion or under Pause Motion.
      </T></p>
      <div className="br-fxs">
        <FxCard kind="hover" />
        <FxCard kind="click" />
      </div>

      <h2 className="gd-h2"><T>Backgrounds</T></h2>
      <p className="gd-p"><T>
        The home page sits on Pulse field: the 8px grid over the brand's six colors, where pixels light up near the
        mark, drift through the logo's colors and fade out. Six still backgrounds were drawn with it, each from the
        logo's colors or the grid. Every one is drawn around the mark, keeps clear of the name, and fades out under the
        words, so text on it keeps its contrast. Pick one in the bar to see it here, at any strength, or None for the
        hero's own glow; Show on the Front Page puts it there until you reload. Pulse field stands still under Pause
        motion and when the system asks for less motion. In a light theme the front page draws it calmer, because on
        white it competes with the words: on a phone the colors are left out and pixels light up only in a ring round
        the mark; on a wider screen the colors are at half, with no grain and half the pixels. No pixel lands on the
        header or the words.
      </T></p>
      <div className="at-controls"><MotionToggle /></div>
      <Backgrounds />

      <h2 className="gd-h2"><T>Using It</T></h2>
      <ul className="gd-list">
        <li><T><strong>Room around it:</strong> keep clear space at least the height of the wordmark's N on every side.</T></li>
        <li><T><strong>Smallest sizes:</strong> the mark 16 pixels across (favicons); the wordmark 10 pixels tall.</T></li>
        <li><T><strong>Keep it whole:</strong> don't stretch it, rotate the wordmark, recolor single segments, or put light lettering on a light background.</T></li>
        <li><T><strong>Motion:</strong> one moving logo per screen, and never faster than these: a logo that races pulls the eye from the work.</T></li>
      </ul>
    </div>
  );
}
