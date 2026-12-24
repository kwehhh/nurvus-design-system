import React from 'react';
import { createPortal, flushSync } from 'react-dom';
import './Backdrop.scss';

// The front page's background (2026-12-08). By default Pulse field: the 8px
// grid over the brand's six colors, pixels lighting up near the mark, drifting
// through the logo's colors and fading out. Six still ones were drawn with it;
// Foundations > Brand shows them all, and "Show on the front page" puts one
// behind the home page until a reload (the site keeps no memory: index.html).
//
// Every background is drawn around the mark's measured center, so it fits at
// every width. On the front page it runs under the see-through header and the
// see-through sidebar (when it slides, the background slides with the mark),
// keeps a soft clear gap behind "NURVUS UI", and fades out
// under the words and Hello world so the text keeps its contrast. Decorative:
// aria-hidden, no pointer events. Only Pulse field moves, and it stands still
// under Pause Motion and when the system asks for less motion (WCAG 2.2.2).

export const BACKDROPS = [
  { id: 'pulse-field', name: 'Pulse field', about: 'The 8px grid over the six brand colors. Pixels light up near the mark, drift through the logo’s colors and fade out: every pixel has a pulse. Still under Pause Motion.' },
  { id: 'synapse', name: 'Synapse', about: 'Nodes and links in the brand colors, like nerves: the name. Clusters toward the edges, clear around the mark.' },
  { id: 'pixels', name: 'Pixel field', about: 'The 8px grid, lit near the mark in the logo’s own colors, in an eight-way burst that thins out to plain dots.' },
  { id: 'blueprint', name: 'Blueprint', about: 'The mark on its construction drawing: the 8px grid, keyline circles, the golden ratio and real measurements, in the theme’s accent.' },
  { id: 'aurora', name: 'Aurora', about: 'The six brand colors, each where it sits in the logo, with a fine grain. No lines at all.' },
  { id: 'ripples', name: 'Ripples', about: 'Rings spreading out from the mark in the logo’s colors, a little wider apart each time, every fourth one brighter.' },
  { id: 'currents', name: 'Currents', about: 'The mark’s two currents, turning opposite ways, carried across the page as spiral lines.' },
];
export const DEFAULT_BACKDROP = 'pulse-field';
// No background: the hero's own soft glow, as the front page was before 8 Dec 2026 (Brand's bar offers it).
export const NO_BACKDROP = { id: 'none', name: 'None', about: 'No background: only the hero’s own soft glow behind the mark.' };
// How strong a background is drawn: 25% to 200%, 100% as designed.
export const STRENGTH = { min: 0.25, max: 2, step: 0.05 };

// The choice, for this visit only: which background, and how strong.
const EVENT = 'nurvus-docs:backdrop';
let chosen = { id: DEFAULT_BACKDROP, strength: 1 };
export function setBackdrop(id, strength = chosen.strength) {
  if (id !== NO_BACKDROP.id && !BACKDROPS.some((b) => b.id === id)) return;
  const s = Math.max(STRENGTH.min, Math.min(STRENGTH.max, Number(strength) || 1));
  if (id === chosen.id && s === chosen.strength) return;
  chosen = { id, strength: s };
  window.dispatchEvent(new CustomEvent(EVENT, { detail: chosen }));
}
/** The front page's background for this visit: { id, strength }; follows setBackdrop(). */
export function useBackdrop() {
  const [value, set] = React.useState(chosen);
  React.useEffect(() => {
    const onChange = (e) => set(e.detail);
    window.addEventListener(EVENT, onChange);
    return () => window.removeEventListener(EVENT, onChange);
  }, []);
  return value;
}

// The front page in a light theme is calmer than in a dark one. On white, the colors, the grain, the grid dots and the
// lit pixels together compete with the words; on dark they sit back. So dark draws all of it (FULL), and light draws:
// - 760 wide and under ('pixels'): no colors behind, the page's own white; grid dots and lit pixels only in a ring
//   round the mark. A phone's first screen is all backdrop, so it gets the least.
// - wider ('soft'): the same parts turned down: the colors at half, no grain, half the dots and pixels.
// In both, nothing is drawn in the header's band or from the name's top down: no pixel lands on words.
//   pool, grid: how many lit pixels and how strong the grid dots, against FULL · reach: lit only within this many mark
//   radii (0 = everywhere) · clear: keep the header's band and the words clear.
const FULL = { pool: 1, grid: 1, reach: 0, clear: false };
const LIGHT = {
  pixels: { pool: 0.55, grid: 0.6, reach: 2.7, clear: true },
  soft: { pool: 0.5, grid: 0.5, reach: 0, clear: true },
};

