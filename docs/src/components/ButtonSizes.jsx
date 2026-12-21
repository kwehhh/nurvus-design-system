import React from 'react';
import { Button, SegmentedControl } from '@nurvus/ui';
import metrics from '../../../src/components/Button/metrics.json';
import { px } from './Measured';
import './ButtonSizes.scss';

// Three drawings of Button's sizes, under "Every Size, and When to Use It" on Button's page (Button.md places them
// with `<!-- figure … -->` lines; examples/figures.js names them). First drawn for johnyagiz.dev's buttons; John,
// 20 Dec 2026: "These diagrams are all really educational, can you add them all to the NURVUS docs", and "YES" to the
// side by side one on Button's page.
//
// Every number is read from the buttons as this page draws them (getBoundingClientRect, getComputedStyle, a Range
// over the words), never typed, and so are the sentences under each drawing, so they follow metrics.json: change a
// size there and the drawings and their words change with it. The sizes are metrics.json's list, so a sixth would be
// drawn too. Docs only: nothing of it ships in @nurvus/ui.
//
// The buttons are drawn as `secondary` (a grey box), so the marks over them read in every theme: on the accent's
// fill, a light theme's status colours are too dark to see. Every type has the same sizes.
//
// Colours are the theme's roles, as the Measured drawings use them (Measured.scss): green (success) a button's sides,
// the inset at each end; red (danger) the gap between the icon and the words, the space between two parts; blue
// (info) the icon; the text's grey the words; purple (syntax-keyword) a height. The five outlines on top of each other
// take the four chart roles, and the text colour for the fifth: medium, the default.

const SIZES = Object.keys(metrics.sizes);
const WORDS = 'Add Photo';
const SHAPES = [{ value: 'round', label: 'Round' }, { value: 'default', label: 'Default' }];
// Drawn at twice their size where there is room; smaller on a narrow screen, never under 1.
const TWICE = 2;

// The shape the three drawings show: one choice for all three, kept while the page is open (as the examples' React or
// Respawn switch, examples/runRespawn.js). Round first: the drawings John asked for were of round buttons.
let shapeNow = 'round';
const listeners = new Set();
const shapeStore = {
  get: () => shapeNow,
  set: (next) => { shapeNow = next; listeners.forEach((fn) => fn()); },
  subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
};

function useShape() {
  const [shape, setShape] = React.useState(shapeStore.get);
  React.useEffect(() => shapeStore.subscribe(() => setShape(shapeStore.get())), []);
  return shape;
}

function ShapeSwitch({ shape }) {
  return (
    <div className="bsz-switch">
      <span className="bsz-switch-word" aria-hidden="true">Shape</span>
      <SegmentedControl size="small" label="Shape" value={ shape } onChange={ shapeStore.set } options={ SHAPES } />
    </div>
  );
}

/** A picture of a button: it takes no focus and no click (inert), and screen readers get the words beside it. */
const asPicture = (el) => {
  if (!el) return;
  el.inert = true;
  el.setAttribute('inert', '');
};

/**
 * `measure(el)` once `el` has laid itself out, and again when it changes size, once the fonts are in, when the theme
 * changes (a theme may bring its own typeface) and after it settles. Returns its last answer (null before the first).
 */
function useMeasure(ref, measure, deps) {
  const [found, setFound] = React.useState(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let raf = 0;
    let last = '';
    let alive = true;
    const run = () => {
      cancelAnimationFrame(raf);
      // Not after it has gone (the fonts can arrive later than that).
      if (!alive) return;
      raf = requestAnimationFrame(() => {
        const next = measure(el);
        const key = JSON.stringify(next);
        if (key !== last) { last = key; setFound(next); }
      });
    };
    run();
    const sizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(run);
    if (sizes) sizes.observe(el);
    const theme = new MutationObserver(run);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'style', 'class'] });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
    const timers = [setTimeout(run, 450), setTimeout(run, 1500)];
    return () => { alive = false; cancelAnimationFrame(raf); if (sizes) sizes.disconnect(); theme.disconnect(); timers.forEach(clearTimeout); };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  return found;
}

/**
 * A Button's parts at 1×, read from it as drawn at `k` times its size: its box, its sides (its padding), its corner,
 * the icon, the gap and the words (a Range over its label), and its text size; and where the icon and the words start,
 * from its left edge, to draw over them.
 */
