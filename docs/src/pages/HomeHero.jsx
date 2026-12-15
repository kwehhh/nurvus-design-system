import React from 'react';
import { Button, Icon } from '@nurvus/ui';
import Example from '../examples/Example';
import Logo, { Wordmark } from '../components/Logo';
import MotionToggle from '../components/MotionToggle';
import { useBrandFx, Burst } from '../components/brandFx';
import Heartbeat from '../components/Heartbeat';
import { FRAMEWORKS, useFramework, setFramework } from '../framework';
import { href } from '../router';
import './HomeHero.scss';

// The top of the front page: "Crown" (round 11, the user's pick from four
// layouts; the others, Stack, Lockup and Backdrop, are in git history at
// fa52acb). The mark, huge and animated, centered on a soft glow with the
// name under it; then "Every pixel has a pulse." (with a small heartbeat, 8 Dec),
// the pitch, one command to install and two buttons on the left, Hello world and
// its result on the right. The search stays in the header, which is see-through over this page
// until it scrolls (Header.jsx).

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

export default function HomeHero() {
  const framework = useFramework();
  const fx = useBrandFx();
  return (
    <section className="hh" data-layout="crown" aria-label="NURVUS UI">
      <div className="hh-glow" aria-hidden="true" />
      <div className="hh-crown">
        <BigMark size="crown" fx={ fx } />
        <h1 className="hh-name"><Wordmark /></h1>
      </div>
      <div className="hh-row">
        <div className="hh-words">
          <p className="hm-pulse-line hh-pulse-line"><Heartbeat mini />Every pixel has a pulse.</p>
          { /* The user's pick, 8 Dec 2026 (A, "his preferred final copy", word for word). */ }
          <p className="hh-lede hh-lead"><strong>A design system for living interfaces.</strong></p>
          <p className="hh-lede hh-pair">Human by design. Intelligent by architecture.</p>
          <p className="hh-lede hh-more">Expressive components, accessible foundations, and a predictable architecture for developers and AI agents alike.</p>
          <Install />
          <div className="hh-actions">
            <a className="hh-btn hh-btn-primary" href={ framework === 'respawn' ? href('Respawn') : href('Guides', 'React') }>Get started</a>
            <a className="hh-btn" href={ href('Components') }>Browse components</a>
          </div>
          <div className="hh-works">
            { /* John, 15 Dec 2026, of a hero's "✓ React ✓ TypeScript ✓ Accessible ✓ AI-ready": "can you use these check
                categories.. a lot more simpler.. and maybe add Respawn too". The two ways to draw it first, then what it is. */ }
            { ['React', 'Respawn', 'TypeScript', 'Accessible', 'AI-ready'].map((w) => <span key={ w }><Icon name="check" />{ w }</span>) }
            <MotionToggle className="hh-motion" />
          </div>
        </div>
        <Hello />
      </div>
    </section>
  );
}