// The logo's colors going round it, top first, clockwise.
const RING = [
  [0, [70, 100, 238]], // indigo #4664EE
  [0.14, [37, 156, 234]], // electric blue #259CEA
  [0.28, [66, 226, 201]], // turquoise #42E2C9
  [0.42, [37, 156, 234]],
  [0.58, [238, 116, 184]], // pink #EE74B8
  [0.7, [146, 60, 233]], // violet #923CE9
  [0.8, [37, 156, 234]],
  [0.9, [70, 100, 238]],
  [1, [70, 100, 238]],
];
const BRAND = { indigo: [70, 100, 238], blue: [37, 156, 234], turquoise: [66, 226, 201], violet: [146, 60, 233], pink: [238, 116, 184] };

function ringColor(t) {
  const u = ((t % 1) + 1) % 1;
  for (let i = 1; i < RING.length; i += 1) {
    const [t1, c1] = RING[i];
    const [t0, c0] = RING[i - 1];
    if (u <= t1) {
      const k = (u - t0) / (t1 - t0 || 1);
      return c0.map((v, j) => Math.round(v + (c1[j] - v) * k));
    }
  }
  return RING[0][1];
}
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
const turn = (dx, dy) => ((Math.atan2(dy, dx) / (2 * Math.PI)) + 1.25) % 1; // 0 at the top, clockwise
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (x) => x * x * (3 - 2 * x);
function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const inBox = (box, x, y, px = 20, py = 12) => box && x > box[0] - px && x < box[0] + box[2] + px && y > box[1] - py && y < box[1] + box[3] + py;

/**
 * Where the mark is and how big, where "NURVUS UI" is, where the words start,
 * and the mode, in the frame's own pixels. `frame` null = the whole page.
 *
 * On the front page the sidebar is see-through and the background runs on
 * under it (9 Dec 2026, the user: "the sidebar would open and show"). Opening
 * it moves the mark, and the background follows the mark: the user tried both
 * on localhost (stays put / follows the logo) and picked "Follows the LOGO".
 *
 * While the layout moves (a window being resized) it measures every frame
 * and moves what is drawn with the mark (--bd-dx, --bd-dy on the frame), with
 * the words' row (--bd-row-now); it redraws only once nothing has moved for 3
 * frames, then clears those. 8 Dec 2026, the user: "when you show and hide the sidebar.. the
 * animation flickers and takes a moment to reload". It used to wait 120ms after
 * the last change: the slide ended at ~224ms, the background jumped at ~389ms.
 * Returns [g, frame]: the geometry, and a ref for the frame's element.
 */
function useGeometry(find) {
  const [g, setG] = React.useState(null);
  const frameRef = React.useRef(null);
  React.useLayoutEffect(() => {
    let shown = null; // what is drawn: { g, x, y } (x, y: the mark's exact center then)
    let raf = 0; let calm = 0; let lastKey = '';
    const read = () => {
      const { frame, mark, word, row, bottom } = find();
      if (!mark) return null;
      const page = !frame;
      const f = page ? { left: -window.scrollX, top: -window.scrollY } : frame.getBoundingClientRect();
      const m = mark.getBoundingClientRect();
      const w = word && word.getBoundingClientRect();
      const x = m.left - f.left + m.width / 2;
      const y = m.top - f.top + m.height / 2;
      return {
        x,
        y,
        g: {
          W: Math.round(page ? document.documentElement.clientWidth : f.width),
          H: Math.round(page ? bottom.getBoundingClientRect().bottom - f.top + 40 : f.height),
          cx: Math.round(x),
          cy: Math.round(y),
          R: m.width / 2,
          row: row ? Math.round(row.getBoundingClientRect().top - f.top) : null,
          word: w ? [Math.round(w.left - f.left), Math.round(w.top - f.top), Math.round(w.width), Math.round(w.height)] : null,
          mode: document.documentElement.getAttribute('data-mode') === 'dark' ? 'dark' : 'light',
        },
      };
    };
    const LIVE = ['--bd-dx', '--bd-dy', '--bd-row-now'];
    // Draw what is there now (a synchronous render: the canvases redraw before the
    // next paint, in the same frame as the move is taken off).
    const settle = (r, sync) => {
      if (JSON.stringify(r.g) !== JSON.stringify(shown && shown.g)) {
        shown = r;
        if (sync) flushSync(() => setG(r.g)); else setG(r.g);
      }
      const el = frameRef.current;
      if (el) LIVE.forEach((v) => el.style.removeProperty(v));
    };
    // Between redraws: move what is drawn to where the mark is now.
    const follow = () => {
      const r = read();
      if (!r) return null;
      if (!shown) { settle(r, false); return r; }
      const el = frameRef.current;
      if (el) {
        el.style.setProperty('--bd-dx', `${(r.x - shown.x).toFixed(2)}px`);
        el.style.setProperty('--bd-dy', `${(r.y - shown.y).toFixed(2)}px`);
        if (r.g.row != null) el.style.setProperty('--bd-row-now', `${r.g.row}px`);
      }
      return r;
    };
    const frame = () => {
      raf = 0;
      const r = follow();
      if (!r) return;
      const key = JSON.stringify([r.g, Math.round(r.x * 4), Math.round(r.y * 4)]);
      calm = key === lastKey ? calm + 1 : 0;
      lastKey = key;
      if (calm >= 3) { settle(r, true); return; }
      raf = requestAnimationFrame(frame);
    };
    // Something moved (or may have): follow it in this frame, then every frame.
    const wake = () => { calm = 0; follow(); if (!raf) raf = requestAnimationFrame(frame); };
    const r0 = read();
    if (r0) settle(r0, false);
    const ro = new ResizeObserver(wake);
    const { frame: box, bottom } = find();
    ro.observe(box || document.documentElement);
    if (bottom) ro.observe(bottom);
    const main = !box && document.querySelector('.dx-main'); // the sidebar opening narrows it (and the words may rewrap)
    if (main) ro.observe(main);
    // The mode: redraw at once, with the rest of the page.
    const mo = new MutationObserver(() => { const r = read(); if (r) settle(r, false); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode', 'data-theme'] });
    window.addEventListener('resize', wake);
    document.fonts?.ready.then(wake);
    return () => { ro.disconnect(); mo.disconnect(); window.removeEventListener('resize', wake); cancelAnimationFrame(raf); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return [g, frameRef];
}

/** True under Pause Motion (html[data-motion="paused"]) or the system's reduced motion. */
function useStill() {
  const [still, setStill] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const read = () => setStill(mq.matches || document.documentElement.getAttribute('data-motion') === 'paused');
    read();
    mq.addEventListener('change', read);
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
    return () => { mq.removeEventListener('change', read); mo.disconnect(); };
  }, []);
  return still;
}

/** A canvas the size of the frame, drawn once per size and mode (before the paint: resizing a canvas clears it). */
function Paint({ g, draw }) {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const c = ref.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    c.width = Math.round(g.W * dpr);
    c.height = Math.round(g.H * dpr);
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, g.W, g.H);
    draw(ctx, g);
  }, [g, draw]);
  return <canvas ref={ ref } className="bd-layer" style={ { width: g.W, height: g.H } } />;
}

