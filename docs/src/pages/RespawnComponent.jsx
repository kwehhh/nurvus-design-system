import React from 'react';
import Example from '../examples/Example';
import ComponentSwitch from '../components/ComponentSwitch';
import A11yTags from '../components/A11yTags';
import AlsoCalled from '../components/AlsoCalled';
import { DEMOS, Demo, RETURNS, NOTES } from './RespawnGuide';
import { href } from '../router';
import { splitLede, inlineMarkdown, tagsAsWords } from '../examples/markdown';
import { localDescription } from '../i18n/pages';
import T, { tx } from '../i18n/T';
import './Guides.scss';

/**
 * One component's Respawn version: the component first, as on its React page: its name, one line, its live
 * demo; then what it returns and how it updates.
 */
// What it returns, as one part of its sentence: the sentence is then the same passage for every component.
const Returned = ({ name }) => <code>{ RETURNS[name] }</code>;

export default function RespawnComponent({ component }) {
  const { name, description } = component;
  const demo = DEMOS.find((d) => d.name === name);
  const paragraphs = (description || '').split('\n\n');
  const [first, more] = splitLede(paragraphs[0]);
  // The same words as on its React page, in the language in use where they are translated and current (i18n/pages.js);
  // of what follows the opening line, the description's first paragraph only, as in English.
  const local = localDescription(name, description, component.lede);
  const lede = local ? tagsAsWords(local[0]) : component.lede || tagsAsWords(first);
  const rest = more && tagsAsWords(local ? (paragraphs.length > 1 ? local[1].split('\n\n')[0] : local[1]) : more);
  return (
    <div className="dx-page gd rg">
      <ComponentSwitch name={ name } current="respawn" />
      <h1 className="dx-page-title">{ name }</h1>
      { /* eslint-disable-next-line react/no-danger -- the .md's own line, or the docblock's */ }
      <p className="dx-lede" dangerouslySetInnerHTML={ { __html: inlineMarkdown(lede) } } />
      <AlsoCalled name={ name } keywords={ component.keywords } />
      { demo && <Demo { ...demo } heading={ false } /> }
      <A11yTags name={ name } />
      { /* eslint-disable-next-line react/no-danger -- the docblock's own words */ }
      { rest && <p className="gd-p" dangerouslySetInnerHTML={ { __html: inlineMarkdown(rest) } } /> }
      <Example owner="Guide" code={ `import { ${name} } from '@nurvus/ui/respawn';\n\nconst el = ${name}({ /* the same props as in React */ });\ndocument.getElementById('app').append(el);` } mode="static" />
      <p className="gd-p">
        { RETURNS[name] ? <T>Returns a <Returned name={ name } />.</T> : <T>Returns a DOM element.</T> } { tx(NOTES[name] || 'update(changes) rebuilds it with the changes and swaps it in place.') }
        {' '}<T>The props are the same as in React: the <a href={ href('Components', name) }>React page</a> has the full table,
        and every example there is in Respawn too: choose Respawn in the bar at the top of that page, and every example&apos;s code and preview switch.</T>
      </p>
      { !demo && <p className="gd-note"><T>No live demo yet.</T></p> }
      <p className="gd-note"><T>How Respawn versions work, and how to install them: <a href={ href('Respawn') }>Respawn</a>.</T></p>
    </div>
  );
}
