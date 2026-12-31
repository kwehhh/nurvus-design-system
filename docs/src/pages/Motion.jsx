import React from 'react';
import { Button, Tag } from '@nurvus/ui';
import { components } from 'virtual:nurvus-docs';
// The one copy of how parts move: the CSS ($motion-*), the components' timers and React Native read the same file, and
// so does this page. Nothing below is typed here: add a part to the file and it is listed, with its demo.
import motion from '../../../src/styles/motion.json';
import { href } from '../router';
import { componentHref, useFramework } from '../framework';
import { useMotionPaused } from '../components/MotionToggle';
import { t } from '../i18n';
import T, { tx } from '../i18n/T';
import './Guides.scss';
import './Motion.scss';

const KEYWORDS = { linear: [0, 0, 1, 1], ease: [0.25, 0.1, 0.25, 1], 'ease-in': [0.42, 0, 1, 1], 'ease-out': [0, 0, 0.58, 1], 'ease-in-out': [0.42, 0, 0.58, 1] };
const curveOf = (easing) => (Array.isArray(easing) ? easing : KEYWORDS[easing] || KEYWORDS.ease);
const cssEasing = (easing) => (Array.isArray(easing) ? `cubic-bezier(${easing.join(', ')})` : easing);
const seconds = (ms) => `${ms / 1000}s`;
/** "slideIn" → "Slide in". */
const words = (key) => key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()).replace(/ ([A-Z])/g, (s) => s.toLowerCase());

/** A part's phases: each thing under it with a time (in, out, glide…). */
const phasesOf = (part) => Object.entries(part).filter(([, v]) => v && typeof v === 'object' && typeof v.ms === 'number').map(([key, v]) => ({ key, ...v }));
/** Its other numbers (a Sheet's drag, a card's hold), flat: "drag.closePx" → 96. */
const othersOf = (part) => {
  const out = [];
  const walk = (names, node) => Object.entries(node).forEach(([k, v]) => {
    if (v && typeof v === 'object' && !Array.isArray(v)) { walk(names.concat(k), v); return; }
    out.push([names.concat(k).join('.'), v]);
  });
  Object.entries(part).forEach(([k, v]) => {
    if (k === 'about' || k === 'docs') return;
    if (v && typeof v === 'object' && typeof v.ms === 'number') {
      Object.entries(v).forEach(([k2, v2]) => { if (!['ms', 'easing', 'from', 'to', 'scale', 'degrees', 'loop'].includes(k2)) walk([k, k2], v2 && typeof v2 === 'object' ? v2 : { '': v2 }); });
      return;
    }
    if (v && typeof v === 'object') walk([k], v); else out.push([k, v]);
  });
  return out.map(([name, v]) => [name.replace(/\.$/, ''), v]);
};

const PARTS = Object.entries(motion).filter(([key, v]) => key !== 'about' && v && typeof v === 'object').map(([key, part]) => ({
  key,
  name: (part.docs && part.docs.name) || words(key),
  used: (part.docs && part.docs.used) || [],
  moves: (part.docs && part.docs.moves) || '',
  reduced: (part.docs && part.docs.reduced) || '',
  phases: phasesOf(part),
  others: othersOf(part),
}));

