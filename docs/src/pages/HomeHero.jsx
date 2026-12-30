import React from 'react';
import { Button, Icon } from '@nurvus/ui';
import Example from '../examples/Example';
import Logo, { Wordmark } from '../components/Logo';
import { useBrandFx, Burst } from '../components/brandFx';
import { critters } from '../components/critters';
import { FRAMEWORKS, useFramework, setFramework } from '../framework';
import { href } from '../router';
import { tx } from '../i18n/T';
import './HomeHero.scss';

// The top of the front page: "Crown" (the other layouts, Stack, Lockup and
// Backdrop, are in git history at fa52acb). The mark, huge and animated,
// centered on a soft glow with the
// name under it. The search stays in the header, which is see-through over
// this page until it scrolls (Header.jsx).
//
// Under the name, two columns: the words on the left, with the logo on top,
// Hello world and its result on the right (under the words when the page is
// narrower than 1100).
//
// The words are one headline and its description (one of three pairs, below),
// the package managers, the install line with its copy button, Get started and
// Browse components, and the ticks. No other taglines or long descriptions
// compete with them. Pause Motion is in the footer, at the end of every page,
// not in the header.

/**
 * The three headline and description pairs, in their own data structure.
 * One is picked at random once per page load (when this module
 * first runs), never cycles, and a headline always comes with its own
 * description. "Every pixel has a pulse." stays the official tagline: the
 * page's description and social previews say it (index.html).
 */
export const heroVariants = Object.freeze([
  {
    id: 'pulse',
    headline: 'Every pixel has a pulse.',
    description:
      'A modern React design system for building beautiful, accessible interfaces that feel alive.',
  },
  {
    id: 'limitless',
    headline: 'Design without limits.',
    description:
      'Beautiful components. Flexible foundations. Endless possibilities.',
  },
  {
    id: 'living',
    headline: 'Bring your interfaces to life.',
    description:
      'Expressive components, thoughtful motion, and interactive experiences.',
  },
]);

// Once per page load, before the first render: the site is drawn in the
// browser only (main.jsx renders into an empty #root, nothing is hydrated), so
// the first paint already has the pick and nothing swaps. Going to another page
// and back keeps it; a reload picks again.
const picked = heroVariants[Math.floor(Math.random() * heroVariants.length)] || heroVariants[0];

const MANAGERS = [
  { id: 'npm', command: 'npm install @nurvus/ui' },
  { id: 'pnpm', command: 'pnpm add @nurvus/ui' },
  { id: 'yarn', command: 'yarn add @nurvus/ui' },
  { id: 'bun', command: 'bun add @nurvus/ui' },
];

const HELLO = {
  react: `import { createRoot } from 'react-dom/client';
import { Button } from '@nurvus/ui';

function App() {
  return <Button type="primary">Hello, World!</Button>;
}

createRoot(document.getElementById('root')).render(<App />);`,
  respawn: `import { Button } from '@nurvus/ui/respawn';

document.body.append(
  Button({ type: 'primary', children: 'Hello, world!' }),
);`,
};

function Install() {
  const [manager, setManager] = React.useState('npm');
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef(null);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const command = MANAGERS.find((m) => m.id === manager).command;
  const copy = () => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(command).then(() => {
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1500);
    }).catch(() => {});
  };
  return (
    <div className="hh-install">
      <div className="hh-pm" role="group" aria-label={ tx('Package manager') }>
        { MANAGERS.map((m) => (
          <button key={ m.id } type="button" aria-pressed={ m.id === manager } onClick={ () => setManager(m.id) }>{ m.id }</button>
        )) }
      </div>
      <div className="hh-cmd">
        <code><span className="hh-cmd-prompt" aria-hidden="true">$</span>{ command }</code>
        <button type="button" className="hh-copy" onClick={ copy } aria-label={ `Copy “${command}”` }>
          <Icon name={ copied ? 'check' : 'copy' } />
        </button>
        <span className="dx-sr-only" role="status">{ copied ? tx('Copied') : '' }</span>
      </div>
    </div>
  );
}

/**
 * Hello world for React or Respawn (the switch sits in the card's bar), and what it draws: the hero's right column,
 * beside the words.
 */
