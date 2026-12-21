import React from 'react';
import { Button, Panel, SegmentedControl, Slider, Tag, Text } from '@nurvus/ui';
import './SpacingSandbox.scss';

// The Spacing Sandbox (21 Dec 2026). John, of the spacing test card made for his own site (sliders that snap to the
// steps, "today" marks, Show px, a first-screen line): "this is really cool can we add a demo like this on nurvus
// somewhere for spacing for testing sandbox versions". Earlier the same day: "Like if there was a slider to play with
// spacing steps.. to try manually how each section will fit or groups of sections, that will help a lot".
//
// - A sample page of NURVUS parts (a hero, two sections, a row of cards, a card with two buttons, a footer), drawn at a
//   phone's width or a desk's, scaled down to fit when it is wider than the room here. Every gap is a real --space--N.
// - One NURVUS Slider per gap. Slider moves in even steps, and the steps are not even (0 4 8 … 48 64), so each slider
//   moves along their places (0 to 8, one a step: an arrow key moves one step) and says the px (aria-valuetext). The
//   steps under the track are drawn here: Slider has no marks of its own.
// - A slider left at its default follows NURVUS for the width shown (hero top 64 on a desk, 24 on a phone). Moved, the
//   pick is for every width.
// - No browser storage: the picks are in the address (?hero=48&width=393…), so a reload or a shared link keeps them.
// - Show px labels every space the sliders set, measured on the sample as drawn (in px at its real size, so the same
//   number at any scale). The first-screen line is where a first screen of that width ends.

export const STEPS = [0, 4, 8, 12, 16, 24, 32, 48, 64];

/** The widths the sample is drawn at, and the first screen of each (the window as the page opens). */
export const WIDTHS = {
  320: { w: 320, h: 568, name: '320', phone: true, screen: 'the smallest iPhone, 568 tall' },
  393: { w: 393, h: 659, name: '393', phone: true, screen: 'an iPhone in Safari, 659 tall with its bars' },
  desk: { w: 1440, h: 900, name: 'Desk', phone: false, screen: 'a 1440 by 900 window' },
};

/** One slider per gap; def: NURVUS's own step, by width where it differs (Spacing: the Scale, Big Type, the rules). */
export const KNOBS = [
  { k: 'hero', label: 'Hero top', def: { desk: 64, phone: 24 }, hint: 'Above the headline. NURVUS: 64 on a desk, the hero\'s whitespace; 24 on a phone.' },
  { k: 'sections', label: 'Between sections', def: { desk: 32, phone: 24 }, hint: 'Between the hero, each section and the footer. NURVUS: 32 on a desk, 24 on a phone.' },
  { k: 'inside', label: 'Inside a section', def: 16, hint: 'From a section\'s heading to what it holds. NURVUS: 16, same section.' },
  { k: 'cards', label: 'Between cards', def: 16, hint: 'Between the cards in a row, and between rows. NURVUS: 16, the gap between groups.' },
  { k: 'pad', label: 'Card padding', def: 16, hint: 'Inside every card, all four sides. NURVUS: 16.' },
  { k: 'buttons', label: 'Between buttons', def: 8, hint: 'Between two buttons side by side. NURVUS: 8, same group.' },
  { k: 'sides', label: 'Page sides on a phone', def: 16, phoneOnly: true, hint: 'From the screen\'s edge to everything on it, at 320 and 393. NURVUS: 16. On a desk the frame is 32.' },
];
const KEY = Object.fromEntries(KNOBS.map((n) => [n.k, n]));

/** Starting points, each made of steps only. Default: every slider at NURVUS's own step. */
export const PRESETS = [
  { id: 'dense', name: 'Dense', v: { hero: 32, sections: 24, inside: 12, cards: 12, pad: 12, buttons: 8, sides: 12 }, says: 'hero top 32, sections 24 apart, 12 inside a section, between cards and in a card, buttons 8 apart, page sides 12.' },
  { id: 'default', name: 'Default', v: {}, says: 'NURVUS\'s own step for each gap: hero top 64 (24 on a phone), sections 32 apart (24 on a phone), 16 inside a section, between cards and in a card, buttons 8 apart, page sides 16 on a phone.' },
  { id: 'airy', name: 'Airy', v: { hero: 64, sections: 48, inside: 24, cards: 24, pad: 24, buttons: 12, sides: 24 }, says: 'hero top 64, sections 48 apart, 24 inside a section, between cards and in a card, buttons 12 apart, page sides 24.' },
];

