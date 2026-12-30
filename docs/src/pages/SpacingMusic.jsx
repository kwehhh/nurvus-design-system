import React from 'react';
import { Button, Callout, Checkbox, EmptyState, Panel, SegmentedControl, Tag, Text, TextField, Timeline } from '@nurvus/ui';
import { href } from '../router';
import T, { tx } from '../i18n/T';
// How often each step is used in the components' own styles: written by tools/spacing-use.mjs, never typed.
import spacingUse from './spacingUse.json';
import './SpacingMusic.scss';

// --- The steps as music: the drawings on Foundations › Spacing ---------------------------------------------------
// Real text throughout (the MCP's copy leaves out <svg>). Each drawing is hidden from screen readers; the words beside
// it say what it shows.

const STEP_KINDS = [
  { id: 'full', name: 'Full step', px: 8, n: 8, says: 'The default. Most gaps are a whole number of these: 8, 16, 24, 32, 48, 64.' },
  { id: 'half', name: 'Half step', px: 4, n: 16, says: 'For tight spots: 4 inside one item, and 12, the step between 8 and 16.' },
  { id: 'quarter', name: 'Quarter step', px: 2, n: 32, says: 'One token only, for hairlines, accent bars and nudging an icon into line. Almost never a gap: a SegmentedControl keeps its choices 2 apart, and that is about all.' },
];

/**
 * Full, half and quarter steps on one neck: the same 64px, cut into 8s, 4s and 2s. Drawn four times its size, so the
 * quarter steps can be seen; the px under the neck are the real ones.
 */
export function Fretboard() {
  return (
    <figure className="sm-neck" data-spacing-drawing="steps">
      <div className="sm-neck-strings" aria-hidden="true">
        { STEP_KINDS.map((k) => (
          <div key={ k.id } className="sm-string" data-step-kind={ k.id }>
            <span className="sm-string-name">{ tx(k.name) }<span className="sm-string-px">{ k.px }px</span></span>
            <span className="sm-frets">
              { Array.from({ length: k.n }, (_, i) => <span key={ i } className="sm-fret" style={ { width: `calc(var(--space--${k.px}) * 4)` } } />) }
            </span>
          </div>
        )) }
        <div className="sm-string sm-string-ruler">
          <span className="sm-string-name" />
          <span className="sm-frets sm-ruler">
            { [0, 8, 16, 24, 32, 40, 48, 56, 64].map((n) => <span key={ n } className="sm-tick" style={ { left: `calc(var(--space--8) * ${n / 2})` } }>{ n }</span>) }
          </span>
        </div>
      </div>
      <figcaption>
        <ul className="sm-kinds">
          { STEP_KINDS.map((k) => <li key={ k.id }><T><strong>{ k.name }, { k.px }px.</strong> { k.says }</T></li>) }
        </ul>
        <span className="sm-small"><T>One neck, 64px long, drawn at four times its size. Two quarter steps make a half step; two half steps make a full step.</T></span>
      </figcaption>
    </figure>
  );
}

// The white keys double (an octave doubles a note's frequency); a black key is the step × 1.5 (a fifth is 3:2).
const OCTAVES = [4, 8, 16, 32, 64];
const FIFTHS = [null, 12, 24, 48]; // the black key after each white key: none after 4 (6 is not a step)

