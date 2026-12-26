import React from 'react';
import { Button, Icon, Tag } from '@nurvus/ui';
import metrics from '../../../src/components/Button/metrics.json';

// Two choices under review, shown side by side so they can be judged on the page. Nothing here changes a rule:
// the buttons below are the real Button, with its icon's box and line overridden by this page's own CSS.

const SIZES = ['extra-large', 'large', 'medium', 'small', 'mini'];
const ALONE = [['zoom-out', 'Zoom out'], ['zoom-in', 'Zoom in'], ['help', 'Help'], ['close', 'Close'], ['chevron-left', 'Previous'], ['chevron-right', 'Next'], ['copy', 'Copy']];
const WORDS = [['add', 'Create Run', 'primary'], ['copy', 'Copy Code', 'secondary'], ['undo', 'Reset Code', 'secondary']];

/** The icon's box (px) and line (grid units) at a button size, for each option. */
const OPTIONS = [
  {
    id: 'A', name: 'Today: the line 2px', lean: false,
    look: (m) => ({ box: m.icon, stroke: m.iconStroke }),
    changes: 'Nothing. A button\'s icon is drawn heavier than the same icon beside text (2px against 1.33px), so its line matches the weight of the label.',
  },
  {
    id: 'B', name: 'The line 1.5px', lean: false,
    look: (m) => ({ box: m.icon, stroke: (1.5 * 24) / m.icon }),
    changes: 'Every Button\'s icon, with words or alone, draws a 1.5px line: the width of the label\'s own strokes (Inter 500 at 14px). Icons outside buttons keep 1.33px.',
  },
  {
    id: 'C', name: 'The set\'s own line: 2 of 24', lean: true,
    look: (m) => ({ box: m.icon, stroke: 2 }),
    changes: 'Button stops thickening its icon: the line is the set\'s own everywhere (1.33px at 16, 1.67px at 20, 1.17px at 14). An icon in a button, a tag, a table row and beside text all weigh the same. Button\'s iconStroke leaves metrics.json, and @nurvus/native follows from the same file.',
  },
  {
    id: 'D', name: 'A 20px icon, the line 2px', lean: false,
    look: (m) => ({ box: m.icon >= 16 ? 20 : 16, stroke: (2 * 24) / (m.icon >= 16 ? 20 : 16) }),
    changes: 'Every Button\'s icon grows to 20 (16 on mini) and keeps today\'s 2px line. The icon stands taller than the label, and a button with words gets 4 wider.',
  },
  {
    id: 'E', name: 'A 20px icon, the set\'s own line', lean: false,
    look: (m) => ({ box: m.icon >= 16 ? 20 : 16, stroke: 2 }),
    changes: 'Every Button\'s icon grows to 20 (16 on mini) at the set\'s own line (1.67px, 1.33px on mini). A button with words gets 4 wider.',
  },
];

const two = (n) => (Math.round(n * 100) / 100).toString();

/** A real Button whose icon takes this option's box and line. */
function Tried({ look, children, ...props }) {
  return (
    <span className="iw-btn" style={ { '--iw-box': `${look.box}px`, '--iw-stroke': look.stroke } }>
      <Button { ...props }>{ children }</Button>
    </span>
  );
}

/** What the browser drew for the first icon in this row: its box and its line, in px. */
function Drawn({ shown, deps }) {
  const ref = React.useRef(null);
  const [text, setText] = React.useState('');
  React.useLayoutEffect(() => {
    const svg = ref.current && ref.current.parentElement.querySelector('.iw-btn svg');
    if (!svg) return;
    const box = svg.getBoundingClientRect().width;
    setText(`${two(box)}px icon, ${two(parseFloat(getComputedStyle(svg).strokeWidth) * box / 24)}px line`);
  }, [deps, shown]);
  return <span ref={ ref } className="iw-px" data-iw-px hidden={ !shown }>{ text }</span>;
}