const DESK_FRAME = 32; // the second rule: a page's frame on a desk
const FLAGS = ['px', 'first', 'fold'];
const PARAMS = [...KNOBS.map((n) => n.k), 'width', ...FLAGS];

const defOf = (k, phone) => { const d = KEY[k].def; return typeof d === 'number' ? d : d[phone ? 'phone' : 'desk']; };
const onScale = (v) => STEPS.includes(v);
const rd = Math.round;
const fmt = (n) => rd(n).toLocaleString('en-US');

/** The picks in the address, read once (none on the server, where the MCP reads this page). */
function fromAddress() {
  const out = { v: {}, width: '393', px: false, first: false, fold: false, any: false };
  if (typeof window === 'undefined' || !window.location) return out;
  const q = new URLSearchParams(window.location.search);
  for (const n of KNOBS) {
    const s = q.get(n.k);
    if (s !== null && s !== '' && onScale(Number(s))) { out.v[n.k] = Number(s); out.any = true; }
  }
  if (WIDTHS[q.get('width')]) { out.width = q.get('width'); out.any = true; }
  for (const f of FLAGS) if (q.get(f) === '1') { out[f] = true; out.any = true; }
  return out;
}

function toAddress(state) {
  const q = new URLSearchParams(window.location.search);
  PARAMS.forEach((p) => q.delete(p));
  for (const n of KNOBS) if (state.v[n.k] != null) q.set(n.k, state.v[n.k]);
  if (state.width !== '393') q.set('width', state.width);
  for (const f of FLAGS) if (state[f]) q.set(f, '1');
  const s = q.toString();
  window.history.replaceState(window.history.state, '', `${window.location.pathname}${s ? `?${s}` : ''}${window.location.hash}`);
}

