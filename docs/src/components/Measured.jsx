import React from 'react';
import './Measured.scss';

/* eslint-disable react/no-array-index-key -- the marks are redrawn whole at each measure */

// John, 15 Dec 2026, of FieldRun's Add Approver sheet drawn measured (image 97): "this is perfect.. can you document
// this on NURVUS, you had pages showing the dimensions, was very helpful"; of "On this page" measured (image 104):
// "I want to document or keep track of current spacing and sizes... the patterns should be predictable".
//
// A component drawn as it renders, with its measures over it in the look of those sheets: red I-beams with the space
// between two parts, dashed red boxes around the parts, purple brackets in the margin with each part's size, green
// insets at the sides. Every number is read from the page (getBoundingClientRect, getComputedStyle) after the
// component has laid itself out, never typed, so it can't drift from the CSS: change Sheet.scss and the drawing
// changes with it. Docs only; nothing of it ships in @nurvus/ui.

/** A measure as words: whole px as they are, anything else to one place (7.999 → 8, 0.5 → 0.5). */
export const px = (n) => { const r = Math.round(n * 10) / 10; return Number.isInteger(r) ? String(r) : r.toFixed(1); };

/** The label's room, roughly: 12px semibold digits and letters. */
const wide = (text) => 7.2 * String(text).length + 8;
// A label's height: 16, or 14 where the drawing is shrunk (its numbers at 11px).
const TALL = 16;
const TALL_SMALL = 14;
// Room under the drawing for numbers drawn below its last part.
const UNDER = 26;

/**
 * Pushes labels in one column apart so none covers another (a space of 8 over one of 16 at a small scale): sorted top
 * to bottom, each at least TALL under the one before it in its column. Returns the label's top for each.
 */
function spread(labels, tall) {
  const out = new Map();
  const columns = new Map();
  labels.forEach((l) => { const key = Math.round(l.x / 24); if (!columns.has(key)) columns.set(key, []); columns.get(key).push(l); });
  columns.forEach((list) => {
    let floor = -Infinity;
    list.sort((a, b) => a.y - b.y).forEach((l) => { const top = Math.max(l.y - tall / 2, floor); out.set(l, top); floor = top + tall; });
  });
  return out;
}

/**
 * Draws what `measure(source, box)` finds in `children`, at `scale` (smaller where the page is narrow, never
 * under `minScale`: past that the figure scrolls sideways in its box; the numbers stay the component's own px). Drawn
 * smaller than 0.95, the sizes in the margin give their number alone (a size mark's `short`; the table names the
 * parts) and the margin is `narrowGutter`, so on a phone the drawing and its labels fit and none is cut off.
 * `children` render live at their own size, unseen (`source`), and that is what is measured; the picture is a copy of
 * them, scaled. Scaling the live component itself would fool one that measures itself
 * (Anchor draws its rail from its rows' getBoundingClientRect, and a scale on a parent doubles them). `box(el)` is
 * an element's box in the source, in px: { left, top, right, bottom, width, height }. `measure` returns
 * { marks, rows }:
 *
 * - marks, drawn over it: `part` { box } a dashed box; `space` { x, y1, y2, label? } a red I-beam (its label the
 *   distance unless given; `at` instead of x puts it in the margin at the right, that far in); `inset` { y, x1, x2,
 *   label?, below? } a green one across, its number above it (or below); `size` { y1, y2, from, label, at? } a purple
 *   bracket in the margin (`at`: how far into it; `short`: its label drawn small), dotted back to x `from`; `bar` { box } a blue ring; `level`
 *   { x1, x2, y } a blue dashed line, two things level with each other; `corner` { box, r, label? } a blue arc on the box's
 *   top-right corner, its radius above it.
 * - rows, the same numbers in a table under it: { part, value, from }.
 */