/** Octaves and fifths, as a keyboard: each white key is double the one before; each black key sits half way to the next. */
export function Keyboard() {
  return (
    <figure className="sm-keys" data-spacing-drawing="octaves">
      <div className="sm-keys-row" aria-hidden="true">
        { OCTAVES.map((n, i) => (
          <span key={ n } className="sm-key" data-root={ n === 8 ? '' : undefined }>
            <span className="sm-key-bar" style={ { width: `var(--space--${n})` } } />
            <span className="sm-key-num">{ n }</span>
            <span className="sm-key-note">{ n === 8 ? tx('root') : n === 4 ? tx('half') : `× ${n / 8}` }</span>
            { FIFTHS[i] ? (
              <span className="sm-key-black">
                <span className="sm-key-num">{ FIFTHS[i] }</span>
              </span>
            ) : null }
          </span>
        )) }
      </div>
      <figcaption>
        <ul className="sm-kinds">
          <li><T><strong>An octave doubles.</strong> In music, a note an octave up has twice the frequency. Here the white keys double: 4, 8, 16, 32, 64. They are the steps of Spacing by Relationship, where each step out is twice the one before, so a group always reads apart from what is inside it.</T></li>
          <li><T><strong>A fifth is one and a half.</strong> A fifth is a ratio of 3 to 2. The black keys are the white key before them × 1.5: 12, 24, 48. They are the in-between steps, for when doubling is too big a jump.</T></li>
          <li><T><strong>The scale stops at 64.</strong> One more octave is 128, and by then you are sizing a column or a picture, not a gap: that is a width, and widths are not on this scale.</T></li>
        </ul>
      </figcaption>
    </figure>
  );
}

/** The five steps used most in NURVUS's own components: a pentatonic. Counted from the styles, widest bar the most used. */
export function MostPlayed() {
  const steps = Object.entries(spacingUse.steps).map(([n, s]) => ({ n: Number(n), uses: s.uses, parts: s.parts.length }));
  const total = steps.reduce((sum, s) => sum + s.uses, 0);
  const ranked = [...steps].sort((a, b) => b.uses - a.uses);
  const five = ranked.slice(0, 5).map((s) => s.n);
  const top = ranked[0].uses;
  const share = Math.round((ranked.slice(0, 5).reduce((sum, s) => sum + s.uses, 0) / total) * 100);
  return (
    <figure className="sm-played" data-spacing-drawing="most-played" data-five={ [...five].sort((a, b) => a - b).join(' ') }>
      <ol className="sm-played-rows">
        { steps.filter((s) => s.n > 0).map((s) => (
          <li key={ s.n } className="sm-played-row" data-five={ five.includes(s.n) ? '' : undefined }>
            <span className="sm-played-step">{ s.n }</span>
            <span className="sm-played-track" aria-hidden="true"><span className="sm-played-bar" style={ { width: `${(s.uses / top) * 100}%` } } /></span>
            <span className="sm-played-count">{ s.uses } <span className="sm-small">in { s.parts } { s.parts === 1 ? 'part' : 'parts' }</span></span>
          </li>
        )) }
      </ol>
      <figcaption><T>
        A pentatonic scale is five notes that sound right together almost anywhere. Spacing has five too:{' '}
        <strong>{ [...five].sort((a, b) => a - b).join(', ') }</strong> are { share }% of every spacing step written in
        NURVUS&apos;s own component styles (<N v={ total } /> in all, counted from the source on each build). If you are not sure,
        the answer is nearly always one of the five.
      </T></figcaption>
    </figure>
  );
}

// --- Each step, in a real part -----------------------------------------------------------------------------------

/** The last run of words straight inside an element (a Button's label is a bare text node), as a box. */
const wordsBox = (el) => {
  const text = [...el.childNodes].reverse().find((n) => n.nodeType === 3 && n.textContent.trim());
  if (!text) return null;
  const range = document.createRange();
  range.selectNodeContents(text);
  return range.getBoundingClientRect();
};

/**
 * A real NURVUS part with one of its own spaces marked: the hatched band is measured on the part as this page draws
 * it (never typed), between `from` and `until`. `axis`: x or y (the gap between the two), or left / top (from the
 * outer part's inside edge to the inner one's: its padding).
 */
