import React from 'react';
import { Button, Icon, themes } from '@nurvus/ui';
import Example from '../examples/Example';
import Logo, { Wordmark } from '../components/Logo';
import MotionToggle from '../components/MotionToggle';
import { useBrandFx, Burst } from '../components/brandFx';
import { FRAMEWORKS, useFramework, setFramework } from '../framework';
import { href } from '../router';
import './HomeHero.scss';

// The top of the front page, round 11 take 2 (for review, local dev server
// only): a huge animated mark first, then the name, "Every pixel has a
// pulse.", the pitch, one command to install and two buttons; Hello world and
// its result on the right. The search stays in the header, and the header is
// see-through over this page until it scrolls (Header.jsx). Four layouts:
//  - stack: the mark on top of the words, left; Hello world right;
//  - crown: the mark centered above everything, on a soft glow;
//  - lockup: the mark and the letters side by side, huge, as on the Brand page;
//  - backdrop: a giant mark turning slowly behind Hello world.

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
  return <Button type="primary">Hello, world!</Button>;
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

/** Hello world for React or Respawn (the switch sits in the card's bar), and what it draws. */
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
        <Button type="primary">Hello, world!</Button>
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

export default function HomeHero({ layout = 'stack' }) {
  const framework = useFramework();
  const fx = useBrandFx();
  const words = (
    <>
      <p className="hm-pulse-line hh-pulse-line"><span className="hm-pulse" aria-hidden="true" />Every pixel has a pulse.</p>
      <p className="hh-lede">
        Build the interface once, ship it in every theme. Accessible components for
        { framework === 'respawn' ? ' Respawn (plain DOM)' : ' React and Respawn' } where every color is a theme
        token: { themes.length } themes in the box, each checked for contrast.
      </p>
      <Install />
      <div className="hh-actions">
        <a className="hh-btn hh-btn-primary" href={ framework === 'respawn' ? href('Respawn') : href('Guides', 'React') }>Get started</a>
        <a className="hh-btn" href={ href('Components') }>Browse components</a>
      </div>
      <div className="hh-works">
        { ['React 16.8–19', 'Respawn', 'TypeScript', 'Accessibility tested'].map((w) => <span key={ w }><Icon name="check" />{ w }</span>) }
        <MotionToggle className="hh-motion" />
      </div>
    </>
  );
  const name = <h1 className="hh-name"><Wordmark /></h1>;

  if (layout === 'crown') {
    return (
      <section className="hh" data-layout="crown" aria-label="NURVUS UI">
        <div className="hh-glow" aria-hidden="true" />
        <div className="hh-crown"><BigMark size="crown" fx={ fx } />{ name }</div>
        <div className="hh-row"><div className="hh-words">{ words }</div><Hello /></div>
      </section>
    );
  }
  if (layout === 'lockup') {
    return (
      <section className="hh" data-layout="lockup" aria-label="NURVUS UI">
        <div className="hh-lockup"><BigMark size="lockup" fx={ fx } />{ name }</div>
        <div className="hh-row"><div className="hh-words">{ words }</div><Hello /></div>
      </section>
    );
  }
  if (layout === 'backdrop') {
    return (
      <section className="hh" data-layout="backdrop" aria-label="NURVUS UI">
        <div className="hh-row">
          <div className="hh-words">{ name }{ words }</div>
          <div className="hh-stage"><BigMark size="backdrop" fx={ fx } motion="current" /><Hello /></div>
        </div>
      </section>
    );
  }
  return (
    <section className="hh" data-layout="stack" aria-label="NURVUS UI">
      <div className="hh-row">
        <div className="hh-words"><BigMark size="stack" fx={ fx } />{ name }{ words }</div>
        <Hello />
      </div>
    </section>
  );
}