/** Bands for Show px, in the sample's own px (unscaled): { x, y, w, h, t } where t is the label, or null. */
function measure(root) {
  const r0 = root.getBoundingClientRect();
  const s = r0.width / root.offsetWidth || 1;
  const box = (el) => {
    const r = el.getBoundingClientRect();
    return { l: (r.left - r0.left) / s, t: (r.top - r0.top) / s, r: (r.right - r0.left) / s, b: (r.bottom - r0.top) / s, w: r.width / s, h: r.height / s };
  };
  const $ = (sel) => root.querySelector(sel);
  const $$ = (sel) => [...root.querySelectorAll(sel)];
  const bands = [];
  const facts = { gaps: {} };
  const note = (k, n) => { (facts.gaps[k] = facts.gaps[k] || []).push(rd(n)); };
  const inner = box($('.sb-page-inner'));
  // Hero top: the page's top to the headline.
  const head = box($('[data-sb="headline"]'));
  bands.push({ k: 'hero', x: inner.l, y: 0, w: inner.w, h: head.t, t: `hero top ${rd(head.t)}` });
  note('hero', head.t);
  // Between sections: a block's last part to the next block's first.
  const blocks = $$('[data-sb-block]');
  for (let i = 1; i < blocks.length; i++) {
    const a = box(blocks[i - 1]).b, b = box(blocks[i]).t;
    bands.push({ k: 'sections', x: inner.l, y: a, w: inner.w, h: b - a, t: `sections ${rd(b - a)}` });
    note('sections', b - a);
  }
  // Inside a section: its heading to what it holds.
  for (const sec of $$('[data-sb-section]')) {
    const h = box(sec.querySelector('[data-sb="heading"]')), c = box(sec.querySelector('[data-sb="content"]'));
    bands.push({ k: 'inside', x: c.l, y: h.b, w: c.w, h: c.t - h.b, t: rd(c.t - h.b) });
    note('inside', c.t - h.b);
  }
  // Between cards: side by side, and row to row.
  const cards = $$('[data-sb="cards"] > *').map(box);
  for (let i = 1; i < cards.length; i++) {
    const a = cards[i - 1], b = cards[i];
    if (b.t < a.b - 1) bands.push({ k: 'cards', x: a.r, y: Math.max(a.t, b.t), w: b.l - a.r, h: Math.min(a.b, b.b) - Math.max(a.t, b.t), t: rd(b.l - a.r) }), note('cards', b.l - a.r);
    else bands.push({ k: 'cards', x: b.l, y: a.b, w: b.w, h: b.t - a.b, t: rd(b.t - a.b) }), note('cards', b.t - a.b);
  }
  // Card padding: every card's four sides (the slider sets all four); the number on the top of the first card of each
  // group, a quarter of the way in, so it is not read as the gap above it.
  $$('[data-sb-card]').forEach((card) => {
    const body = card.querySelector('.panel-body'), r = box(body), cs = getComputedStyle(body);
    const [pt, pr, pb, pl] = ['Top', 'Right', 'Bottom', 'Left'].map((side) => parseFloat(cs[`padding${side}`]) || 0);
    const label = card.dataset.sbCard === 'first';
    bands.push({ k: 'pad', x: r.l, y: r.t, w: r.w, h: pt, t: null });
    if (label) bands.push({ k: 'pad', lab: true, x: r.l + r.w / 4, y: r.t + pt / 2, t: rd(pt) });
    bands.push({ k: 'pad', x: r.l, y: r.t + pt, w: pl, h: r.h - pt - pb, t: null });
    bands.push({ k: 'pad', x: r.r - pr, y: r.t + pt, w: pr, h: r.h - pt - pb, t: null });
    bands.push({ k: 'pad', x: r.l, y: r.b - pb, w: r.w, h: pb, t: null });
    [pt, pr, pb, pl].forEach((p) => note('pad', p));
  });
  // Between buttons: side by side, or one under the other where they wrap.
  for (const row of $$('[data-sb="buttons"]')) {
    const items = [...row.children].map(box);
    for (let i = 1; i < items.length; i++) {
      const a = items[i - 1], b = items[i];
      if (Math.abs(a.t - b.t) < 2) bands.push({ k: 'buttons', x: a.r, y: a.t, w: b.l - a.r, h: a.h, t: rd(b.l - a.r) }), note('buttons', b.l - a.r);
      else bands.push({ k: 'buttons', x: b.l, y: a.b, w: b.w, h: b.t - a.b, t: rd(b.t - a.b) }), note('buttons', b.t - a.b);
    }
  }
  // Page sides: the frame, at a phone's width (on a desk it is 32 and the page is centred, so it is not drawn).
  const page = $('.sb-page'), ps = getComputedStyle(page), side = parseFloat(ps.paddingLeft) || 0;
  facts.side = rd(side);
  if (page.dataset.phone === 'true') {
    const H = root.offsetHeight;
    const bottom = parseFloat(ps.paddingBottom) || 0;
    bands.push({ k: 'sides', x: 0, y: 0, w: side, h: H, t: null }, { k: 'sides', x: root.offsetWidth - side, y: 0, w: side, h: H, t: null });
    bands.push({ k: 'sides', x: side, y: H - bottom, w: root.offsetWidth - 2 * side, h: bottom, t: null });
    // Its number in the frame's bottom corner, where it covers no words.
    bands.push({ k: 'sides', lab: true, x: side / 2, y: H - bottom / 2, t: rd(side) });
    note('sides', side);
  }
  // Where each part starts, for the words under the sample.
  facts.height = root.offsetHeight;
  facts.parts = $$('[data-sb-section]').map((sec) => ({ name: sec.dataset.sbSection, top: box(sec).t }));
  return { bands, facts };
}

