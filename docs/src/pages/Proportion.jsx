import React from 'react';
import { Callout } from '@nurvus/ui';
import { href } from '../router';
import { t } from '../i18n';
import T, { tx } from '../i18n/T';
// The real tokens, so every number below is computed, never typed: the spacing steps, the type roles, Button's heights.
import vars from '../../../tools/vars.json';
import typeTokens from '../../../src/styles/type.json';
import metrics from '../../../src/components/Button/metrics.json';
import './Guides.scss';
import './Proportion.scss';

// Whether NURVUS keeps its 4px system or needs changes, and which other ratio systems are worth knowing: the golden
// ratio (on Spacing) is one of them.
const PHI = (1 + Math.sqrt(5)) / 2;
const px = (rem) => parseFloat(rem) * 16;
const near4 = (x) => Math.round(x / 4) * 4;
const fix = (x, d = 1) => x.toFixed(d);
const signed = (x, d = 1) => `${x > 0 ? '+' : x < 0 ? '−' : ''}${Math.abs(x).toFixed(d)}`;

// The spacing steps (--space--N), in px at the default 16px text size; 0 is no space, so it has no ratio.
const STEPS = Object.entries(vars).filter(([k]) => /^--space--\d+$/.test(k)).map(([, v]) => px(v)).filter((n) => n > 0).sort((a, b) => a - b);
// The type roles, smallest first. Display is a clamp: its smallest and largest size.
const clampRem = (v) => (v.match(/[\d.]+rem/g) || []).map(px);
// The five roles a page writes in; the two small ones (hint, eyebrow) belong to parts (Typography › Text Under 14).
const ROLES = Object.entries(typeTokens.roles).filter(([, t]) => !t.small).map(([role, t]) => {
  const sizes = /clamp/.test(t.size) ? clampRem(t.size) : [px(t.size)];
  const line = /rem$/.test(t.line) ? px(t.line) : null; // display's line is a ratio of its size (1.08)
  return { role, sizes, line, ratio: line ? null : parseFloat(t.line) };
}).sort((a, b) => a.sizes[0] - b.sizes[0]);
const role = (name) => ROLES.find((r) => r.role === name);
const HEIGHTS = Object.entries(metrics.sizes).map(([size, m]) => ({ size, height: m.height })).sort((a, b) => a.height - b.height);
const FINGER = metrics.fingerTarget;
const sizeAt = (h) => (HEIGHTS.find((s) => s.height === h) || {}).size;

// The worked heights: the line of the text a row holds, × φ, at the nearest 4. 13 is the compact text (code, Anchor's
// rows) and 34 the next Fibonacci number, not a NURVUS line.
const COMPACT = role('mono').sizes[0];
const LINE20 = role('caption').line;
const LINE24 = role('body').line;
const LINE28 = role('title').line;
const WORKED = [
  { from: COMPACT, label: `${COMPACT} text`, lands: 'its line' },
  { from: LINE20, label: `${LINE20} line`, lands: `a row for that line, a ${sizeAt(near4(LINE20 * PHI))} control` },
  { from: LINE24, label: `${LINE24} line`, lands: `a row for body text, a ${sizeAt(near4(LINE24 * PHI))} control` },
  { from: 34, label: '34', lands: `an ${sizeAt(near4(34 * PHI))} control, from the Fibonacci 34` },
];
const ROUNDED = [
  { from: COMPACT, what: `${COMPACT}, the compact text`, lands: `Its line: ${COMPACT} on a ${near4(COMPACT * PHI)} line (code, Anchor's rows).` },
  { from: LINE20, what: `The ${LINE20} line`, lands: `A row for one line of ${role('caption').sizes[0]}/${LINE20} or ${COMPACT}/${LINE20} text: Anchor's golden height, a ${sizeAt(32)} control.` },
  { from: LINE24, what: `The ${LINE24} line`, lands: `A row for one line of body text (${role('body').sizes[0]}/${LINE24}): a ${sizeAt(40)} control.` },
  { from: LINE28, what: `The ${LINE28} line`, lands: `A row for one line of a title (${role('title').sizes[0]}/${LINE28}): ${FINGER}, the touch floor.` },
  { from: 34, what: '34, the next Fibonacci', lands: `Not a NURVUS line: 34 × φ is 55, the Fibonacci run itself, and an ${sizeAt(56)} control is 56.` },
];

