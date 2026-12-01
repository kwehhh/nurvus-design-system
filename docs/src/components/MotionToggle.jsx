import React from 'react';

// Pause every animation on the site. WCAG 2.2.2 (Pause, Stop, Hide): anything
// that moves by itself for more than five seconds needs a way to stop it.
// styles.scss pauses all animations under <html data-motion="paused">;
// prefers-reduced-motion stops them anyway. Not remembered (the site keeps no
// memory between visits, see index.html): it lasts until a reload.
const EVENT = 'nurvus-docs:motion';
let paused = false;

const apply = () => {
  if (paused) document.documentElement.setAttribute('data-motion', 'paused');
  else document.documentElement.removeAttribute('data-motion');
};

/** A small "Pause motion" / "Play motion" button; every copy stays in step. */
export default function MotionToggle({ className = '' }) {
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
  return (
    <button type="button" className={ `dx-motion-toggle ${className}` } aria-pressed={ isPaused } onClick={ toggle }>
      <span className="dx-motion-icon" data-paused={ isPaused } aria-hidden="true" />
      { isPaused ? 'Play motion' : 'Pause motion' }
    </button>
  );
}
