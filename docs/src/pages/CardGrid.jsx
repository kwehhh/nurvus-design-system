import React, { useEffect, useState } from 'react';
import { Button, Checkbox, Slider, Tag, TextField } from '@nurvus/ui';
import Example from '../examples/Example';
import { href } from '../router';
import { t } from '../i18n';
import T, { tx } from '../i18n/T';
// The rule itself, as apps get it: every number and drawing on this page is worked out by these, never typed.
import { CARD_GRID, GOLDEN_RATIO, cardGridColumns, cardGridGoldenMax, cardGridPlaces, cardGridRange } from '../../../src/cardGrid';
import { PHONE as PHONE_RULE, isPhone } from '../../../src/phone';
import './Guides.scss';
import './CardGrid.scss';

// Foundations › Card Grid: a grid of cards from its width alone (src/cardGrid.ts), with a tester.

const { min: MIN, gap: GAP, compactMin: SMALL, compactGap: SMALL_GAP } = CARD_GRID;
/** The page's own padding at each side of the grid, in the drawings. */
const PAD = 16;
/** The same on a phone: its frame (src/phone.ts). */
const PHONE_PAD = PHONE_RULE.frame.phone;
/** The page's padding in a window `win` wide: a phone's frame under 640. */
const padAt = (win) => (isPhone(win) ? PHONE_PAD : PAD);
/** A card's own padding at each side of its text, for the letters a line holds. */
const CARD_PAD = 16;
/** The widest window a single column is drawn in, and the first that holds two. */
const ONE = 2 * MIN + GAP - 1 + 2 * PAD;
const TWO = ONE + 1;
const PRESETS = [320, 390, ONE, TWO, 768, 844, 1024, 1440, 1920, 2560, 3840];
const TABLE = [320, 390, 540, 768, 1024, 1440, 1920, 2560];
const SAMPLE = 'Pick up the keys from the front desk before nine, then call about the kitchen tap and ask when the part will arrive.';
/** One letter of 14px text, on average, until the browser has measured it in the page's own font. */
const LETTER = 6.5;
// Cards of different heights, as shares of their width, in a fixed order: the same drawing every time.
const HEIGHTS = [0.62, 1.0, 0.78, 1.3, 0.5, 0.9, 1.15, 0.7];

const whole = (text, fallback, least = 0) => {
  const n = Math.round(Number(text));
  return Number.isFinite(n) && n >= least ? n : fallback;
};
const columnsWord = (n) => `${n} ${n === 1 ? 'column' : 'columns'}`;

/** The four rules for a card's widest, each as the options cardGridColumns takes. */
const rulesFor = ({ min, gap, max, compact }) => {
  const base = { min, gap, ...(compact ? { compactMin: SMALL, compactGap: SMALL_GAP } : {}) };
  const golden = cardGridGoldenMax(min);
  return [
    { id: 'A', name: 'A · Fill the Row', range: `${min} to ${cardGridRange(1, min, gap).to}`, note: 'Cards share the row equally. Nothing is left over, at any width.', options: base },
    { id: 'B', name: `B · Cap ${max}`, range: `${min} to ${Math.max(min, max)}`, note: `The same columns as A. A card stops at ${max} and the grid sits in the middle.`, options: { ...base, max: Math.max(min, max) } },
    { id: 'C', name: `C · Golden Cap ${golden}`, range: `${min} to ${golden}`, note: `The same as B, with the cap at ${min} × 1.618.`, options: { ...base, max: golden } },
    { id: 'D', name: `D · Fixed ${min}`, range: `always ${min}`, note: 'Cards never change size. The room left over goes to the two sides.', options: { ...base, max: min } },
  ];
};

/** A window `win` wide laid out by a rule: the grid's width, its columns, and whether it differs from rule A there. */
const layout = (rule, win, pad) => {
  const width = Math.max(0, win - 2 * pad);
  return { width, ...cardGridColumns({ width, ...rule.options }) };
};

