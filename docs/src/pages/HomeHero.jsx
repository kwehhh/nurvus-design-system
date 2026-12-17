import React from 'react';
import { Button, Icon } from '@nurvus/ui';
import Example from '../examples/Example';
import Logo, { Wordmark } from '../components/Logo';
import { useBrandFx, Burst } from '../components/brandFx';
import { FRAMEWORKS, useFramework, setFramework } from '../framework';
import { href } from '../router';
import './HomeHero.scss';

// The top of the front page: "Crown" (round 11, the user's pick from four
// layouts; the others, Stack, Lockup and Backdrop, are in git history at
// fa52acb). The mark, huge and animated, centered on a soft glow with the
// name under it. The search stays in the header, which is see-through over
// this page until it scrolls (Header.jsx).
//
// Under the name, two columns again (John, 15 Dec 2026, of the centred hero
// beside the one before it: "keep the before 2 column style with the logo on
// top... but only update with your new container style on [the left column]
// the text copy stuff"): the words on the left, Hello world and its result on
// the right (under the words when the page is narrower than 1100).
//
// The words are John's brief of 15 Dec 2026, word for word ("No.. follow
// exactly what I gave you"): a headline and its description (one of three
// pairs, below), the package managers, the install line with its copy button,
// Get started and Browse components, and the ticks. They replaced "Every pixel
// has a pulse." with its small heartbeat, "A design system for living
// interfaces.", "Human by design. Intelligent by architecture." and the long
// "Expressive components…" line ("Remove the existing competing taglines and
// lengthy descriptions"). Pause Motion is in the footer, at the end of every
// page (John: "we need to move the pause video somewhere else"; of the header:
// "remove pause motion in header"; of the footer: "yes right here is good").

/**
 * The brief's three headline and description pairs, word for word, in its own
 * data structure. One is picked at random once per page load (when this module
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
      <div className="hh-pm" role="group" aria-label="Package manager">
        { MANAGERS.map((m) => (
          <button key={ m.id } type="button" aria-pressed={ m.id === manager } onClick={ () => setManager(m.id) }>{ m.id }</button>
        )) }
      </div>
      <div className="hh-cmd">
        <code><span className="hh-cmd-prompt" aria-hidden="true">$</span>{ command }</code>
        <button type="button" className="hh-copy" onClick={ copy } aria-label={ `Copy “${command}”` }>
          <Icon name={ copied ? 'check' : 'copy' } />
        </button>
        <span className="dx-sr-only" role="status">{ copied ? 'Copied' : '' }</span>
      </div>
    </div>
  );
}

/**
 * Hello world for React or Respawn (the switch sits in the card's bar), and what it draws: the hero's right column
 * (just under the hero for a few hours on 15 Dec 2026; back beside the words the same day, John: "keep the before 2
 * column style").
 */
function Hello() {
  const framework = useFramework();
  return (
    <figure className="hh-hello">
      <figcaption className="hh-hello-bar">
        <span>Hello, world</span>
        <span className="hh-switch" role="group" aria-label="Framework">
          { FRAMEWORKS.map((f) => (
            <button key={ f.id } type="button" aria-pressed={ framework === f.id } onClick={ () => setFramework(f.id) }>{ f.name }</button>
          )) }
        </span>
      </figcaption>
      <Example key={ framework } owner="Home" code={ HELLO[framework] } mode="static" />
      <div className="hh-hello-result">
        <span className="hh-hello-label">Result</span>
        <Button type="primary">Hello, World!</Button>
        <span className="hh-hello-file">{ framework === 'respawn' ? 'main.js' : 'main.jsx' }</span>
      </div>
    </figure>
  );
}

/** The mark, huge: assembles when the page opens, then its currents turn. Hover spins it up, a click flares it. */
function BigMark({ size, fx, motion = 'assemble' }) {
  return (
    <span className="nv-brand-fx hh-mark" data-size={ size } { ...fx }>
      <span className="nv-brand-mark-wrap"><Logo id={ `hh-mark-${size}` } motion={ motion } className="hh-mark-svg" /><Burst /></span>
    </span>
  );
}

/**
 * The headline and its description: all three pairs in one grid cell, only the
 * picked one shown. The cell is as tall as the tallest pair at every width, so
 * whichever is picked, nothing under it moves (the brief: "Prevent layout
 * shifts between variations"): not the install line, not Hello world beside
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
            <span className="dx-sr-only">{ v.headline }</span>
            <span aria-hidden="true">
              { v.headline.split(' ').map((word, i, all) => (
                <React.Fragment key={ i }><span className="hh-w"><span style={ { '--w': i } }>{ word }</span></span>{ i < all.length - 1 ? ' ' : '' }</React.Fragment>
              )) }
            </span>
          </p>
          <p className="hh-description">{ v.description }</p>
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
              (Button's size table), the size John saw on the hero test card. John, 16 Dec 2026, with the card set to
              Main button "NURVUS blue": "ok these are the settings... Browse components buttons is off, make sure that
              is NURVUS secondary button". They were the hero's own .hh-btn (44 tall, 16 / 600; Get started in the text
              color), not a Button. Their words in Title Case, as NURVUS writes a button's (Patterns › Writing, its first
              rule; Button, The rules: "Labels are Title Case"): John, 16 Dec 2026, "ok, yes go ahead" to "only capitalise
              those two words, so the home page matches NURVUS's own rule. Nothing else changes." */ }
          <div className="hh-actions">
            <Button type="primary" size="large" href={ framework === 'respawn' ? href('Respawn') : href('Guides', 'React') }>Get Started</Button>
            <Button type="secondary" size="large" href={ href('Components') }>Browse Components</Button>
          </div>
          <div className="hh-works">
            { /* John, 15 Dec 2026, of a hero's "✓ React ✓ TypeScript ✓ Accessible ✓ AI-ready": "can you use these check
                categories.. a lot more simpler.. and maybe add Respawn too" (646a75a: React, Respawn, TypeScript, Accessible,
                AI-ready). Then his brief's four, the same day ("follow exactly what I gave you"), with AI-ready renamed:
                "instead of AI ready do MCP or Agents". */ }
            { ['React', 'TypeScript', 'Accessible', 'MCP'].map((w) => <span key={ w }><Icon name="check" />{ w }</span>) }
          </div>
        </div>
        <Hello />
      </div>
    </section>
  );
}
