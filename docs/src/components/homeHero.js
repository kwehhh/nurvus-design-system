import React from 'react';

// Which top of the front page to show (round 11, for review): 'current' (the
// logo hero, the default) or one of the layouts after Animate UI's front page:
// 'centered', 'hello' (centered, with Hello world) or 'split' (pitch left,
// Hello world right). Chosen on Foundations > Review and remembered.
const KEY = 'nurvus.docs.homeHero';
const EVENT = 'nurvus:homehero';

export const HOME_HEROES = [
  { id: 'current', name: 'Current', what: 'The logo, the pitch, and a live product sample beside it.' },
  { id: 'centered', name: 'A · Centered', what: 'Animate UI\'s structure: a big tagline, the install command, two buttons, and the search.' },
  { id: 'hello', name: 'B · Centered + Hello world', what: 'A, with the Hello world code and its result under the buttons.' },
  { id: 'split', name: 'C · Split', what: 'The pitch, install and search on the left; Hello world and its result on the right.' },
];

export const getHomeHero = () => {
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
