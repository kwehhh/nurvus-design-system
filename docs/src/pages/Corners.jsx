import React from 'react';
import { href } from '../router';
import { FRAMEWORKS, useFramework } from '../framework';
import { t } from '../i18n';
import T, { tx } from '../i18n/T';
import { CORNERS, GROUPS, KIND, OFF_SCALE, PARTS, ROUND, Source, h, judge, measureAll, near, onScale, px } from './SpacingSizes';
import './Guides.scss';
import './SpacingSizes.scss';
import './Corners.scss';

// Foundations › Corners: nested corners (Further Reading, below). Wider elements work better at 6, shorter or smaller
// ones at 2px; a menu's corners stay 6. A large TextField's button, which the nesting rule would make square, is 4.
//
// Every number on this page is measured, as on Spacing and Sizes, and with its code (SpacingSizes.jsx: the parts, how
// they are drawn unseen by React or Respawn, how they are read). The nested pairs below are read from the same
// drawings: the outer part's corner, the space between the two, and the inner part's corner. Each pair also lists the
// numbers it had when this page was written (`listed`): what the server shows (the MCP guide), and what the page
// checks the measured ones against, so a pair that changes says so here instead of quietly showing a stale story.

const none = () => {};
const CLEAR = { icon: 'close', label: 'Clear', onClick: none };

// Parts Spacing and Sizes does not draw, for the pairs and the table: TextField's button at its other sizes and
// shapes, a card in a Panel, and SegmentedControl. `after`: the part they follow in the table.
const fieldButton = (id, name, props) => ({ id, component: 'TextField', name, after: 'text-field-action', tree: h('TextField', { label: 'Search', action: CLEAR, ...props }), pick: '.text-field-action', height: 'control' });
const EXTRA = [
  fieldButton('cn-text-field-small-action', 'TextField, small, its button', { size: 'small' }),
  fieldButton('cn-text-field-large-action', 'TextField, large, its button', { size: 'large' }),
  fieldButton('cn-text-field-round-action', 'TextField, round, its button', { shape: 'round' }),
  { id: 'cn-segmented', component: 'SegmentedControl', name: 'SegmentedControl, its track', after: 'nav-toggle', tree: h('SegmentedControl', { label: 'Show', options: [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }], value: 'day', onChange: none }), height: 'grid' },
  { id: 'cn-segmented-option', component: 'SegmentedControl', name: 'SegmentedControl, a choice', after: 'cn-segmented', in: 'cn-segmented', pick: '.segmented-control-option', height: 'grid' },
  { id: 'cn-panel-card', component: 'Panel', name: 'Panel, a card in it', after: 'panel-caption', tree: h('Panel', {}, h('OptionCard', { name: 'cn-who', value: 'team', title: 'Someone on my team' })), pick: '.option-card', height: false },
];
const ALL = [...PARTS, ...EXTRA];

// The table: Spacing and Sizes' groups, each extra part after the one it follows.
const TABLES = GROUPS.map((g) => {
  const parts = [];
  const add = (p) => { parts.push(p); EXTRA.filter((x) => x.after === p.id).forEach(add); };
  g.parts.forEach(add);
  return { ...g, parts };
});

// --- Nested pairs ------------------------------------------------------------------------------------------------------