/** One letter's width at 14px in the page's own font, measured once the page is in a browser. */
function useLetter() {
  const [letter, setLetter] = useState(LETTER);
  useEffect(() => {
    const context = document.createElement('canvas').getContext('2d');
    if (!context) return;
    context.font = `14px ${getComputedStyle(document.body).fontFamily}`;
    const measured = context.measureText(SAMPLE).width / SAMPLE.length;
    if (measured > 0) setLetter(measured);
  }, []);
  return letter;
}

/** A window drawn to scale: the page's padding, and the cards where cardGridPlaces puts them. */
function Window({ win, pad, grid, label, height }) {
  const H = height || Math.round(Math.max(win * 0.5, 320));
  const line = Math.max(1, win / 420); // lines stay about 1px on screen
  const count = Math.min(600, grid.columns * (Math.ceil(H / (grid.cardWidth * 0.5 + grid.gap)) + 1));
  const heights = Array.from({ length: count }, (_, i) => Math.round(grid.cardWidth * HEIGHTS[i % HEIGHTS.length]));
  const { places } = cardGridPlaces(heights, grid);
  return (
    <svg className="cg-window" viewBox={ `0 0 ${win} ${H}` } role="img" aria-label={ label } preserveAspectRatio="xMidYMin meet">
      <rect className="cg-window-page" x="0" y="0" width={ win } height={ H } />
      { pad > 0 ? <rect className="cg-window-pad" x="0" y="0" width={ pad } height={ H } /> : null }
      { pad > 0 ? <rect className="cg-window-pad" x={ win - pad } y="0" width={ pad } height={ H } /> : null }
      { places.map((place, i) => (place.y < H ? (
        <rect key={ i } className="cg-window-card" x={ pad + place.x } y={ pad + place.y } width={ place.width } height={ heights[i] } rx={ Math.min(12, place.width / 20) } strokeWidth={ line } />
      ) : null)) }
    </svg>
  );
}

/** The tester: a window width, the rule's numbers, and the four rules side by side. */
function Tester() {
  const [win, setWin] = useState(1440);
  const [minText, setMinText] = useState(String(MIN));
  const [gapText, setGapText] = useState(String(GAP));
  const [maxText, setMaxText] = useState('400');
  // Until someone types a padding, a phone's window takes a phone's frame.
  const [padText, setPadText] = useState('');
  const [compact, setCompact] = useState(false);
  const letter = useLetter();
  const min = whole(minText, MIN, 40);
  const gap = whole(gapText, GAP);
  const max = whole(maxText, 400, 40);
  const pad = padText === '' ? padAt(win) : whole(padText, padAt(win));
  const rules = rulesFor({ min, gap, max, compact });
  const letters = (card) => Math.max(0, Math.floor((card - CARD_PAD * 2) / letter));
  const first = layout(rules[0], win, pad);
  return (
    <div className="cg-tester" data-cg-tester>
      <div className="cg-controls">
        <Slider label={ tx('Window width') } min={ 280 } max={ 3840 } step={ 1 } value={ win } onChange={ (value) => setWin(value) } showValue format={ (value) => `${value}px` } />
        <div className="cg-presets" role="group" aria-label={ tx('Window widths') }>
          { PRESETS.map((size) => (
            <Button key={ size } type={ size === win ? 'primary' : 'secondary' } size="small" aria-pressed={ size === win } onClick={ () => setWin(size) }>{ String(size) }</Button>
          )) }
        </div>
        <div className="cg-fields">
          <TextField label={ tx('Narrowest card') } size="small" type="number" inputMode="numeric" min="40" value={ minText } onChange={ (event) => setMinText(event.target.value) } />
          <TextField label={ tx('Gap') } size="small" type="number" inputMode="numeric" min="0" value={ gapText } onChange={ (event) => setGapText(event.target.value) } />
          <TextField label={ tx('Widest card (rule B)') } size="small" type="number" inputMode="numeric" min="40" value={ maxText } onChange={ (event) => setMaxText(event.target.value) } />
          <TextField label={ tx('Page padding, each side') } size="small" type="number" inputMode="numeric" min="0" placeholder={ String(padAt(win)) } hint={ tx(PAD === PHONE_PAD ? `${PAD} at every width, when empty.` : `${PAD}, and ${PHONE_PAD} under ${PHONE_RULE.below} wide, when empty.`) } value={ padText } onChange={ (event) => setPadText(event.target.value) } />
        </div>
        <Checkbox label={ `Two small columns where two of ${min} don't fit` } hint={ tx(`Each ${SMALL} or more, ${SMALL_GAP} apart: a phone.`) } checked={ compact } onChange={ (checked) => setCompact(checked) } />
      </div>
      <div className="cg-rules">
        { rules.map((rule) => {
          const grid = layout(rule, win, pad);
          const same = grid.columns === first.columns && grid.cardWidth === first.cardWidth;
          const side = Math.floor(grid.leftover / 2);
          const capped = grid.leftover >= grid.columns;
          return (
            <section key={ rule.id } className="cg-rule" data-cg-rule={ rule.id } data-cg-columns={ grid.columns } data-cg-card={ grid.cardWidth } aria-label={ rule.name }>
              <div className="cg-rule-head">
                <h3 className="cg-rule-name"><T>{ rule.name }</T></h3>
                <Tag>{ tx(`card ${rule.range}`) }</Tag>
                { rule.id === 'A' ? null : <Tag tone={ same ? undefined : 'info' }>{ tx(same ? 'same as A here' : 'differs from A here') }</Tag> }
              </div>
              <div className="cg-window-box">
                <Window win={ win } pad={ pad } grid={ grid } label={ `${rule.name} in a window ${win} wide: ${columnsWord(grid.columns)}, each card ${grid.cardWidth} wide.` } />
              </div>
              <p className="cg-facts">
                Grid { grid.width } wide · <strong>{ columnsWord(grid.columns) } · each card { grid.cardWidth }</strong>
                { grid.compact ? ` · small cards, ${grid.gap} apart` : '' } · about { letters(grid.cardWidth) } letters a line
                { capped ? ` · ${side} empty on each side, beside the page's ${pad}` : ' · nothing left over' }
              </p>
              <p className="cg-note">{ tx(rule.note) }</p>
            </section>
          );
        }) }
      </div>
    </div>
  );
}

