import React from 'react';
import { href } from '../router';
import { reactHref } from '../framework';
import { codeLanguage } from '../examples/runRespawn';

/**
 * React | React Native | Respawn: the same component's versions, one click apart. React and Respawn are pages of their
 * own; React Native is the React page with its examples in React Native (each example's switch, the same choice), so a
 * part @nurvus/native doesn't have yet says so there (18 Dec 2026, John: "Where I don't see ReactNative on here?").
 */
export default function ComponentSwitch({ name, current }) {
  const [language, setLanguage] = React.useState(codeLanguage.get);
  React.useEffect(() => codeLanguage.subscribe(() => setLanguage(codeLanguage.get())), []);
  const at = current === 'respawn' ? 'respawn' : language === 'native' ? 'native' : 'react';
  return (
    <nav className="dx-switch" aria-label={ `${name}: React, React Native or Respawn` }>
      <a href={ reactHref(name) } aria-current={ at === 'react' ? 'page' : undefined } onClick={ () => { if (language === 'native') codeLanguage.set('react'); } }>React</a>
      <a href={ reactHref(name) } aria-current={ at === 'native' ? 'page' : undefined } onClick={ () => codeLanguage.set('native') }>React Native</a>
      <a href={ href('Respawn', name) } aria-current={ at === 'respawn' ? 'page' : undefined }>Respawn</a>
    </nav>
  );
}