function LineWeights({ showPx }) {
  return (
    <div className="iw-options">
      { OPTIONS.map((o) => (
        <section key={ o.id } className="iw-option" data-iw-option={ o.id } data-lean={ o.lean || undefined }>
          <h3 className="iw-option-name"><span className="iw-letter">{ o.id }</span> { o.name } { o.lean && <Tag tone="info">Current Lean</Tag> }</h3>
          <div className="iw-row">
            <span className="iw-label">Alone</span>
            { ALONE.map(([icon, label]) => <Tried key={ icon } look={ o.look(metrics.sizes.medium) } type="secondary" icon={ icon } aria-label={ label } />) }
            <Drawn shown={ showPx } deps={ o.id } />
          </div>
          { SIZES.map((size) => (
            <div key={ size } className="iw-row">
              <span className="iw-label">{ size }</span>
              { WORDS.map(([icon, words, type]) => <Tried key={ icon } look={ o.look(metrics.sizes[size]) } type={ type } size={ size } icon={ icon }>{ words }</Tried>) }
              <Drawn shown={ showPx } deps={ o.id } />
            </div>
          )) }
          <p className="iw-changes"><strong>If picked:</strong> { o.changes }</p>
        </section>
      )) }
    </div>
  );
}

// The icon beside words. The set's live area is 20 of the grid's 24, so a box of cap height × 24 ÷ 20 draws the
// icon exactly as tall as a capital letter.
const FITS = [
  { id: '1', name: 'Today: a 1em box', about: 'The box is as tall as the text size, so the drawing (20 of 24) stands taller than a capital letter.' },
  { id: '2', name: 'Drawn to the cap height', about: 'The drawing runs from the baseline to the top of a capital. The box shrinks with it, so the icon sits closer to its words.', suggest: false },
  { id: '3', name: 'Drawn to the cap height, in a 1em box', about: 'The same drawing, centered in a box 1em wide: the icon takes the room it takes today, so rows and gaps keep their measure.', suggest: true },
];
const LINES = [['own', 'Set\'s own'], ['1.33', '1.33px'], ['1.5', '1.5px'], ['2', '2px']];
const TEXTS = [14, 16];
const SAMPLES = [['info', 'Travel time'], ['check', 'Saved'], ['add', 'Add a Note'], ['settings', 'Settings']];

/** The cap height of the font an element draws in, in px: measured from the font itself, not assumed. */
function capHeightOf(el) {
  const cs = getComputedStyle(el);
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  return ctx.measureText('T').actualBoundingBoxAscent;
}

function Fit({ fit, px, line, showPx }) {
  const ref = React.useRef(null);
  const [cap, setCap] = React.useState(px * 0.727);
  const [read, setRead] = React.useState(null);
  const box = fit.id === '1' ? px : (cap * 24) / 20;
  const stroke = line === 'own' ? 2 : (parseFloat(line) * 24) / box;
  React.useLayoutEffect(() => {
    let live = true;
    const measure = () => {
      if (!live || !ref.current) return;
      const el = ref.current;
      setCap(capHeightOf(el));
      const top = el.getBoundingClientRect().top;
      const base = el.querySelector('.iw-base').getBoundingClientRect().bottom - top;
      const svg = el.querySelector('svg');
      const r = svg.getBoundingClientRect();
      setRead({ base, drawn: (r.height * 20) / 24, line: parseFloat(getComputedStyle(svg).strokeWidth) * r.height / 24 });
    };
    measure();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    return () => { live = false; };
  }, [px, line, fit.id, box]);
  // Fits 2 and 3 stand the drawing on the baseline: the box's 2-unit margin hangs below it.
  const icon = (name) => {
    const svg = <Icon name={ name } size={ `${box}px` } strokeWidth={ stroke } style={ fit.id === '1' ? undefined : { verticalAlign: `${-box / 12}px` } } />;
    return fit.id === '3' ? <span className="iw-slot" style={ { width: `${px}px` } }>{ svg }</span> : svg;
  };
  return (
    <div className="iw-fit" data-iw-fit={ fit.id } data-iw-text={ px }>
      <div className="iw-sample" ref={ ref } style={ { fontSize: `${px}px` } }>
        { SAMPLES.map(([name, words], i) => <span key={ name } className="iw-words">{ i === 0 && <span className="iw-base" aria-hidden="true" /> }{ icon(name) } { words }</span>) }
        { showPx && read && (
          <>
            <span className="iw-guide" data-guide="baseline" style={ { top: `${read.base}px` } } aria-hidden="true" />
            <span className="iw-guide" data-guide="cap" style={ { top: `${read.base - cap}px` } } aria-hidden="true" />
          </>
        ) }
      </div>
      <span className="iw-px" data-iw-px hidden={ !showPx }>
        { read ? `${px}px text: drawn ${two(read.drawn)}px, cap height ${two(cap)}px, line ${two(read.line)}px` : '' }
      </span>
    </div>
  );
}