function partsOf(button, k = 1) {
  const r = button.getBoundingClientRect();
  const cs = getComputedStyle(button);
  const icon = button.querySelector('svg');
  const ir = icon ? icon.getBoundingClientRect() : null;
  const label = [...button.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
  let wr = null;
  if (label) {
    const range = document.createRange();
    range.selectNodeContents(label);
    wr = range.getBoundingClientRect();
  }
  return {
    width: r.width / k,
    height: r.height / k,
    left: parseFloat(cs.paddingLeft),
    right: parseFloat(cs.paddingRight),
    radius: Math.min(parseFloat(cs.borderTopLeftRadius), r.height / k / 2),
    gap: parseFloat(cs.columnGap) || 0,
    icon: ir ? ir.width / k : 0,
    words: wr ? wr.width / k : 0,
    text: parseFloat(cs.fontSize),
    iconAt: ir ? (ir.left - r.left) / k : 0,
    wordsAt: wr ? (wr.left - r.left) / k : 0,
  };
}

const near = (a, b) => Math.abs(a - b) < 0.5;
const every = (list, fn) => list.length > 0 && list.every(fn);
const join = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);
const signed = (n) => (n > 0 ? `+${px(n)}` : px(n));
const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1);

/** Sizes that share a value, together: "12px on mini, 14px on small and medium, 16px on large and extra-large". */
function grouped(rows, value, unit = '') {
  const groups = [];
  rows.forEach((row) => {
    const v = value(row);
    const last = groups[groups.length - 1];
    if (last && near(last.v, v)) last.sizes.push(row.size); else groups.push({ v, sizes: [row.size] });
  });
  return join(groups.map((g) => `${px(g.v)}${unit} on ${join(g.sizes)}`));
}

/** Smallest first: the order a reader climbs the steps in. */
const upward = (rows) => [...rows].sort((a, b) => a.height - b.height);

// --- 1. Every size side by side -----------------------------------------------------------------------------------

function measureSide(el) {
  const base = el.getBoundingClientRect();
  const rows = [...el.querySelectorAll('.bsz-pic .nurvus.button')].map((b, i) => {
    const r = b.getBoundingClientRect();
    return { size: SIZES[i], ...partsOf(b), x: r.left - base.left, y: r.top - base.top };
  });
  return { rows, floor: Math.max(...rows.map((r) => r.y + r.height)), width: el.scrollWidth };
}

/** What the side by side drawing shows, in words, from its numbers. */
function sideClaim(rows, shape) {
  if (!rows.length) return '';
  const up = upward(rows);
  const steps = up.slice(1).map((r, i) => r.height - up[i].height);
  const heights = every(steps, (s) => near(s, steps[0]))
    ? `Each size is ${px(steps[0])}px taller than the one under it (${join(up.map((r) => px(r.height)))})`
    : `The heights are ${join(up.map((r) => px(r.height)))}`;
  const sides = shape === 'round' && every(rows, (r) => near(r.left, r.height / 2))
    ? `a round button's sides are half its height (${join(up.map((r) => px(r.left)))})`
    : `the sides are ${grouped(up, (r) => r.left, 'px')}`;
  return `${heights}; ${sides}; the words are ${grouped(up, (r) => r.text, 'px')}.`;
}

