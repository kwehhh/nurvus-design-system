import React from 'react';
import { Button, Icon, Tag } from '@nurvus/ui';
import T, { tx } from '../i18n/T';
import { nameEnglish } from '../i18n/pages';

// A Button's icon, measured on the page: the rule on the real Button (with words at every size, and alone), beside
// what a 16px icon with a 2px line draws, which is this page's own CSS on the same Button. Under it, the size of an
// icon beside words: the fit that is the rule, beside the two it was chosen over.

const SIZES = ['extra-large', 'large', 'medium', 'small', 'mini'];
const ALONE = [['zoom-out', 'Zoom out'], ['zoom-in', 'Zoom in'], ['help', 'Help'], ['close', 'Close'], ['chevron-left', 'Previous'], ['chevron-right', 'Next'], ['copy', 'Copy']];
const WORDS = [['add', 'Create Run', 'primary'], ['copy', 'Copy Code', 'secondary'], ['undo', 'Reset Code', 'secondary'], ['check', 'Saved', 'secondary']];

/** The heavier icon the rule is shown against: a 16px box (14 on mini, 20 on the two big sizes) with a 2px line. */
const HEAVY = { 'extra-large': 20, large: 20, medium: 16, small: 16, mini: 14 };
const heavy = (size) => ({ box: HEAVY[size], stroke: (2 * 24) / HEAVY[size] });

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
    let live = true;
    const measure = () => {
    const svg = live && ref.current && ref.current.parentElement.querySelector('.iw-btn svg, .iw-real svg');
    if (!svg) return;
    const box = svg.getBoundingClientRect().width;
    const line = `${two(parseFloat(getComputedStyle(svg).strokeWidth) * box / 24)}px line`;
    const button = svg.closest('.button');
    const words = button && button.textContent.trim();
    setText(words
      ? `${two(box)}px icon, drawn ${two((box * 20) / 24)}px, label cap ${two(capHeightOf(button))}px, ${line}`
      : `${two(box)}px icon, ${line}`);
    };
    measure();
    // The label's capitals are measured from its own font, so once more when that font is in.
    const button = ref.current && ref.current.parentElement.querySelector('.button');
    if (button && document.fonts && document.fonts.load) {
      const cs = getComputedStyle(button);
      document.fonts.load(`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`).then(measure, () => {});
    }
    return () => { live = false; };
  }, [deps, shown]);
  return <span ref={ ref } className="iw-px" data-iw-px hidden={ !shown }>{ text }</span>;
}

/** The rule on the real Button: with words at every size, alone at every size, and one row of each drawn heavier. */
function InAButton({ showPx }) {
  return (
    <div className="iw-options">
      <section className="iw-option" data-iw-rule="words">
        <h3 className="iw-option-name"><T>With Words</T></h3>
        { SIZES.map((size) => (
          <div key={ size } className="iw-row" data-iw-size={ size }>
            <span className="iw-label">{ size }</span>
            { WORDS.map(([icon, words, type]) => <span key={ icon } className="iw-real"><Button type={ type } size={ size } icon={ icon }>{ words }</Button></span>) }
            <Drawn shown={ showPx } deps={ size } />
          </div>
        )) }
      </section>
      <section className="iw-option" data-iw-rule="alone">
        <h3 className="iw-option-name"><T>Alone</T></h3>
        { SIZES.map((size) => (
          <div key={ size } className="iw-row" data-iw-size={ size }>
            <span className="iw-label">{ size }</span>
            { ALONE.map(([icon, label]) => <span key={ icon } className="iw-real"><Button type="secondary" size={ size } icon={ icon } aria-label={ label } /></span>) }
            <Drawn shown={ showPx } deps={ size } />
          </div>
        )) }
      </section>
      <section className="iw-option" data-iw-rule="compare">
        <h3 className="iw-option-name"><T>Beside a Heavier Icon</T></h3>
        <p className="iw-changes"><T>The same buttons at medium. In each pair of rows the first is the rule; the second draws the icon 16px with a 2px line, which is heavier than the label and, in a bar of icon buttons, reads thick.</T></p>
        <div className="iw-row" data-iw-compare="words-rule">
          <span className="iw-label"><T>The rule</T></span>
          { WORDS.map(([icon, words, type]) => <span key={ icon } className="iw-real"><Button type={ type } icon={ icon }>{ words }</Button></span>) }
          <Drawn shown={ showPx } deps="rule" />
        </div>
        <div className="iw-row" data-iw-compare="words-heavy">
          <span className="iw-label">16px, 2px</span>
          { WORDS.map(([icon, words, type]) => <Tried key={ icon } look={ heavy('medium') } type={ type } icon={ icon }>{ words }</Tried>) }
          <Drawn shown={ showPx } deps="heavy" />
        </div>
        <div className="iw-row" data-iw-compare="alone-rule">
          <span className="iw-label"><T>The rule</T></span>
          { ALONE.map(([icon, label]) => <span key={ icon } className="iw-real"><Button type="secondary" icon={ icon } aria-label={ label } /></span>) }
          <Drawn shown={ showPx } deps="rule" />
        </div>
        <div className="iw-row" data-iw-compare="alone-heavy">
          <span className="iw-label">16px, 2px</span>
          { ALONE.map(([icon, label]) => <Tried key={ icon } look={ heavy('medium') } type="secondary" icon={ icon } aria-label={ label } />) }
          <Drawn shown={ showPx } deps="heavy" />
        </div>
      </section>
    </div>
  );
}