function Hello() {
  const framework = useFramework();
  return (
    <figure className="hh-hello">
      <figcaption className="hh-hello-bar">
        <span>{ tx('Hello, world') }</span>
        <span className="hh-switch" role="group" aria-label={ tx('Framework') }>
          { FRAMEWORKS.map((f) => (
            <button key={ f.id } type="button" aria-pressed={ framework === f.id } onClick={ () => setFramework(f.id) }>{ f.name }</button>
          )) }
        </span>
      </figcaption>
      <Example key={ framework } owner="Home" code={ HELLO[framework] } mode="static" />
      <div className="hh-hello-result">
        <span className="hh-hello-label">{ tx('Result') }</span>
        <Button type="primary">Hello, World!</Button>
        <span className="hh-hello-file">{ framework === 'respawn' ? 'main.js' : 'main.jsx' }</span>
      </div>
    </figure>
  );
}

/** The mark, huge: assembles when the page opens, then its currents turn. Hover spins it up, a click flares it and lets a few ghosts out (critters.js). */
function BigMark({ size, fx, motion = 'assemble' }) {
  return (
    <span className="nv-brand-fx hh-mark" data-size={ size } { ...fx } onClick={ (event) => { if (fx.onClick) fx.onClick(event); critters(event.currentTarget); } }>
      <span className="nv-brand-mark-wrap"><Logo id={ `hh-mark-${size}` } motion={ motion } className="hh-mark-svg" /><Burst /></span>
    </span>
  );
}

/**
 * The headline and its description: all three pairs in one grid cell, only the
 * picked one shown. The cell is as tall as the tallest pair at every width, so
 * whichever is picked, nothing under it moves (no layout shift between
 * variations): not the install line, not Hello world beside
 * it. The other two are hidden from sight and from screen readers
 * (visibility: hidden, aria-hidden).
 *
 * The headline rises word by word when the page opens (HomeHero.scss, the
 * entrance), so each word is its own box; screen readers get the sentence
 * whole instead (.dx-sr-only), and the boxes are hidden from them.
 */
function Pitch({ variant }) {
  return (
    <div className="hh-pitch" data-variant={ variant.id }>
      { heroVariants.map((v) => (
        <div key={ v.id } className="hh-variant" data-variant={ v.id } data-shown={ v.id === variant.id } aria-hidden={ v.id === variant.id ? undefined : 'true' }>
          <p className="hh-headline">
            <span className="dx-sr-only">{ tx(v.headline) }</span>
            <span aria-hidden="true">
              { tx(v.headline).split(' ').map((word, i, all) => (
                <React.Fragment key={ i }><span className="hh-w"><span style={ { '--w': i } }>{ word }</span></span>{ i < all.length - 1 ? ' ' : '' }</React.Fragment>
              )) }
            </span>
          </p>
          <p className="hh-description">{ tx(v.description) }</p>
        </div>
      )) }
    </div>
  );
}

export default function HomeHero() {
  const framework = useFramework();
  const fx = useBrandFx();
  // The entrance plays once, when the page opens (HomeHero.scss): data-enter is taken off when the name lands (or after
  // 4 s, if motion is off and nothing plays), so switching React | Respawn later shows the new code at once.
  const [entering, setEntering] = React.useState(true);
  React.useEffect(() => {
    const done = setTimeout(() => setEntering(false), 4000);
    return () => clearTimeout(done);
  }, []);
  const landed = (event) => { if (event.animationName === 'hh-name-in') setEntering(false); };
  return (
    <section className="hh" data-layout="crown" aria-label="NURVUS UI" data-enter={ entering ? '' : undefined } onAnimationEnd={ landed }>
      <div className="hh-glow" aria-hidden="true" />
      <div className="hh-crown">
        <BigMark size="crown" fx={ fx } />
        <h1 className="hh-name"><Wordmark /></h1>
      </div>
      <div className="hh-row">
        <div className="hh-words">
          <Pitch variant={ picked } />
          <Install />
          { /* NURVUS's own Buttons, as links (href), a pair of one size: large, 48 tall, a page's main call to action
              (Button's size table). Browse components is NURVUS's secondary Button. Their words are in Title Case, as
              NURVUS writes a button's (Patterns › Writing, its first rule; Button, The rules: "Labels are Title
              Case"). */ }
          <div className="hh-actions">
            <Button type="primary" size="large" href={ framework === 'respawn' ? href('Respawn') : href('Guides', 'React') }>{ tx('Get Started') }</Button>
            <Button type="secondary" size="large" href={ href('Components') }>{ tx('Browse Components') }</Button>
          </div>
          <div className="hh-works">
            { /* A few simple check categories, Respawn among them: React, Respawn, TypeScript, Accessible, and MCP or
                Agents in place of "AI-ready". */ }
            { ['React', 'TypeScript', 'Accessible', 'MCP'].map((w) => <span key={ w }><Icon name="check" />{ tx(w) }</span>) }
          </div>
        </div>
        <Hello />
      </div>
    </section>
  );
}