// A pair: an inner part near a corner of an outer one. `in`: the drawing it is read from (a part above, or one of
// Spacing and Sizes'); `outer` and `inner`: which elements (':root', the drawing's root); `side`: the corner it sits in,
// at the start (top left) or the end (top right). `listed`: its numbers when this was written (see the top).
const PAIRS = [
  { id: 'dropdown', name: 'Dropdown, its popup and a row', in: 'dropdown-popup', outer: '.dropdown-popup', inner: '.menu-item', side: 'start', listed: { outer: 10, gap: 4, inner: 6 },
    note: <>A sidebar&apos;s rows keep the same 6, so a row looks the same in both.</> },
  { id: 'select', name: 'Select, its list and an option', in: 'select-list', outer: '.select-list', inner: '.select-option', side: 'start', listed: { outer: 10, gap: 4, inner: 6 },
    note: <>Its options nest in its list as a Dropdown&apos;s rows do in its popup.</> },
  { id: 'text-field-medium', name: 'TextField and its button', in: 'text-field-action', outer: '.text-field-box', inner: '.text-field-action', side: 'end', listed: { outer: 8, gap: 4, inner: 4 },
    note: <>The clear (&times;) button, or any action in the field&apos;s end.</> },
  { id: 'text-field-small', name: 'TextField, small, and its button', in: 'cn-text-field-small-action', outer: '.text-field-box', inner: '.text-field-action', side: 'end', listed: { outer: 8, gap: 4, inner: 4 },
    note: <>A smaller button in a shorter field, the same gap: the same corner.</> },
  { id: 'text-field-round', name: 'TextField, round, and its button', in: 'cn-text-field-round-action', outer: '.text-field-box', inner: '.text-field-action', side: 'end', listed: { outer: 20, gap: 4, inner: 16 },
    note: <>Round in round: half the field&apos;s height, less the gap, is half the button&apos;s.</> },
  { id: 'text-field-large', name: 'TextField, large, and its button', in: 'cn-text-field-large-action', outer: '.text-field-box', inner: '.text-field-action', side: 'end', listed: { outer: 8, gap: 8, inner: 4 },
    note: <>The rule gives 0; it keeps the 4 it has at the other sizes, as a square button looked wrong.</> },
  { id: 'upload-card', name: 'UploadCard and its picture', in: 'upload-card', outer: ':root', inner: '.upload-card-thumb', side: 'start', listed: { outer: 12, gap: 12, inner: 8 },
    note: <>The rule gives 0; the picture keeps its own 8.</> },
  { id: 'panel', name: 'Panel and a card in it', in: 'cn-panel-card', outer: ':root', inner: '.option-card', side: 'start', listed: { outer: 12, gap: 16, inner: 12 },
    // On a phone a Panel is 8 in (Spacing › On a Phone): the pair's numbers there, and the card keeps its corner.
    listedPhone: { outer: 12, gap: 8, inner: 12 }, keeps: true,
    note: <>From 640 wide up the gap is more than the corner, so the card keeps its own 12: the Panel&apos;s curve has ended before the card starts. On a phone a Panel is 8 in and the rule gives 4; the card keeps its 12 there too, as a card has one corner wherever it sits.</> },
];

const r1 = (n) => Math.round(n * 10) / 10;
/** A number as words, with a real minus sign. */
const signed = (n) => (n < 0 ? `−${px(-n)}` : px(n));

/** A corner's radius as drawn, in px at the default text size: a % of the part's short side; never past half of it. */
function radius(cs, rect, which, k) {
  const s = cs[which].trim().split(' ')[0];
  const n = parseFloat(s) || 0;
  const short = Math.min(rect.width, rect.height);
  const v = /%$/.test(s) ? (n / 100) * short : n;
  return r1(Math.min(v, short / 2) * k);
}

/** Reads a pair from the drawings: both corners, the gap across (from inside the outer part's edge) and above. */
function readPair(root, pair, rem) {
  const box = root.querySelector(`[data-ss-part="${pair.in}"]`);
  const top = box && box.firstElementChild;
  if (!top) return { missing: true };
  const at = (sel) => (sel === ':root' ? top : top.matches(sel) ? top : top.querySelector(sel));
  const o = at(pair.outer);
  const i = at(pair.inner);
  if (!o || !i) return { missing: true };
  const k = 16 / rem;
  const O = o.getBoundingClientRect();
  const I = i.getBoundingClientRect();
  const oc = getComputedStyle(o);
  const ic = getComputedStyle(i);
  const end = pair.side === 'end';
  const which = end ? 'borderTopRightRadius' : 'borderTopLeftRadius';
  const edge = parseFloat(end ? oc.borderRightWidth : oc.borderLeftWidth) || 0;
  const across = end ? O.right - edge - I.right : I.left - O.left - edge;
  const above = I.top - O.top - (parseFloat(oc.borderTopWidth) || 0);
  const outer = radius(oc, O, which, k);
  const inner = radius(ic, I, which, k);
  return {
    outer, inner, gap: r1(across * k), above: r1(above * k), edge: r1(edge),
    outerRound: outer >= (Math.min(O.width, O.height) / 2) * k - 0.5, innerRound: inner >= (Math.min(I.width, I.height) / 2) * k - 0.5,
  };
}