export default function Measured({ label, width, scale = 1, minScale = 0.7, gutter = 120, narrowGutter = gutter, measure, children }) {
  const frame = React.useRef(null);
  const source = React.useRef(null);
  const stage = React.useRef(null);
  const [fit, setFit] = React.useState(scale);
  const [height, setHeight] = React.useState(0);
  const [found, setFound] = React.useState({ marks: [], rows: [] });

  React.useEffect(() => {
    const src = source.current;
    const st = stage.current;
    const fr = frame.current;
    // A drawing: nothing in it takes focus or a click (and screen readers get the table under it instead).
    [src, st].forEach((el) => { el.inert = true; el.setAttribute('inert', ''); });
    let raf = 0;
    const run = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const cs = getComputedStyle(fr);
        const room = fr.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        // Full size labels where it fits at 0.95 or more; under that, the short ones in the narrower margin.
        const roomy = Math.min(scale, (room - gutter) / width);
        // Never under minScale, roomy or not (Menu's row stays at 2×: smaller, its numbers cover each other).
        const k = Math.max(minScale, roomy >= 0.95 ? roomy : Math.min(0.94, scale, (room - narrowGutter) / width));
        setFit((was) => (Math.abs(was - k) > 0.001 ? k : was));
        setHeight(src.offsetHeight);
        // The picture: a copy of the component as it is now (no ids, so none is twice on the page).
        const copy = src.cloneNode(true);
        copy.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
        st.replaceChildren(...copy.childNodes);
        const s = src.getBoundingClientRect();
        const box = (el) => {
          const r = el.getBoundingClientRect();
          return { left: r.left - s.left, top: r.top - s.top, right: r.right - s.left, bottom: r.bottom - s.top, width: r.width, height: r.height };
        };
        try {
          const next = measure(src, box) || {};
          setFound({ marks: next.marks || [], rows: next.rows || [] });
        } catch (error) {
          setFound({ marks: [], rows: [{ part: 'Not measured', value: '', from: error.message }] });
        }
      });
    };
    run();
    const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(run);
    if (watch) { watch.observe(fr); watch.observe(src); }
    // Again when the component changes itself (Anchor draws its rail again once its rows are measured), once the fonts
    // are in, and after a transition settles (Anchor's bar slides to its row).
    const changes = new MutationObserver(run);
    changes.observe(src, { subtree: true, childList: true, attributes: true, characterData: true });
    src.addEventListener('transitionend', run);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
    const timers = [setTimeout(run, 450), setTimeout(run, 1500)];
    return () => { cancelAnimationFrame(raf); if (watch) watch.disconnect(); changes.disconnect(); src.removeEventListener('transitionend', run); timers.forEach(clearTimeout); };
  }, [measure, scale, minScale, gutter, narrowGutter, width]);

  const S = (v) => v * fit;
  const right = S(width);
  const small = fit < 0.95;
  const tall = small ? TALL_SMALL : TALL;
  const labels = [];
  const lines = [];
  found.marks.forEach((m, i) => {
    if (m.kind === 'part') {
      lines.push(<div key={ i } className="mx-part" style={ { left: S(m.box.left), top: S(m.box.top), width: S(m.box.width), height: S(m.box.height) } } />);
    } else if (m.kind === 'space') {
      const x = m.at != null ? right + 12 + m.at : S(m.x); const y1 = S(m.y1); const y2 = S(m.y2);
      lines.push(
        <React.Fragment key={ i }>
          <div className="mx-space mx-v" style={ { left: x, top: y1, height: Math.max(0, y2 - y1) } } />
          <div className="mx-space mx-tick-h" style={ { left: x - 5, top: y1 } } />
          <div className="mx-space mx-tick-h" style={ { left: x - 5, top: y2 } } />
        </React.Fragment>,
      );
      labels.push({ key: i, tone: 'space', text: m.label ?? px(m.y2 - m.y1), x: x + 7, y: (y1 + y2) / 2 });
    } else if (m.kind === 'inset') {
      const y = S(m.y); const x1 = S(m.x1); const x2 = S(m.x2);
      lines.push(
        <React.Fragment key={ i }>
          <div className="mx-inset mx-h" style={ { left: x1, top: y, width: Math.max(0, x2 - x1) } } />
          <div className="mx-inset mx-tick-v" style={ { left: x1, top: y - 5 } } />
          <div className="mx-inset mx-tick-v" style={ { left: x2, top: y - 5 } } />
        </React.Fragment>,
      );
      const text = m.label ?? px(m.x2 - m.x1);
      labels.push({ key: i, tone: 'inset', text, x: (x1 + x2) / 2 - wide(text) / 2, y: m.below ? y + 3 : y - tall - 2, free: true });
    } else if (m.kind === 'size') {
      const x = right + 12 + (m.at || 0); const y1 = S(m.y1); const y2 = S(m.y2); const from = S(m.from);
      lines.push(
        <React.Fragment key={ i }>
          <div className="mx-size mx-lead" style={ { left: from, top: y1, width: Math.max(0, x - from) } } />
          <div className="mx-size mx-lead" style={ { left: from, top: y2, width: Math.max(0, x - from) } } />
          <div className="mx-size mx-v" style={ { left: x, top: y1, height: Math.max(0, y2 - y1) } } />
        </React.Fragment>,
      );
      labels.push({ key: i, tone: 'size', text: (small && m.short != null ? m.short : m.label) ?? px(m.y2 - m.y1), x: x + 7, y: (y1 + y2) / 2 });
    } else if (m.kind === 'bar') {
      lines.push(<div key={ i } className="mx-bar" style={ { left: S(m.box.left) - 4, top: S(m.box.top) - 4, width: S(m.box.width) + 8, height: S(m.box.height) + 8 } } />);
    } else if (m.kind === 'corner') {
      const r = S(m.r); const x = S(m.box.right) - r; const y = S(m.box.top);
      lines.push(<div key={ i } className="mx-corner" style={ { left: x, top: y, width: r, height: r, borderTopRightRadius: r } } />);
      const text = m.label ?? `r ${px(m.r)}`;
      labels.push({ key: i, tone: 'mark', text, x: x + r - wide(text) / 2, y: y - tall - 4, free: true });
    } else if (m.kind === 'level') {
      lines.push(<div key={ i } className="mx-level" style={ { left: S(m.x1), top: S(m.y), width: Math.max(0, S(m.x2) - S(m.x1)) } } />);
    }
  });
  const tops = spread(labels.filter((l) => !l.free), tall);

  return (
    <>
      <figure className="dx-measured" ref={ frame } data-small={ small ? '' : undefined }>
        <div className="dx-measured-canvas" style={ { width: right + (small ? narrowGutter : gutter), height: S(height) + UNDER } }>
          <div className="dx-measured-source" ref={ source } aria-hidden="true" style={ { width } }>{ children }</div>
          <div className="dx-measured-stage" ref={ stage } aria-hidden="true" style={ { width, transform: `scale(${fit})` } } />
          <div className="dx-measured-marks" aria-hidden="true">
            { lines }
            { labels.map((l) => (
              <span key={ `l${l.key}` } className={ `mx-label mx-${l.tone}` } style={ { left: l.x, top: l.free ? l.y : tops.get(l) } }>{ l.text }</span>
            )) }
          </div>
        </div>
        <figcaption className="dx-measured-caption">{ label }{ fit > 1.01 ? `, drawn at ${px(fit)}×` : '' }{ fit < 0.99 ? `, drawn at ${Math.round(fit * 100)}%` : '' }</figcaption>
      </figure>
      { found.rows.length > 0 && (
        <div className="dx-prose dx-measured-numbers"><div className="dx-table-scroll" data-label="Measured">
          <table>
            <caption className="dx-measured-sr">{ label }: every number read from the page</caption>
            <thead><tr><th scope="col">Part</th><th scope="col">Measured</th><th scope="col">Set by</th></tr></thead>
            <tbody>
              { found.rows.map((r, i) => (
                <tr key={ i }><th scope="row">{ r.part }</th><td className="dx-measured-value">{ r.value }</td><td>{ r.from }</td></tr>
              )) }
            </tbody>
          </table>
        </div></div>
      ) }
    </>
  );
}
