// How a Progress bar slides in (slideIn), shared by the React and the Respawn Progress (no React here). The bar waits at
// 0 (data-slide="waiting") until it is first on screen, slides to its value (data-slide="in", 1.1s), then is done: a
// later value glides in 0.3s as any bar's does. The times, the curve and what "on screen" means are
// src/styles/motion.json's (progress), the one copy the CSS and React Native read too. From johnyagiz.dev's skill bars
// (John, 20 Dec 2026: "I prefer the look and feel of the current site skill bars can we add them to NURVUS?").

import motion from '../../styles/motion.json';

export type ProgressSlide = 'waiting' | 'in';

/** How long the slide-in takes (motion.json, progress.slideIn.ms): then the bar glides as any other. */
export const SLIDE_IN_MS = motion.progress.slideIn.ms;

/**
 * Whether a bar can slide in here: not on a server, not where the browser has no IntersectionObserver (then it shows
 * its value at once), and not when people asked for less motion (then it is simply at its value).
 */
export function canSlideIn(): boolean {
  if (typeof window === 'undefined' || typeof window.IntersectionObserver !== 'function') return false;
  return !(typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

/**
 * Calls `onSeen` once, the first time `el` is on screen: 18% of it in the window, not counting the window's lowest 8%
 * (johnyagiz.dev's reveal, motion.json's inView). Returns what stops watching (it stops by itself once seen).
 */
export function whenFirstSeen(el: Element, onSeen: () => void): () => void {
  const { share, bottomMargin } = motion.progress.slideIn.inView;
  const watch = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= share)) return;
    watch.disconnect();
    onSeen();
  }, { threshold: share, rootMargin: `0px 0px -${Math.round(bottomMargin * 100)}% 0px` });
  watch.observe(el);
  return () => watch.disconnect();
}