// The icon beside words. The set's live area is 20 of the grid's 24, so a box of cap height × 24 ÷ 20 draws the
// icon exactly as tall as a capital letter.
const FITS = [
  { id: '1', name: 'Before: a 1em box', about: 'The box is as tall as the text size, so the drawing (20 of 24) stands taller than a capital letter.' },
  { id: '2', name: 'Drawn to the cap height', about: 'The drawing runs from the baseline to the top of a capital. The box shrinks with it, so the icon sits closer to its words.', chosen: true },
  { id: '3', name: 'Drawn to the cap height, in a 1em box', about: 'The same drawing, centered in a box 1em wide: the icon takes the room it takes today, so rows and gaps keep their measure.' },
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

/** Foundations › Icons: a Button's icon measured, and the size of an icon beside words compared. */
export default function IconWeights() {
  const [showPx, setShowPx] = React.useState(true);
  const [line, setLine] = React.useState('own');
  const px = (
    <div className="dx-switch iw-show" role="group" aria-label={ tx('Measurements') }>
      <button type="button" aria-pressed={ showPx } onClick={ () => setShowPx((v) => !v) }>{ tx('Show px') }</button>
    </div>
  );
  return (
    <>
      <h2 className="gd-h2" id="line-weight-in-a-button"><T>A Button&apos;s Icon, Measured</T></h2>
      <p className="gd-p"><T>
        <strong>With words, the icon is drawn as tall as the label&apos;s capital letters, with a 1.5px line, at every
        size.</strong> It is the rule for any icon beside words (below), so an icon is never taller than its label: a
        12.22px box beside 14px words, 13.97px beside 16px, 10.48px beside 12px. The line is the width of the
        label&apos;s own strokes (Inter 500 at 14px measures 1.50px), so the icon and its words weigh the same. A 2px
        line read thick; the set&apos;s own line at that size, 1.02px, read thin beside weight 500.
      </T></p>
      <p className="gd-p"><T>
        <strong>Alone, the icon is 20px (16px on mini) and keeps the set&apos;s own line</strong>: 1.67px at 20,
        1.33px at 16. With no words there is no capital to fit, and the icon is the button&apos;s whole meaning, so it
        fills its square the way a bar&apos;s icons do. The square stays its size&apos;s (24 to 56), so a row keeps
        its measure. Both come from Button&apos;s design data (<code>metrics.json</code>: <code>icon</code>,{ ' ' }
        <code>iconStroke</code>, <code>iconAlone</code>), which @nurvus/native reads too.
      </T></p>
      <div className="iw-tools">{ px }</div>
      <InAButton showPx={ showPx } />

      <h2 className="gd-h2" id="size-beside-words"><T>Size Beside Words: Compared</T></h2>
      <p className="gd-p"><T>
        Most text is 14px on a desk, and 14 or 16 on a phone. An icon in a 1em box stood taller than the capitals
        beside it, so it looked bigger than its words. Fit 2 is the rule now (Sizes, above): what an Icon does when it
        is given no size. The other two are kept here to compare. The guide lines mark the baseline and the top of a
        capital, measured from the font.
      </T></p>
      <div className="iw-tools">
        <div className="dx-switch" role="group" aria-label={ tx('Line weight') }>
          { LINES.map(([id, name]) => <button key={ id } type="button" aria-pressed={ line === id } onClick={ () => setLine(id) }>{ id === 'own' ? tx(name) : name }</button>) }
        </div>
        { px }
      </div>
      <div className="iw-options">
        { FITS.map((f) => (nameEnglish(`${f.id} ${tx(f.name)}`, `${f.id} ${f.name}`), // the heading keeps its English address
          <section key={ f.id } className="iw-option" data-iw-fit-option={ f.id } data-lean={ f.chosen || undefined }>
            <h3 className="iw-option-name"><span className="iw-letter">{ f.id }</span> { tx(f.name) } { f.chosen && <Tag tone="success">{ tx('Chosen') }</Tag> }</h3>
            <p className="iw-changes">{ tx(f.about) }</p>
            { TEXTS.map((t) => <Fit key={ t } fit={ f } px={ t } line={ line } showPx={ showPx } />) }
          </section>
        )) }
      </div>
      <p className="gd-note"><T>
        The rule covers an Icon with no size: beside 14px text its drawing goes from 11.7px to 10.2px, beside 16px from
        13.3px to 11.6px. An icon with a size of its own (16, 20, 24) keeps it; a Button&apos;s icon follows the rule above.
        @nurvus/native reads the same ratio from the design data.
      </T></p>
    </>
  );
}