/** Foundations › Icons: the two choices under review. */
export default function IconWeights() {
  const [showPx, setShowPx] = React.useState(true);
  const [line, setLine] = React.useState('own');
  const px = (
    <div className="dx-switch iw-show" role="group" aria-label="Measurements">
      <button type="button" aria-pressed={ showPx } onClick={ () => setShowPx((v) => !v) }>Show px</button>
    </div>
  );
  return (
    <>
      <h2 className="gd-h2" id="line-weight-in-a-button">Under Review: Line Weight in a Button</h2>
      <p className="gd-p">
        Today a Button draws its icon with a 2px line, heavier than the same icon beside text, so it matches the weight
        of the label. In a bar of icon buttons that reads thick. Five ways to draw it, each on icon buttons and on
        buttons with words at every size, so the line can be judged against the letters. The rule has not changed:
        this section only shows the choices.
      </p>
      { px }
      <LineWeights showPx={ showPx } />

      <h2 className="gd-h2" id="size-beside-words">Under Review: Size Beside Words</h2>
      <p className="gd-p">
        Most text is 14px on a desk, and 14 or 16 on a phone. An icon in a 1em box stands taller than the capitals
        beside it, so it can look bigger than its words. Three fits, each at 14 and 16px text. The guide lines mark
        the baseline and the top of a capital, measured from the font.
      </p>
      <div className="iw-tools">
        <div className="dx-switch" role="group" aria-label="Line weight">
          { LINES.map(([id, name]) => <button key={ id } type="button" aria-pressed={ line === id } onClick={ () => setLine(id) }>{ name }</button>) }
        </div>
        { px }
      </div>
      <div className="iw-options">
        { FITS.map((f) => (
          <section key={ f.id } className="iw-option" data-iw-fit-option={ f.id } data-lean={ f.suggest || undefined }>
            <h3 className="iw-option-name"><span className="iw-letter">{ f.id }</span> { f.name } { f.suggest && <Tag tone="info">Suggested</Tag> }</h3>
            <p className="iw-changes">{ f.about }</p>
            { TEXTS.map((t) => <Fit key={ t } fit={ f } px={ t } line={ line } showPx={ showPx } />) }
          </section>
        )) }
      </div>
      <p className="gd-note">
        Suggested: fit 3 with the set&apos;s own line. The icon is no taller than a capital, and its box stays 1em, so
        nothing beside it moves. A heavier line on a drawing this small fills in the detailed icons
        (<code>settings</code>, <code>palette</code>).
      </p>
      <p className="gd-note">
        <strong>If a cap-height fit is picked:</strong> Icon&apos;s default drawing shrinks from 0.83em to the font&apos;s
        cap height (0.73em in Inter: 10.2px beside 14px text, 11.6px beside 16px), so a Saved line, a tag and a table
        row all get a smaller icon. Button&apos;s icon follows its label: 10.2px drawn where it is 13.3px today, and
        11.6px on the two large sizes where it is 16.7px. Icon buttons with no words keep their fixed 16 and 20.
        @nurvus/native has no cap-height unit, so the ratio is written beside the font in the design data and both
        packages read it.
      </p>
    </>
  );
}