/** A sample page of NURVUS parts. Its spaces come in as CSS variables, each a --space--N. */
function SamplePage({ phone }) {
  return (
    <div className="sb-page" data-phone={ phone ? 'true' : 'false' }>
      <div className="sb-page-inner">
        <div className="sb-hero" data-sb-block="hero">
          <Text as="p" variant="display" weight="bold" data-sb="headline">Every Job, One Place</Text>
          <Text as="p" tone="muted" className="sb-hero-line">Photos, approvals and notes for every job, on a phone or a desk.</Text>
          <div className="sb-buttons" data-sb="buttons">
            <Button>Get Started</Button>
            <Button type="secondary">See Plans</Button>
          </div>
        </div>
        <div className="sb-section" data-sb-block="features" data-sb-section="What It Does">
          <Text as="p" variant="title" weight="semibold" data-sb="heading">What It Does</Text>
          <div className="sb-cards" data-sb="content">
            <div className="sb-cards-row" data-sb="cards">
              <Panel title="Photos" data-sb-card="first"><Text as="p" tone="muted">Every shot in order, with its place and time.</Text></Panel>
              <Panel title="Approvals" data-sb-card=""><Text as="p" tone="muted">One link to approve. Nothing to install.</Text></Panel>
              <Panel title="Notes" data-sb-card=""><Text as="p" tone="muted">What changed, and who said so.</Text></Panel>
            </div>
          </div>
        </div>
        <div className="sb-section" data-sb-block="plans" data-sb-section="Plans">
          <Text as="p" variant="title" weight="semibold" data-sb="heading">Plans</Text>
          <div data-sb="content">
            <Panel title="Team" className="sb-plan" data-sb-card="first">
              <Text as="p" tone="muted">$12 a person a month, for up to 20 people.</Text>
              <div className="sb-buttons sb-plan-buttons" data-sb="buttons">
                <Button size="small">Start Free</Button>
                <Button size="small" type="secondary">Compare Plans</Button>
              </div>
            </Panel>
          </div>
        </div>
        <div className="sb-footer" data-sb-block="footer">
          <Text as="p" variant="caption" tone="muted">© 2026 Sample Co. · Privacy · Terms</Text>
        </div>
      </div>
    </div>
  );
}

/** The steps under a slider's track, at the thumb's places; its default marked. Drawn only: the slider says its px. */
function Steps({ def }) {
  return (
    <div className="sb-steps" aria-hidden="true">
      { STEPS.map((s, i) => (
        <span key={ s } style={ { left: `calc(8px + (100% - 16px) * ${i / 8})` } } data-default={ s === def ? 'true' : undefined }>{ s }</span>
      )) }
    </div>
  );
}

/**
 * The Spacing Sandbox: a sample page and a card of sliders to space it, each snapping to the steps.
 */