// A number that changes with the source, inside a translated passage: its own element, so the passage's key stays the same when the number moves.
const N = ({ v }) => <>{ v }</>;
function Seen({ step, part, what, from, until, axis, children }) {
  const stage = React.useRef(null);
  const [band, setBand] = React.useState(null);
  React.useLayoutEffect(() => {
    const el = stage.current;
    const measure = () => {
      const a = el.querySelector(from);
      const b = until === ':words' ? a?.parentElement : el.querySelector(until);
      if (!a || !b) { setBand(null); return; }
      const o = el.getBoundingClientRect();
      const ra = a.getBoundingClientRect();
      const rb = until === ':words' ? wordsBox(b) : b.getBoundingClientRect();
      if (!rb) { setBand(null); return; }
      let box;
      if (axis === 'x') box = { left: ra.right, top: Math.min(ra.top, rb.top), width: rb.left - ra.right, height: Math.max(ra.bottom, rb.bottom) - Math.min(ra.top, rb.top) };
      else if (axis === 'y') box = { left: Math.min(ra.left, rb.left), top: ra.bottom, width: Math.max(ra.right, rb.right) - Math.min(ra.left, rb.left), height: rb.top - ra.bottom };
      else if (axis === 'left') box = { left: ra.left + a.clientLeft, top: ra.top + a.clientTop, width: rb.left - ra.left - a.clientLeft, height: a.clientHeight };
      else box = { left: ra.left + a.clientLeft, top: ra.top + a.clientTop, width: a.clientWidth, height: rb.top - ra.top - a.clientTop };
      const px = Math.round((axis === 'x' || axis === 'left' ? box.width : box.height) * 2) / 2;
      setBand({ left: box.left - o.left, top: box.top - o.top, width: box.width, height: box.height, px });
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    document.fonts?.ready.then(measure);
    return () => watch.disconnect();
  }, [from, until, axis]);
  return (
    <figure className="sm-seen" data-seen-step={ step } data-seen-px={ band ? band.px : undefined }>
      <div className="sm-seen-stage" ref={ stage }>
        { children }
        { band ? <span className="sm-seen-band" aria-hidden="true" style={ { left: band.left, top: band.top, width: band.width, height: band.height } } /> : null }
      </div>
      <figcaption>
        <span className="sm-seen-step"><span className="gd-bar" style={ { width: `var(--space--${step})` } } aria-hidden="true" /><strong>{ step }</strong></span>
        <span>{ tx(what) } <span className="sm-small">{ tx('Measured here:') } { band ? `${band.px}px` : '…' }.</span></span>
        <a href={ href('Components', part) }>{ part }</a>
      </figcaption>
    </figure>
  );
}

const WHEN = Date.UTC(2026, 11, 1);

/** One real part for each step, the space marked on it and measured, with a link to that part's page. */
export function StepsSeen() {
  return (
    <div className="sm-seen-grid" data-spacing-drawing="seen">
      <Seen step={ 2 } part="SegmentedControl" what="Between the choices in the track." from=".segmented-control-option:nth-child(1)" until=".segmented-control-option:nth-child(2)" axis="x">
        <SegmentedControl label="Group by" options={ [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }] } />
      </Seen>
      <Seen step={ 4 } part="Checkbox" what="A label and the hint under it: one item." from=".checkbox-label" until=".checkbox-hint" axis="y">
        <Checkbox label="Email me a copy" hint="Sent to the address on your account." defaultChecked />
      </Seen>
      <Seen step={ 4 } part="TextField" what="A label and its field: one item." from=".text-field-label" until=".text-field-box" axis="y">
        <TextField label="Run name" defaultValue="Monument sign" />
      </Seen>
      <Seen step={ 8 } part="Button" what="A button's icon to its label." from=".button .icon" until=":words" axis="x">
        <Button icon="download" type="secondary">Download</Button>
      </Seen>
      <Seen step={ 8 } part="Checkbox" what="The box to its words." from=".checkbox-box" until=".checkbox-text" axis="x">
        <Checkbox label="Share with the customer" />
      </Seen>
      <Seen step={ 12 } part="Callout" what="The icon to the words beside it." from=".callout > .icon" until=".callout-body" axis="x">
        <Callout tone="info">Drafts are kept for 14 days.</Callout>
      </Seen>
      <Seen step={ 16 } part="Panel" what="A card's padding, the same on all four sides." from=".panel-body" until=".panel-title" axis="left">
        <Panel title="Storage"><Text tone="muted">2.4 GB of 10 GB used</Text></Panel>
      </Seen>
      <Seen step={ 24 } part="Timeline" what="From the rail's edge to each entry." from=".timeline" until=".timeline-date" axis="left">
        <Timeline now={ WHEN + 172800000 } entries={ [{ date: WHEN, title: 'Export to PDF' }, { date: WHEN, title: 'Links can expire' }] } />
      </Seen>
      <Seen step={ 32 } part="EmptyState" what="The room round an empty page's words." from=".empty-state" until=".empty-state-title" axis="top">
        <EmptyState title="No runs yet." />
      </Seen>
    </div>
  );
}

