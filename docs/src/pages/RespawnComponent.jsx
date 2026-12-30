import React from 'react';
import Example from '../examples/Example';
import ComponentSwitch from '../components/ComponentSwitch';
import A11yTags from '../components/A11yTags';
import AlsoCalled from '../components/AlsoCalled';
import { DEMOS, Demo, RETURNS, NOTES } from './RespawnGuide';
import { href } from '../router';
import { splitLede, inlineMarkdown } from '../examples/markdown';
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
  const [lede, rest] = splitLede((description || '').split('\n\n')[0]);
  return (
    <div className="dx-page gd rg">
      <ComponentSwitch name={ name } current="respawn" />
      <h1 className="dx-page-title">{ name }</h1>
      { /* eslint-disable-next-line react/no-danger -- the .md's own line */ }
      { component.lede ? <p className="dx-lede" dangerouslySetInnerHTML={ { __html: inlineMarkdown(component.lede) } } /> : <p className="dx-lede">{ lede }</p> }
      <AlsoCalled name={ name } keywords={ component.keywords } />
      { demo && <Demo { ...demo } heading={ false } /> }
      <A11yTags name={ name } />
      { rest && <p className="gd-p">{ rest }</p> }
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
