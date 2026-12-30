// The big mark's secret (the front page): press it and a few little ghosts fly out of it, each saying something kind,
// then drift up and fade. Decoration only: hidden from screen readers, never in the way of a press (pointer-events:
// none), drawn over the page and gone in under three seconds. For people who asked for less motion (or pressed Pause
// Motion) one ghost says its word in place and fades, and nothing flies.

const WORDS = ['Yipeee!', 'Weeee!', 'You found me!', 'Hiii!', 'I love you!', 'You’re amazing!', 'Woohoo!', 'Best day ever!', 'Boop!', 'Yay, you!'];
// The mark's own colours (Logo.jsx): pink, violet, blue, teal, mint.
const COLOURS = ['#f08bb4', '#9b6bf2', '#5b8def', '#4bb8d9', '#6fd6c0'];
const MOST = 18; // on the page at once, however fast the mark is pressed

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  || document.documentElement.getAttribute('data-motion') === 'paused';

/** One ghost: a round head, a scalloped hem, two eyes that look where it flies, a smile and two blushes. */
const ghost = (colour, look) => `<svg viewBox="0 0 40 44" width="40" height="44" aria-hidden="true" focusable="false">
<path d="M4 22C4 11 11 4 20 4s16 7 16 18v15c0 2-2 3-3.5 1.500L29 36l-4 3.500c-1 .800-2 .800-3 0L20 38l-2 1.500c-1 .800-2 .800-3 0L11 36l-3.500 2.500C6 40 4 39 4 37z" fill="${colour}"/>
<ellipse cx="${14 + look}" cy="20" rx="2.600" ry="3.400" fill="#1b1e2b"/><ellipse cx="${26 + look}" cy="20" rx="2.600" ry="3.400" fill="#1b1e2b"/>
<circle cx="${15 + look}" cy="18.800" r="1" fill="#fff"/><circle cx="${27 + look}" cy="18.800" r="1" fill="#fff"/>
<path d="M16.500 26.500c2 2.400 5 2.400 7 0" fill="none" stroke="#1b1e2b" stroke-width="1.600" stroke-linecap="round"/>
<circle cx="10.500" cy="25" r="2.200" fill="#fff" opacity=".35"/><circle cx="29.500" cy="25" r="2.200" fill="#fff" opacity=".35"/></svg>`;

let turn = 0;

/** Ghosts out of `from` (the mark). */
export function critters(from) {
  if (!from || typeof document === 'undefined' || !from.animate) return;
  const box = from.getBoundingClientRect();
  const cx = box.left + box.width / 2;
  const cy = box.top + box.height / 2;
  const calm = still();
  const count = calm ? 1 : 5;
  const start = Math.random() * Math.PI * 2;
  for (let i = 0; i < count; i += 1) {
    if (document.querySelectorAll('.nv-critter').length >= MOST) return;
    turn += 1;
    const angle = start + (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.6;
    const far = box.width * 0.5 + 56 + Math.random() * 64;
    const dx = Math.cos(angle) * far;
    const dy = Math.sin(angle) * far * 0.8 - 24; // a little upward: ghosts float
    const el = document.createElement('span');
    el.className = 'nv-critter';
    el.setAttribute('aria-hidden', 'true');
    el.style.left = `${cx}px`;
    el.style.top = `${cy}px`;
    el.innerHTML = `${ghost(COLOURS[turn % COLOURS.length], dx > 8 ? 1.500 : dx < -8 ? -1.500 : 0)}<span class="nv-critter-word">${WORDS[turn % WORDS.length]}</span>`;
    document.body.appendChild(el);
    const done = () => el.remove();
    if (calm) {
      el.animate([
        { opacity: 0, transform: 'translate(-50%, -50%) translateY(-72px)' },
        { opacity: 1, transform: 'translate(-50%, -50%) translateY(-72px)', offset: 0.2 },
        { opacity: 1, transform: 'translate(-50%, -50%) translateY(-72px)', offset: 0.8 },
        { opacity: 0, transform: 'translate(-50%, -50%) translateY(-72px)' },
      ], { duration: 1800, easing: 'linear' }).onfinish = done;
    } else {
      const tilt = (Math.random() - 0.5) * 24;
      el.animate([
        { opacity: 0, transform: 'translate(-50%, -50%) translate(0, 0) scale(0.2) rotate(0deg)', easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
        { opacity: 1, transform: `translate(-50%, -50%) translate(${dx * 0.85}px, ${dy * 0.85}px) scale(1.1) rotate(${tilt}deg)`, offset: 0.3 },
        { opacity: 1, transform: `translate(-50%, -50%) translate(${dx}px, ${dy - 10}px) scale(1) rotate(${-tilt / 2}deg)`, offset: 0.7 },
        { opacity: 0, transform: `translate(-50%, -50%) translate(${dx}px, ${dy - 56}px) scale(0.9) rotate(0deg)` },
      ], { duration: 2400 + Math.random() * 500, delay: i * 70, easing: 'linear', fill: 'both' }).onfinish = done;
    }
  }
}