export function ButtonSizesSideBySide() {
  const shape = useShape();
  const box = React.useRef(null);
  const found = useMeasure(box, measureSide, [shape]);
  const rows = found ? found.rows : [];
  const lines = [];
  if (rows.length) {
    const tallest = Math.max(...rows.map((r) => r.height));
    for (let h = 0; h <= tallest + 0.5; h += 8) lines.push(h);
  }

  return (
    <figure className="bsz" data-bsz="side-by-side" data-shape={ shape }>
      <ShapeSwitch shape={ shape } />
      <div className="dx-table-scroll bsz-scroll" data-label="Every size side by side">
        <div className="bsz-side" ref={ box }>
          <div className="bsz-marks" aria-hidden="true">
            { lines.map((h) => (
              <div key={ h } className="bsz-line" data-floor={ h === 0 ? '' : undefined } style={ { top: found.floor - h, width: found.width } } />
            )) }
          </div>
          <ul className="bsz-cols" aria-label="Each size, measured">
            { SIZES.map((size, i) => {
              const m = rows[i];
              return (
                <li key={ size } className="bsz-col">
                  <div className="bsz-pic" aria-hidden="true" ref={ asPicture } style={ m ? { borderRadius: m.radius } : undefined }>
                    <Button type="secondary" size={ size } shape={ shape } icon="add">{ WORDS }</Button>
                  </div>
                  <p className="bsz-name">{ size }</p>
                  <p className="bsz-num">{ m ? `${px(m.height)} tall · ${px(m.width)} wide` : '\u00a0' }</p>
                  <p className="bsz-num">{ m ? `sides ${px(m.left)} · text ${px(m.text)}px` : '\u00a0' }</p>
                </li>
              );
            }) }
          </ul>
          <div className="bsz-marks bsz-marks-over" aria-hidden="true">
            { rows.map((m) => (
              <React.Fragment key={ m.size }>
                <div className="bsz-band" style={ { left: m.x, top: m.y, width: m.left, height: m.height, borderRadius: `${m.radius}px 0 0 ${m.radius}px` } } />
                <div className="bsz-band" data-end="" style={ { left: m.x + m.width - m.right, top: m.y, width: m.right, height: m.height, borderRadius: `0 ${m.radius}px ${m.radius}px 0` } } />
                <div className="bsz-ruler" style={ { left: m.x + m.width + 10, top: m.y, height: m.height } } />
                <span className="bsz-ruler-num" style={ { left: m.x + m.width + 10, top: m.y - 6 } }>{ px(m.height) }</span>
              </React.Fragment>
            )) }
          </div>
        </div>
      </div>
      <figcaption className="bsz-caption">
        <span className="bsz-key" data-tone="side">Green</span>: a button&apos;s sides.{ ' ' }
        <span className="bsz-key" data-tone="height">Purple</span>: its height. The faint lines are 8px apart, up from
        the floor the five share. { sideClaim(rows, shape) }
      </figcaption>
    </figure>
  );
}

// --- 2. On top of each other ----------------------------------------------------------------------------------------

// One colour each: the four a chart may take, and the text colour for medium, the default.
const TONES = { 'extra-large': 'var(--nv-chart-1)', large: 'var(--nv-chart-2)', medium: 'var(--nv-text)', small: 'var(--nv-chart-3)', mini: 'var(--nv-chart-4)' };
const toneOf = (size, i) => TONES[size] || `var(--nv-chart-${(i % 4) + 1})`;

function measureOnTop(fig) {
  return {
    rows: [...fig.querySelectorAll('.bsz-source .nurvus.button')].map((b, i) => ({ size: SIZES[i], ...partsOf(b) })),
    room: fig.querySelector('.bsz-stage-box').clientWidth,
  };
}

/** Each step up, measured: what it adds to the height and the width, and where the width comes from. */
function stepsOf(rows) {
  const up = upward(rows);
  return up.slice(1).map((to, i) => {
    const from = up[i];
    return {
      from: from.size,
      to: to.size,
      taller: to.height - from.height,
      wider: to.width - from.width,
      side: to.left - from.left,
      icon: to.icon - from.icon,
      gap: to.gap - from.gap,
      words: to.words - from.words,
      text: [from.text, to.text],
      iconSize: [from.icon, to.icon],
    };
  });
}

function stepWords(s) {
  const parts = [];
  if (!near(s.side, 0)) parts.push(`sides ${signed(s.side)} at each end`);
  if (!near(s.icon, 0)) parts.push(`icon ${signed(s.icon)}`);
  if (!near(s.gap, 0)) parts.push(`gap ${signed(s.gap)}`);
  if (!near(s.words, 0)) parts.push(`words ${signed(s.words)}`);
  const wide = near(s.wider, 0) ? 'the same width' : `${signed(s.wider)} wide`;
  return `${signed(s.taller)} tall, ${wide}${parts.length ? `: ${parts.join(', ')}` : ''}`;
}

