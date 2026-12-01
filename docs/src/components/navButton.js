import React from 'react';
import { DEMO } from '../demo';

// Which button the header shows on a desktop: 'hamburger' (the default since
// round 10: Slide, asymmetric lines) or 'sidebar' (the window-with-a-pane
// icon). Chosen on Foundations > Review and live everywhere until a reload
// (nothing is saved between visits, index.html).
const EVENT = 'nurvus:navbutton';
let chosen = 'hamburger';

export const getNavButton = () => {
  if (!DEMO) return 'hamburger'; // the live site always shows the default
  return chosen;
};

export const setNavButton = (value) => {
  chosen = value === 'sidebar' ? 'sidebar' : 'hamburger';
  window.dispatchEvent(new CustomEvent(EVENT, { detail: value }));
};

export function useNavButton() {
  const [value, setValue] = React.useState(getNavButton);
  React.useEffect(() => {
    const on = () => setValue(getNavButton());
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  return value;
}
