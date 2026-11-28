import React from 'react';
import { DEMO } from '../demo';

// Which top of the front page to show (round 11, for review on the local dev
// server only): 'current' (the logo hero, the default) or one of take 2's
// layouts (HomeHero.jsx: a huge animated mark, then the words, Hello world on
// the right, the header see-through). Chosen on Review and remembered.
// Take 1 (A Centered, B + Hello world, C Split) is in git history (97d9851).
const KEY = 'nurvus.docs.homeHero';
const EVENT = 'nurvus:homehero';

export const HOME_HEROES = [
  { id: 'current', name: 'Current', what: 'The logo, the pitch, and a live product sample beside it.' },
  { id: 'stack', name: 'D · Stack', what: 'The huge mark on top of the name and the words, left; Hello world right.' },
  { id: 'crown', name: 'E · Crown', what: 'The huge mark and the name centered above, on a soft glow; then the words and Hello world side by side.' },
  { id: 'lockup', name: 'F · Lockup', what: 'The mark and the letters side by side, huge, as on the Brand page; then the words and Hello world.' },
  { id: 'backdrop', name: 'G · Backdrop', what: 'The name and the words left; a giant mark turning slowly behind Hello world.' },
];

export const getHomeHero = () => {
  if (!DEMO) return 'current'; // the live site always shows the default
  try {
    const value = window.localStorage.getItem(KEY);
    return HOME_HEROES.some((h) => h.id === value) ? value : 'current';
  } catch (e) { return 'current'; }
};

export const setHomeHero = (value) => {
  try { window.localStorage.setItem(KEY, value); } catch (e) { /* storage blocked */ }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: value }));
};

export function useHomeHero() {
  const [value, setValue] = React.useState(getHomeHero);
  React.useEffect(() => {
    const on = () => setValue(getHomeHero());
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  return value;
}
