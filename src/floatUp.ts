// Float up: content rises into place as it fades in, once, when it comes into view. For a page's sections as they are
// scrolled to, and a view's content when a tab changes. The same for React (useFloatUp) and Respawn (floatUp); the
// numbers are src/styles/motion.json's (floatUp) and the look is src/styles/motionClasses.scss's (.nurvus-float-up).

import motion from './styles/motion.json';
import './styles/motionClasses.scss';

const M = motion.floatUp;
/** Float up's numbers: how long, how far, how far apart the ones that arrive together are, and when a part counts as in view. */
export const FLOAT_UP = {
  ms: M.rise.ms as number,
  px: M.rise.from.translatePx as number,
  stepMs: M.stagger.stepMs as number,
  maxSteps: M.stagger.maxSteps as number,
  threshold: M.view.threshold as number,
  bottomMarginPercent: M.view.bottomMarginPercent as number,
} as const;

/** The place in the queue of the nth part to arrive together (0 first): the fourth and later go with the third. */
export const floatUpStep = (n: number): number => Math.max(0, Math.min(Math.floor(n), FLOAT_UP.maxSteps));

export interface FloatUpOptions {
  /** The scrolling box they are seen in. The window if you leave it out. */
  root?: Element | null;
}

/**
 * Makes each part float up when it comes into view: give it one element or several. Each rises once, then is left
 * alone (its class and its queue number are taken off when it has landed, so nothing of it lingers). Parts that come
 * into view together, the ones on screen when the page or the tab opens, follow one another 0.08s apart, in the order
 * given. Returns a function that stops watching and shows whatever is still waiting: call it when the parts go.
 * With less motion asked for, or in a browser without IntersectionObserver, nothing is hidden at all.
 */
export function floatUp(parts: Element | Iterable<Element> | null | undefined, { root = null }: FloatUpOptions = {}): () => void {
  const list = (!parts ? [] : parts instanceof Element ? [parts] : [...parts]).filter((el): el is HTMLElement => el instanceof HTMLElement);
  if (!list.length || typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return () => {};
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const timers = new Map<HTMLElement, ReturnType<typeof setTimeout>>();
  const settle = (el: HTMLElement) => {
    el.classList.remove('nurvus-float-up');
    el.removeAttribute('data-shown');
    el.style.removeProperty('--float-up-step');
    timers.delete(el);
  };
  const observer = new IntersectionObserver((entries, obs) => {
    // In the order they were given, not the order the browser reports them.
    const arrived = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement).sort((a, b) => list.indexOf(a) - list.indexOf(b));
    arrived.forEach((el, n) => {
      const step = floatUpStep(n);
      el.style.setProperty('--float-up-step', String(step));
      el.setAttribute('data-shown', '');
      obs.unobserve(el);
      timers.set(el, setTimeout(() => settle(el), FLOAT_UP.ms + step * FLOAT_UP.stepMs + 50));
    });
  }, { root, threshold: FLOAT_UP.threshold, rootMargin: `0px 0px -${FLOAT_UP.bottomMarginPercent}% 0px` });
  list.forEach((el) => {
    el.classList.add('nurvus-float-up');
    observer.observe(el);
  });
  return () => {
    observer.disconnect();
    timers.forEach((timer) => clearTimeout(timer));
    list.forEach(settle);
  };
}