const gridOf = ({ W, cx, cy }) => {
  const step = W < 600 ? 20 : 24; // 24 = three 8px steps; 20 on a phone
  return { step, x0: cx - Math.ceil(cx / step) * step, y0: cy - Math.ceil(cy / step) * step };
};
const dotInk = (dark) => (dark ? [214, 222, 255] : [36, 41, 56]);

// Pixel field
function drawPixels(ctx, g) {
  const { W, H, cx, cy, R, mode, word, s = 1 } = g;
  const dark = mode === 'dark';
  const { step, x0, y0 } = gridOf(g);
  const rnd = mulberry32(11);
  for (let y = y0; y < H; y += step) {
    for (let x = x0; x < W; x += step) {
      const dx = x - cx; const dy = y - cy;
      const d = Math.hypot(dx, dy) / R;
      const r = rnd(); const r2 = rnd();
      if (d < 1.08 || inBox(word, x, y)) continue;
      const th = turn(dx, dy);
      const p = (Math.exp(-(((d - 1.55) / 1.05) ** 2)) * 0.62 * (0.72 + 0.28 * Math.cos(th * Math.PI * 16))) + 0.025;
      if (r < p) {
        const big = r2 < 0.22;
        const size = big ? 6 : 4;
        const col = ringColor(th);
        const a = (0.42 + 0.5 * (1 - r / p)) * (dark ? 1 : 0.9) * s;
        if (dark && big) { ctx.shadowColor = rgba(col, 0.9); ctx.shadowBlur = 10; } else ctx.shadowBlur = 0;
        ctx.fillStyle = rgba(col, a);
        ctx.beginPath(); ctx.roundRect(x - size / 2, y - size / 2, size, size, 1); ctx.fill();
      } else {
        ctx.shadowBlur = 0;
        ctx.fillStyle = rgba(dotInk(dark), (dark ? 0.16 : 0.13) * s);
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
    }
  }
  ctx.shadowBlur = 0;
}

// Ripples
function drawRipples(ctx, { W, H, cx, cy, R, mode, s = 1 }) {
  const dark = mode === 'dark';
  const far = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
  const grad = ctx.createConicGradient(-Math.PI / 2, cx, cy);
  RING.forEach(([t, c]) => grad.addColorStop(t, rgba(c, 1)));
  ctx.strokeStyle = grad;
  ctx.globalAlpha = clamp((dark ? 0.14 : 0.1) * s, 0, 1); // a soft halo just outside the mark
  ctx.lineWidth = R * 0.18;
  ctx.beginPath(); ctx.arc(cx, cy, R * 1.28, 0, Math.PI * 2); ctx.stroke();
  const phone = W < 600;
  let r = R * 1.14;
  for (let n = 0; r < far; n += 1) {
    const strong = n % 4 === 0;
    ctx.globalAlpha = clamp((strong ? 0.75 : 0.36) * Math.exp(-n / (phone ? 16 : 22)) * (dark ? 1 : 0.85) * s, 0, 1);
    ctx.lineWidth = strong ? 1.5 : 1;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    r += (phone ? 9 : 12) * (1 + n * 0.055);
  }
  ctx.globalAlpha = 1;
}

// Currents
function drawCurrents(ctx, { W, H, cx, cy, R, mode, s = 1 }) {
  const dark = mode === 'dark';
  const rnd = mulberry32(5);
  const far = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
  ctx.lineCap = 'round';
  const family = (count, b, alpha, width) => {
    for (let i = 0; i < count; i += 1) {
      const start = (i / count) * Math.PI * 2 + rnd() * 0.12;
      const wob = rnd() * Math.PI * 2;
      const r0 = R * (1.06 + rnd() * 0.12);
      const thMax = Math.log(far / r0) / Math.abs(b);
      const steps = 220;
      let px = null; let py = null;
      for (let k = 0; k <= steps; k += 1) {
        const th = (k / steps) * thMax;
        const rr = r0 * Math.exp(Math.abs(b) * th) * (1 + 0.035 * Math.sin(5 * th + wob));
        const ang = start + Math.sign(b) * th;
        const x = cx + Math.cos(ang) * rr; const y = cy + Math.sin(ang) * rr;
        if (px !== null) {
          const life = k / steps; // in from nothing at the mark, brightest a little way out, then gone
          const a = Math.min(1, life * 7) * (1 - life) ** 1.6 * alpha;
          ctx.strokeStyle = rgba(ringColor(turn(x - cx, y - cy)), a * (dark ? 1 : 0.9) * s);
          ctx.lineWidth = width;
          ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
        }
        px = x; py = y;
      }
    }
  };
  const many = W < 600 ? 0.6 : 1;
  family(Math.round(52 * many), 0.2, 0.56, 1.2); // the outer current
  family(Math.round(26 * many), -0.28, 0.32, 1); // the inner one, the other way
}

let unique = 0;
const useUnique = (prefix) => React.useState(() => { unique += 1; return `${prefix}${unique}`; })[0];

// Synapse (SVG)
function Synapse({ g }) {
  const { W, H, cx, cy, R, row, mode, s = 1 } = g;
  const dark = mode === 'dark';
  const model = React.useMemo(() => {
    const rnd = mulberry32(7);
    const phone = W < 600;
    const textTop = row ?? H;
    const nodes = [];
    const cols = [BRAND.turquoise, BRAND.violet, BRAND.pink, BRAND.indigo, BRAND.blue];
    const pick = () => cols[Math.floor(rnd() * cols.length)];
    const clear = (x, y) => Math.hypot((x - cx) / (phone ? 1 : 1.35), y - cy) / R; // the mark's room
    const room = phone ? 1.22 : 1.5;
    const add = (x, y) => {
      if (x < -20 || x > W + 20 || y < -20 || y > H + 20) return;
      if (clear(x, y) < room) return;
      if (y > textTop - 24 && rnd() < 0.75) return; // few behind the words
      if (y < 64 && rnd() < 0.8) return; // and few behind the header's buttons
      nodes.push({ x, y, c: pick(), r: 1.4 + rnd() * 1.8 + (rnd() < 0.12 ? 1.2 : 0) });
    };
    const cell = phone ? 56 : 84; // a thin scatter, then clusters
    for (let y = 0; y < H; y += cell) for (let x = 0; x < W; x += cell) if (rnd() < 0.42) add(x + rnd() * cell, y + rnd() * cell);
    const clusters = Math.max(3, Math.round((W * H) / (phone ? 40000 : 110000)));
    for (let k = 0; k < clusters; k += 1) {
      let ox; let oy; let tries = 0;
      do { ox = rnd() * W; oy = rnd() * H * 0.9; tries += 1; } while ((clear(ox, oy) < room + 0.5 || oy > textTop - 70) && tries < 60);
      const n = 6 + Math.floor(rnd() * 8);
      const sp = (phone ? 50 : 80) * (0.7 + rnd() * 0.6);
      for (let i = 0; i < n; i += 1) {
        const a = rnd() * Math.PI * 2; const d = Math.sqrt(rnd()) * sp;
        add(ox + Math.cos(a) * d, oy + Math.sin(a) * d);
      }
    }
    const max = phone ? 95 : 135;
    const edges = [];
    const deg = new Array(nodes.length).fill(0);
    for (let i = 0; i < nodes.length; i += 1) {
      for (let j = i + 1; j < nodes.length; j += 1) {
        const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
        if (d < max && deg[i] < 4 && deg[j] < 4) { edges.push([i, j, 1 - d / max]); deg[i] += 1; deg[j] += 1; }
      }
    }
    return { nodes, edges };
  }, [W, H, cx, cy, R, row]);
  const id = useUnique('bd-syn'); // React 16.8 has no useId
  const lineA = (dark ? 0.55 : 0.5) * s;
  return (
    <svg className="bd-layer" width={ W } height={ H } viewBox={ `0 0 ${W} ${H}` }>
      <defs>
        { model.edges.map(([i, j], k) => {
          const a = model.nodes[i]; const b = model.nodes[j];
          return (
            <linearGradient key={ k } id={ `${id}e${k}` } gradientUnits="userSpaceOnUse" x1={ a.x } y1={ a.y } x2={ b.x } y2={ b.y }>
              <stop offset="0" stopColor={ rgba(a.c, 1) } />
              <stop offset="1" stopColor={ rgba(b.c, 1) } />
            </linearGradient>
          );
        }) }
      </defs>
      { model.edges.map(([i, j, w], k) => (
        <line key={ k } x1={ model.nodes[i].x } y1={ model.nodes[i].y } x2={ model.nodes[j].x } y2={ model.nodes[j].y } stroke={ `url(#${id}e${k})` } strokeWidth={ 0.6 + w * 0.6 } strokeOpacity={ lineA * (0.35 + w * 0.65) } />
      )) }
      { dark && model.nodes.map((n, k) => <circle key={ `h${k}` } cx={ n.x } cy={ n.y } r={ n.r * 2.6 } fill={ rgba(n.c, 0.16 * s) } />) }
      { model.nodes.map((n, k) => <circle key={ k } cx={ n.x } cy={ n.y } r={ n.r } fill={ rgba(n.c, (dark ? 0.95 : 0.85) * s) } />) }
    </svg>
  );
}

// Blueprint (SVG over a CSS grid)
function Blueprint({ g }) {
  const { W, H, cx, cy, R, s = 1 } = g;
  const o = (a) => clamp(a * s, 0, 1); // strength
  const roomy = W >= 600 && R >= 60; // the measurements need room
  const rings = [
    { r: R, dash: null, a: 0.5 },
    { r: R * 1.25, dash: '3 5', a: 0.4 },
    { r: R * 1.618, dash: null, a: 0.32 },
    { r: R * 2.3, dash: '2 6', a: 0.22 },
  ];
  const ticks = [];
  for (let i = 0; i < 72; i += 1) {
    const a = (i / 72) * Math.PI * 2;
    const long = i % 6 === 0;
    const r1 = R * 1.618; const r2 = r1 + (long ? 10 : 5);
    ticks.push(<line key={ i } x1={ cx + Math.cos(a) * r1 } y1={ cy + Math.sin(a) * r1 } x2={ cx + Math.cos(a) * r2 } y2={ cy + Math.sin(a) * r2 } strokeOpacity={ o(long ? 0.5 : 0.3) } />);
  }
  const diag = [45, 135, 225, 315].map((deg) => {
    const a = (deg * Math.PI) / 180;
    return <line key={ deg } x1={ cx + Math.cos(a) * R * 1.25 } y1={ cy + Math.sin(a) * R * 1.25 } x2={ cx + Math.cos(a) * R * 3.4 } y2={ cy + Math.sin(a) * R * 3.4 } strokeDasharray="2 6" strokeOpacity={ o(0.28) } />;
  });
  const corner = Math.min(14, R * 0.2);
  const brackets = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => (
    <path key={ `${sx}${sy}` } d={ `M${cx + sx * R} ${cy + sy * R - sy * corner} V${cy + sy * R} H${cx + sx * R - sx * corner}` } strokeOpacity={ o(0.6) } />
  ));
  const dimX = cx - R * 1.618 - 28;
  const size = Math.round(R * 2);
  return (
    <svg className="bd-layer bd-blueprint" width={ W } height={ H } viewBox={ `0 0 ${W} ${H}` } fill="none" stroke="currentColor" strokeWidth="1">
      <line x1="0" y1={ cy } x2={ W } y2={ cy } strokeDasharray="6 6" strokeOpacity={ o(0.28) } />
      <line x1={ cx } y1="0" x2={ cx } y2={ H } strokeDasharray="6 6" strokeOpacity={ o(0.28) } />
      { diag }
      { rings.map((ring) => <circle key={ ring.r } cx={ cx } cy={ cy } r={ ring.r } strokeDasharray={ ring.dash || undefined } strokeOpacity={ o(ring.a) } />) }
      { ticks }
      { brackets }
      <path d={ `M${cx - 6} ${cy} H${cx + 6} M${cx} ${cy - 6} V${cy + 6}` } strokeOpacity={ o(0.7) } />
      <circle cx={ cx } cy={ cy } r="3" strokeOpacity={ o(0.7) } />
      { roomy && (
        <g strokeOpacity={ o(0.55) }>
          <path d={ `M${dimX - 5} ${cy - R} H${dimX + 5} M${dimX - 5} ${cy + R} H${dimX + 5} M${dimX} ${cy - R} V${cy + R}` } />
          <path d={ `M${cx - R} ${cy - R - 22} V${cy - R - 12} M${cx + R} ${cy - R - 22} V${cy - R - 12} M${cx - R} ${cy - R - 17} H${cx + R}` } />
        </g>
      ) }
      <g className="bd-blueprint-label" stroke="none" fill="currentColor" fillOpacity={ o(0.85) }>
        { roomy && <text x={ dimX - 8 } y={ cy } textAnchor="end" dominantBaseline="middle">{ size }</text> }
        { roomy && <text x={ cx } y={ cy - R - 28 } textAnchor="middle">{ `${size} × ${size}` }</text> }
        <text x={ cx + R * 1.618 * 0.72 + 10 } y={ cy - R * 1.618 * 0.72 - 6 }>φ 1.618</text>
        { roomy && <text x={ cx + R * 0.72 + 8 } y={ cy + R * 0.72 + 16 }>{ `r ${Math.round(R)}` }</text> }
        <text x={ cx + 10 } y={ cy - 10 }>0, 0</text>
        { roomy && <text x={ cx + R * 2.3 + 10 } y={ cy - 8 }>4 / 8 grid</text> }
      </g>
    </svg>
  );
}

