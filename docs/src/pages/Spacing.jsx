import React from 'react';
import { Badge, Button, ButtonGroup, Progress, Tag } from '@nurvus/ui';
import Example from '../examples/Example';
import SpacingSandbox from '../components/SpacingSandbox';
import { Fretboard, FormGaps, Gestalt, Keyboard, MostPlayed, StepsSeen, TitleGaps } from './SpacingMusic';
import { href } from '../router';
import { t } from '../i18n';
import T, { tx } from '../i18n/T';
import { PHONE } from '../../../src/phone';
import { CARD_GRID } from '../../../src/cardGrid';
import modalMetrics from '../../../src/components/Modal/metrics.json';
import sheetMetrics from '../../../src/components/Sheet/metrics.json';
import './Guides.scss';

/** The link to the sandbox further down this page: the site routes with the hash, so it scrolls rather than jumps. */
const toSandbox = (e) => {
  const to = document.getElementById('spacing-sandbox');
  if (!to) return;
  e.preventDefault();
  to.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

// What each step is for. The values themselves are read from the live CSS.
const SPACE = [
  { n: 0, kind: '', use: 'No space: items that touch.' },
  { n: 2, kind: 'Quarter step', use: 'The one quarter step: hairlines, accent bars, nudging an icon into line.', see: ['SegmentedControl'] },
  { n: 4, kind: 'Half step', use: 'Tight: an icon and its words in a line of text, a title and its subtitle, a label and its field, a tag\'s inner padding.', see: ['TextField', 'Checkbox'] },
  { n: 8, kind: 'Full step', use: 'The default gap between related items: buttons in a row, a search box and the filter beside it. Inside a control: a button\'s icon to its label.', see: ['Button', 'Checkbox'] },
  { n: 12, kind: 'A fifth over 8', use: 'Control padding, the gap between rows of a list.', see: ['Callout', 'OptionCard'] },
  { n: 16, kind: 'An octave over 8', use: 'Card padding, the gap between groups.', see: ['Panel', 'Sheet'] },
  { n: 24, kind: 'A fifth over 16', use: 'Between blocks inside a page section.', see: ['Timeline', 'PageHeader'] },
  { n: 32, kind: 'An octave over 16', use: 'Between page sections.', see: ['EmptyState', 'Divider'] },
  { n: 48, kind: 'A fifth over 32', use: 'Large section breaks.' },
  { n: 64, kind: 'An octave over 32', use: 'Hero and page-level whitespace.' },
];

// Spacing by relationship: how related two things are decides the space between them.
const TIERS = [
  { n: 4, name: 'Same item', says: 'These are one thing.', eg: 'A title and its subtitle line. An icon and its words in a sentence. A label, its field and its hint.' },
  { n: 8, name: 'Same group', says: 'These work together.', eg: 'Buttons side by side. A checkbox and its words. A search box, the filter beside it, and the filters under it.' },
  { n: 16, name: 'Same section', says: 'Different groups, one job.', eg: 'The search and filters, then the table they narrow. A form\'s fields, then its buttons. The padding inside a card.' },
  { n: 32, name: 'Different sections', says: 'Separate things.', eg: 'One section of a page to the next. The page\'s own frame on a desk.' },
];

// A hero, gap by gap: display type is the one place a tier changes size.
const HERO = [
  ['The header and the hero (desk / phone)', '64 / 24', '64 is hero whitespace; on a phone, sections are 24 apart.'],
  ['A display headline and the line under it', '12', 'Same item, at display size: 4 reads as touching under 28px-and-up type.'],
  ['That line and the buttons', '24', 'Blocks inside a section.'],
  ['The buttons and their note', '8', 'Same group: the note is about the buttons.'],
  ['The hero and the next section', '48', 'A large section break.'],
];

// On a phone: what the screen's edges, windows and cards keep, beside a desk's. The numbers are the design data's own
// (src/phone.ts, src/cardGrid.ts, the Modal's and the Sheet's metrics.json), so this table cannot drift from the parts.
const ON_A_PHONE = [
  ['The page\'s frame, on all four sides', PHONE.frame.desk, PHONE.frame.phone],
  ['A Modal, from the screen\'s edge', modalMetrics.edgeWide, modalMetrics.edge],
  ['Inside a Modal', modalMetrics.paddingWide, modalMetrics.padding],
  ['Inside a Sheet, at its sides and under what it holds', sheetMetrics.paddingXWide, sheetMetrics.paddingX],
  ['Between the sections or rows inside a window (a panel\'s sections, a form\'s fields)', PHONE.deskSpace, PHONE.deskSpace],
  ['Inside a card (a Panel, a StatTile)', PHONE.deskSpace, PHONE.space],
  ['Between the cards of a grid, across and down', CARD_GRID.gap, CARD_GRID.compactGap],
  ['Between blocks stacked down the page (the filters, then the list they narrow)', PHONE.deskSpace, PHONE.space],
  ['Between the rows of a list, and the rows or fields inside a card', PHONE.deskSpace, PHONE.space],
];

// What the rules turned up, in NURVUS and in the first app built on it (FieldRun).
const FINDINGS = [
  ['This site\'s own page frame', 'was 28 from the top and 32 from the sides on a desk, and 20 and 16 on a phone: off the scale, and different on each axis.', 'Now 32 all round on a desk and 16 on a phone.'],
  ['Inside a control', 'a table cell padded 10 above and below, so a row was 41: off the scale and off the grid.', 'A control\'s height is what sits on the grid (24, 32, 40, 48, 56); its padding above and below is what that height leaves. A table cell now pads 8, and a one-line row is held at exactly 40 with its line counted inside. A Button\'s side padding is on the scale: 16 at 40 tall and up, 12 at 32, 8 at 24 (it was 14 and 10).'],
  ['A display headline', 'had no tier. "A title and its subtitle: 4" reads as touching under a 42px headline, so pages picked their own: FieldRun\'s home page put its line 16 under the headline and its button 28 under that (16 + 12, off the scale).', 'At display size (28px and up) a headline and its line are 12 apart; the rest of a hero keeps its tiers (Big type, above).'],
  ['"4: an icon and its label"', 'said this scale, while a Button puts its icon 8 from the label.', 'Both are right: 4 in a line of text, 8 inside a control. The scale above now says so.'],
  ['FieldRun\'s runs page', 'had a 32 frame at the sides but 12 under the header (16 and 12 on a phone), the filters 12 under the search, and its table ran to the window\'s edges while the search box above it stopped at the frame.', 'The frame is the same on every side, 32 on a desk and 16 on a phone; the search and the filters are 8 apart; the table (or the list) is 16 below them (8 on a phone), and the table sits inside the frame like everything else.'],
];

/** A worked example: the runs page's top, with each space marked by its tier. */
function TierDemo() {
  const [shown, setShown] = React.useState('all');
  const options = [['all', 'All', 5], ['active', 'In progress', 4], ['done', 'Done', 1]];
  // Each space drawn at its true size and hatched; its number sits in the frame's right margin.
  // `phone`: the step it is on a phone, when that is another (16 between blocks is 8 there).
  const gap = (n, phone = n) => (
    <div className="gd-tier-gap" data-phone={ phone === n ? undefined : phone } style={ { '--gd-gap': `var(--space--${n})`, '--gd-gap-phone': `var(--space--${phone})` } }>
      <span className="gd-tier-mark">{ phone === n ? n : <><span className="gd-desk-only">{ n }</span><span className="gd-phone-only">{ phone }</span></> }</span>
    </div>
  );
  return (
    <figure className="gd-tier-demo">
      <div className="gd-tier-header"><strong>Your runs</strong><span>Sim Office · Admin</span></div>
      <div className="gd-tier-frame">
        <span className="gd-tier-mark gd-tier-frame-mark"><span className="gd-desk-only">{ PHONE.frame.desk }</span><span className="gd-phone-only">{ PHONE.frame.phone }</span></span>
        <div className="gd-tier-inner">
        <div className="gd-tier-row">
          <div className="gd-tier-field"><span>Search by run, address or person</span></div>
          <div className="gd-tier-field gd-tier-select"><span>Who: anyone</span></div>
        </div>
        { gap(8) }
        <ButtonGroup role="group" aria-label="Filter runs by status">
          { options.map(([value, label, count]) => (
            <Button key={ value } size="small" type={ shown === value ? 'primary' : 'secondary' } aria-pressed={ shown === value } onClick={ () => setShown(value) }>
              { label } <Badge count={ count } />
            </Button>
          )) }
        </ButtonGroup>
        { gap(PHONE.deskSpace, PHONE.space) }
        <div className="gd-tier-table">
          <div>Run</div><div>Status</div>
          <div>Monument sign: 400 Park Ave</div><div>In progress</div>
          <div>Pylon sign: 165 Glasgow St</div><div>Changes requested</div>
        </div>
        </div>
      </div>
      <figcaption><T>
        Every hatched band is a space at its true size. The frame is the same on all four sides: 32 on a desk, 16 on a
        phone (as the second rule says, and as this example does at a phone&apos;s width). Inside it, the search box
        and the Who filter are 8 apart and the filters 8 under them (same group: they all narrow one list); the table
        is 16 under those on a desk (same section: it is what they narrow) and 8 on a phone. The table sits inside the frame like everything
        else, not out to the window&apos;s edge.
      </T></figcaption>
    </figure>
  );
}

// --- The Three Rules, drawn ------------------------------------------------------------------------------------------
// Visual examples of how the rules look, with Worked Example as the reference. Each rule right and wrong side by side,
// as the Worked Example draws: every space at its true size (the
// --space--N variables), hatched, its number in px beside it. Real text throughout (the MCP's copy leaves out <svg>);
// the drawing itself is hidden from screen readers, as each side's words say what it shows.

/** One side of a rule's drawing: Right or Wrong, what it does, the drawing, and what you see. */
function RuleSide({ ok, title, note, children }) {
  return (
    <div className="gd-rule-side" data-rule-side={ ok ? 'right' : 'wrong' }>
      <p className="gd-rule-head"><Tag tone={ ok ? 'success' : 'danger' }>{ tx(ok ? 'Right' : 'Wrong') }</Tag>{ ' ' }<span>{ tx(title) }</span></p>
      <div className="gd-rule-stage" aria-hidden="true">{ children }</div>
      <p className="gd-rule-note"><T>{ note }</T></p>
    </div>
  );
}

/** A space across, at its true size and hatched, its number under it. */
const Across = ({ n }) => <span className="gd-rule-gap" data-gap={ n } style={ { width: `var(--space--${n})` } }><span className="gd-rule-num">{ n }</span></span>;

/** Each step out doubles: two groups of three, 8 apart inside and `between` apart. */
function Groups({ between }) {
  const group = (g) => [0, 1, 2].map((i) => (
    <React.Fragment key={ `${g}${i}` }>
      { i > 0 && <>{ ' ' }<Across n={ 8 } />{ ' ' }</> }
      <span className="gd-rule-item" />
    </React.Fragment>
  ));
  return <div className="gd-rule-row">{ group('a') }{ ' ' }<Across n={ between } />{ ' ' }{ group('b') }</div>;
}

/** A frame is the same on all four sides: a card, its padding hatched, each side's number outside it. */
function Frame({ top, side }) {
  return (
    <div className="gd-rule-frame">
      <span className="gd-rule-num" data-at="top">{ top }</span>{ ' ' }
      <span className="gd-rule-num" data-at="left">{ side }</span>{ ' ' }
      <div className="gd-rule-card" style={ { padding: `var(--space--${top}) var(--space--${side})` } }>
        <div className="gd-rule-card-inner"><Progress label="Storage" percent={ 24 } showValue size="small" /></div>
      </div>{ ' ' }
      <span className="gd-rule-num" data-at="right">{ side }</span>{ ' ' }
      <span className="gd-rule-num" data-at="bottom">{ top }</span>
    </div>
  );
}

/** Everything inside a frame starts at its edge: a page, its 16 frame hatched, the frame's inside edge dashed. */
function Edge({ out }) {
  return (
    <div className="gd-rule-window">
      <span className="gd-rule-num gd-rule-corner">16</span>{ ' ' }
      <div className="gd-rule-inside">
        <strong className="gd-rule-title">Your runs</strong>
        <div className="gd-tier-field"><span>Search runs</span></div>
        <div className="gd-tier-table gd-rule-table" data-out={ out ? '' : undefined }>
          <div>Run</div><div>Status</div>
          <div>Park Ave</div><div>Done</div>
          <div>Glasgow St</div><div>Open</div>
        </div>
      </div>
    </div>
  );
}

const RULES = [
  {
    id: 'doubles',
    rule: <><strong>Each step out doubles.</strong> 4, 8, 16, 32: the space inside a group is always smaller than the space around it, by enough to see. Less than double, and two groups read as one.</>,
    right: { title: '8 inside each group, 16 between', note: 'Two groups of three.', draw: <Groups between={ 16 } /> },
    wrong: { title: '8 inside each group, 12 between', note: 'Six in a row: the groups run together.', draw: <Groups between={ 12 } /> },
  },
  {
    id: 'frame',
    rule: <><strong>A frame is the same on all four sides.</strong> A container&apos;s padding is the step of what it holds: a card holding groups pads 16; a page holding sections has a 32 frame on a desk, as far from the header as from the side. On a phone the frame is 16 all round, a card pads 8, and sections are 24 apart (On a Phone, below). A window&apos;s row of buttons is a frame too: the same room above the buttons as under them and beside them (a Modal: 16, on a desk and on a phone).</>,
    right: { title: '16 on all four sides', note: 'The card holds its content evenly.', draw: <Frame top={ 16 } side={ 16 } /> },
    wrong: { title: '8 above and below, 16 at the sides', note: <>Squeezed at the top and the foot: the usual slip, <code>padding: 8px 16px</code>.</>, draw: <Frame top={ 8 } side={ 16 } /> },
  },
  {
    id: 'edge',
    rule: <><strong>Everything inside a frame starts at its edge.</strong> A heading, a search box, a table: all line up on the frame&apos;s inside edge. Nothing runs out to the window while the thing above it stops at the frame.</>,
    right: { title: 'All start at the frame\'s inside edge', note: 'The heading, the search box and the table line up on the dashed line.', draw: <Edge /> },
    wrong: { title: 'The table runs out to the window', note: 'The search box stops at the frame; the table under it does not.', draw: <Edge out /> },
  },
];

// The first two tiers, right and wrong: what a wrong step makes the reader think.
const TIERS_DRAWN = [
  {
    id: 'item',
    rule: <><strong>4 inside one item.</strong> A title and the line under it are one thing, so they are 4 apart, and what follows is 8 or more away.</>,
    right: { title: '4 under the title, 8 before the tag', note: 'The title and its line read as one thing.', draw: <TitleGaps inside={ 4 } after={ 8 } /> },
    wrong: { title: '12 under the title, 4 before the tag', note: 'The line has left its title and joined the tag.', draw: <TitleGaps inside={ 12 } after={ 4 } /> },
  },
  {
    id: 'field',
    rule: <><strong>A label belongs to its field.</strong> A label is 4 from its own field (a TextField does this for you) and 12 from the field above it, so nobody has to work out which field a label names.</>,
    right: { title: '4 under each label, 12 between the fields', note: 'Each label sits with its own field.', draw: <FormGaps inside={ 4 } between={ 12 } /> },
    wrong: { title: '8 under each label, 8 between the fields', note: 'Address is as near to the field above it as to its own.', draw: <FormGaps inside={ 8 } between={ 8 } /> },
  },
];

// What uses each corner, as the parts measure (Spacing and Sizes). The sizes off this scale, 6 (a small Menu row) and 10
// (a small Button), are on Corners with their reasons.
const RADIUS = [
  { id: '2', use: 'Bars, small marks' },
  { id: '4', use: 'A button inside a field' },
  { id: '8', use: 'Fields at every size, a mini Button' },
  { id: '12', use: 'Buttons from medium up, medium Menu rows, cards, panels' },
  { id: 'full', use: 'Pills: badges, avatars' },
];

const CODE = `.card {
  padding: var(--space--16);
  border-radius: var(--radius--12);
}
.card > * + * { margin-top: var(--space--8); }

/* In the package's own SCSS the same tokens are $--space--16, $--radius--12. */`;

/** The value of a CSS custom property on <html>, e.g. "8px". */
const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Foundations: the spacing scale and the corner radii, drawn from the real tokens. */
export default function Spacing() {
  return (
    <div className="dx-page gd">
      <h1 className="dx-page-title">{ t('Spacing') }</h1>
      <p className="dx-lede"><T>
        One scale for every gap, margin and padding: an <strong>8px grid</strong> with <strong>4px half steps</strong>,
        plus one 2px quarter step for hairline nudges. Like a scale in music: 8 is the full step most gaps take (8, 16, 24, 32, 48), and 4 is the half step between them (4, 12) for tight spots. Spacing is the same in every theme. The tokens are in <strong>rem</strong>, so spacing grows with
        the reader's text size: at the browser's default (1rem = 16px) the steps are the pixels below, 0.25rem apart.
      </T></p>

      <h2 className="gd-h2"><T>Why 4 and 8</T></h2>
      <ul className="gd-list">
        <li><T><strong>Fewer decisions.</strong> Ten steps instead of any number: no more "is this 14 or 15?".</T></li>
        <li><T><strong>It divides cleanly.</strong> 8 halves to 4 and 2, always whole pixels. A 10px scale halves to 5 and 2.5.</T></li>
        <li><T><strong>Sharp on every screen.</strong> At 1.5× a 4px step is 6px; a 5px step would be a blurry 7.5px.</T></li>
        <li><T><strong>What teams already know.</strong> Material (8dp), GitHub Primer, IBM Carbon, Shopify Polaris and Tailwind all use the same family: 8 with halves of 4.</T></li>
      </ul>

      <h2 className="gd-h2"><T>Full Steps, Half Steps, Quarter Steps</T></h2>
      <p className="gd-p"><T>
        On a guitar, one fret is a half step and two frets are a full step. Spacing works the same way: 8 is the full
        step, 4 is the half step, and 2 is the quarter step.
      </T></p>
      <Fretboard />

      <h3 className="gd-h3"><T>Octaves and Fifths</T></h3>
      <p className="gd-p"><T>
        The steps are not evenly spaced, and that is on purpose: the bigger the space, the bigger the jump to the next
        one, as notes do. Two ratios make the whole scale.
      </T></p>
      <Keyboard />

      <h3 className="gd-h3"><T>The Five Most Played</T></h3>
      <MostPlayed />

      <h2 className="gd-h2"><T>The Scale</T></h2>
      <div className="dx-table-scroll gd-scale-box">
        <table className="gd-scale">
          <thead>
            <tr><th>{ tx('Token') }</th><th>{ tx('Value') }</th><th>{ tx('At 16px') }</th><th aria-label={ tx('Size') } /><th>{ tx('Use it for') }</th></tr>
          </thead>
          <tbody>
            { SPACE.map(({ n, kind, use, see }) => {
              const value = cssVar(`--space--${n}`) || `${n / 16}rem`;
              return (
                <tr key={ n }>
                  <td><code>--space--{ n }</code>{ n === 8 ? <Tag tone="accent" className="sm-root">{ tx('Default') }</Tag> : null }</td>
                  <td className="gd-value">{ value }</td>
                  <td className="gd-value">{ `${n}px` }</td>
                  <td><span className="gd-bar" style={ { width: `var(--space--${n})` } } /></td>
                  <td className="gd-use">
                    { kind ? <><strong>{ tx(`${kind}.`) }</strong>{ ' ' }</> : null }{ tx(use) }
                    { see ? <span className="gd-seeit">{ tx('See it in') } { see.map((part, i) => <React.Fragment key={ part }>{ i > 0 ? ', ' : '' }<a href={ href('Components', part) }>{ part }</a></React.Fragment>) }</span> : null }
                  </td>
                </tr>
              );
            }) }
          </tbody>
        </table>
      </div>

      <p className="gd-note"><T>
        8 is the default: when nothing says otherwise, two related things are 8 apart, and every other step is 8
        halved, doubled, or half way between two doublings.
      </T></p>

      <h3 className="gd-h3"><T>Each Step, in a Real Part</T></h3>
      <p className="gd-p"><T>
        One NURVUS part for each step, with that space hatched on it. The number under each is measured on the part
        as this page draws it, in this theme and at your text size. Each links to the part&apos;s own page.
      </T></p>
      <StepsSeen />
      <p className="gd-note"><T>
        48 and 64 are page steps, not part steps: this site puts 48 above its footer and leaves 64 under the last
        thing on every page. Every part&apos;s spaces, measured:{' '}
        <a href={ href('Foundations', 'Spacing and sizes') }>Spacing and Sizes</a>.
      </T></p>

      <h2 className="gd-h2"><T>Spacing by Relationship</T></h2>
      <p className="gd-p"><T>
        Space says how related things are: things close together read as one group, things further apart as separate
        (the Gestalt law of proximity). So the space between two things is not picked by eye. Ask how related they are,
        and the answer is one of four steps:
      </T></p>
      <Gestalt />
      <div className="dx-table-scroll gd-tiers-box">
        <table className="gd-tiers">
          <thead><tr><th>{ tx('Space') }</th><th>{ tx('How related') }</th><th>{ tx('What it says') }</th><th>{ tx('For example') }</th></tr></thead>
          <tbody>
            { TIERS.map((t) => (
              <tr key={ t.n }>
                <td className="gd-value"><span className="gd-bar-slot"><span className="gd-bar" style={ { width: `var(--space--${t.n})` } } /></span><span className="gd-bar-num">{ t.n }</span></td>
                <td><strong>{ tx(t.name) }</strong></td>
                <td className="gd-use">{ tx(t.says) }</td>
                <td className="gd-use">{ tx(t.eg) }</td>
              </tr>
            )) }
          </tbody>
        </table>
      </div>
      <h3 className="gd-h3"><T>The Steps, Drawn</T></h3>
      <p className="gd-p"><T>Two of the commonest, right and wrong side by side. Each hatched band is a space at its true size.</T></p>
      { TIERS_DRAWN.map((r) => (
        <section key={ r.id } className="gd-rule" data-rule={ r.id }>
          <p className="gd-p"><T>{ r.rule }</T></p>
          <figure className="gd-rule-demo">
            <div className="gd-rule-sides">
              <RuleSide ok title={ r.right.title } note={ r.right.note }>{ r.right.draw }</RuleSide>
              <RuleSide ok={ false } title={ r.wrong.title } note={ r.wrong.note }>{ r.wrong.draw }</RuleSide>
            </div>
          </figure>
        </section>
      )) }

      <h3 className="gd-h3"><T>Three Rules</T></h3>
      <p className="gd-p"><T>
        Each is drawn under it, right and wrong side by side. As in the Worked Example below, a hatched band is a
        space at its true size, and its number is in px.
      </T></p>
      { RULES.map((r) => (
        <section key={ r.id } className="gd-rule" data-rule={ r.id }>
          <p className="gd-p"><T>{ r.rule }</T></p>
          <figure className="gd-rule-demo">
            <div className="gd-rule-sides">
              <RuleSide ok title={ r.right.title } note={ r.right.note }>{ r.right.draw }</RuleSide>
              <RuleSide ok={ false } title={ r.wrong.title } note={ r.wrong.note }>{ r.wrong.draw }</RuleSide>
            </div>
          </figure>
        </section>
      )) }
      <p className="gd-note"><T>
        12 and 24 are the in-between steps, for when a tier has to give: 12 between the rows of a list and inside a
        control, 24 between sections on a phone. 48 and 64 are for landing pages. Inside a component, the component
        sets its own spacing (a Button puts its icon 8 from its label): the tiers are for what you put on a page.
      </T></p>

      <h3 className="gd-h3"><T>On a Phone: 16 at the Edges, 8 in Cards</T></h3>
      <p className="gd-p"><T>
        On a phone (a window under { PHONE.below } wide, the <code>sm</code> breakpoint) the screen&apos;s edges and
        windows keep <strong>{ PHONE.edge }</strong>: the page&apos;s frame, a top bar&apos;s sides, a window&apos;s
        distance from the screen and the room inside it. Cards take <strong>{ PHONE.space }</strong> where a desk
        keeps { PHONE.deskSpace }: the room inside a card, the gap of a grid of cards, the gap between blocks stacked
        down the page, and between the rows of a list.
      </T></p>
      <div className="dx-table-scroll gd-tiers-box">
        <table className="gd-tiers gd-on-a-phone">
          { /* The numbers first: on a phone the table scrolls sideways, and they are what it is for. */ }
          <thead><tr><th>{ tx('On a desk') }</th><th>{ tx('On a phone') }</th><th>{ tx('Where') }</th></tr></thead>
          <tbody>
            { ON_A_PHONE.map(([where, desk, phone]) => (
              <tr key={ where }><td className="gd-value">{ desk }</td><td className="gd-value"><strong>{ phone }</strong></td><td>{ tx(where) }</td></tr>
            )) }
          </tbody>
        </table>
      </div>
      <ul className="gd-list">
        <li><T><strong>Why 16 at the edges.</strong> A phone&apos;s screen has rounded corners and often a case round it. Content { PHONE.space } from the glass reads as cut off, and a window { PHONE.space } from the screen no longer reads as lying over the page. { PHONE.edge } is the least that keeps both clear.</T></li>
        <li><T><strong>Why 8 in cards.</strong> A phone is about 390 wide, and inside the page the levels still nest: a card, a row in the card. { PHONE.deskSpace } at each side of each level takes the width from the words; { PHONE.space } inside a card and between two cards gives it back. A grid&apos;s two small cards are { Math.floor((390 - 2 * PHONE.frame.phone - CARD_GRID.compactGap) / 2) } wide, not { Math.floor((390 - 2 * PHONE.deskSpace - PHONE.deskSpace) / 2) }.</T></li>
        <li><T><strong>A window is not a card.</strong> A Modal, a Sheet and a panel in one keep a desk&apos;s numbers on a phone: { PHONE.edge } inside, and their sections and fields as far apart as on a desk. A card on the page takes { PHONE.space }, and so do the rows and fields inside it.</T></li>
        <li><T><strong>What stays.</strong> What a finger presses is still 44, so nothing is harder to hit. A control keeps its own height and the padding inside it (a button, a field), a row of controls keeps its gaps (8 between buttons, 12 in a window&apos;s footer), text keeps its sizes, and a page&apos;s sections stay 24 apart.</T></li>
        <li><T><strong>The parts do it themselves.</strong> <a href={ href('Components', 'Panel') }>Panel</a> and StatTile take the phone&apos;s { PHONE.space } under { PHONE.below }, on the web and in React Native; <a href={ href('Components', 'Modal') }>Modal</a> and <a href={ href('Components', 'Sheet') }>Sheet</a> keep { PHONE.edge }; and <a href={ href('Foundations', 'Card grid') }>a grid of cards</a> does for a phone&apos;s two small columns and for one column under { PHONE.below } wide. For your own page, the numbers are data: <code>PHONE</code>, <code>isPhone(width)</code>, <code>phoneSpace(16, width)</code> (a card&apos;s step) and <code>pageFrame(width)</code> (the page&apos;s frame) from <code>@nurvus/ui</code>, <code>@nurvus/ui/respawn</code> and <code>@nurvus/native</code>.</T></li>
      </ul>

      <h3 className="gd-h3"><T>Big Type</T></h3>
      <p className="gd-p"><T>
        The tiers are sized for reading text. Next to a display headline (28px and up) a 4 reads as touching, so a
        headline and the line under it, still one item, are <strong>12</strong> apart. That is the only change: every
        other gap in a hero keeps its tier.
      </T></p>
      <div className="dx-table-scroll gd-tiers-box">
        <table className="gd-tiers">
          <thead><tr><th>{ tx('Between') }</th><th>{ tx('Space') }</th><th>{ tx('Why') }</th></tr></thead>
          <tbody>
            { HERO.map(([between, space, why]) => (
              <tr key={ between }><td><strong>{ tx(between) }</strong></td><td className="gd-value">{ space }</td><td className="gd-use">{ tx(why) }</td></tr>
            )) }
          </tbody>
        </table>
      </div>

      <h3 className="gd-h3"><T>Worked Example</T></h3>
      <TierDemo />

      <h3 className="gd-h3"><T>What the Rules Turned Up</T></h3>
      <div className="dx-table-scroll gd-tiers-box">
        <table className="gd-tiers gd-findings">
          <thead><tr><th>{ tx('Where') }</th><th>{ tx('Found') }</th><th>{ tx('Now') }</th></tr></thead>
          <tbody>
            { FINDINGS.map(([where, found, now]) => (
              <tr key={ where }><td><strong>{ tx(where) }</strong></td><td className="gd-use">{ tx(found) }</td><td className="gd-use">{ tx(now) }</td></tr>
            )) }
          </tbody>
        </table>
      </div>
      <p className="gd-note"><T>
        Every component part&apos;s height, padding, gap and corners, measured from the components as this site draws
        them, with each number off the scale and why: <a href={ href('Foundations', 'Spacing and sizes') }>Spacing and Sizes</a>.
      </T></p>

      { /* How to pick spacing: try it on a test copy, and the sandbox is a sample to try versions in. */ }
      <h2 className="gd-h2"><T>How to Decide Spacing</T></h2>
      <p className="gd-p"><T>
        The steps and the rules say which spaces to try. Which one is right is decided on the page itself, by looking:
      </T></p>
      <ol className="gd-list">
        <li><T><strong>Try it on the real page.</strong> On a test copy, put a card of sliders over the page, one for each gap, each snapping to the steps, so every pick is on the scale. The <a href={ href('Foundations', 'Spacing') } onClick={ toSandbox }>Spacing Sandbox</a> below is one, on a sample page.</T></li>
        <li><T><strong>Mark where you start.</strong> Each slider shows the value today (or NURVUS&apos;s default) and goes back to it in one press, so you see what a change moves.</T></li>
        <li><T><strong>Look on a phone and on a desk.</strong> Picks that read well at 1440 can crowd a 320 or a 393 phone. Check both before you choose.</T></li>
        <li><T><strong>Check the first screen.</strong> A line where the first screen ends shows what a reader sees before they scroll, and how far down the next section starts.</T></li>
        <li><T><strong>Show the px.</strong> Label every gap with its size, measured on the page, so what you see is the number you write down.</T></li>
        <li><T><strong>Write it down.</strong> Copy the picks (they are in the address, not in the browser&apos;s storage), set them in the code as <code>--space--N</code>, and say why. A pick off the scale goes in <a href={ href('Foundations', 'Spacing and sizes') }>Spacing and Sizes</a>, under Off the Scale, and Why, with its reason.</T></li>
      </ol>

      <h2 className="gd-h2" id="spacing-sandbox"><T>Spacing Sandbox</T></h2>
      <p className="gd-p"><T>
        A sample page made of NURVUS parts, and a card to space it. Each slider moves one gap through the steps (the
        arrow keys move one step), and Dense, Default and Airy set them all at once. Width draws the page at a
        phone&apos;s width or a desk&apos;s, as this page is not the one you are building. Your picks stay in the
        page&apos;s address, so a reload or a shared link keeps them.
      </T></p>
      <SpacingSandbox />

      <h2 className="gd-h2"><T>Corners</T></h2>
      <div className="gd-radii">
        { RADIUS.map(({ id, use }) => (
          <figure key={ id } className="gd-radius">
            <span className="gd-shape" style={ { borderRadius: `var(--radius--${id})` } } />
            <figcaption><code>--radius--{ id }</code><span>{ cssVar(`--radius--${id}`) }</span><span>{ tx(use) }</span></figcaption>
          </figure>
        )) }
      </div>
      <p className="gd-note"><T>
        How corners grow with a part&apos;s size, and how one nests in another (the inner corner is the outer one less
        the gap between them): <a href={ href('Foundations', 'Corners') }>Corners</a>.
      </T></p>

      <h2 className="gd-h2"><T>Type Is the Exception</T></h2>
      <p className="gd-p"><T>
        Font sizes follow a type scale, so some are off the grid (13px, for one), and that is right. Line heights are
        what land on the grid, so blocks of text still stack on it.
      </T></p>

      <h2 className="gd-h2"><T>Heights and the Golden Ratio</T></h2>
      <p className="gd-p"><T>
        A row for one line of text is that line × 1.618 at the nearest step (32 for the 20 line, 40 for the 24): how, why,
        and the grid&apos;s own ratios are on <a href={ href('Foundations', 'Proportion') }>Proportion</a>.
      </T></p>

      <h2 className="gd-h2"><T>Using It</T></h2>
      <Example owner="Guide" code={ CODE } mode="static" lang="text" />
      <p className="gd-note"><T>
        <code>Layout</code>'s <code>itemSpacing</code> takes these steps too. Its old values (10, 13, 20, 30, 40) still work:
        each snaps to the nearest step (ties go down: 20 → 16, 40 → 32) with a console warning that names the step to use.
      </T></p>
    </div>
  );
}