export default function SpacingSandbox() {
  const client = typeof window !== 'undefined';
  const [state, setState] = React.useState(fromAddress);
  const [touched, setTouched] = React.useState(false);
  const [room, setRoom] = React.useState(0);
  const [drawn, setDrawn] = React.useState({ bands: [], facts: null });
  const [copied, setCopied] = React.useState(null);
  const figure = React.useRef(null);
  const viewport = React.useRef(null);
  const sample = React.useRef(null);
  const picked = React.useRef(null);

  const W = WIDTHS[state.width];
  const phone = W.phone;
  const value = (k) => (state.v[k] != null ? state.v[k] : defOf(k, phone));
  const scale = room ? Math.min(1, (room - 2) / W.w) : 1; // 2: the screen's border
  const preset = PRESETS.find((p) => KNOBS.every((n) => (p.v[n.k] != null ? p.v[n.k] : defOf(n.k, phone)) === value(n.k)));

  const change = (next) => { setTouched(true); setCopied(null); setState((was) => ({ ...was, ...next(was) })); };
  const pick = (k, v) => change((was) => ({ v: { ...was.v, [k]: v } }));

  // The address follows the picks, once something is changed; leaving the page takes them out of it again.
  React.useEffect(() => { if (touched) toAddress(state); }, [state, touched]);
  React.useEffect(() => () => {
    const q = new URLSearchParams(window.location.search);
    if (!PARAMS.some((p) => q.has(p))) return;
    PARAMS.forEach((p) => q.delete(p));
    const s = q.toString();
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${s ? `?${s}` : ''}${window.location.hash}`);
  }, []);
  // Opened from an address with picks in it: the sandbox comes into view.
  React.useEffect(() => {
    if (!state.any || !figure.current) return undefined;
    const t = setTimeout(() => figure.current && figure.current.scrollIntoView({ block: 'start' }), 300);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // The room the sample has: it is drawn at its real width, scaled down to fit when that is wider.
  React.useLayoutEffect(() => {
    const el = viewport.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => setRoom(el.clientWidth));
    ro.observe(el);
    setRoom(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  // Measure what is drawn, after every change and when the fonts arrive.
  const redraw = React.useCallback(() => { if (sample.current) setDrawn(measure(sample.current)); }, []);
  React.useLayoutEffect(() => { redraw(); }, [state, scale, redraw]);
  React.useEffect(() => {
    if (!sample.current || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => redraw());
    ro.observe(sample.current);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(redraw);
    return () => ro.disconnect();
  }, [redraw]);

  const vars = {};
  for (const n of KNOBS) if (n.k !== 'sides') vars[`--sb-${n.k}`] = `var(--space--${value(n.k)})`;
  vars['--sb-sides'] = `var(--space--${phone ? value('sides') : DESK_FRAME})`;

  const picksText = () => {
    const lines = KNOBS.map((n) => {
      const own = state.v[n.k];
      if (n.k === 'sides') return `${n.label}: --space--${own != null ? own : defOf('sides', true)}${own == null ? ' (the default)' : ''}; on a desk, --space--${DESK_FRAME}`;
      if (own != null) return `${n.label}: --space--${own}`;
      const d = KEY[n.k].def;
      return typeof d === 'number' ? `${n.label}: --space--${d} (the default)` : `${n.label}: --space--${d.desk} on a desk, --space--${d.phone} on a phone (the default)`;
    });
    return ['Spacing picks (NURVUS steps)', ...lines, `Shown at: ${W.name === 'Desk' ? 'a desk, 1440' : W.name}`, `Link: ${window.location.href}`].join('\n');
  };
  const copy = async () => {
    toAddress(state);
    const text = picksText();
    let ok = false;
    try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); ok = true; } } catch (e) { ok = false; }
    setCopied({ text, ok });
  };

  // Where the page can't copy on its own (plain http, no permission), the text comes up selected, ready to copy.
  React.useEffect(() => {
    if (copied && !copied.ok && picked.current && window.getSelection) window.getSelection().selectAllChildren(picked.current);
  }, [copied]);

  const f = drawn.facts;
  const firstH = W.h;
  const inFirst = ['the hero', ...(f ? f.parts.filter((p) => p.top < firstH).map((p) => p.name) : [])];
  const nextPart = f ? f.parts.find((p) => p.top >= firstH) : null;
  const and = (list) => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`);
  let after = 'The whole page fits.';
  if (nextPart) after = `${nextPart.name} starts ${fmt(nextPart.top - firstH)} below it.`;
  else if (f && f.height > firstH) after = `The page runs ${fmt(f.height - firstH)} past it.`;

  return (
    <figure className="sb" ref={ figure } data-width={ state.width } data-folded={ state.fold ? 'true' : undefined }>
      <div className="sb-grid">
      <div className="sb-stage-col">
        <div className="sb-viewport" ref={ viewport }>
          <div className="sb-screen" style={ { width: `${W.w * scale}px`, height: f ? `${f.height * scale}px` : undefined } }>
            { client ? (
              <div className="sb-sample" ref={ sample } inert="" aria-hidden="true" style={ { ...vars, width: `${W.w}px`, transform: scale < 1 ? `scale(${scale})` : undefined } }>
                <SamplePage phone={ phone } />
              </div>
            ) : null }
            { client ? (
              <div className="sb-overlay" aria-hidden="true">
                { state.px ? drawn.bands.map((b, i) => (
                  <React.Fragment key={ i }>
                    { b.lab ? null : <span className="sb-band" data-k={ b.k } style={ { left: b.x * scale, top: b.y * scale, width: Math.max(0, b.w * scale), height: Math.max(0, b.h * scale) } } /> }
                    { b.t == null ? null : (
                      <span className="sb-label" data-k={ b.k } style={ { left: Math.min(Math.max((b.lab ? b.x : b.x + b.w / 2) * scale, 20), W.w * scale - 20), top: (b.lab ? b.y : b.y + b.h / 2) * scale } }>{ b.t }</span>
                    ) }
                  </React.Fragment>
                )) : null }
                { state.first && f && firstH < f.height ? (
                  <div className="sb-first" style={ { top: firstH * scale } }>
                    <span>First screen ends: { firstH }</span>
                  </div>
                ) : null }
              </div>
            ) : null }
          </div>
        </div>
        <div className="sb-read">
          { f ? (
            <>
              <p>
                <strong>Page:</strong> { fmt(f.height) } tall at { W.w } wide, { (f.height / firstH).toFixed(1) } first screens
                ({ W.screen }).{ scale < 1 ? ` Shown at ${rd(scale * 100)}% to fit; every number is its real px.` : '' }
              </p>
              <p>
                <strong>In the first screen:</strong> { and(inFirst) }. { after }
              </p>
            </>
          ) : (
            <p>A sample page of NURVUS parts: a hero, two sections, a row of cards, a card with two buttons, a footer.</p>
          ) }
        </div>
      </div>

      <div className="sb-controls">
        <Panel
          title="Spacing"
          titleLevel={ 3 }
          padding="medium"
          actions={ (
            <Button size="mini" type="ghost" aria-expanded={ !state.fold } onClick={ () => change((was) => ({ fold: !was.fold })) }>
              { state.fold ? 'Open' : 'Fold' }
            </Button>
          ) }
        >
          <div className="sb-controls-body" hidden={ state.fold }>
            <div className="sb-group">
              <p className="sb-h">Start from</p>
              <SegmentedControl
                size="small"
                label="Start from"
                options={ PRESETS.map((p) => ({ value: p.id, label: p.name })) }
                value={ preset ? preset.id : 'custom' }
                onChange={ (id) => change(() => ({ v: { ...PRESETS.find((p) => p.id === id).v } })) }
              />
              <p className="sb-says">{ preset ? <><strong>{ preset.name }:</strong> { preset.says }</> : <><strong>Your own mix.</strong> Copy My Picks gives it as text.</> }</p>
            </div>
            <div className="sb-group">
              <p className="sb-h">Width</p>
              <SegmentedControl
                size="small"
                label="Width"
                options={ Object.entries(WIDTHS).map(([id, w]) => ({ value: id, label: w.name })) }
                value={ state.width }
                onChange={ (id) => change(() => ({ width: id })) }
              />
              <p className="sb-says">The first screen at { W.phone ? W.w : 'a desk' }: { W.screen }.</p>
            </div>
            <div className="sb-tools">
              <Button size="small" type={ state.px ? 'primary' : 'secondary' } aria-pressed={ state.px } onClick={ () => change((was) => ({ px: !was.px })) }>Show px</Button>{ ' ' }
              <Button size="small" type={ state.first ? 'primary' : 'secondary' } aria-pressed={ state.first } onClick={ () => change((was) => ({ first: !was.first })) }>First Screen</Button>{ ' ' }
              <Button size="small" type="secondary" onClick={ copy }>Copy My Picks</Button>
            </div>
            { copied ? (
              <div className="sb-copied">
                <p role="status">{ copied.ok ? 'Copied. The address holds your picks too.' : 'This page can\'t copy on its own here: the text below is selected, ready to copy. The address holds your picks too.' }</p>
                <pre ref={ picked } tabIndex={ 0 } aria-label="Your picks">{ copied.text }</pre>
              </div>
            ) : null }
            { KNOBS.map((n) => {
              const v = value(n.k);
              const d = defOf(n.k, n.phoneOnly ? true : phone);
              const atDefault = state.v[n.k] == null;
              return (
                <div className="sb-knob" key={ n.k } data-k={ n.k }>
                  <div className="sb-knob-head">
                    <span className="sb-name">{ n.label }</span>{ ' ' }
                    <span className="sb-value"><strong>{ v }</strong> px</span>{ ' ' }
                    { atDefault ? <Tag>Default</Tag> : (
                      <Button size="mini" type="outline" aria-label={ `${n.label}: back to the default, ${d}` } onClick={ () => pick(n.k, null) }>Default { d }</Button>
                    ) }
                  </div>
                  <Slider
                    label={ n.label }
                    hideLabel
                    min={ 0 }
                    max={ STEPS.length - 1 }
                    step={ 1 }
                    value={ STEPS.indexOf(v) }
                    format={ (i) => `${STEPS[i]} px${STEPS[i] === d && atDefault ? ', the default' : ''}` }
                    onChange={ (i) => pick(n.k, STEPS[i]) }
                  />
                  { client ? <Steps def={ d } /> : null }
                  <p className="sb-hint">{ n.hint }{ n.phoneOnly && !phone ? ' Pick 320 or 393 to see it.' : '' }</p>
                </div>
              );
            }) }
            <p className="sb-foot">Steps: { STEPS.join(', ') }. 64 is for hero and page-level space; nothing goes above it.</p>
          </div>
        </Panel>
      </div>
      </div>
    </figure>
  );
}
