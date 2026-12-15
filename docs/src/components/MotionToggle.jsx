import React from 'react';
import { Icon, Tooltip } from '@nurvus/ui';

// Pause every animation on the site. WCAG 2.2.2 (Pause, Stop, Hide): anything
// that moves by itself for more than five seconds needs a way to stop it.
// styles.scss pauses all animations under <html data-motion="paused">;
// prefers-reduced-motion stops them anyway. Not remembered (the site keeps no
// memory between visits, see index.html): it lasts until a reload.
//
// Where it is: in the header, beside the Day / Night switch, on every page and
// on a phone too (`compact`: the icon alone, its name in a tooltip). It was a
// pill at the end of the front page's ticks until John, 15 Dec 2026: "we need
// to move the pause video somewhere else". Brand and Animated Type keep their
// pill beside the motion they show; every copy stays in step.
const EVENT = 'nurvus-docs:motion';
let paused = false;

const apply = () => {
  if (paused) document.documentElement.setAttribute('data-motion', 'paused');
  else document.documentElement.removeAttribute('data-motion');
};

/**
 * A small "Pause motion" / "Play motion" button; every copy stays in step.
 * `compact`: the pause or play icon alone (the header's), named the same for
 * screen readers (aria-label) and in a tooltip, pressed while paused.
 */
export default function MotionToggle({ className = '', compact = false }) {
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
  const label = isPaused ? 'Play motion' : 'Pause motion';
  if (compact) {
    return (
      <Tooltip id="dx-motion-tip" content={ label } align="end">
        <button type="button" className={ `dx-motion-button ${className}` } aria-pressed={ isPaused } aria-label={ label } onClick={ toggle }>
          <Icon name={ isPaused ? 'play' : 'pause' } />
        </button>
      </Tooltip>
    );
  }
  return (
    <button type="button" className={ `dx-motion-toggle ${className}` } aria-pressed={ isPaused } onClick={ toggle }>
      <span className="dx-motion-icon" data-paused={ isPaused } aria-hidden="true" />
      { label }
    </button>
  );
}
