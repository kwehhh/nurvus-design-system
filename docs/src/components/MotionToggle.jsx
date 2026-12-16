import React from 'react';
import { Icon } from '@nurvus/ui';

// Pause every animation on the site. WCAG 2.2.2 (Pause, Stop, Hide): anything
// that moves by itself for more than five seconds needs a way to stop it.
// styles.scss pauses all animations under <html data-motion="paused">;
// prefers-reduced-motion stops them anyway. Not remembered (the site keeps no
// memory between visits, see index.html): it lasts until a reload.
//
// Where it is: the footer, at the end of every page (Footer.jsx; John, 15 Dec
// 2026, of the footer: "yes right here is good"), no longer the header ("remove
// pause motion in header"). Brand and Animated Type keep their pill beside the
// motion they show; every copy stays in step.
const EVENT = 'nurvus-docs:motion';
let paused = false;

const apply = () => {
  if (paused) document.documentElement.setAttribute('data-motion', 'paused');
  else document.documentElement.removeAttribute('data-motion');
};

/** Whether motion is paused, and a function that flips it; every caller stays in step. */
export function useMotionPaused() {
  const [isPaused, setPaused] = React.useState(paused);
  React.useEffect(() => {
    const onChange = (e) => setPaused(e.detail);
    window.addEventListener(EVENT, onChange);
    return () => window.removeEventListener(EVENT, onChange);
  }, []);
  const toggle = () => {
    paused = !paused;
    apply();
    window.dispatchEvent(new CustomEvent(EVENT, { detail: paused }));
  };
  return [isPaused, toggle];
}

/**
 * A small "Pause motion" / "Play motion" button, pressed (aria-pressed) while
 * paused. `icon`: the pause or play icon before the words (the footer's);
 * without it, two bars or a triangle drawn in CSS (Brand, Animated Type).
 */
export default function MotionToggle({ className = '', icon = false }) {
  const [isPaused, toggle] = useMotionPaused();
  const label = isPaused ? 'Play motion' : 'Pause motion';
  return (
    <button type="button" className={ `dx-motion-toggle ${className}` } aria-pressed={ isPaused } onClick={ toggle }>
      { icon
        ? <Icon name={ isPaused ? 'play' : 'pause' } />
        : <span className="dx-motion-icon" data-paused={ isPaused } aria-hidden="true" /> }
      { label }
    </button>
  );
}
