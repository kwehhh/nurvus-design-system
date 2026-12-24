import React from 'react';
import { Panel, Text, TextField } from '@nurvus/ui';
import { components } from 'virtual:nurvus-docs';
import { href } from '../router';
import { FRAMEWORKS, useFramework, setFramework, componentHref } from '../framework';
import { isOverlay } from '../nav';
import { splitLede } from '../examples/markdown';
import { matchKeyword } from '../lib/keywords';
import './Guides.scss';

// A card's line: the first sentence of the .md's own opening line (as plain words), else the docblock's first line.
const cardLine = (c) => (c.lede
  ? splitLede(c.lede)[0].replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/`/g, '')
  : (c.description || 'No description yet.').split('\n')[0]);

/**
 * Every component of a section as a card: name and the first line of its description. Components, or
 * Visualizations: the charts, components all the same, in a section of their own (John, 17 Dec 2026: "throw it
 * under a Visualizations category… easier to follow"). One list for both frameworks: the switch picks which version
 * the cards (and the sidebar, and search) open, and the docs remember it. A field over the cards keeps the ones whose
 * name, or another name people know them by (src/components/keywords.json: toast, popup, chip), matches what is typed,
 * and a card found by another name says which. Components ends with its Overlays, the parts
 * that open over the page, under a heading of their own (John, 19 Dec 2026: "highlight which ones").
 */
export default function ComponentsIndex({ section = 'Components' }) {
  const framework = useFramework();
  const charts = section === 'Visualizations';
  const [query, setQuery] = React.useState('');
  const q = query.trim().toLowerCase();
  // A name that holds what was typed, or another name for it: the card then says which ("also called: toast").
  const found = (c) => {
    if (!q || c.name.toLowerCase().includes(q)) return c;
    const other = matchKeyword(c.keywords, q);
    return other ? { ...c, called: other.keyword } : null;
  };
  const all = components.filter((c) => (charts ? c.category === 'Visualizations' : c.category !== 'Visualizations')).map(found).filter(Boolean);
  const list = charts ? all : all.filter((c) => !isOverlay(c.name));
  const overlays = charts ? [] : all.filter((c) => isOverlay(c.name));
  const cards = (parts) => (
    <div className="dx-card-grid">
      { parts.map((c) => (
        <a key={ c.name } href={ componentHref(c.name, framework) }>
          <Panel title={ c.name }>
            <Text as="p" variant="caption" tone="muted">{ cardLine(c) }</Text>
            { c.called ? <Text as="p" variant="caption" tone="muted" className="dx-card-called">also called: { c.called }</Text> : null }
          </Panel>
        </a>
      )) }
    </div>
  );
  return (
    <div className="dx-page">
      <h1 className="dx-page-title">{ charts ? 'Visualizations' : 'Components' }</h1>
      { charts ? (
        <p className="dx-lede">
          Charts for numbers, from the same @nurvus/ui package and in the same two ways (React, and plain DOM
          for <a href={ href('Respawn') }>Respawn</a>). Each is one series in the theme&apos;s accent, so no legend; every
          number is in words for a screen reader, and in a table or written beside its mark, so nothing is only in the
          picture.
        </p>
      ) : (
        <p className="dx-lede">
          Every @nurvus/ui component, written once and shipped two ways: for React 16.8 to 19, and as plain DOM
          for <a href={ href('Respawn') }>Respawn</a> and pages without React. Same props, same markup, same themes.
          The charts are under <a href={ href('Visualizations') }>Visualizations</a>.
        </p>
      ) }
      <div className="dx-switch dx-framework-switch" role="group" aria-label={ `Show ${charts ? 'charts' : 'components'} for` }>
        { FRAMEWORKS.map((f) => (
          <button key={ f.id } type="button" aria-pressed={ framework === f.id } onClick={ () => setFramework(f.id) }>{ f.name }</button>
        )) }
      </div>
      <TextField
        className="dx-card-filter"
        type="search"
        label={ `Find a ${charts ? 'chart' : 'component'}` }
        hideLabel
        icon="search"
        placeholder={ charts ? 'Name, or another: pie, graph, trend' : 'Name, or another: toast, popup, chip' }
        value={ query }
        onChange={ (e) => setQuery(e.target.value) }
      />
      <p className="dx-card-none" role="status">{ q && !all.length ? `Nothing is called “${query.trim()}”.` : '' }</p>
      { list.length ? cards(list) : null }
      { overlays.length ? (
        <>
          <h2 className="gd-h2" id="overlays">Overlays</h2>
          <p className="gd-p">
            What opens over the page and goes again: a Modal in the middle, a Sheet from the foot or the side, a
            FullPageModal over all of it, an ImageViewer for photos, a Dropdown&apos;s menu, a Tooltip, a ToastHost&apos;s
            notes. Components all the same, at the same addresses; grouped so they are easy to find.
          </p>
          { cards(overlays) }
        </>
      ) : null }
    </div>
  );
}
