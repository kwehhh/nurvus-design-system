import React from 'react';
import './Heartbeat.scss';

// The heartbeat (2026-12-08): a line in the logo's colors with one beat, and a
// bright pulse running along it every few seconds. The user, on a mock-up: "the
// heart beat effect.... wow"; then, on the big one under the name: "its really cool
// but taking away from the main logo... make it a tiny one to replace the dot pulse..
// or stash it for a future thing to try out". So:
// - mini: the front page's headline mark, in place of the pulsing dot.
// - wide (parked on Review, dev server only): the long line, for later.
// Decorative (hidden from screen readers). Stands still, fully drawn, under Pause
// motion and when the system asks for less motion.

// Wide: a flat line, one beat in the middle (viewBox 1000 x 120), fading out at both ends.
const WIDE = 'M0 60 H436 L458 50 L474 66 L496 30 L516 94 L538 8 L560 112 L582 36 L602 70 L620 60 H1000';
// Mini: only the beat, a little lead-in and lead-out (viewBox 48 x 24).
const MINI = 'M1 12 H9 L12 9.5 L14.5 13.5 L17.5 5 L21 20 L24.5 2 L28 22 L31 7.5 L34 14 L36.5 12 H47';

const STOPS = [['0', '#EE74B8'], ['0.3', '#C77FD9'], ['0.5', '#8E7CF0'], ['0.68', '#6B8FF0'], ['1', '#42E2C9']];

let n = 0;

export default function Heartbeat({ mini = false, className }) {
  const [id] = React.useState(() => `hb-${(n += 1)}`);
  const [w, h] = mini ? [48, 24] : [1000, 120];
  return (
    <svg
      className={ `hb${mini ? ' hb-mini' : ''}${className ? ` ${className}` : ''}` }
      viewBox={ `0 0 ${w} ${h}` }
      preserveAspectRatio={ mini ? undefined : 'none' }
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        { /* The logo's colors, warm to cool: pink, violet, indigo, electric blue, turquoise. */ }
        <linearGradient id={ `${id}-ink` } x1={ mini ? 0 : 120 } y1="0" x2={ mini ? w : 880 } y2="0" gradientUnits="userSpaceOnUse">
          { STOPS.map(([at, color]) => <stop key={ at } offset={ at } stopColor={ color } />) }
        </linearGradient>
        { !mini && (
          <linearGradient id={ `${id}-fade` } x1="0" y1="0" x2="1000" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.14" stopColor="#fff" stopOpacity="1" />
            <stop offset="0.86" stopColor="#fff" stopOpacity="1" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        ) }
        { !mini && (
          <mask id={ `${id}-mask` } maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="120">
            <rect width="1000" height="120" fill={ `url(#${id}-fade)` } />
          </mask>
        ) }
      </defs>
      <g mask={ mini ? undefined : `url(#${id}-mask)` } fill="none" stroke={ `url(#${id}-ink)` } strokeLinecap="round" strokeLinejoin="round">
        <path className="hb-track" d={ mini ? MINI : WIDE } pathLength="1000" vectorEffect="non-scaling-stroke" />
        <path className="hb-trace" d={ mini ? MINI : WIDE } pathLength="1000" vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}
