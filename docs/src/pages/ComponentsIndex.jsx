import React from 'react';
import { Panel, Text, TextField } from '@nurvus/ui';
import { components } from 'virtual:nurvus-docs';
import { href, queryOf } from '../router';
import { FRAMEWORKS, useFramework, setFramework, componentHref } from '../framework';
import { isOverlay } from '../nav';
import { splitLede } from '../examples/markdown';
import { foundBy } from '../lib/keywords';
import { t } from '../i18n';
import T, { tx } from '../i18n/T';
import './Guides.scss';

// A card's line: the first sentence of the .md's own opening line (as plain words), else the docblock's first line.
const cardLine = (c) => (c.lede
  ? splitLede(c.lede)[0].replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/`/g, '')
  : (c.description || 'No description yet.').split('\n')[0]);

const isChart = (c) => c.category === 'Visualizations';

/**
 * Every component of a section as a card: name and the first line of its description. Components, or
 * Visualizations: the charts, components all the same, in a section of their own. One list for both frameworks: the
 * switch picks which version the cards (and the sidebar, and search) open, and the docs remember it. A field over the
 * cards keeps the ones whose name, or another name people know them by (src/components/keywords.json: toast, popup,
 * chip), matches what is typed, and a card found by another name says which. What is typed is in the address
 * (#/Components?q=popup), so a filtered list is a link: a component page's "Also called" chips are such links, and
 * Back returns to the page they were pressed on. Typing rewrites the address in place (no history entry per letter).
 * Components ends with its Overlays, the parts that open over the page, under a heading of their own; filtered, it
 * lists the charts that match as well, under Visualizations, since another name ("bar chart") can belong to both.
 */
export default function ComponentsIndex({ section = 'Components' }) {
  const framework = useFramework();
  const charts = section === 'Visualizations';
  const [query, setQuery] = React.useState(() => queryOf(window.location.hash));
  // The address changed under the page (a link to another ?q=, Back): the field follows it.
  React.useEffect(() => {
    const onHash = () => setQuery(queryOf(window.location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const type = (value) => {
    setQuery(value);
    const q = value.trim();
    window.history.replaceState(window.history.state, '', `${href(section)}${q ? `?q=${encodeURIComponent(q)}` : ''}`);
  };
  const q = query.trim().toLowerCase();
  const all = components.filter((c) => (charts ? isChart(c) : q || !isChart(c))).map((c) => foundBy(c, q)).filter(Boolean);
  const list = charts ? all : all.filter((c) => !isOverlay(c.name) && !isChart(c));
  const overlays = charts ? [] : all.filter((c) => isOverlay(c.name));
  const chartsFound = charts ? [] : all.filter(isChart);
  const noun = charts ? 'chart' : 'component';
  const cards = (parts) => (
    <div className="dx-card-grid">
      { parts.map((c) => (
        <a key={ c.name } href={ componentHref(c.name, framework) }>
          <Panel title={ c.name }>
            <Text as="p" variant="caption" tone="muted">{ cardLine(c) }</Text>
            { c.called ? <Text as="p" variant="caption" tone="muted" className="dx-card-called">{ tx('also called:') } { c.called }</Text> : null }
          </Panel>
        </a>
      )) }
    </div>
  );
  return (
    <div className="dx-page">
      <h1 className="dx-page-title">{ t(charts ? 'Visualizations' : 'Components') }</h1>
      { charts ? (
        <p className="dx-lede"><T>
          Charts for numbers, from the same @nurvus/ui package and in the same two ways (React, and plain DOM
          for <a href={ href('Respawn') }>Respawn</a>). Each is one series in the theme&apos;s accent, so no legend; every
          number is in words for a screen reader, and in a table or written beside its mark, so nothing is only in the
          picture.
        </T></p>
      ) : (
        <p className="dx-lede"><T>
          Every @nurvus/ui component, written once and shipped two ways: for React 16.8 to 19, and as plain DOM
          for <a href={ href('Respawn') }>Respawn</a> and pages without React. Same props, same markup, same themes.
          The charts are under <a href={ href('Visualizations') }>Visualizations</a>.
        </T></p>
      ) }
      <div className="dx-switch dx-framework-switch" role="group" aria-label={ tx(`Show ${charts ? 'charts' : 'components'} for`) }>
        { FRAMEWORKS.map((f) => (
          <button key={ f.id } type="button" aria-pressed={ framework === f.id } onClick={ () => setFramework(f.id) }>{ f.name }</button>
        )) }
      </div>
      <TextField
        className="dx-card-filter"
        type="search"
        label={ tx(`Find a ${noun}`) }
        hideLabel
        icon="search"
        placeholder={ tx(charts ? 'Name, or another: pie, graph, trend' : 'Name, or another: toast, popup, chip') }
        value={ query }
        onChange={ (e) => type(e.target.value) }
      />
      <p className="dx-card-none" role="status">
        { !q ? '' : !all.length ? `Nothing is called “${query.trim()}”.` : `${all.length} ${noun}${all.length > 1 ? 's' : ''} called “${query.trim()}”.` }
      </p>
      { list.length ? cards(list) : null }
      { overlays.length ? (
        <>
          <h2 className="gd-h2" id="overlays"><T>Overlays</T></h2>
          <p className="gd-p"><T>
            What opens over the page and goes again: a Modal in the middle, a Sheet from the foot or the side, a
            FullPageModal over all of it, an ImageViewer for photos, a Dropdown&apos;s menu, a Tooltip, a ToastHost&apos;s
            notes. Components all the same, at the same addresses; grouped so they are easy to find.
          </T></p>
          { cards(overlays) }
        </>
      ) : null }
      { chartsFound.length ? (
        <>
          <h2 className="gd-h2" id="visualizations"><T>Visualizations</T></h2>
          <p className="gd-p">
            The charts called “{ query.trim() }”, from their own section, <a href={ href('Visualizations') }>Visualizations</a>.
          </p>
          { cards(chartsFound) }
        </>
      ) : null }
    </div>
  );
}
