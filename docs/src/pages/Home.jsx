import React from 'react';
import { Button, Icon, Layout, Panel, Text, Title, themes, setTheme, themeRoles } from '@nurvus/ui';
import Example from '../examples/Example';
import { href } from '../router';
import HomeHero from './HomeHero';
import T, { tx } from '../i18n/T';
import { nameEnglish } from '../i18n/pages';
import { HomeBackdrop } from '../components/Backdrop';
import './Home.scss';

/**
 * One theme, drawn in itself: the same components in its own colors. Light or dark is the header's own sun or moon
 * and a small muted word, no pill, which reads cleanest. A Tag here would be grey on light tiles and accent on
 * dark ones.
 */
function ThemeTile({ theme }) {
  const dark = theme.mode === 'dark';
  return (
    <div className="hm-theme" data-theme={ theme.id }>
      <Layout itemSpacing={ 8 }>
        <Layout display="flex" alignItems="center" justifyContent="space-between">
          <Title level={ 4 }>{ theme.name }</Title>
          <span className="hm-theme-mode"><Icon name={ dark ? 'moon' : 'sun' } />{ tx(dark ? 'Dark' : 'Light') }</span>
        </Layout>
        <Text as="p" variant="caption" tone="muted">{ theme.keywords }</Text>
        <Layout display="flex" alignItems="center" itemSpacing={ 8 }>
          <Button type="primary" size="mini" onClick={ () => setTheme(theme.id, { persist: false }) }>{ tx('Use This Theme') }</Button>
          <a className="hm-theme-link" href={ href('Themes', theme.name) }>{ tx('Details') }</a>
        </Layout>
      </Layout>
    </div>
  );
}

const ROLE_COUNT = Object.keys(themeRoles).length;

const STEPS = [
  {
    n: 1,
    name: 'Tokens',
    text: `Each theme is one JSON file with the same ${ROLE_COUNT} roles: background, text, accent, status and code colors.`,
    code: '"accent": "#245CC7"',
  },
  {
    n: 2,
    name: 'Build',
    text: 'The build turns every theme into CSS variables and checks each text color against its background for WCAG contrast.',
    code: '[data-theme="tokyo-neon"] { … }',
  },
  {
    n: 3,
    name: 'Components',
    text: 'Components only ever read roles, never hex values, so every theme fits every component.',
    code: 'color: var(--nv-text);',
  },
  {
    n: 4,
    name: 'Your app',
    text: 'One call switches the whole product and remembers the choice. Themes can nest, too.',
    code: "setTheme('apollo-white');",
  },
];

const STACK = [
  { name: 'React 16 to 19', text: 'Function components and hooks, for React 16.8 through 19 (tested on 16.14, 18.3 and 19.3). React and ReactDOM are peer dependencies, so you bring your own.' },
  { name: 'CSS custom properties', text: 'Each theme is a set of CSS variables on [data-theme]. Your own CSS can use the same --nv-* roles, so your screens follow the theme too.' },
  { name: 'Sass', text: 'Component styles are written in Sass and compiled into the package. Nothing extra to set up.' },
  { name: 'TypeScript', text: 'Written in TypeScript, and the types ship with the package: editors autocomplete every prop and catch a wrong value. The API tables on this site come from the same types.' },
  { name: 'npm with provenance', text: 'Each change on main is published from GitHub Actions through npm Trusted Publishing, with provenance: no tokens, no hand-made builds.' },
  { name: '≈ 16 KB gzipped', text: 'Every component with its styles and the default theme, React not included. Each extra theme is a separate file of about half a KB, loaded only if you import it.' },
];

const why = (light, dark) => [
  { name: 'Accessible color, checked at build', text: 'A theme marked stable cannot ship with a text color that fails WCAG contrast. The build stops.' },
  { name: 'Your brand in one file', text: 'A new theme is one JSON file of roles. Every component, page and code sample follows it.' },
  { name: 'Light and dark, both first class', text: `${light} light and ${dark} dark themes ship today. Set one per page, or nest a dark panel inside a light page.` },
  { name: 'Documented as it is built', text: 'Each component has editable live examples and an API table taken straight from its code.' },
];

const TRY = `<Panel title="Try It" caption="Edit the code below. The preview updates as you type.">
  <Layout display="flex" alignItems="center" justifyContent="space-between">
    <Text>Quarterly report</Text>
    <Tag tone="success">Approved</Tag>
  </Layout>
</Panel>`;

