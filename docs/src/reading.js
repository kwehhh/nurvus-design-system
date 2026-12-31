// Reading counter: which pages of these docs get read, counted on this site's own server.
//
// One short summary per visit goes to /r when the tab is hidden or closed: where the visit came from (a ?from= /
// utm_source tag, else the referring site's name), phone / tablet / desktop, seconds on the site, seconds on each
// page opened ("Components/Button"), how far down a page they got, and which outside links they clicked. No cookies,
// no storage, no names, no typing or mouse tracking, and nothing goes to another company. Browsers that ask not to be
// tracked (Global Privacy Control or Do Not Track) send nothing, and it only runs on design.nurvus.ai.
import { parseHash } from './router';

const HOST = 'design.nurvus.ai';
const IDLE_AFTER_MS = 5 * 60 * 1000; // stop counting after 5 minutes with no scroll, key, touch or pointer
const MAX_CLICKS = 12;
const MAX_PAGES = 40;

const optedOut = () => navigator.globalPrivacyControl === true
  || navigator.doNotTrack === '1' || navigator.doNotTrack === 'yes' || window.doNotTrack === '1';

const cleanTag = (s) => (s || '').toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 32);

/** The page being read, as its address names it, without the language: "#/ja/Components/Button#sizes" is "Components/Button". */
export const pageName = (hash) => parseHash(hash).join('/').replace(/\s+/g, '_').replace(/[^\w./-]/g, '').slice(0, 48) || 'Home';

const device = () => {
  const short = Math.min(window.screen.width, window.screen.height);
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  if (coarse && short < 600) return 'phone';
  return coarse ? 'tablet' : 'desktop';
};

// Where a click went, short: "github.com/kwehhh", "npmjs.com". A link to another page of the docs is not a click out.
const linkLabel = (a) => {
  try {
    const u = new URL(a.href);
    if (u.hostname === window.location.hostname) return '';
    const host = u.hostname.replace(/^www\./, '');
    const first = u.pathname.split('/').filter(Boolean)[0];
    return (first && /(^|\.)(github\.com|npmjs\.com)$/.test(host) ? `${host}/${first}` : host).slice(0, 48);
  } catch (e) { return ''; }
};

function start() {
  const visit = Math.random().toString(36).slice(2, 10);
  const params = new URLSearchParams(window.location.search);
  const from = cleanTag(params.get('from') || params.get('utm_source'));
  let ref = '';
  try {
    const r = document.referrer ? new URL(document.referrer) : null;
    if (r && r.hostname !== window.location.hostname) ref = r.hostname.replace(/^www\./, '').slice(0, 64);
  } catch (e) { /* no usable referrer */ }

  const seconds = new Map(); // page -> seconds it was in front
  const clicks = [];
  let total = 0; let deepest = 0; let lastInput = Date.now(); let sends = 0; let lastSent = '';

  ['scroll', 'keydown', 'pointerdown', 'pointermove', 'touchstart', 'wheel'].forEach((type) => window.addEventListener(type, () => { lastInput = Date.now(); }, { passive: true, capture: true }));

  // Once a second, while the tab is in front and someone is around: a second for the site and for the page shown.
  window.setInterval(() => {
    if (document.visibilityState !== 'visible' || Date.now() - lastInput > IDLE_AFTER_MS) return;
    total += 1;
    const page = pageName(window.location.hash);
    if (seconds.has(page) || seconds.size < MAX_PAGES) seconds.set(page, (seconds.get(page) || 0) + 1);
    const doc = document.documentElement;
    deepest = Math.max(deepest, Math.min(100, Math.round(((window.scrollY + window.innerHeight) / doc.scrollHeight) * 100)));
  }, 1000);

  const onClick = (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    const label = a && linkLabel(a);
    if (label && clicks.length < MAX_CLICKS) clicks.push(label);
  };
  window.addEventListener('click', onClick, { capture: true });
  window.addEventListener('auxclick', (e) => { if (e.button === 1) onClick(e); }, { capture: true });

  const send = () => {
    if (total === 0 && clicks.length === 0) return;
    const q = new URLSearchParams({ k: '1', v: visit, n: String(++sends), d: device(), t: String(total), m: String(deepest) });
    if (from) q.set('f', from);
    if (ref) q.set('r', ref);
    q.set('s', [...seconds].map(([page, n]) => `${page}:${n}`).join(','));
    if (clicks.length) q.set('c', clicks.join(','));
    const body = `${q.get('t')}|${q.get('s')}|${q.get('c')}|${q.get('m')}`;
    if (body === lastSent) { sends -= 1; return; } // nothing new since the last summary
    lastSent = body;
    const url = `/r?${q}`;
    if (!(navigator.sendBeacon && navigator.sendBeacon(url))) fetch(url, { method: 'POST', keepalive: true }).catch(() => {});
  };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') send(); });
  window.addEventListener('pagehide', send);
}

/** Start counting, on the live site only (a local copy with ?reading=1 too, in development, to see what would be sent). */
export function countReading() {
  const here = window.location.hostname === HOST || (import.meta.env.DEV && /[?&]reading=1/.test(window.location.search));
  if (here && !optedOut()) start();
}