function topClaim(steps) {
  if (!steps.length) return '';
  const adds = [];
  if (every(steps, (s) => near(s.taller, steps[0].taller))) adds.push(`${px(steps[0].taller)}px of height`);
  const sameSide = every(steps, (s) => near(s.side, steps[0].side));
  if (sameSide && !near(steps[0].side, 0)) adds.push(`${px(steps[0].side)}px of side at each end`);
  let sentence = adds.length ? `Each step up adds ${join(adds)}` : 'Each step up is bigger';
  // Sides that step unevenly (the default shape's 10, 12, 14, 16, 16): where they grow, and by how much.
  const grows = steps.filter((s) => !near(s.side, 0)).map((s) => ({ size: s.to, side: s.side }));
  if (!sameSide && grows.length) sentence += `; the sides grow ${grouped(grows, (g) => g.side, 'px').replace(/ on /g, ' at each end at ')}`;
  const text = steps.filter((s) => !near(s.text[0], s.text[1])).map((s) => `${px(s.text[0])} → ${px(s.text[1])}px at ${s.to}`);
  const icon = steps.filter((s) => !near(s.iconSize[0], s.iconSize[1])).map((s) => `${px(s.iconSize[0])} → ${px(s.iconSize[1])} at ${s.to}`);
  if (text.length) sentence += `, plus wider words where the text size steps up (${join(text)})`;
  if (icon.length) sentence += ` and a bigger icon (${join(icon)})`;
  return `${capital(sentence)}.`;
}

export function ButtonSizesOnTop() {
  const shape = useShape();
  const fig = React.useRef(null);
  const found = useMeasure(fig, measureOnTop, [shape]);
  const rows = found ? found.rows : [];
  const widest = rows.length ? Math.max(...rows.map((r) => r.width)) : 0;
  const tallest = rows.length ? Math.max(...rows.map((r) => r.height)) : 0;
  const k = widest ? Math.max(1, Math.min(TWICE, Math.floor(((found.room - 8) / widest) * 20) / 20)) : TWICE;
  const steps = stepsOf(rows);
  const stage = { width: widest * k + 8, height: tallest * k + 8 };

  return (
    <figure className="bsz" data-bsz="on-top" data-shape={ shape } ref={ fig }>
      <ShapeSwitch shape={ shape } />
      <div className="bsz-source-box" aria-hidden="true">
        <div className="bsz-source" ref={ asPicture }>
          { SIZES.map((size) => <Button key={ size } type="secondary" size={ size } shape={ shape } icon="add">{ WORDS }</Button>) }
        </div>
      </div>
      <div className="bsz-stage-box">
        <div className="bsz-stage" aria-hidden="true" style={ stage }>
          { rows.map((m, i) => (
            <div
              key={ m.size }
              className="bsz-ring"
              style={ {
                left: (stage.width - m.width * k) / 2,
                top: (stage.height - m.height * k) / 2,
                width: m.width * k,
                height: m.height * k,
                borderRadius: m.radius * k,
                borderColor: toneOf(m.size, i),
              } }
            />
          )) }
        </div>
      </div>
      <ul className="bsz-legend" aria-label="The outlines">
        { SIZES.map((size, i) => {
          const m = rows[i];
          return (
            <li key={ size }>
              <i className="bsz-swatch" aria-hidden="true" style={ { borderColor: toneOf(size, i) } } />
              <span className="bsz-name">{ size }</span>
              <span className="bsz-num">{ m ? `${px(m.width)} × ${px(m.height)}` : '' }</span>
            </li>
          );
        }) }
      </ul>
      <ul className="bsz-steps" aria-label="Each step up, measured">
        { steps.map((s) => (
          <li key={ s.to }>
            <span className="bsz-name">{ s.from } → { s.to }</span>
            <span className="bsz-num">{ stepWords(s) }</span>
          </li>
        )) }
      </ul>
      <figcaption className="bsz-caption">
        The outlines of the five, { k === TWICE ? 'at twice their size' : `drawn at ${px(k)}×` }, centred on one point. { topClaim(steps) }
      </figcaption>
    </figure>
  );
}

// --- 3. Where a button's width comes from ------------------------------------------------------------------------

// Three sizes from the middle of the range: a page's main action, the default, a toolbar's.
const PARTS_OF = ['large', 'medium', 'small'].filter((s) => SIZES.includes(s));
// The bar under each, left to right: [the measure, its name].
const PIECES = [['left', 'side'], ['icon', 'icon'], ['gap', 'gap'], ['words', 'words'], ['right', 'side']];

function measureWidths(el) {
  const k = Number(el.dataset.k) || 1;
  const draw = el.querySelector('.bsz-part-draw');
  return { k, room: draw ? draw.clientWidth : el.clientWidth, rows: [...el.querySelectorAll('.bsz-part-pic .nurvus.button')].map((b, i) => ({ size: PARTS_OF[i], ...partsOf(b, k) })) };
}