// Pulse field: Aurora under the plain grid (drawn once) and, over both, lit
// pixels that live a few seconds each: fade and grow in, hold, fade out, then
// light up somewhere else near the mark, drifting through the logo's colors as
// they live. On the front page the first ones arrive in a wave from the mark,
// once a visit. ~30 frames a second, only while it is on screen; still under
// Pause Motion and reduced motion. A redraw (the sidebar's slide, a resize, the
// mode) keeps the lit pixels where they are around the mark, mid-life: only
// those that no longer fit (in the mark, behind the name, off the edge) go.
let waveDone = false;

function PulseField({ g, wave }) {
  const baseRef = React.useRef(null);
  const liveRef = React.useRef(null);
  const still = useStill();
  const { W, H, cx, cy, R, mode, word, s = 1, look: k = FULL } = g;
  const dark = mode === 'dark';
  const { step, x0, y0 } = gridOf(g);
  const life = React.useRef(null); // the lit pixels and their clock, kept across redraws
  // The light front page (LIGHT): nothing in the header's band or from the name's top down; `reach`: only this near the mark.
  const kept0 = (x, y) => (!k.clear || (y > 64 && (!word || y < word[1] - 12))) && (!k.reach || Math.hypot(x - cx, y - cy) / R < k.reach);

  React.useLayoutEffect(() => {
    const c = baseRef.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = rgba(dotInk(dark), (dark ? 0.16 : 0.12) * s * k.grid);
    for (let y = y0; y < H; y += step) {
      for (let x = x0; x < W; x += step) {
        if (!k.grid || Math.hypot(x - cx, y - cy) / R < 1.08 || inBox(word, x, y) || !kept0(x, y)) continue;
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
    }
  }, [W, H, cx, cy, R, dark, step, x0, y0, word, s, k]);

  React.useLayoutEffect(() => {
    const c = liveRef.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const kept = life.current;
    const rnd = kept ? kept.rnd : mulberry32(23);
    // Where a pixel may light: mostly a ring just outside the mark, in an
    // eight-way burst; never in the mark or behind "NURVUS UI", rarely under the header.
    const cells = []; const cum = []; let total = 0;
    for (let y = y0; y < H; y += step) {
      for (let x = x0; x < W; x += step) {
        const d = Math.hypot(x - cx, y - cy) / R;
        if (d < 1.08 || inBox(word, x, y) || !kept0(x, y)) continue;
        const th = turn(x - cx, y - cy);
        let w = Math.exp(-(((d - 1.55) / 1.15) ** 2)) * (0.72 + 0.28 * Math.cos(th * Math.PI * 16)) + 0.03;
        if (y < 60) w *= 0.3;
        total += w; cells.push({ x, y, th, d }); cum.push(total);
      }
    }
    if (!cells.length || !k.pool) { ctx.clearRect(0, 0, W, H); life.current = null; return undefined; }
    const pick = () => {
      const r = rnd() * total; let lo = 0; let hi = cum.length - 1;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (cum[mid] < r) lo = mid + 1; else hi = mid; }
      return cells[lo];
    };
    const spawn = (p, t, arriving) => {
      Object.assign(p, pick());
      p.big = rnd() < 0.22;
      p.life = 2.4 + rnd() * 3.6;
      p.peak = 0.5 + rnd() * 0.5;
      p.hue = (rnd() - 0.5) * 0.08;
      p.sweep = (rnd() < 0.5 ? -1 : 1) * (0.18 + rnd() * 0.22); // how far it travels through the colors
      p.t0 = arriving ? t + ((p.d - 1.08) * R) / 650 + rnd() * 0.45 : t + rnd() * 1.2;
    };
    const size = clamp(Math.round(total * 0.62 * k.pool), 8, 340);
    let pool;
    if (kept) {
      // The same pixels, moved with the mark; one that no longer fits lights up elsewhere later.
      const dx = cx - kept.cx; const dy = cy - kept.cy;
      pool = kept.pool;
      for (const p of pool) {
        p.x += dx; p.y += dy;
        p.d = Math.hypot(p.x - cx, p.y - cy) / R;
        if (p.d < 1.08 || inBox(word, p.x, p.y) || !kept0(p.x, p.y) || p.x < 0 || p.x > W || p.y < 0 || p.y > H) spawn(p, kept.clock, false);
      }
      while (pool.length < size) { const p = {}; spawn(p, kept.clock, false); pool.push(p); } // more room: new ones fade in
    } else {
      pool = Array.from({ length: size }, () => ({}));
      const arriving = wave && !waveDone && !still;
      if (wave) waveDone = true;
      pool.forEach((p) => spawn(p, 0, arriving));
      if (!arriving) pool.forEach((p) => { p.t0 = -rnd() * p.life; }); // already mid-life
    }
    const st = { pool, rnd, cx, cy, clock: kept ? kept.clock : 0 };
    life.current = st;

    const draw = (t, frozen) => {
      ctx.clearRect(0, 0, W, H);
      let gone = false;
      for (const p of st.pool) {
        const u = frozen ? 0.45 : (t - p.t0) / p.life;
        if (u < 0) continue;
        if (u >= 1) {
          // less room (the pool is bigger than the frame needs): let it go at the end of its life
          if (st.pool.length > size && !gone) { p.gone = true; gone = true; continue; }
          spawn(p, t, false); continue;
        }
        const env = u < 0.25 ? ease(u / 0.25) : u > 0.62 ? ease((1 - u) / 0.38) : 1;
        const a = env * p.peak * (dark ? 1 : 0.9) * s;
        const dot = (p.big ? 6 : 4) * (0.45 + 0.55 * env);
        const col = ringColor(p.th + p.hue + p.sweep * u + t * 0.008);
        if (dark && p.big) { ctx.shadowColor = rgba(col, a); ctx.shadowBlur = 10; } else ctx.shadowBlur = 0;
        ctx.fillStyle = rgba(col, a);
        ctx.beginPath(); ctx.roundRect(p.x - dot / 2, p.y - dot / 2, dot, dot, 1); ctx.fill();
      }
      ctx.shadowBlur = 0;
      if (gone) st.pool = st.pool.filter((p) => !p.gone);
    };

    // Drawn now, before the paint (resizing the canvas cleared it).
    if (still) { draw(0, true); return undefined; }
    draw(st.clock, false);
    let raf = 0; let last = 0; let onScreen = true;
    const tick = (ms) => {
      raf = requestAnimationFrame(tick);
      if (!last) { last = ms; return; }
      if (ms - last < 32) return; // ~30 frames a second is plenty for a fade
      st.clock += Math.min(0.1, (ms - last) / 1000);
      last = ms;
      draw(st.clock, false);
    };
    const run = () => { if (!raf && onScreen) { last = 0; raf = requestAnimationFrame(tick); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) run(); else stop(); });
    io.observe(c);
    run();
    return () => { stop(); io.disconnect(); };
  }, [W, H, cx, cy, R, dark, step, x0, y0, word, still, wave, s, k]);

  return (
    <>
      <div className="bd-layer bd-aurora" />
      <canvas ref={ baseRef } className="bd-layer bd-grid-dots" style={ { width: W, height: H } } />
      <canvas ref={ liveRef } className="bd-layer" style={ { width: W, height: H } } />
    </>
  );
}

