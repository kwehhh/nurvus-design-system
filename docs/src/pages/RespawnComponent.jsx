import React from 'react';
import Example from '../examples/Example';
import ComponentSwitch from '../components/ComponentSwitch';
import A11yTags from '../components/A11yTags';
import AlsoCalled from '../components/AlsoCalled';
import { DEMOS, Demo, RETURNS, NOTES } from './RespawnGuide';
import { href } from '../router';
import { splitLede, inlineMarkdown } from '../examples/markdown';
import './Guides.scss';

/**
 * One component's Respawn version: the component first, as on its React page: its name, one line, its live
 * demo; then what it returns and how it updates.
 */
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
        Returns a { RETURNS[name] ? <code>{ RETURNS[name] }</code> : 'DOM element' }. { NOTES[name] || 'update(changes) rebuilds it with the changes and swaps it in place.' }
        {' '}The props are the same as in React: the <a href={ href('Components', name) }>React page</a> has the full table,
        and every example there is in Respawn too: choose Respawn in the bar at the top of that page, and every example&apos;s code and preview switch.
      </p>
      { !demo && <p className="gd-note">No live demo yet.</p> }
      <p className="gd-note">How Respawn versions work, and how to install them: <a href={ href('Respawn') }>Respawn</a>.</p>
    </div>
  );
}
