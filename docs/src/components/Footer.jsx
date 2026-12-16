import React from 'react';
import MotionToggle, { useMotionPaused } from './MotionToggle';

/**
 * The footer at the end of every page (App.jsx; not on an isolated example):
 * whether motion is on, and the button that pauses or plays it.
 * "Motion is on" / "Pause Motion" while it moves; "Motion is paused" / "Play
 * Motion" while it is still. The button's words are Title Case, as NURVUS's buttons are; the
 * words beside it are sentence case (John, 16 Dec 2026: "yes", to Pause motion becoming Pause Motion).
 *
 * John, 15 Dec 2026, of sheet 695 (d), the footer at the page's end: "yes right
 * here is good"; of the header's icon: "remove pause motion in header".
 * WCAG 2.2.2 still holds: the control is on every page, and people whose
 * system asks for reduced motion get no motion to stop (the Loader's light,
 * essential, only changes brightness). It is reached after the content, by
 * keyboard and screen reader too: John chose that.
 */
export default function Footer() {
  const [isPaused] = useMotionPaused();
  return (
    <footer className="dx-footer">
      <span className="dx-footer-motion">{ isPaused ? 'Motion is paused' : 'Motion is on' }</span>
      <MotionToggle icon className="dx-footer-button" />
    </footer>
  );
}
