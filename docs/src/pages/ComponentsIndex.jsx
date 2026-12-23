import React from 'react';
import { Panel, Text } from '@nurvus/ui';
import { components } from 'virtual:nurvus-docs';
import { href } from '../router';
import { FRAMEWORKS, useFramework, setFramework, componentHref } from '../framework';
import { isOverlay } from '../nav';
import { splitLede } from '../examples/markdown';
import './Guides.scss';

// A card's line: the first sentence of the .md's own opening line (as plain words), else the docblock's first line.
const cardLine = (c) => (c.lede
  ? splitLede(c.lede)[0].replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/`/g, '')
  : (c.description || 'No description yet.').split('\n')[0]);

/**
 * Every component of a section as a card: name and the first line of its description. Components, or
 * Visualizations: the charts, components all the same, in a section of their own (John, 17 Dec 2026: "throw it
 * under a Visualizations category… easier to follow"). One list for both frameworks: the switch picks which version
 * the cards (and the sidebar, and search) open, and the docs remember it. Components ends with its Overlays, the parts
 * that open over the page, under a heading of their own (John, 19 Dec 2026: "highlight which ones").
 */
export default function ComponentsIndex({ section = 'Components' }) {
  const framework = useFramework();
  const charts = section === 'Visualizations';
  const all = components.filter((c) => (charts ? c.category === 'Visualizations' : c.category !== 'Visualizations'));
  const list = charts ? all : all.filter((c) => !isOverlay(c.name));
  const overlays = charts ? [] : all.filter((c) => isOverlay(c.name));
  const cards = (parts) => (
    <div className="dx-card-grid">
      { parts.map((c) => (
        <a key={ c.name } href={ componentHref(c.name, framework) }>
          <Panel title={ c.name }>
            <Text as="p" variant="caption" tone="muted">{ cardLine(c) }</Text>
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
      { cards(list) }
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
