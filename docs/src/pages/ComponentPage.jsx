import React from 'react';
import { t } from '../i18n'; // the section headings keep their English ids (s-props…): one link to a section works in every language
import { Panel, Text } from '@nurvus/ui';
import Example from '../examples/Example';
import PropsTable from '../examples/PropsTable';
import PageBar, { PageLanguage } from '../components/PageBar';
import A11yTags from '../components/A11yTags';
import AlsoCalled from '../components/AlsoCalled';
import MEASURED from '../components/MeasuredPages';
import FIGURES, { HERO_EXTRAS } from '../examples/figures';
import { parseExamples, blockMarkdown, splitLede, proseChunks } from '../examples/markdown';
import { reactHref } from '../framework';
import { localDescription, localMarkdown } from '../i18n/pages';
import Logo from '../components/Logo';

/* eslint-disable react/no-danger -- the HTML is our own .md / docblocks */

const tagsAsWords = (text) => String(text || '').split(/(`[^`]*`)/).map((piece, i) => (i % 2 ? piece : piece.replace(/<(\/?[a-z][a-z0-9-]*)>/g, '&lt;$1&gt;'))).join('');

/** An example's Respawn code (the docs plugin's, from tools/respawn-code.mjs), if it has one. */
const respawnOf = (component, part) => (component.respawn && component.respawn[part.code] && component.respawn[part.code].code) || undefined;
/**
 * An example's React Native code, or why it has none yet (tools/native-code.mjs); for a part @nurvus/native doesn't
 * have, that it doesn't and which parts it has. Every live example has one, so every switch offers React Native.
 */
const nativeOf = (component, part) => {
  if (!component.native) return undefined;
  if (component.native.missing) return { missing: component.name, has: component.native.has };
  return component.native[part.code] || undefined;
};

/**
 * A part of a .md's prose, with the docs' drawings it places (a `<!-- figure <name> -->` line: examples/figures.js)
 * drawn where it places them. Prose with none is one block, as before.
 */
function Prose({ markdown, className = 'dx-prose' }) {
  const chunks = React.useMemo(() => proseChunks(markdown), [markdown]);
  return chunks.map((chunk, i) => {
    if (!chunk.figure) return <div key={ i } className={ className } dangerouslySetInnerHTML={ { __html: chunk.html } } />;
    const Figure = FIGURES[chunk.figure];
    return Figure ? <Figure key={ i } /> : null;
  });
}

/**
 * A component's page. The component first, so what it is shows right away, without scrolling past words: its name,
 * one line
 * (the description's first sentence), its other names (AlsoCalled: chips that open the Components page filtered by
 * each), then its first example, live, with the code hidden (Example). Then its
 * accessibility; Usage (the rest of the description, then the .md's guidance before its other examples); the other
 * Examples, each under its own title, so "On this page" lists every one; its props.
 *
 * The first example is moved up, not drawn twice: an example can name ids (a Tooltip's, a Sidebar's), and a second
 * copy would answer for them. It keeps its title (a heading, so "On this page" opens with it) and its caption goes
 * under it, after the component.
 */
export default function ComponentPage({ component }) {
  // The page's own words in the language in use, where they are translated and current (i18n/pages.js); the code is the English page's.
  const parts = React.useMemo(() => parseExamples(localMarkdown(component.name, component.markdown)), [component]);
  const first = parts.findIndex((part) => part.titled || part.type === 'example');
  // The first example can lead the page when it is a titled, live one (every component's is).
  const lead = first >= 0 && parts[first].titled && parts[first + 1]?.type === 'example' && parts[first + 1].mode !== 'static';
  const [title, ...captionLines] = lead ? parts[first].markdown.split('\n') : [];
  const caption = captionLines.join('\n').trim();
  // The .md's own opening line when it gives one (`<!-- lede: … -->`, the docs plugin); else the docblock's first sentence.
  const local = localDescription(component.name, component.description, component.lede);
  // A tag named in a docblock ("rendered into <body>", "an <hr>") is a word to read, not markup: outside code it is escaped,
  // or the browser would take it for an element and show nothing (or, for <hr>, a line).
  const [first1, rest] = (local || splitLede(component.description)).map(tagsAsWords);
  const lede = local ? first1 : component.lede || first1;
  const HeroExtra = HERO_EXTRAS[component.name];
  // The .md's guidance before its first example (all of it, when it has none).
  const usage = first < 0 ? parts : parts.slice(0, first);
  const after = parts.slice(first < 0 ? parts.length : lead ? first + 2 : first);
  const more = after.some((part) => part.type === 'example');
  let exampleIndex = lead ? 0 : -1;
  const heroId = `hero-${component.name}`;
  const Measure = MEASURED[component.name];

  return (
    <div className="dx-page" data-component={ component.name }>
      <PageBar name={ component.name } />
      <PageLanguage.Provider value>
      <h1 className="dx-page-title">{ component.name }</h1>
      { /* A part's own light line (its .md's tagline), in English in every language: a play on its name does not translate. */ }
      { component.tagline && <p className="dx-tagline" lang="en">{ component.tagline }</p> }
      { lede && <div className="dx-prose dx-lede" dangerouslySetInnerHTML={ { __html: blockMarkdown(lede) } } /> }
      <AlsoCalled name={ component.name } keywords={ component.keywords } />

      { lead && (
        <section className="dx-hero" aria-labelledby={ heroId }>
          <h2 className="dx-hero-title" id={ heroId }>{ title.replace(/^### /, '') }</h2>
          <Example owner={ component.name } index={ 0 } code={ parts[first + 1].code } respawn={ respawnOf(component, parts[first + 1]) } native={ nativeOf(component, parts[first + 1]) } mode={ parts[first + 1].mode } />
          { HeroExtra && <HeroExtra /> }
          { caption && <Prose className="dx-prose dx-hero-caption" markdown={ caption } /> }
        </section>
      ) }

      <A11yTags name={ component.name } />

      { (rest || usage.length > 0) && <h2 className="dx-section-title" id="s-usage">{ t('Usage') }</h2> }
      { rest && <div className="dx-prose" dangerouslySetInnerHTML={ { __html: blockMarkdown(rest) } } /> }
      { usage.map((part, i) => <Prose key={ `usage-${i}` } markdown={ part.markdown } />) }

      { after.map((part, i) => {
        const opens = i === 0 && more && <h2 className="dx-section-title" id="s-examples">{ t('Examples') }</h2>;
        if (part.type === 'prose') return <React.Fragment key={ i }>{ opens }<Prose markdown={ part.markdown } /></React.Fragment>;
        if (part.mode !== 'static') exampleIndex += 1;
        return <React.Fragment key={ `${component.name}-${i}` }>{ opens }<Example owner={ component.name } index={ exampleIndex } code={ part.code } respawn={ respawnOf(component, part) } native={ nativeOf(component, part) } mode={ part.mode } /></React.Fragment>;
      }) }

      { Measure && (
        <section className="dx-measured-section">
          <h2 className="dx-section-title" id="s-measured">{ t('Measured') }</h2>
          <p className="dx-lede">
            Drawn as it renders, every number read from the page (getBoundingClientRect), so it can&apos;t drift from
            the CSS: <span className="dx-measured-key">red</span> the space between two parts, a dashed box around each
            part, <span className="dx-measured-key" data-tone="size">purple</span> a part&apos;s size,{ ' ' }
            <span className="dx-measured-key" data-tone="inset">green</span> the insets at the sides.
          </p>
          <Measure />
        </section>
      ) }

      <h2 className="dx-section-title" id="s-props">{ t('Props') }</h2>
      { component.parseError
        ? <Panel title="Couldn't Read the Props" caption={ component.parseError } />
        : <PropsTable props={ component.props } /> }

      <h2 className="dx-section-title">TypeScript</h2>
      <p className="dx-lede">
        The package ships its types. The props above are <code>{ component.name }Props</code>; editors show each
        description on hover.
      </p>
      <Example owner={ component.name } code={ `import { ${component.name} } from '@nurvus/ui';\nimport type { ${component.name}Props } from '@nurvus/ui';` } mode="static" />
      </PageLanguage.Provider>
    </div>
  );
}

/** One example alone, full page ("Open isolated"). */
export function IsolatedExample({ component, index }) {
  const examples = React.useMemo(() => parseExamples(component.markdown).filter((p) => p.type === 'example' && p.mode !== 'static'), [component]);
  const example = examples[index];
  return (
    <div className="dx-isolated-page">
      <div className="dx-isolated-head">
        <a className="dx-isolated-home" href="#/" aria-label="NURVUS UI, home"><Logo id="dx-isolated-logo" tone="mono" className="dx-isolated-mark" /></a>
        <a className="dx-isolated-back" href={ reactHref(component.name) }>← { component.name }</a>
      </div>
      { example
        ? <Example key={ `${component.name}-${index}` } owner={ component.name } index={ index } code={ example.code } mode="noeditor" isolated />
        : <Text as="p" variant="body">{ component.name } has no example { index }.</Text> }
    </div>
  );
}