function widthClaim(rows) {
  if (!rows.length) return '';
  const off = rows.map((r) => r.left + r.icon + r.gap + r.words + r.right - r.width);
  const adds = every(off, (d) => Math.abs(d) < 0.6)
    ? 'The five parts add up to the width, to the pixel'
    : `The five parts come to ${join(rows.map((r, i) => `${px(r.width + off[i])} of ${px(r.width)} at ${r.size}`))}`;
  const gap = every(rows, (r) => near(r.gap, rows[0].gap)) ? `; the gap is ${px(rows[0].gap)} at every size` : '';
  return `${adds}${gap}. The height is the size's own, and only the words change with the label.`;
}

export function ButtonWidthParts() {
  const shape = useShape();
  const box = React.useRef(null);
  const [k, setK] = React.useState(TWICE);
  const found = useMeasure(box, measureWidths, [shape, k]);
  const rows = found && found.k === k ? found.rows : [];
  // Twice their size where there is room; on a narrow screen as large as fits, never under 1.
  React.useEffect(() => {
    if (!rows.length) return;
    const widest = Math.max(...rows.map((r) => r.width));
    const fit = Math.max(1, Math.min(TWICE, Math.floor(((found.room - 4) / widest) * 20) / 20));
    if (Math.abs(fit - k) > 0.01) setK(fit);
  }, [found]); // eslint-disable-line react-hooks/exhaustive-deps
  const at = (v) => v * k;

  return (
    <figure className="bsz" data-bsz="width-parts" data-shape={ shape }>
      <ShapeSwitch shape={ shape } />
      <div className="bsz-parts" ref={ box } data-k={ k }>
        { PARTS_OF.map((size, i) => {
          const m = rows[i];
          return (
            <div key={ size } className="bsz-part-row">
              <p className="bsz-part-who">
                <span className="bsz-name">{ size }</span>
                <span className="bsz-num">{ m ? `text ${px(m.text)}px · icon ${px(m.icon)}` : '\u00a0' }</span>
              </p>
              <div className="bsz-part-draw">
                <div className="bsz-part-pic" aria-hidden="true" ref={ asPicture } style={ m ? { width: at(m.width), height: at(m.height) } : undefined }>
                  <div className="bsz-part-scale" style={ { transform: `scale(${k})` } }>
                    <Button type="secondary" size={ size } shape={ shape } icon="add">{ WORDS }</Button>
                  </div>
                  { m && (
                    <>
                      <div className="bsz-over" data-tone="side" style={ { left: 0, width: at(m.left), borderRadius: `${at(m.radius)}px 0 0 ${at(m.radius)}px` } } />
                      <div className="bsz-over" data-tone="icon" style={ { left: at(m.iconAt), width: at(m.icon) } } />
                      <div className="bsz-over" data-tone="gap" style={ { left: at(m.iconAt + m.icon), width: at(m.wordsAt - m.iconAt - m.icon) } } />
                      <div className="bsz-over" data-tone="words" style={ { left: at(m.wordsAt), width: at(m.words) } } />
                      <div className="bsz-over" data-tone="side" style={ { left: at(m.width - m.right), width: at(m.right), borderRadius: `0 ${at(m.radius)}px ${at(m.radius)}px 0` } } />
                    </>
                  ) }
                </div>
                { m && (
                  <div className="bsz-bar" role="img" aria-label={ `${size}: ${PIECES.map(([key, name]) => `${name} ${px(m[key])}`).join(', ')}` } style={ { width: at(m.width) } }>
                    { PIECES.map(([key, name], j) => (
                      <span key={ j } className="bsz-seg" data-tone={ name } style={ { width: at(m[key]) } }>{ px(m[key]) }</span>
                    )) }
                  </div>
                ) }
                <p className="bsz-total">{ m ? `= ${px(m.width)} wide · ${px(m.height)} tall` : '\u00a0' }</p>
              </div>
            </div>
          );
        }) }
      </div>
      <ul className="bsz-legend" aria-label="The parts">
        { [['side', 'a side'], ['icon', 'the icon'], ['gap', 'the gap'], ['words', 'the words']].map(([tone, name]) => (
          <li key={ tone }><i className="bsz-chip" data-tone={ tone } aria-hidden="true" />{ name }</li>
        )) }
      </ul>
      <figcaption className="bsz-caption">
        Side, icon, gap, words, side: each measured, { k === TWICE ? 'drawn at twice its size' : `drawn at ${px(k)}×` }. { widthClaim(rows) }
      </figcaption>
    </figure>
  );
}
