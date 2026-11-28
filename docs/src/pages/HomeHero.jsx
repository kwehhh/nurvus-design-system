import React from 'react';
import { Button, Icon, themes } from '@nurvus/ui';
import Example from '../examples/Example';
import Search from '../components/Search';
import { FRAMEWORKS, useFramework, setFramework } from '../framework';
import { href } from '../router';
import './HomeHero.scss';

// The top of the front page after Animate UI's (round 11, for review): a big
// tagline, one command to install, two buttons, and the search to find a
// component. 'hello' and 'split' add the Hello world code with its result.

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

/** React's atom and Respawn's spark, drawn small for the switch. */
const FRAMEWORK_ICON = { react: 'code', respawn: 'zap' };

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

function FrameworkSwitch() {
  const framework = useFramework();
  return (
    <div className="hh-switch" role="group" aria-label="Framework">
      { FRAMEWORKS.map((f) => (
        <button key={ f.id } type="button" aria-pressed={ framework === f.id } onClick={ () => setFramework(f.id) }>
          <Icon name={ FRAMEWORK_ICON[f.id] } />{ f.name }
        </button>
      )) }
    </div>
  );
}

/** The Hello world code for the chosen framework, and what it draws. */
function Hello() {
  const framework = useFramework();
  return (
    <figure className="hh-hello">
      <figcaption className="hh-hello-bar">
        <span>Hello, world</span>
        <span className="hh-hello-file">{ framework === 'respawn' ? 'main.js' : 'main.jsx' }</span>
      </figcaption>
      <Example key={ framework } owner="Home" code={ HELLO[framework] } mode="static" />
      <div className="hh-hello-result">
        <span className="hh-hello-label">Result</span>
        <Button type="primary">Hello, world!</Button>
      </div>
    </figure>
  );
}

export default function HomeHero({ layout = 'centered' }) {
  const framework = useFramework();
  const pitch = (
    <>
      <FrameworkSwitch />
      <h1 className="hh-title">
        Build the interface once. <span className="hh-title-muted">Ship it in every theme.</span>
      </h1>
      <p className="hh-lede">
        Accessible components for { framework === 'respawn' ? 'Respawn (plain DOM)' : 'React' } where every color is a
        theme token. { themes.length } themes in the box, each checked for contrast.
      </p>
      <Install />
      <div className="hh-actions">
        <a className="hh-btn hh-btn-primary" href={ framework === 'respawn' ? href('Respawn') : href('Guides', 'React') }>Get started</a>
        <a className="hh-btn" href={ href('Components') }>Browse components</a>
      </div>
      <Search id="dx-search-hero" shortcut className="hh-search" />
      <p className="hh-works">
        { ['React 16.8–19', 'Respawn', 'TypeScript', 'Accessibility tested'].map((w) => <span key={ w }><Icon name="check" />{ w }</span>) }
      </p>
    </>
  );
  if (layout === 'split') {
    return (
      <section className="hh" data-layout="split" aria-label="Get started">
        <div className="hh-pitch">{ pitch }</div>
        <Hello />
      </section>
    );
  }
  return (
    <section className="hh" data-layout="centered" aria-label="Get started">
      { pitch }
      { layout === 'hello' && <Hello /> }
    </section>
  );
}