const PAINTERS = { pixels: drawPixels, ripples: drawRipples, currents: drawCurrents };

/** One background's layers for a frame measured as `g` (g.s: its strength). */
function Layers({ id, g, wave = false }) {
  if (id === NO_BACKDROP.id) return null;
  if (id === 'pulse-field') return <PulseField g={ g } wave={ wave } />;
  if (id === 'synapse') return <Synapse g={ g } />;
  if (id === 'blueprint') return <><div className="bd-layer bd-grid" /><Blueprint g={ g } /></>;
  if (id === 'aurora') return <div className="bd-layer bd-aurora" />;
  return <Paint g={ g } draw={ PAINTERS[id] } />;
}

// The front page keeps its hero's soft glow (.hh-glow) under every background but
// Aurora and Pulse field, which carry their own colors. A preview draws the same glow.
const GLOWLESS = ['aurora', 'pulse-field'];

/**
 * The measured frame with the strength in it, so a change of strength redraws;
 * `pad`: drawn that far past each side (px), so moving it with the mark (the
 * sidebar's slide) never shows its edge. Inside .bd-shift: x counts from its left.
 */
const useStrong = (g, s, pad = 0) => React.useMemo(() => (g ? {
  ...g, s, W: g.W + 2 * pad, cx: g.cx + pad, word: g.word && [g.word[0] + pad, ...g.word.slice(1)],
} : null), [g, s, pad]);