/** Where a move starts or ends, in words: "see-through, 40% of its height lower, 60% of its size". */
const place = (at) => {
  if (!at) return '';
  const bits = [];
  if (at.opacity !== undefined) bits.push(at.opacity === 0 ? 'see-through' : `${at.opacity * 100}% solid`);
  if (at.translateY) bits.push(`${+(Math.abs(at.translateY) * 100).toFixed(2)}% of its height ${at.translateY > 0 ? 'lower' : 'higher'}`);
  if (at.translateX) bits.push(`${+(Math.abs(at.translateX) * 100).toFixed(2)}% of its width to the side`);
  if (at.translatePx) bits.push(`${Math.abs(at.translatePx)}px ${at.translatePx > 0 ? 'lower' : 'higher'}`);
  if (at.scale !== undefined) bits.push(`${+(at.scale * 100).toFixed(2)}% of its size`);
  return bits.join(', ');
};
const change = (phase) => {
  if (phase.from) return `From ${place(phase.from)}`;
  if (phase.to) return `To ${place(phase.to)}`;
  const bits = [];
  if (phase.degrees) bits.push(`turns ${phase.degrees}°`);
  if (phase.scale !== undefined) bits.push(`${phase.degrees ? 'to' : 'grows to'} ${+(phase.scale * 100).toFixed(2)}% of its size`);
  if (phase.loop) bits.push('repeats');
  return bits.length ? bits.join(', ').replace(/^./, (c) => c.toUpperCase()) : 'In this time, on this curve';
};

const REST = { opacity: 1, transform: 'translateX(0%) translateY(0) scale(1) rotate(0deg)' };
const at = (o) => ({
  opacity: o.opacity === undefined ? 1 : o.opacity,
  transform: `translateX(${(o.translateX || 0) * 100}%) translateY(calc(${(o.translateY || 0) * 100}% + ${o.translatePx || 0}px)) scale(${o.scale === undefined ? 1 : o.scale}) rotate(${o.rotate || 0}deg)`,
});
/** What the demo's square does for a phase, from its numbers alone. `travel`: it has only a time and a curve, so it crosses the track on them. */
const framesOf = (phase) => {
  if (phase.from) return { frames: [at(phase.from), REST] };
  if (phase.to) return { frames: [REST, at(phase.to)] };
  if (phase.degrees) return { frames: [REST, at({ rotate: phase.degrees, scale: phase.scale, opacity: 0 })] };
  if (phase.scale !== undefined) return { frames: [REST, at({ scale: phase.scale })], back: true };
  return { travel: true };
};

/** The curve, drawn: time across, how far along up. */
function Curve({ easing }) {
  const [x1, y1, x2, y2] = curveOf(easing);
  const S = 48;
  const P = 8;
  const x = (v) => P + v * S;
  const y = (v) => P + S - v * S;
  return (
    <svg className="mo-curve" viewBox={ `0 0 ${S + P * 2} ${S + P * 2}` } width={ S + P * 2 } height={ S + P * 2 } aria-hidden="true">
      <rect x={ P } y={ P } width={ S } height={ S } />
      <path d={ `M${x(0)} ${y(0)} C${x(x1)} ${y(y1)} ${x(x2)} ${y(y2)} ${x(1)} ${y(1)}` } />
    </svg>
  );
}

/** One phase, played on a square with the file's own time and curve, as often as Replay is pressed. */
function Demo({ part, phase }) {
  const square = React.useRef(null);
  const track = React.useRef(null);
  const [paused] = useMotionPaused();
  const [note, setNote] = React.useState('');
  const play = () => {
    const el = square.current;
    if (!el || !el.animate) return;
    el.getAnimations().forEach((a) => a.cancel());
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setNote(paused ? tx('Motion is paused (the foot of the page), so nothing plays.') : `${tx('This device asks for less motion, so nothing plays.')} ${tx(part.reduced)}`);
      return;
    }
    setNote('');
    const how = framesOf(phase);
    const options = { duration: phase.ms, easing: cssEasing(phase.easing), fill: 'forwards' };
    const frames = how.travel
      ? [{ transform: 'translateX(0)' }, { transform: `translateX(${track.current.clientWidth - el.offsetWidth}px)` }]
      : how.frames;
    const run = el.animate(frames, how.back ? { ...options, iterations: 2, direction: 'alternate' } : options);
    // It rests where it ended for a moment, so the end is seen, then is back for the next play.
    run.finished.then(() => setTimeout(() => { if (run.playState === 'finished') run.cancel(); }, 600)).catch(() => {});
  };
  return (
    <div className="mo-demo" data-phase={ `${part.key}.${phase.key}` }>
      <div className="mo-stage" ref={ track } data-travel={ framesOf(phase).travel || undefined }>
        <span className="mo-square" ref={ square } />
      </div>
      <div className="mo-demo-foot">
        <Button type="secondary" size="small" icon="play" onClick={ play } aria-label={ tx(`Replay ${part.name}, ${words(phase.key).toLowerCase()}`) }>{ tx('Replay') }</Button>
        <span className="mo-demo-note" role="status">{ note }</span>
      </div>
    </div>
  );
}

