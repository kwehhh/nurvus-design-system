import React from 'react';
import MotionToggle, { useMotionPaused } from './MotionToggle';
import { t } from '../i18n';
import { href } from '../router';

/**
 * The footer at the end of every page (App.jsx; not on an isolated example):
 * whether motion is on, and the button that pauses or plays it.
 * "Motion is on" / "Pause Motion" while it moves; "Motion is paused" / "Play
 * Motion" while it is still. The button's words are Title Case, as NURVUS's buttons are; the
 * words beside it are sentence case.
 *
 * After them, a link to Privacy: what the site counts about a visit (reading.js), from every page.
 *
 * It sits at the page's end, not in the header. WCAG 2.2.2 still holds: the
 * control is on every page, and people whose system asks for reduced motion get
 * no motion to stop (the Loader's light, essential, only changes brightness).
 * It is reached after the content, by keyboard and screen reader too.
 */
export default function Footer() {
  const [isPaused] = useMotionPaused();
  return (
    <footer className="dx-footer">
      <span className="dx-footer-motion">{ isPaused ? t('Motion is paused') : t('Motion is on') }</span>
      <MotionToggle icon className="dx-footer-button" />
      <a className="dx-footer-privacy" href={ href('Privacy') }>{ t('Privacy') }</a>
    </footer>
  );
}