// Drawn this far past each side on a desk, so a window being resized never shows the drawing's edge.
const SLIDE_ROOM = 160;

// A soft-edged clear box behind "NURVUS UI" for the line-drawn backgrounds,
// as a mask image (the colors of Aurora and Pulse field may sit behind it).
const HOLED = ['synapse', 'pixels', 'blueprint', 'ripples', 'currents'];
function holeMask({ W, H, word }) {
  const [x, y, w, h] = word;
  const px = 24; const py = 14;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${H}'><defs>`
    + `<filter id='b' x='-20%' y='-60%' width='140%' height='220%'><feGaussianBlur stdDeviation='12'/></filter>`
    + `<mask id='m'><rect width='100%' height='100%' fill='white'/><rect x='${x - px}' y='${y - py}' width='${w + px * 2}' height='${h + py * 2}' rx='18' fill='black' filter='url(%23b)'/></mask>`
    + `</defs><rect width='100%' height='100%' fill='black' mask='url(%23m)'/></svg>`;
  return `url("data:image/svg+xml,${svg.replace(/</g, '%3C').replace(/>/g, '%3E')}")`;
}

function frameStyle(g, id) {
  return {
    '--s': g.s ?? 1,
    '--bd-cx': `${g.cx}px`,
    '--bd-cy': `${g.cy}px`,
    '--bd-r': `${g.R}px`,
    '--bd-row': g.row == null ? undefined : `${g.row}px`,
    '--bd-hole': HOLED.includes(id) && g.word ? holeMask(g) : undefined,
  };
}