// --- Gestalt: why space groups things ----------------------------------------------------------------------------

const dots = (n) => Array.from({ length: n }, (_, i) => <span key={ i } className="sm-dot" />);

/** Three laws of grouping, drawn, each with what it means for spacing here. */
export function Gestalt() {
  return (
    <div className="sm-laws" data-spacing-drawing="gestalt">
      <figure className="sm-law" data-law="proximity">
        <div className="sm-law-stage" aria-hidden="true">
          <span className="sm-cluster">{ dots(6) }</span>
          <span className="sm-cluster">{ dots(6) }</span>
        </div>
        <figcaption>
          <strong><T>Proximity</T></strong>
          <span><T>Twelve dots, read as two groups: only the space says so. Things 8 apart are a group; 16 between groups keeps them apart.</T></span>
        </figcaption>
      </figure>
      <figure className="sm-law" data-law="similarity">
        <div className="sm-law-stage" aria-hidden="true">
          <span className="sm-rows">
            { [0, 1, 2, 3].map((r) => <span key={ r } className="sm-row" data-kind={ r % 2 ? 'round' : 'square' }>{ dots(4) }</span>) }
          </span>
        </div>
        <figcaption>
          <strong><T>Similarity</T></strong>
          <span><T>The same space all round, yet it reads as rows: things that look alike group. So parts with the same job get the same size and the same space, every time.</T></span>
        </figcaption>
      </figure>
      <figure className="sm-law" data-law="closure">
        <div className="sm-law-stage" aria-hidden="true">
          <span className="sm-closure"><span /><span /><span /><span /></span>
        </div>
        <figcaption>
          <strong><T>Closure</T></strong>
          <span><T>Four corners, read as one box: the eye closes the gaps. Equal padding on all four sides does the same, so a group can read as a card with no border at all.</T></span>
        </figcaption>
      </figure>
    </div>
  );
}

// --- The tiers, drawn right and wrong ----------------------------------------------------------------------------

/** A space down, at its true size and hatched, its number beside it. */
const Down = ({ n }) => <span className="sm-down" data-gap={ n } style={ { height: `var(--space--${n})` } }><span className="gd-rule-num">{ n }</span></span>;

/** Two fields in a form: `inside` between a label and its field, `between` from one field to the next label. */
export function FormGaps({ inside, between }) {
  const field = (label, value) => (
    <>
      <span className="sm-form-label">{ label }</span>
      <Down n={ inside } />
      <span className="gd-tier-field"><span>{ value }</span></span>
    </>
  );
  return (
    <div className="sm-form">
      { field('Run name', 'Monument sign') }
      <Down n={ between } />
      { field('Address', '400 Park Ave') }
    </div>
  );
}

/** A title, the line under it, then a tag: `inside` between the title and its line, `after` before what follows. */
export function TitleGaps({ inside, after }) {
  return (
    <div className="sm-form">
      <strong className="sm-title">Monument sign</strong>
      <Down n={ inside } />
      <span className="sm-sub">400 Park Ave · due Friday</span>
      <Down n={ after } />
      <span><Tag tone="success">Ready</Tag></span>
    </div>
  );
}