// The times and curves the parts share: every phase, grouped by its number.
const ALL = PARTS.flatMap((p) => p.phases.map((ph) => ({ ...ph, where: `${p.name}, ${words(ph.key).toLowerCase()}` })));
const group = (key) => {
  const map = new Map();
  ALL.forEach((ph) => { const k = key(ph); map.set(k, (map.get(k) || []).concat(ph)); });
  return [...map.entries()];
};
const TIMES = group((ph) => ph.ms).sort((a, b) => a[0] - b[0]);
const CURVES = group((ph) => cssEasing(ph.easing)).sort((a, b) => b[1].length - a[1].length);

/** Foundations › Motion: every part that moves, from src/styles/motion.json, each with what moves, its time, its curve and a replay. */
export default function Motion() {
  const framework = useFramework();
  const known = new Set(components.map((c) => c.name));
  return (
    <div className="dx-page gd mo">
      <h1 className="dx-page-title">{ t('Motion') }</h1>
      <p className="dx-lede"><T>
        How parts move when they come and go. Motion says where a thing came from and that it has gone, so it is short
        and it never moves the page under it. Every time and curve is kept in one file, which the web&apos;s styles, the
        components and React Native all read, and which this page is drawn from: { PARTS.length } parts,{ ' ' }
        { ALL.length } moves.
      </T></p>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">1</span><T>The Rules</T></h2>
      <ul className="gd-list">
        <li><T><strong>Short.</strong> A thing that answers a pointer takes 0.15s; a thing that crosses the screen 0.25s to 0.3s. Only what repeats by itself, or shows once as a flourish, is longer.</T></li>
        <li><T><strong>Out is quicker than in, or the same.</strong> What is leaving is done with, so it does not keep the reader.</T></li>
        <li><T><strong>Fast to start, slow to settle.</strong> Most parts share one curve, so the page moves as one thing.</T></li>
        <li><T><strong>Only the part moves.</strong> It is drawn over the page, or keeps its box, so nothing beside it shifts.</T></li>
        <li><T><strong>Less motion is honored.</strong> When the device asks for less motion, a part fades in place or shows at once. Each part says which, below.</T></li>
        <li><T><strong>One window, a new thing in it.</strong> Moving between things of one kind inside a window (from a note to a note it links to, to the next photo&apos;s details) swaps what the window holds: the old slides out one way, the new slides in from the other, the box goes from the old size to the new, and the dimmed page behind stays exactly as it is. Never close a window to open another like it: the page behind flashes between them. Going back runs the other way. A different kind of thing (a confirm over a form) is a window of its own. A <a href={ href('Components', 'Modal') }>Modal</a> and a <a href={ href('Components', 'Sheet') }>Sheet</a> do it with <code>contentKey</code>; the numbers are under Window swap, below.</T></li>
      </ul>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">2</span><T>Every Motion</T></h2>
      <p className="gd-p"><T>Each part, in the file&apos;s order. Replay plays the move on a square, with the part&apos;s own time and curve.</T></p>
      { PARTS.map((part) => (
        <section className="mo-part" key={ part.key } data-part={ part.key }>
          <h3 className="gd-h3" id={ `motion-${part.key}` }>{ tx(part.name) }</h3>
          { part.used.length ? (
            <p className="mo-used">
              <span className="mo-used-title">{ tx('Used in') }</span>
              { part.used.map((name) => (known.has(name)
                ? <a key={ name } href={ componentHref(name, framework) }><Tag>{ name }</Tag></a>
                : <Tag key={ name }>{ name }</Tag>)) }
            </p>
          ) : null }
          { part.moves ? <p className="mo-moves">{ tx(part.moves) }</p> : null }
          { part.reduced ? <p className="mo-reduced"><strong>{ tx('Less motion:') }</strong> { tx(part.reduced) }</p> : null }
          <div className="mo-phases">
            { part.phases.map((phase) => (
              <div className="mo-phase" key={ phase.key }>
                <div className="mo-phase-head">
                  <Curve easing={ phase.easing } />
                  <dl className="mo-facts">
                    <div><dt>{ tx('Move') }</dt><dd>{ tx(words(phase.key)) }</dd></div>
                    <div><dt>{ tx('Time') }</dt><dd className="mo-ms">{ seconds(phase.ms) }</dd></div>
                    <div><dt>{ tx('Curve') }</dt><dd><code>{ cssEasing(phase.easing) }</code></dd></div>
                    <div><dt>{ tx('What') }</dt><dd>{ tx(change(phase)) }</dd></div>
                  </dl>
                </div>
                <Demo part={ part } phase={ phase } />
              </div>
            )) }
          </div>
          { part.others.length ? (
            <p className="mo-others">
              { tx('Its other numbers:') }{ ' ' }
              { part.others.map(([name, value], i) => <React.Fragment key={ name }>{ i ? ', ' : '' }<code>{ name }</code> { String(value) }</React.Fragment>) }.
            </p>
          ) : null }
        </section>
      )) }

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">3</span><T>Times and Curves</T></h2>
      <p className="gd-p"><T>
        The times and curves the parts share, counted from the file. A new part takes one of these before it adds
        another: the fewer there are, the more the page moves as one thing.
      </T></p>
      <h3 className="gd-h3"><T>Times</T></h3>
      <div className="dx-table-scroll">
        <table className="gd-api mo-table" data-table="times">
          <thead><tr><th>{ tx('Time') }</th><th>{ tx('Moves') }</th><th>{ tx('Where') }</th></tr></thead>
          <tbody>
            { TIMES.map(([ms, list]) => (
              <tr key={ ms }><td className="mo-ms">{ seconds(ms) }</td><td>{ list.length }</td><td className="gd-use">{ list.map((ph) => tx(ph.where)).join(' · ') }</td></tr>
            )) }
          </tbody>
        </table>
      </div>
      <h3 className="gd-h3"><T>Curves</T></h3>
      <div className="dx-table-scroll">
        <table className="gd-api mo-table" data-table="curves">
          <thead><tr><th>{ tx('Curve') }</th><th>{ tx('Drawn') }</th><th>{ tx('Moves') }</th><th>{ tx('Where') }</th></tr></thead>
          <tbody>
            { CURVES.map(([css, list]) => (
              <tr key={ css }><td><code>{ css }</code></td><td><Curve easing={ list[0].easing } /></td><td>{ list.length }</td><td className="gd-use">{ list.map((ph) => tx(ph.where)).join(' · ') }</td></tr>
            )) }
          </tbody>
        </table>
      </div>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">4</span><T>Where the Numbers Live</T></h2>
      <p className="gd-p"><T>
        <code>src/styles/motion.json</code> is the one copy. The build writes it into SCSS variables
        (<code>$motion-modal-in-duration</code>), which the components&apos; styles use; a component that needs a time in
        code (when to hide a Modal that has left) reads the same file; and <code>@nurvus/native</code> copies it and runs
        the same numbers on a phone. Change a number there and the web, the phone and this page change together.
        To use a time in an app, take the component: it brings its motion with it. See{ ' ' }
        <a href={ href('Patterns', 'Loading') }>Loading</a> for how a page comes in, and{ ' ' }
        <a href={ href('Foundations', 'Animated type') }>Animated Type</a> for words that move.
      </T></p>
    </div>
  );
}