/**
 * What a pair shows: the rule's corner (outer − gap), and whether the inner one nests, keeps its own, or neither.
 * `keeps`: a pair listed as keeping its own corner at every width (a card in a Panel, whose gap is 8 on a phone).
 */
function verdict(m, keeps = false) {
  const rule = r1(m.outer - m.gap);
  if (rule <= 0.05) return { rule, state: m.inner > 0 ? 'keeps' : 'square' };
  if (near(m.inner, rule)) return { rule, state: 'nests' };
  return { rule, state: keeps && m.inner > 0 ? 'keeps' : 'off' };
}

/** Every part (as Spacing and Sizes reads them) and every pair. */
function measure(root, parts) {
  const { rem, parts: out } = measureAll(root, parts);
  const pairs = {};
  PAIRS.forEach((pair) => { pairs[pair.id] = readPair(root, pair, rem); });
  return { rem, parts: out, pairs };
}

// --- Drawing a pair ----------------------------------------------------------------------------------------------------

/** One pair's corner, drawn to scale and labelled: the outer corner, the gap and the inner corner. */
function PairFigure({ pair, m }) {
  const { rule, state } = verdict(m, pair.keeps);
  const end = pair.side === 'end';
  const span = Math.max(m.gap, m.above) + Math.max(m.inner, 4) + 10;
  const S = Math.max(2, Math.min(8, Math.floor(160 / span))); // drawn S times its size, a whole number
  const M = 22; // room round the corner for its label
  const W = span * S + M;
  const X = (x) => (end ? W - M - x : M + x);
  const Y = (y) => M + y;
  const big = 4 * W;
  // A rounded rect from (x, y), in the part's px, that runs off the drawing on the far sides: only its corner shows.
  const rect = (x, y, r) => <rect x={ end ? X(x * S) - big : X(x * S) } y={ Y(y * S) } width={ big } height={ big } rx={ r * S } />;
  const R = m.outer;
  const r = m.inner;
  const d = Math.SQRT1_2;
  const co = [R, R];
  const ci = [m.gap + r, m.above + r];
  const onArc = (c, rad) => [c[0] - rad * d, c[1] - rad * d];
  const ao = onArc(co, R);
  const ai = onArc(ci, r);
  const dimY = m.above + r + 4;
  const words = `${pair.name}, drawn ${px(S)} times its size: the outer corner ${px(R)}, the gap ${px(m.gap)}${m.above !== m.gap ? ` (${px(m.above)} above)` : ''}, the inner corner ${px(r)}.`;
  return (
    <figure className="cn-pair" data-cn-pair={ pair.id } data-cn-state={ state } data-cn-outer={ m.outer } data-cn-gap={ m.gap } data-cn-above={ m.above } data-cn-inner={ m.inner }>
      <svg className="cn-svg" viewBox={ `0 0 ${W} ${W}` } width={ W } height={ W } role="img" aria-label={ tx(words) }>
        <g className="cn-outer">{ rect(0, 0, R) }</g>
        { (state === 'keeps' || state === 'square') && <g className="cn-rule">{ rect(m.gap, m.above, Math.max(0, rule)) }</g> }
        <g className="cn-inner">{ rect(m.gap, m.above, r) }</g>
        <line className="cn-radius cn-radius-outer" x1={ X(co[0] * S) } y1={ Y(co[1] * S) } x2={ X(ao[0] * S) } y2={ Y(ao[1] * S) } />
        <line className="cn-radius cn-radius-inner" x1={ X(ci[0] * S) } y1={ Y(ci[1] * S) } x2={ X(ai[0] * S) } y2={ Y(ai[1] * S) } />
        <circle className="cn-center cn-center-outer" cx={ X(co[0] * S) } cy={ Y(co[1] * S) } r="3" />
        <circle className="cn-center cn-center-inner" cx={ X(ci[0] * S) } cy={ Y(ci[1] * S) } r="2" />
        <line className="cn-dim" x1={ X(0) } y1={ Y(dimY * S) } x2={ X(m.gap * S) } y2={ Y(dimY * S) } />
        <line className="cn-dim" x1={ X(0) } y1={ Y(dimY * S) - 4 } x2={ X(0) } y2={ Y(dimY * S) + 4 } />
        <line className="cn-dim" x1={ X(m.gap * S) } y1={ Y(dimY * S) - 4 } x2={ X(m.gap * S) } y2={ Y(dimY * S) + 4 } />
        <text className="cn-label cn-label-gap" x={ X((m.gap * S) / 2) } y={ Y(dimY * S) - 5 } textAnchor="middle">{ px(m.gap) }</text>
        <text className="cn-label cn-label-outer" x={ X(ao[0] * S - 6) } y={ Y(ao[1] * S - 6) } textAnchor={ end ? 'start' : 'end' }>{ px(R) }</text>
        <text className="cn-label cn-label-inner" x={ X(ci[0] * S + 6) } y={ Y(ci[1] * S + 14) } textAnchor={ end ? 'end' : 'start' }>{ px(r) }</text>
      </svg>
      <figcaption>
        <div className="cn-pair-name"><strong>{ tx(pair.name) }</strong></div>
        <div className="cn-sum">
          <span className="cn-key cn-key-outer">{ px(R) }</span>{ ' − ' }<span className="cn-key cn-key-gap">{ px(m.gap) }</span>{ ' = ' }{ signed(rule) }
          { state === 'nests' && <T>; its corner is <span className="cn-key cn-key-inner">{ px(r) }</span>{ m.innerRound ? ' (round)' : '' }</T> }
          { state === 'keeps' && <T>; it keeps <span className="cn-key cn-key-inner">{ px(r) }</span></T> }
          { state === 'square' && <T>; it is square</T> }
          { state === 'off' && <>, but its corner is <span className="cn-key cn-key-inner">{ px(r) }</span></> }
        </div>
        { m.above !== m.gap && <div className="cn-aside"><T>{ px(m.gap) } at the { end ? 'end' : 'side' }, { px(m.above) } above</T></div> }
        <div className="cn-note"><T>{ pair.note }</T></div>
        { typeof window !== 'undefined' && <div className="cn-scale"><T>Drawn { S }&times; its size.</T></div> }
      </figcaption>
    </figure>
  );
}