const USE = `import { cardGridColumns, cardGridPlaces } from '@nurvus/ui'; // or '@nurvus/ui/respawn', or '@nurvus/native'

// The grid's own width: the room the cards have, without the page's padding.
const grid = cardGridColumns({ width: 1128, min: 260, gap: 16 });
// { columns: 4, cardWidth: 270, gap: 16, compact: false, leftover: 0, widths: [270, 270, 270, 270], lefts: [0, 286, 572, 858] }

// Cards of different heights: measure each at its column's width, then place them.
const { places, height } = cardGridPlaces(heights, grid);
// places[i] is { column, x, y, width }: position the card there; the grid is \`height\` tall.`;

const PHONE = `// Two small columns on a phone, where two full ones don't fit.
// A 390 phone with 8 of page padding each side has 374 for the grid.
const grid = cardGridColumns({ width: 374, min: 260, gap: 16, compactMin: 136 });
// { columns: 2, cardWidth: 183, gap: 8, compact: true, … }: 8 apart, the phone's step. \`compact\` says the cards are small ones.`;

const CAP = `import { cardGridColumns, cardGridGoldenMax } from '@nurvus/ui';

cardGridGoldenMax(260); // 421
const grid = cardGridColumns({ width: 535, min: 260, gap: 16, max: cardGridGoldenMax(260) });
// { columns: 1, cardWidth: 421, leftover: 114, lefts: [57], … }: one card of 421, in the middle.`;

