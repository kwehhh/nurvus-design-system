import React from 'react';
import { components } from 'virtual:nurvus-docs';
import { href } from './router';

// One list of components, two ways to use each: React or Respawn. The docs
// follow the one the reader last looked at, and the sidebar and search link
// each component to that version. Until a reload: nothing is saved between
// visits (index.html), so every visit starts on React.
const EVENT = 'nurvus-docs:framework';

export const FRAMEWORKS = [
  { id: 'react', name: 'React' },
  { id: 'respawn', name: 'Respawn' },
];

let chosen = 'react';

/** The framework the reader last chose: 'react' (the default) or 'respawn'. */
export function getFramework() {
  return chosen;
}

/** Sets the framework for this visit and tells every useFramework() about it. */
export function setFramework(framework) {
  if (framework === chosen) return;
  chosen = framework === 'respawn' ? 'respawn' : 'react';
  window.dispatchEvent(new CustomEvent(EVENT, { detail: chosen }));
}

/** The chosen framework; follows setFramework(). */
export function useFramework() {
  const [framework, set] = React.useState(getFramework);
  React.useEffect(() => {
    const onChange = (e) => set(e.detail);
    window.addEventListener(EVENT, onChange);
    return () => window.removeEventListener(EVENT, onChange);
  }, []);
  return framework;
}

/**
 * The section a component's React page is in: Visualizations for a chart ("@category Visualizations" in its
 * docblock; John, 17 Dec 2026: "throw it under a Visualizations category… easier to follow"), Components for the rest.
 */
export const sectionOf = (name) => (components.find((c) => c.name === name) || {}).category || 'Components';

/** A component's React page: #/Components/Button, #/Visualizations/ColumnChart. */
export const reactHref = (name) => href(sectionOf(name), name);

/** A component's page in one framework. */
export const componentHref = (name, framework) => (framework === 'respawn' ? href('Respawn', name) : reactHref(name));