/**
 * The front page's background: the visit's choice (Pulse field unless Brand's
 * "Show on the front page" picked another), behind the whole page from the
 * top, in a portal on <body> so it spans the full width under the header.
 */
export function HomeBackdrop() {
  const { id, strength } = useBackdrop();
  const [measured, frameRef] = useGeometry(() => ({
    frame: null,
    mark: document.querySelector('.hh .hh-mark'),
    word: document.querySelector('.hh .hh-name .nv-wordmark'),
    row: document.querySelector('.hh .hh-row'), // the words and Hello world: the fade begins there
    bottom: document.querySelector('.hh'),
  }));
  const pad = window.matchMedia('(min-width: 761px)').matches ? SLIDE_ROOM : 0;
  const strong = useStrong(measured, strength, pad);
  // A light theme's calmer look (LIGHT); a dark one draws everything.
  const light = strong && strong.mode === 'light' ? (pad ? 'soft' : 'pixels') : undefined;
  const g = React.useMemo(() => (strong ? { ...strong, look: light ? LIGHT[light] : FULL } : null), [strong, light]);
  React.useEffect(() => {
    document.body.setAttribute('data-backdrop', id);
    return () => document.body.removeAttribute('data-backdrop');
  }, [id]);
  if (!g || id === NO_BACKDROP.id) return null; // None: only the hero's own glow
  return createPortal(
    <div ref={ frameRef } className="bd bd-page" data-bg={ id } data-light={ light } data-hole={ HOLED.includes(id) && g.word ? '' : undefined } aria-hidden="true" style={ { ...frameStyle(g, id), height: g.H, '--bd-pad': `${pad}px` } }>
      <div className="bd-shift"><Layers id={ id } g={ g } wave /></div>
    </div>,
    document.body,
  );
}