/** Foundations › Card Grid. */
export default function CardGrid() {
  const letter = useLetter();
  const letters = (card) => Math.floor((card - CARD_PAD * 2) / letter);
  const golden = cardGridGoldenMax(MIN);
  const ranges = [1, 2, 3, 4, 5, 6].map((columns) => ({ columns, ...cardGridRange(columns) }));
  const defaults = rulesFor({ min: MIN, gap: GAP, max: 400, compact: false });
  const smallWidest = cardGridColumns({ width: 2 * MIN + GAP - 1, compactMin: SMALL, compactGap: SMALL_GAP });
  const one = cardGridColumns({ width: ONE - 2 * PAD });
  const two = cardGridColumns({ width: TWO - 2 * PAD });
  const phoneOne = cardGridColumns({ width: 320 - 2 * PHONE_PAD });
  const phoneTwo = cardGridColumns({ width: 320 - 2 * PHONE_PAD, compactMin: SMALL, compactGap: SMALL_GAP });
  return (
    <div className="dx-page gd cg">
      <h1 className="dx-page-title">{ t('Card Grid') }</h1>
      <p className="dx-lede"><T>
        A grid of cards (notes, photos, products) worked out from its width alone: how many columns, how wide each card
        is, and where each card goes when the cards are of different heights. One rule for a phone, a narrow window and
        a wide screen, with no list of screen sizes. It is a set of functions with no drawing in them, so the web,{' '}
        <a href={ href('Respawn') }>Respawn</a> and <a href={ href('Guides', 'React Native') }>React Native</a> lay
        cards out by the same numbers. All sizes are px.
      </T></p>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">1</span><T>The Rule</T></h2>
      <ul className="gd-list">
        <li><strong>A card is never narrower than { MIN }.</strong> That holds about { letters(MIN) } letters of 14px text a line inside { CARD_PAD } of padding each side: short lines and lists read well there, and a checkbox row still fits.</li>
        <li><T><strong>Cards are { GAP } apart</strong>, across and down.</T></li>
        <li><T><strong>There are as many columns as fit.</strong> Another column is added only when every card can still be { MIN } or more.</T></li>
        <li><T><strong>The cards share the row equally</strong>, in whole px, so the row ends on the grid&apos;s edge and nothing is left over. The few px that don&apos;t divide go one each to the first columns.</T></li>
      </ul>
      <p className="gd-p"><T>
        So there is no widest card to choose: a card grows until one more column fits, then every card is { MIN } again.{' '}
        <code>cardGridColumns</code> gives the columns, the card&apos;s width, and each column&apos;s width and left edge.
      </T></p>
      <Example owner="Guide" code={ USE } mode="static" lang="js" />

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">2</span><T>Where the Widest Card Comes From</T></h2>
      <p className="gd-p"><T>
        Two windows, one px apart, drawn to the same scale with { PAD } of page padding each side. In the first, two
        cards of { MIN } don&apos;t fit, so the one card fills the row: { ONE } − { 2 * PAD } = <strong>{ one.cardWidth }</strong>.
        In the second they fit: { PAD } + { MIN } + { GAP } + { MIN } + { PAD } = { TWO }.
      </T></p>
      <div className="cg-pair">
        <figure className="cg-fig">
          <Window win={ ONE } pad={ PAD } grid={ one } height={ 150 } label={ tx(`A window ${ONE} wide holds one card ${one.cardWidth} wide.`) } />
          <figcaption><T>Window { ONE }: one card, { one.cardWidth } wide, the widest a card ever gets.</T></figcaption>
        </figure>
        <figure className="cg-fig">
          <Window win={ TWO } pad={ PAD } grid={ two } height={ 150 } label={ tx(`A window ${TWO} wide holds two cards, each ${two.cardWidth} wide, ${GAP} apart.`) } />
          <figcaption><T>Window { TWO }: two cards, { two.cardWidth } each, { GAP } apart.</T></figcaption>
        </figure>
      </div>
      <p className="gd-p"><T>
        So { one.cardWidth } is a leftover of the { MIN } floor (2 × { MIN } + { GAP } − 1), not a number anyone chose.
        The same sum gives the widest card for any number of columns (<code>cardGridRange</code>). With two or more
        columns a card is never wider than <strong>{ ranges[1].to }</strong>.
      </T></p>
      <div className="dx-table-scroll gd-tiers-box">
        <table className="gd-tiers" data-cg-ranges>
          <thead><tr><th>{ tx('Columns') }</th><th>{ tx('Narrowest') }</th><th>{ tx('Widest') }</th><th>{ tx('Widest ÷ narrowest') }</th><th>{ tx('Letters a line') }</th></tr></thead>
          <tbody>
            { ranges.map(({ columns, from, to }) => (
              <tr key={ columns }>
                <td><strong>{ columns }</strong></td>
                <td className="gd-value">{ from }</td>
                <td className="gd-value">{ to }</td>
                <td className="gd-value">{ (to / from).toFixed(2) }</td>
                <td className="gd-value">{ letters(from) } { tx('to') } { letters(to) }</td>
              </tr>
            )) }
          </tbody>
        </table>
      </div>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">3</span><T>Try It</T></h2>
      <p className="gd-p"><T>
        Drag the width, or pick one. Each box is the whole window drawn to scale: the page&apos;s padding at the two
        sides, and the cards where the rule puts them, each in the shortest column. Four rules for a card&apos;s widest
        are compared: A is the rule above; B, C and D hold a card to a top width and leave the rest of the row empty.
      </T></p>
      <Tester />

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">4</span><T>A Cap, and the Golden Ratio</T></h2>
      <p className="gd-p"><T>
        <code>max</code> holds a card to a top width; the room left over goes to the grid&apos;s two sides. A cap by
        the <a href={ href('Foundations', 'Proportion') }>golden ratio</a> is the narrowest card × { GOLDEN_RATIO.toFixed(3) }:
        { ' ' }{ MIN } gives <strong>{ golden }</strong> (<code>cardGridGoldenMax</code>).
      </T></p>
      <ul className="gd-list">
        <li><T><strong>A cap only ever shows in one column.</strong> With two or more columns cards are { MIN } to { ranges[1].to } already: 1 to { (ranges[1].to / MIN).toFixed(2) }, inside the golden ratio with no cap.</T></li>
        <li><T><strong>The golden cap changes grids { golden + 1 } to { one.cardWidth } wide</strong>: a large phone on its side, a narrow window. There the one card stops at { golden } and sits in the middle. Everywhere else it draws the same as no cap.</T></li>
        <li><strong>Without a cap the widest line is about { letters(one.cardWidth) } letters</strong>, the long end of comfortable. With the golden cap it is about { letters(golden) }.</li>
        <li><T><strong>Fixed columns</strong> (the narrowest and the widest the same) never change a card&apos;s size, and leave room at both sides at almost every width.</T></li>
      </ul>
      <Example owner="Guide" code={ CAP } mode="static" lang="js" />
      { PAD === PHONE_PAD
        ? <p className="gd-p"><T>Columns and card width for each rule at common window widths, with { PAD } of page padding each side, at every width. Only the 540 row is in the band where a cap shows.</T></p>
        : <p className="gd-p"><T>Columns and card width for each rule at common window widths, with { PAD } of page padding each side ({ PHONE_PAD } on a phone, under { PHONE_RULE.below }). Only the 540 row is in the band where a cap shows.</T></p> }
      <div className="dx-table-scroll gd-tiers-box">
        <table className="gd-tiers" data-cg-table>
          <thead><tr><th>{ tx('Window') }</th>{ defaults.map((rule) => <th key={ rule.id }>{ tx(rule.name) }</th>) }</tr></thead>
          <tbody>
            { TABLE.map((size) => (
              <tr key={ size }>
                <td><strong>{ size }</strong></td>
                { defaults.map((rule) => {
                  const grid = layout(rule, size, padAt(size));
                  return <td key={ rule.id } className="gd-value">{ grid.columns } × { grid.cardWidth }</td>;
                }) }
              </tr>
            )) }
          </tbody>
        </table>
      </div>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">5</span><T>On a Phone: Two Small Columns</T></h2>
      <p className="gd-p"><T>
        On a phone two cards of { MIN } don&apos;t fit, so the rule gives one column, and a grid looks the same as a
        list. Give <code>compactMin</code> and the grid has two small columns there instead, as long as each card is
        { ' ' }{ SMALL } or more, { SMALL_GAP } apart. A 320 window with { PHONE_PAD } each side has { 320 - 2 * PHONE_PAD } for
        the grid: two cards of { phoneTwo.cardWidth }. Narrower than 2 × { SMALL } + { SMALL_GAP } = { 2 * SMALL + SMALL_GAP },
        one column again. The result says <code>compact</code>, so the cards can take smaller paddings and shorter text.
      </T></p>
      <p className="gd-p"><T>
        <strong>On a phone the gap is { SMALL_GAP }.</strong> The two small columns are { SMALL_GAP } apart, across
        and down, and so is one column in a grid under { PHONE_RULE.below } wide: the step a card keeps inside on a phone
        (<a href={ href('Foundations', 'Spacing') }>Spacing › On a Phone</a>). A phone is narrow: the page keeps{ ' ' }
        { PHONE_PAD } at each side, clear of the screen&apos;s edge, and { SMALL_GAP } between the cards gives them
        the rest: two of { cardGridColumns({ width: 390 - 2 * PHONE_PAD, compactMin: SMALL }).cardWidth },
        not { cardGridColumns({ width: 390 - 2 * PAD, compactMin: SMALL, compactGap: GAP }).cardWidth }. The gap is the same step as the
        room inside each card, so the cards read as one grid inside the page&apos;s frame. From two full columns up the gap is { GAP }, and one column in a grid { PHONE_RULE.below } wide or more (a list on a desk) keeps { GAP } too. <code>compactGap</code> is read when
        given; when it is not, it is { SMALL_GAP }, or the grid&apos;s <code>gap</code> if that is smaller.
      </T></p>
      <div className="cg-pair cg-pair-phone">
        <figure className="cg-fig">
          <Window win={ 320 } pad={ PHONE_PAD } grid={ phoneOne } height={ 300 } label={ tx(`A window 320 wide with one column: a card ${phoneOne.cardWidth} wide.`) } />
          <figcaption><T>Without: one card, { phoneOne.cardWidth } wide.</T></figcaption>
        </figure>
        <figure className="cg-fig">
          <Window win={ 320 } pad={ PHONE_PAD } grid={ phoneTwo } height={ 300 } label={ tx(`A window 320 wide with two small columns: cards ${phoneTwo.cardWidth} wide, ${SMALL_GAP} apart.`) } />
          <figcaption><T>With <code>compactMin</code>: two cards, { phoneTwo.cardWidth } each, { SMALL_GAP } apart.</T></figcaption>
        </figure>
      </div>
      <p className="gd-p"><T>
        With two small columns there is no single column from { 2 * SMALL + SMALL_GAP } up: the small cards grow to
        { ' ' }{ smallWidest.widths[0] }, then two full columns take over. A card is then never wider than { ranges[1].to } at any width, and a cap
        has nothing left to hold.
      </T></p>
      <Example owner="Guide" code={ PHONE } mode="static" lang="js" />

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">6</span><T>Cards of Different Heights</T></h2>
      <p className="gd-p"><T>
        <code>cardGridPlaces</code> takes the cards&apos; heights, in order, and gives each its place: every card goes
        into the shortest column, the first of them when several are as short.
      </T></p>
      <ul className="gd-list">
        <li><T><strong>They read across.</strong> The first cards sit left to right along the top, as their order says; columns of CSS read down each column instead.</T></li>
        <li><T><strong>A card added at the end moves no other.</strong> Loading more as the page scrolls never reshuffles what is on screen.</T></li>
        <li><T><strong>Whole px.</strong> A height with a fraction is rounded up, so the card under it is never less than the gap away.</T></li>
        <li><T><strong>Measure, then place.</strong> Give every card its column&apos;s width first, read every height, then write every place: one layout pass, however many cards.</T></li>
      </ul>
      <p className="gd-p"><T>
        Cards of one height need none of this: <a href={ href('Components', 'Grid') }>Grid</a> with{' '}
        <code>minItemWidth</code> counts the columns the same way in CSS. Use these functions when the cards differ in
        height, or when the layout is needed as numbers: React Native, a list that draws only the cards on screen.
      </T></p>
    </div>
  );
}