// Fibonacci: each one the sum of the two before.
const FIB = [8, 13, 21, 34, 55];

// What each row height gives a finger: rows of that height, `gap` apart; a row can reach half the gap each way.
const FINGERS = [
  { h: 28, gap: 0, title: '28 · Mouse Only', note: 'As Anchor draws its rows: the 20 line and 4 above and below, the rows touching. Close together for a mouse; a finger gets 28.' },
  { h: 32, gap: 4, title: '32 · Golden for the 20 Line', note: '20 × 1.618 = 32.4 → 32, a small control. With 4 between rows, a finger can be given 2 more each way: 36, under 44. Fine for a mouse, not for a finger.' },
  { h: 40, gap: 4, title: '40 · Golden for the 24 Line', note: '24 × 1.618 = 38.8 → 40, a medium control, and twice the 20 line. Drawn 40, a finger gets 2 more above and below: 44, without crossing into the next row.' },
  { h: 44, gap: 4, title: '44 · The Touch Floor', note: 'What a finger needs (WCAG 2.5.5, Apple\'s 44 pt), drawn. Not golden for a 20 line (44 ÷ 20 = 2.2); it is for a 28 one (28 × 1.618 = 45.3 → 44).' },
];

// Musical intervals, the names type scales borrow (modularscale.com). `nurvus`: where NURVUS has that step.
const INTERVALS = [
  ['Minor second', 16 / 15, `Mono to caption, ${COMPACT} → ${role('caption').sizes[0]} (${fix(role('caption').sizes[0] / COMPACT, 2)}).`],
  ['Major second', 9 / 8, `Caption to body, ${role('caption').sizes[0]} → ${role('body').sizes[0]} (${fix(role('body').sizes[0] / role('caption').sizes[0], 2)}). Title's levels, 12 to 24, step about 1.15.`],
  ['Minor third', 6 / 5, 'Not used.'],
  ['Major third', 5 / 4, `Button heights 32 → 40 (1.25); the steps above it close in (1.2, 1.17): they go up by 8, not by a ratio.`],
  ['Perfect fourth', 4 / 3, 'Spacing 12 → 16, 24 → 32, 48 → 64.'],
  ['√2 (augmented fourth)', Math.SQRT2, `Body to title, ${role('body').sizes[0]} → ${role('title').sizes[0]} (${fix(role('title').sizes[0] / role('body').sizes[0], 3)}), and title to the smallest display (${fix(role('display').sizes[0] / role('title').sizes[0], 3)}): close. Spacing's average step is √2 exactly.`],
  ['Perfect fifth', 3 / 2, `Spacing 8 → 12, 16 → 24, 32 → 48; body's line, ${LINE24} ÷ ${role('body').sizes[0]}.`],
  ['Golden ratio', PHI, 'A row\'s height against the line it holds (above).'],
  ['Octave', 2, 'Spacing\'s tiers: 4, 8, 16, 32. A fifth and then a fourth make an octave: 8 → 12 → 16.'],
];

const OTHERS = [
  ['√2 paper (ISO 216)', '1.414', 'A4 is 210 × 297 mm. Fold it in half and the half (A5) has the same shape: √2 is the only ratio that does that.', 'Not as a shape. The spacing scale grows by √2 a step on average (above).'],
  ['Doubling', '2', 'Each size twice the one before: 4, 8, 16, 32.', <>Yes: <a href={ href('Foundations', 'Spacing') }>Spacing</a>&apos;s first rule, &ldquo;each step out doubles&rdquo;, between the tiers.</>],
  ['The 8pt grid', '8', 'Every size a multiple of 8 (Material\'s 8dp).', 'Yes, as the rhythm: controls 24 to 56 in 8s, the tiers 8, 16, 32. 4 for the fine steps (4, 12), and 2 for hairlines.'],
  ['The 4px baseline', '4', 'Every line height a multiple of 4, so a block of text is a whole number of steps tall and what follows starts on the grid.', <>Yes: lines of 20, 24 and 28 (<a href={ href('Foundations', 'Typography') }>Typography</a>, Lines on the Grid). Display is the one exception: its line is its size × 1.08.</>],
  ['The rule of thirds', '3 × 3', 'A frame cut 3 × 3; the subject on a line, or where two cross.', 'Not in NURVUS\'s layouts. It is for taking the photo: a camera\'s grid lines.'],
  ['Photo shapes', '4:3, 3:2, 16:9', '4:3 (1.333) is most phone cameras; 3:2 (1.5) is 35mm film and most larger cameras; 16:9 (1.778) is video and screens.', 'ImageViewer shows a photo at its own shape, its strip and All Photos at 4:3 (64 × 48 thumbnails). UploadCard\'s picture is square (44 × 44), cropped to fit.'],
];