const INSTALL_STEP = `npm install @nurvus/ui`;

const HELLO_WORLD = `import { createRoot } from 'react-dom/client';
import { Button } from '@nurvus/ui';

function App() {
  return <Button type="primary">Hello, World!</Button>;
}

createRoot(document.getElementById('root')).render(<App />);
// React 16.8 or 17: ReactDOM.render(<App />, document.getElementById('root'));`;

/** The front page: what NURVUS UI is, how theming works, and where to start. */
export default function Home() {
  const light = themes.filter((t) => t.mode === 'light').length;
  const dark = themes.length - light;
  // The two-tone headline keeps its English address in every language (as T does for a heading of plain words).
  nameEnglish(tx('Same Components. <1>Every Theme.</1>').replace(/<\/?\d+>/g, ''), 'Same Components. Every Theme.');
  return (
    <div className="dx-page hm">
      { /* The Crown top (the mark, huge, then two columns: the headline and install on the left, Hello world on the
          right; HomeHero.jsx). */ }
      <HomeHero />
      { /* Behind it, from the top of the page: Pulse field, or the background picked on Brand for this visit. */ }
      <HomeBackdrop />

      { /* The themes, then how theming works, as one section: the headline in two tones, Title Case as Writing asks of
          headings, "Every Theme." in the accent; How Theming Works one size down (the title role, 22) under the tiles;
          each step's title beside its number. */ }
      <section className="hm-section">
        <h2 className="hm-h2"><T>Same Components. <span className="hm-h2-accent">Every Theme.</span></T></h2>
        <p className="dx-lede"><T>
          Each tile below is the same handful of components. Only the theme is different. Pick one to switch the whole site.
        </T></p>
        <div className="hm-themes">
          { themes.map((t) => <ThemeTile key={ t.id } theme={ t } />) }
        </div>

        <h3 className="hm-subhead"><T>How Theming Works</T></h3>
        <ol className="hm-flow">
          { STEPS.map((s) => (
            <li key={ s.n } className="hm-step">
              <div className="hm-step-head">
                <span className="hm-step-n" aria-hidden="true">{ s.n }</span>
                <h4>{ tx(s.name) }</h4>
              </div>
              <p>{ tx(s.text) }</p>
              <code>{ s.code }</code>
            </li>
          )) }
        </ol>
      </section>

      <section className="hm-section">
        <h2 className="hm-h2"><T>Why Teams Choose It</T></h2>
        <div className="hm-grid hm-grid-2">
          { why(light, dark).map((w) => (
            <Panel key={ w.name } title={ tx(w.name) }>
              <Text as="p" tone="muted">{ tx(w.text) }</Text>
            </Panel>
          )) }
        </div>
      </section>

      <section className="hm-section">
        <h2 className="hm-h2"><T>Try It</T></h2>
        <p className="dx-lede"><T>
          Every example on this site is live code. Every @nurvus/ui component is in scope, so there is nothing to import.
        </T></p>
        <Example owner="Home" code={ TRY } codeOpen />
      </section>

      <section className="hm-section">
        <h2 className="hm-h2"><T>Built with, Built For</T></h2>
        <div className="hm-grid hm-grid-3">
          { STACK.map((s) => (
            <div key={ s.name } className="hm-stack">
              <h3><T>{ s.name }</T></h3>
              <p>{ tx(s.text) }</p>
            </div>
          )) }
        </div>
      </section>

      <section className="hm-section">
        <h2 className="hm-h2"><T>Quick Start</T></h2>
        <h3 className="hm-h3"><T>1. Install</T></h3>
        <Example owner="Home" code={ INSTALL_STEP } mode="static" lang="text" />
        <h3 className="hm-h3"><T>2. Hello, World</T></h3>
        <Example owner="Home" code={ HELLO_WORLD } mode="static" />
        <p className="dx-lede"><T>
          That's all: no theme setup. The page is Apollo White, and a visitor's saved theme comes back by itself.
          To pick another default or add a theme menu, see <a href={ href('Themes', 'Applying a theme') }>Applying a theme</a>.
        </T></p>
        <p className="hm-contrib"><T>
          Building the library itself? <a href={ href('Contributing', 'Add a component') }>Add a component</a> is in
          Contributing.
        </T></p>
      </section>
      <p className="hm-signoff"><T>The Highway of the Electronic Butterfly.</T></p>
    </div>
  );
}