// --- The table ---------------------------------------------------------------------------------------------------------

const sizesOf = (m) => [...new Set(m.corners)];

/** A part's corner: plain on the scale, marked off it (with its kind, or "not listed"). */
function CornerNum({ part, value, mark }) {
  const text = px(value);
  const data = { 'data-cn': `${part}:${value}`, 'data-cn-state': mark.state };
  if (mark.state === 'off') return <span className="ss-off" { ...data }>{ text }<span className="dx-sr-only"> { tx('(off the scale)') }</span></span>;
  if (mark.state === 'unlisted') return <span className="ss-off ss-unlisted" { ...data }>{ text }<span className="ss-unlisted-note"> { tx('not listed') }</span></span>;
  return <span { ...data }>{ text }</span>;
}

/** Where a part's corner stands: on the scale, off it with an entry in Off the Scale, and Why, or off it and unlisted. */
function markOf(p, value, sizes, marks) {
  const key = sizes.length === 1 ? `${p.id}:corners` : `${p.id}:corners@${value}`;
  if (marks[key]) return marks[key];
  return { state: onScale(value, 'corner') ? 'on' : 'unlisted' };
}

function CornersTable({ group, measured, marks }) {
  const rows = group.parts.filter((p) => { const m = measured[p.id]; return m && !m.missing && m.corners.some((c) => c !== 0); });
  return (
    <div className="dx-prose ss-table cn-table">
      <div className="dx-table-scroll" data-label={ tx(group.title) }>
        <table>
          <thead><tr><th scope="col">{ tx('Part') }</th><th scope="col">{ tx('Height') }</th><th scope="col">{ tx('Corners') }</th></tr></thead>
          <tbody>
            { rows.map((p) => {
              const m = measured[p.id];
              const sizes = sizesOf(m);
              const cells = sizes.map((c) => ({ c, mark: markOf(p, c, sizes, marks) }));
              const entries = [...new Set(cells.filter((x) => x.mark.state === 'off').map((x) => x.mark.entry))].map((id) => OFF_SCALE.find((o) => o.id === id));
              const [tl, , , bl] = m.corners;
              return (
                <tr key={ p.id } data-cn-part={ p.id }>
                  <th scope="row">{ tx(p.name) }</th>
                  <td>{ p.height ? px(m.height) : '—' }</td>
                  <td className="cn-corners">
                    { sizes.length === 1
                      ? <CornerNum part={ p.id } value={ tl } mark={ cells[0].mark } />
                      : <T><CornerNum part={ p.id } value={ tl } mark={ markOf(p, tl, sizes, marks) } /> at the top, <CornerNum part={ p.id } value={ bl } mark={ markOf(p, bl, sizes, marks) } /> at the foot</T> }
                    { entries.length > 0 && <span className="cn-why">{ tx(`Off the scale: ${entries.map((o) => KIND[o.kind].toLowerCase()).join('; ')}`) }</span> }
                  </td>
                </tr>
              );
            }) }
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Rows of a small table: a part, its height, its corners (measured). */
function SizeRows({ ids, measured, marks }) {
  return ids.map(([id, name]) => {
    const m = measured[id];
    if (!m || m.missing) return null;
    const p = ALL.find((x) => x.id === id);
    const c = m.corners[0];
    return <tr key={ id } data-cn-size={ id }><th scope="row">{ tx(name) }</th><td>{ px(m.height) }</td><td><CornerNum part={ id } value={ c } mark={ markOf(p, c, sizesOf(m), marks) } /></td></tr>;
  });
}

const SHORT = [['button-mini', 'Button, mini'], ['button-small', 'Button, small'], ['button-medium', 'Button, medium'], ['button-large', 'Button, large'], ['button-extra-large', 'Button, extra large'], ['nav-toggle', 'NavToggle']];
const WIDE = [['text-field-small', 'TextField, small'], ['text-field-medium', 'TextField, medium'], ['text-field-large', 'TextField, large'], ['select', 'Select'], ['menu-item', 'Menu, a row'], ['dropdown-item', 'Dropdown, a row']];

// --- The page ----------------------------------------------------------------------------------------------------------

/** Foundations: how round a corner is, how corners grow with a part and nest in one another; every part's, measured. */
export default function Corners() {
  const server = typeof window === 'undefined';
  const framework = useFramework();
  const [found, setFound] = React.useState(null);
  const onMeasure = React.useCallback((next, by) => setFound({ ...next, by }), []);
  const live = found && found.by === framework ? found : null;
  const measured = live ? live.parts : {};
  const pairs = live ? live.pairs : {};
  const ready = !server && !!live;
  const { marks } = judge(measured);
  const by = FRAMEWORKS.find((f) => f.id === framework).name;

  // A pair as measured (as listed, before it is measured and on the server), and the pairs whose numbers have moved.
  const pairOf = (p) => (pairs[p.id] && !pairs[p.id].missing ? pairs[p.id] : { ...p.listed, above: p.listed.gap, innerRound: false });
  const moved = ready ? PAIRS.filter((p) => { const m = pairs[p.id]; return !m || m.missing || ![p.listed, p.listedPhone].some((l) => l && ['outer', 'gap', 'inner'].every((k) => near(m[k], l[k]))); }) : [];
  const astray = ready ? PAIRS.filter((p) => pairs[p.id] && !pairs[p.id].missing && verdict(pairs[p.id], p.keeps).state === 'off') : [];
  const nesting = PAIRS.filter((p) => verdict(pairOf(p), p.keeps).state === 'nests');
  const keeping = PAIRS.filter((p) => verdict(pairOf(p), p.keeps).state !== 'nests');

  // The corners off the scale today, each with what Spacing and Sizes says about it.
  const offCorners = {};
  Object.entries(marks).forEach(([key, mk]) => {
    if (!/:corners/.test(key) || mk.state !== 'off') return;
    const entry = OFF_SCALE.find((o) => o.id === mk.entry);
    (offCorners[px(mk.value)] = offCorners[px(mk.value)] || new Set()).add(entry);
  });
  const square = ready ? ALL.filter((p) => measured[p.id] && !measured[p.id].missing && measured[p.id].corners.every((c) => c === 0)).map((p) => p.name) : [];
  const spacing = <a href={ href('Foundations', 'Spacing') }>Spacing</a>;
  const sizes = <a href={ href('Foundations', 'Spacing and sizes') }>Spacing and Sizes</a>;

  return (
    <div className="dx-page gd cn" data-cn-ready={ ready ? 'true' : undefined } data-cn-by={ framework }>
      <h1 className="dx-page-title">{ t('Corners') }</h1>
      <p className="dx-lede"><T>
        How round a corner is: one scale, corners that <strong>grow with a part&apos;s size</strong>, and corners
        that{ ' ' }<strong>nest</strong>, the inner one the outer one less the gap between them. Every number here is read from
        the components as this site draws them, so it can&apos;t drift from the CSS.
      </T></p>

      <h2 className="gd-h2"><T>The Scale</T></h2>
      <p className="gd-p"><T>
        A corner is square, { CORNERS.slice(1).join(', ') }, or round: half the part&apos;s height or more, so its ends
        are half circles (Badge, Avatar, a round Button or TextField). The tokens, and what each is for, are in
        the Corners section of { spacing }. Every part&apos;s corners next to its height, padding and gap: { sizes }.
      </T></p>
      { ready && Object.keys(offCorners).length > 0 && (
        <ul className="gd-list cn-off-list">
          { Object.entries(offCorners).sort((a, b) => parseFloat(a[0]) - parseFloat(b[0])).map(([value, entries]) => (
            <li key={ value } data-cn-off={ value }>
              <span className="ss-off">{ value }</span>{ ' ' }
              { Object.keys(KIND).filter((k) => [...entries].some((o) => o.kind === k)).map((k) => `${tx(KIND[k])}: ${[...entries].filter((o) => o.kind === k).map((o) => tx(o.where.replace(/, corners$/, ''))).join('; ')}.`).join(' ') }
            </li>
          )) }
        </ul>
      ) }
      <p className="gd-note"><T>Each reason is in { sizes }, Off the Scale, and Why. Most are the nesting rule below.</T></p>

      <h2 className="gd-h2"><T>Corners Grow with Size</T></h2>
      <p className="gd-p"><T>
        A small, short part steps its corners 2 at a time as it grows; a wide one keeps one calm corner at every
        height.
      </T></p>
      { server ? (
        <p className="gd-note">Measured in a browser, from the components as drawn: the numbers are on this page at design.nurvus.ai.</p>
      ) : (
        <div className="cn-grow">
          <div className="dx-prose ss-table">
            <div className="dx-table-scroll" data-label={ tx('Short and small') }>
              <table>
                <caption><T>Short and small: 2 a step</T></caption>
                <thead><tr><th scope="col">{ tx('Part') }</th><th scope="col">{ tx('Height') }</th><th scope="col">{ tx('Corners') }</th></tr></thead>
                <tbody><SizeRows ids={ SHORT } measured={ measured } marks={ marks } /></tbody>
              </table>
            </div>
          </div>
          <div className="dx-prose ss-table">
            <div className="dx-table-scroll" data-label={ tx('Wide') }>
              <table>
                <caption><T>Wide: one corner at every height</T></caption>
                <thead><tr><th scope="col">{ tx('Part') }</th><th scope="col">{ tx('Height') }</th><th scope="col">{ tx('Corners') }</th></tr></thead>
                <tbody><SizeRows ids={ WIDE } measured={ measured } marks={ marks } /></tbody>
              </table>
            </div>
          </div>
        </div>
      ) }
      <p className="gd-note"><T>
        A Button&apos;s corners are about a third of its height, and stop growing at a medium Button&apos;s. A medium
        Menu (<code>size=&quot;medium&quot;</code>, a medium Button&apos;s height) takes a medium Button&apos;s corners too.
      </T></p>

      <h2 className="gd-h2"><T>Nested Corners</T></h2>
      <p className="gd-p"><T>
        When one rounded part sits in the corner of another, its corner is the outer one less the gap between
        them:{ ' ' }<strong>inner = outer − gap</strong>. The two curves then share one center and run side by side, the gap the
        same all the way round. Give both the same corner and the gap swells at the bend. Both articles in Further
        Reading teach it.
      </T></p>
      { astray.length > 0 && (
        <p className="ss-warn" role="status">Nested the wrong way: { astray.map((p) => `${p.name} (its corner ${px(pairs[p.id].inner)}, the rule ${signed(verdict(pairs[p.id], p.keeps).rule)})`).join('; ') }.</p>
      ) }
      { moved.length > 0 && (
        <p className="ss-warn" role="status">These pairs no longer measure what this page was written for: { moved.map((p) => p.name).join('; ') }. Look at the pictures again, then update their numbers.</p>
      ) }
      <div className="cn-pairs">
        { nesting.map((p) => <PairFigure key={ p.id } pair={ p } m={ pairOf(p) } />) }
      </div>

      <h2 className="gd-h2"><T>When the Gap Is as Big as the Corner</T></h2>
      <p className="gd-p"><T>
        Then the rule gives 0 or less, and a square corner looks wrong among round ones. The outer curve has ended
        before the inner part starts, so there is nothing to run beside: the inner part keeps its own corners, never
        0. The master.dev article covers this case.
      </T></p>
      <div className="cn-pairs">
        { keeping.map((p) => <PairFigure key={ p.id } pair={ p } m={ pairOf(p) } />) }
      </div>

      <h2 className="gd-h2"><T>Every Part&apos;s Corners</T></h2>
      <p className="gd-p"><T>
        Each part with round corners, measured; one off the scale is <span className="ss-off">marked</span>. The
        square ones are listed under the tables.
      </T></p>
      { TABLES.map((g) => (
        <React.Fragment key={ g.id }>
          <h3 className="gd-h3"><T>{ g.title }</T></h3>
          { server
            ? <p className="gd-note">Measured in a browser, from the components as drawn: the numbers are on this page at design.nurvus.ai.</p>
            : <CornersTable group={ g } measured={ measured } marks={ marks } /> }
        </React.Fragment>
      )) }
      { square.length > 0 && <p className="gd-note cn-square">{ tx('Square:') } { square.map((n) => tx(n)).join('; ') }.</p> }

      <h2 className="gd-h2"><T>Further Reading</T></h2>
      <ul className="gd-list cn-reading">
        <li><T>
          <a href="https://webdesign.tutsplus.com/quick-tip-rounded-corners-done-right--webdesign-7127t">Quick Tip: Rounded Corners Done Right</a>,
          Ian Yates, Envato Tuts+, 24 May 2012. Two corners side by side: the outer one is the larger, so its curve flows
          round the inner one, and &ldquo;the difference in the border radius of your two objects should be equal to the
          gap between them.&rdquo; Its example: an outer 4em round an inner 1em, 3em apart.
        </T></li>
        <li><T>
          <a href="https://blog.master.dev/the-classic-border-radius-advice-plus-an-unusual-trick/">The Classic Border Radius Advice, Plus an Unusual Trick</a>,
          Chris Coyier, master.dev, 13 May 2024. The same rule, and where it stops: &ldquo;If your outer is 10px and the
          padding is any more than 10px (highly common), that means the inner is 0 and zero just doesn&rsquo;t feel right
          either.&rdquo; His advice is to tweak the inner one until it looks right. The trick it shows, Adam
          Argyle&apos;s, clips the children inside the padding (<code>overflow: clip</code> with{ ' ' }
          <code>overflow-clip-margin: content-box</code>), so they need no corners of their own. It is not used here:
          the article says it isn&apos;t ready in every browser, and a clip would cut off a focus ring or a popup
          inside.
        </T></li>
      </ul>

      <h2 className="gd-h2"><T>How It Measures</T></h2>
      <p className="gd-p"><T>
        The parts are drawn on this page, unseen, by their components with { server ? 'React or Respawn, as the reader picks' : by }, and
        read once they have laid themselves out, the same way and with the same code as { sizes }; a popup is read
        open. A corner is its radius in px at the browser&apos;s default text size; round is half the part&apos;s short
        side or more. The gap is the space you see between the two parts, measured across from inside the outer
        part&apos;s 1px edge: its padding, as both articles count it (from outside the edge, each gap is 1 more).
        Where the space above differs, a picture says so. The pictures are drawn from those numbers, to scale.
      </T></p>
      <p className="gd-note"><T>
        Each pair also keeps the numbers it had when this page was written: they are what a page without a browser
        shows (the <a href={ href('Guides', 'AI agents') }>MCP</a> guide), and if a pair measures anything else, this
        page says so above the pictures.
      </T></p>
      { !server && <Source framework={ framework } onMeasure={ onMeasure } parts={ ALL } measure={ measure } /> }
    </div>
  );
}