/** A number of spacing steps' ratio, named by the interval it is. */
const named = (r) => (Math.abs(r - 2) < 0.01 ? 'doubles' : Math.abs(r - 1.5) < 0.01 ? 'a fifth' : Math.abs(r - 4 / 3) < 0.01 ? 'a fourth' : '');

/** Foundations: the ratios behind NURVUS's sizes, the golden ratio first, all from the tokens and drawn to scale. */
export default function Proportion() {
  const ratios = STEPS.map((n, i) => ({ n, r: i ? n / STEPS[i - 1] : null }));
  const from8 = STEPS.filter((n) => n >= 8);
  const avg = (from8[from8.length - 1] / from8[0]) ** (1 / (from8.length - 1));
  const golden = Array.from({ length: 8 }, (_, i) => 4 * PHI ** i).map((x) => ({ x, g: near4(x) }));
  return (
    <div className="dx-page gd pr">
      <h1 className="dx-page-title">{ t('Proportion') }</h1>
      <p className="pr-kicker"><T>The Grid. A digital frontier.</T></p>
      <p className="pr-kicker-line"><T>
        Picture every button, row and card as traffic on one highway, all in the same lanes. The lanes are 8px wide.
        This page is the map.
      </T></p>
      <p className="dx-lede"><T>
        How big things are next to each other. The <a href={ href('Foundations', 'Spacing') }>8px grid</a> sets every
        size; the golden ratio is a check on one kind of size, the height of a row that holds a line of text. Every
        number here is read from NURVUS&apos;s own tokens, and every drawing is to scale: 1px here is 1px of the design,
        at the default 16px text size.
      </T></p>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">1</span><T>The Golden Ratio</T></h2>
      <p className="gd-p"><T>
        Split a line into two parts so that <strong>the whole is to the long part as the long part is to the short
        part</strong>. There is only one way to do it, and the ratio comes out at <strong>1.618…</strong>, called φ
        (phi). It is (1 + √5) ÷ 2, about { fix(PHI, 6) }. A box drawn on it tends to look balanced: neither squat nor
        stretched.
      </T></p>
      <div className="pr-figs">
        <figure className="pr-fig pr-split-fig">
          <div className="pr-split">
            <div className="pr-split-a" style={ { width: `${(100 * PHI) / (PHI + 1)}%` } }>a = 1.618</div>
            <div className="pr-split-b" style={ { width: `${100 / (PHI + 1)}%` } }>b = 1</div>
          </div>
          <div className="pr-whole" aria-hidden="true" />
          <figcaption><T>a + b = 2.618, and 2.618 ÷ 1.618 = 1.618 ÷ 1 = 1.618.</T></figcaption>
        </figure>
        <figure className="pr-fig">
          <div className="pr-rect" style={ { width: `${100 * PHI}px` } }>
            <div className="pr-rect-square">100</div>
            <div className="pr-rect-rest">{ fix(100 * (PHI - 1)) }</div>
          </div>
          <figcaption><T>A golden rectangle, 161.8 × 100. Take a square off it, and what is left (61.8 × 100) is golden again.</T></figcaption>
        </figure>
      </div>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">2</span><T>Fibonacci</T></h2>
      <p className="gd-p"><T>
        Start with 1, 1 and keep adding the last two: 1, 1, 2, 3, 5, <strong>8, 13, 21, 34, 55</strong>. Divide each by
        the one before and the answer settles on 1.618. Two are NURVUS sizes already: 8 is the default gap, and 13 the
        compact text (code, Anchor&apos;s rows). 21 rounds to the 20 line, and 55 to the 56 control.
      </T></p>
      <figure className="pr-fig">
        <div className="pr-fib">
          { FIB.map((n) => (
            <div key={ n } className="pr-fib-item">
              <span className="pr-fib-square" style={ { width: n, height: n } } />
              <span className="pr-fib-n">{ n }</span>
            </div>
          )) }
        </div>
        <table className="pr-divs">
          <tbody>
            { FIB.slice(1).map((n, i) => (
              <tr key={ n }><td>{ n } ÷ { FIB[i] }</td><td className="gd-value">{ fix(n / FIB[i], 3) }</td></tr>
            )) }
          </tbody>
        </table>
        <figcaption><T>Each square drawn at its size in px.</T></figcaption>
      </figure>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">3</span><T>How a Height Is Worked Out</T></h2>
      <p className="gd-p"><T>
        <strong>From the line height</strong> of the text the row holds: not the font size, not the width.{ ' ' }
        <strong>Multiply it by 1.618, then take the nearest half step of the grid (a multiple of 4).</strong> The shaded band is the line;
        the box around it is the row.
      </T></p>
      <figure className="pr-fig">
        <div className="pr-worked">
          { WORKED.map(({ from, label, lands }) => (
            <div key={ from } className="pr-worked-item">
              <div className="pr-worked-row" style={ { height: near4(from * PHI) } }>
                <span className="pr-worked-line" style={ { height: from } }>{ tx(label) }</span>
              </div>
              <p><strong>{ from } × 1.618 = { fix(from * PHI) } → { near4(from * PHI) }</strong><span>{ tx(lands) }</span></p>
            </div>
          )) }
        </div>
        <figcaption><T>Drawn to scale. Small and medium are NURVUS&apos;s Button heights (32 and 40), which is why these rows sit well beside a page&apos;s buttons.</T></figcaption>
      </figure>
      <p className="gd-note"><T>
        <strong>32 is the 20 line × 1.618, so it fits the golden ratio</strong>. An{ ' ' }
        <a href={ href('Components', 'Anchor') }>Anchor</a> row is drawn 28 (its 20 line and 4 above and below), close
        together for a mouse; 32 is its golden height. Where a finger uses it, draw 40 and reach 44, as a medium Button
        does: 40 is the golden height of the 24 line, and twice the 20. Every part&apos;s height as drawn, and the padding
        it leaves: <a href={ href('Foundations', 'Spacing and sizes') }>Spacing and Sizes</a>.
      </T></p>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">4</span><T>What Each Height Gives a Finger</T></h2>
      <p className="gd-p"><T>
        A finger needs <strong>{ FINGER }</strong> (Button&apos;s <code>fingerTarget</code>). A row&apos;s target can
        reach past what is drawn into the space around it, but not into the next row: with rows 4 apart, it gets 2 more
        above and 2 below. The bar beside each row is what a finger can hit: green reaches { FINGER }, red does not.
      </T></p>
      <div className="pr-fingers">
        { FINGERS.map(({ h, gap, title, note }) => {
          const reach = h + gap;
          return (
            <figure key={ h } className="pr-finger">
              <figcaption><strong>{ tx(title) }</strong></figcaption>
              <div className="pr-finger-rows" style={ { gap } }>
                { [1, 2, 3].map((r) => (
                  <div key={ r } className="pr-finger-row" style={ { height: h } }>
                    <span>{ tx('Row') } { r } · { h }</span>
                    <i className={ reach >= FINGER ? 'pr-reach pr-reach-ok' : 'pr-reach pr-reach-short' } style={ { height: reach, top: -gap / 2 - 1 } } aria-hidden="true" />
                  </div>
                )) }
              </div>
              <p><T>Reaches <strong>{ reach }</strong>.</T> { tx(note) }</p>
            </figure>
          );
        }) }
      </div>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">5</span><T>Can We Keep the 4px Grid?</T></h2>
      <Callout tone="success" title={ tx('Yes: keep the 8px grid, and use φ as a check') }><T>
        Every size stays on the 8px grid and its 4px half steps. φ is a test for one kind of size, a row or a control
        against the line it holds (line × 1.618, then the nearest 4), not a new grid: spacing and type keep their own
        ratios, below.
      </T></Callout>
      <p className="gd-p"><T>
        Can φ have a place in NURVUS&apos;s spacing and sizing on the 4px system, or does the system need to change?
        Three things answer it, each read from the tokens.
      </T></p>

      <h3 className="gd-h3"><T>The Golden Heights on the Grid</T></h3>
      <p className="gd-p"><T>
        Rounding to a step of 4 moves a height by 2 at most. Every golden height here stays within 5% of φ after it is
        rounded, closer than the eye can tell, so the grid costs the golden ratio nothing where it is used.
      </T></p>
      <div className="dx-table-scroll gd-tiers-box">
        <table className="gd-tiers">
          <thead><tr><th>{ tx('From') }</th><th>× 1.618</th><th>{ tx('Nearest 4') }</th><th>{ tx('Off by') }</th><th>{ tx('Height ÷ line') }</th><th>{ tx('Where it lands') }</th></tr></thead>
          <tbody>
            { ROUNDED.map(({ from, what, lands }) => {
              const exact = from * PHI; const g = near4(exact);
              return (
                <tr key={ from }>
                  <td><strong>{ tx(what) }</strong></td>
                  <td className="gd-value">{ fix(exact, 2) }</td>
                  <td className="gd-value">{ g }</td>
                  <td className="gd-value">{ signed(g - exact, 2) } ({ signed(((g - exact) / exact) * 100) }%)</td>
                  <td className="gd-value">{ fix(g / from, 3) }</td>
                  <td className="gd-use">{ tx(lands) }</td>
                </tr>
              );
            }) }
          </tbody>
        </table>
      </div>

      <h3 className="gd-h3"><T>The Spacing Scale&apos;s Own Ratio</T></h3>
      <p className="gd-p"><T>
        From 8 up, the steps go <strong>× 1.5, then × 1.333</strong>, by turns: a perfect fifth and then a perfect
        fourth, which together make an octave, so <strong>every second step doubles</strong> (8, 16, 32, 64; 12, 24,
        48). Each in-between step is the middle of its two neighbours. Over the { from8.length - 1 } steps from{ ' ' }
        { from8[0] } to { from8[from8.length - 1] } the scale grows { from8[from8.length - 1] / from8[0] } times, so a step
        averages <strong>{ fix(avg, 3) }</strong>: √2, the ratio of A4 paper. Below 8 it halves: 4, then 2.
      </T></p>
      <div className="dx-table-scroll gd-tiers-box">
        <table className="gd-tiers pr-steps">
          <thead><tr><th>{ tx('Step') }</th><th>{ tx('Drawn') }</th><th>{ tx('× the step before') }</th></tr></thead>
          <tbody>
            { ratios.map(({ n, r }) => (
              <tr key={ n }>
                <td className="gd-value"><code>--space--{ n }</code></td>
                <td><span className="gd-bar" style={ { width: n } } /></td>
                <td className="gd-value">{ r ? `× ${fix(r, 3)}${named(r) ? ` (${tx(named(r))})` : ''}` : '' }</td>
              </tr>
            )) }
          </tbody>
        </table>
      </div>
      <p className="gd-p"><T>
        A golden spacing scale, 4 × 1.618 again and again, would put the in-between steps somewhere else. On the grid
        it keeps 4, 8, 12 and 16, then goes 28, 44, 72, 116: it loses 24, 32, 48 and 64, the steps the tiers, the page frame
        and landing pages use, and &ldquo;each step out doubles&rdquo; with them. Its small steps are no longer golden
        once rounded (6.5 becomes 8).
      </T></p>
      <div className="dx-table-scroll gd-tiers-box">
        <table className="gd-tiers">
          <thead><tr><th>4 × φ<sup>n</sup></th><th>{ tx('Exactly') }</th><th>{ tx('On the grid') }</th><th>{ tx('Off by') }</th><th><T>NURVUS&apos;s step</T></th></tr></thead>
          <tbody>
            { golden.map(({ x, g }, i) => (
              <tr key={ i }>
                <td className="gd-value">n = { i }</td>
                <td className="gd-value">{ fix(x, 2) }</td>
                <td className="gd-value">{ g }</td>
                <td className="gd-value">{ signed(((g - x) / x) * 100) }%</td>
                <td className="gd-value">{ STEPS.filter((n) => n >= 4)[i] ?? '' }</td>
              </tr>
            )) }
          </tbody>
        </table>
      </div>

      <h3 className="gd-h3"><T>The Type Scale&apos;s Own Ratios</T></h3>
      <p className="gd-p"><T>
        The sizes don&apos;t follow one ratio. The small ones step by about 1.1 (a minor or a major second), and body,
        title and display by about 1.37, between a perfect fourth (1.333) and √2. The lines go 20, 24, 28: steps of 4,
        the grid itself. Apart from display, a line is its size × 1.27 to 1.54; × φ would be looser than any of them, and 16 × 1.618 = 25.9
        would put body text off the grid.
      </T></p>
      <div className="dx-table-scroll gd-tiers-box">
        <table className="gd-tiers">
          <thead><tr><th>{ tx('Role') }</th><th>{ tx('Size') }</th><th>{ tx('Line') }</th><th>{ tx('Line ÷ size') }</th><th>{ tx('Size ÷ the one below') }</th></tr></thead>
          <tbody>
            { ROLES.map((r, i) => {
              const size = r.sizes.join(` ${tx('to')} `);
              const below = i ? ROLES[i - 1].sizes[ROLES[i - 1].sizes.length - 1] : null;
              return (
                <tr key={ r.role }>
                  <td><strong>{ r.role }</strong></td>
                  <td className="gd-value">{ size }</td>
                  <td className="gd-value">{ r.line ?? `× ${r.ratio}` }</td>
                  <td className="gd-value">{ r.line ? fix(r.line / r.sizes[0], 2) : r.ratio }</td>
                  <td className="gd-value">{ below ? r.sizes.map((s) => fix(s / below, 3)).join(` ${tx('to')} `) : '' }</td>
                </tr>
              );
            }) }
          </tbody>
        </table>
      </div>

      <h3 className="gd-h3"><T>Where the Golden Ratio Fits, and Where It Does Not</T></h3>
      <ul className="gd-list">
        <li><T><strong>It fits a row or a control for one line of text.</strong> Its height is the line × 1.618 at the nearest 4: 20 for 13 text, 32 for the 20 line, 40 for the 24, 44 for the 28. Use it as a check when a new row or control is drawn.</T></li>
        <li><T><strong>It fits the compact text.</strong> 13 on a 20 line is 1.54, the nearest the grid gets to 13 × φ = 21.</T></li>
        <li><T><strong>It does not fit spacing.</strong> Spacing doubles between tiers and takes the middle in between: √2 a step on average. A golden scale would lose the 24, 32, 48 and 64 the page is built on.</T></li>
        <li><T><strong>It does not fit line heights or font sizes.</strong> Reading text wants its line 1.4 to 1.55 times its size, and the sizes step by smaller ratios, so there is room for a 14 caption and a 22 title.</T></li>
        <li><T><strong>It does not fit the control heights as a series.</strong> 24, 32, 40, 48, 56 go up by 8, the rhythm: one control is not 1.618 times the next.</T></li>
      </ul>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">6</span><T>Other Ratios Worth Knowing</T></h2>
      <p className="gd-p"><T>
        <strong>Modular type scales</strong> take one ratio and multiply by it again and again: from 16, a major third
        (1.25) gives 20, 25, 31. The names are musical intervals. NURVUS uses none of them as its scale, but some of its
        steps land on one:
      </T></p>
      <div className="dx-table-scroll gd-tiers-box">
        <table className="gd-tiers">
          <thead><tr><th>{ tx('Interval') }</th><th>{ tx('Ratio') }</th><th>{ tx('16 × it') }</th><th>{ tx('In NURVUS') }</th></tr></thead>
          <tbody>
            { INTERVALS.map(([name, r, nurvus]) => (
              <tr key={ name }><td><strong>{ tx(name) }</strong></td><td className="gd-value">{ fix(r, 3) }</td><td className="gd-value">{ fix(16 * r) }</td><td className="gd-use">{ tx(nurvus) }</td></tr>
            )) }
          </tbody>
        </table>
      </div>
      <div className="dx-table-scroll gd-tiers-box">
        <table className="gd-tiers">
          <thead><tr><th>{ tx('Ratio') }</th><th>{ tx('Value') }</th><th>{ tx('What it is') }</th><th>{ tx('In NURVUS') }</th></tr></thead>
          <tbody>
            { OTHERS.map(([name, value, what, nurvus]) => (
              <tr key={ name }><td><strong>{ tx(name) }</strong></td><td className="gd-value">{ value }</td><td className="gd-use">{ tx(what) }</td><td className="gd-use"><T>{ nurvus }</T></td></tr>
            )) }
          </tbody>
        </table>
      </div>
    </div>
  );
}