/**
 * One background in a box with the mark and the name, as on the front page
 * (Brand > Backgrounds): the hero's glow where the front page keeps it, at the
 * strength given. `big`: the wide one at the top of the section.
 */
export function BackdropPreview({ id, strength = 1, big = false, children }) {
  const stage = React.useRef(null);
  const [measured, frameRef] = useGeometry(() => ({
    frame: stage.current,
    mark: stage.current?.querySelector('.bd-preview-mark'),
    word: stage.current?.querySelector('.nv-wordmark'),
  }));
  const g = useStrong(measured, strength);
  return (
    <div ref={ stage } className="bd-preview" data-size={ big ? 'big' : undefined }>
      { g && !GLOWLESS.includes(id) && <div className="bd-glow" aria-hidden="true" style={ { '--bd-cx': `${g.cx}px`, '--bd-cy': `${g.cy}px`, '--bd-r': `${g.R}px` } } /> }
      { g && (
        <div ref={ frameRef } className="bd" data-bg={ id } data-hole={ HOLED.includes(id) && g.word ? '' : undefined } aria-hidden="true" style={ frameStyle(g, id) }>
          <div className="bd-shift"><Layers id={ id } g={ g } /></div>
        </div>
      ) }
      <div className="bd-preview-hero">{ children }</div>
    </div>
  );
}
