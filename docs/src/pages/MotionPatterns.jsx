import React from 'react';
import motion from '../../../src/styles/motion.json';
import { FLOATS, FLOAT_PADDING, FLOAT_MIN_ROOM } from '../../../src/floatFit';
import Example from '../examples/Example';
import { href } from '../router';
import { t } from '../i18n';
import T, { tx } from '../i18n/T';
import './Guides.scss';
import './Patterns.scss';

// Four patterns that are mostly motion, each with a part of the library behind it: Copy field (CopyField), Expand from
// origin (Modal openFrom, expandFrom), Float up (useFloatUp, floatUp) and Grow from the button (Dropdown, the
// nurvus-pop classes). Every number on these pages is read from src/styles/motion.json, the one copy; where a floating
// part goes is read from src/floatFit.ts, the one copy of those.

const s = (ms) => `${ms / 1000}s`;
const curve = (easing) => (Array.isArray(easing) ? `cubic-bezier(${easing.join(', ')})` : easing);
const pct = (share) => `${Math.round(share * 100)}%`;

function Measures({ rows }) {
  return (
    <div className="dx-table-scroll gd-tiers-box">
      <table className="gd-tiers">
        <thead><tr><th>{ tx('Part') }</th><th>{ tx('Value') }</th><th>{ tx('Why') }</th></tr></thead>
        <tbody>
          { rows.map(([part, value, why]) => (
            <tr key={ part }><td><strong>{ tx(part) }</strong></td><td className="gd-value">{ tx(value) }</td><td className="gd-use">{ tx(why) }</td></tr>
          )) }
        </tbody>
      </table>
    </div>
  );
}

const COPY_CODE = `import React from 'react';
import { CopyField, Layout } from '@nurvus/ui';

<Layout display="flex" flexDirection="column" itemSpacing={ 16 } style={ { maxWidth: 520 } }>
  <CopyField
    label="Share link"
    hint="Anyone with the link can view this note."
    value="https://wordme.sh/s/7Kq2xW9mPd"
    copyLabel="Copy the link"
  />
</Layout>`;

export function CopyFieldPattern() {
  const { copied } = motion.copyField;
  return (
    <div className="dx-page gd">
      <h1 className="dx-page-title">{ t('Copy Field') }</h1>
      <p className="dx-lede"><T>
        A value people take away, a link to send, a code, an address, sits in a read-only field with the copy button
        inside its right end. One look for every copy in every app, so nobody has to find the button twice.
      </T></p>

      <h2 className="gd-h2"><T>Try It</T></h2>
      <Example owner="Guide" code={ COPY_CODE } codeOpen />

      <h2 className="gd-h2"><T>The Rules</T></h2>
      <ul className="gd-list">
        <li><T><strong>The button is inside the field.</strong> The value and the way to take it are one thing. A button beside the field is a second control, and on a phone it wraps under it.</T></li>
        <li><T><strong>One press copies all of it</strong>, however much of it shows. A long link is cut at the button, never under it.</T></li>
        <li><T><strong>It says it worked, where the press was.</strong> The icon turns to a check and the name to Copied for { s(copied.ms) }. A toast as well is for the app to choose (<code>onCopy</code>), not instead.</T></li>
        <li><T><strong>The button&apos;s name says what it copies</strong> when a page has more than one: Copy the Link, Copy the Code. The name is its tooltip.</T></li>
        <li><T><strong>The hint says who can use it</strong>, in a whole sentence: &ldquo;Anyone with the link can view this note.&rdquo; Not in a tooltip, where a phone never shows it.</T></li>
        <li><T><strong>Read-only, not disabled.</strong> The text keeps its color, can be selected by hand, and is in the Tab order.</T></li>
      </ul>

      <h2 className="gd-h2"><T>When Not To</T></h2>
      <ul className="gd-list">
        <li><T><strong>A value people change.</strong> That is a <a href={ href('Components', 'TextField') }>TextField</a>.</T></li>
        <li><T><strong>Words in a sentence</strong> (an order number in a line of text). A small ghost Button with the copy icon after them.</T></li>
        <li><T><strong>A secret shown once.</strong> Say so beside it, and do not put it in a link.</T></li>
      </ul>

      <h2 className="gd-h2"><T>Measurements</T></h2>
      <Measures rows={ [
        ['Field', '32, 40 or 48 tall', 'A TextField’s sizes: match the button beside it.'],
        ['Button', 'inside the right end', 'A TextField’s action: an icon of 16 in a target of 24 or more.'],
        ['Copied', s(copied.ms), 'Seen on a glance back from where the link is pasted; gone before a second copy.'],
        ['Motion', 'none', 'The icon and the name change; nothing slides or fades.'],
      ] } />

      <h2 className="gd-h2"><T>How to Build It</T></h2>
      <p className="gd-p"><T>
        <a href={ href('Components', 'CopyField') }>CopyField</a>, in React and Respawn. It is a TextField with
        <code> readOnly</code> and an <code>action</code>, and <code>copyText</code> puts the text on the clipboard (on
        plain http too).
      </T></p>
    </div>
  );
}

const EXPAND_CODE = `import React from 'react';
import { Button, Layout, Modal, Panel, Text } from '@nurvus/ui';

const NOTES = [
  { id: 'paint', title: 'Paint for the hallway', text: 'Two coats of the warm white. Ask about the trim.' },
  { id: 'trip', title: 'Trip in March', text: 'Book the train before the 12th. Window seats.' },
  { id: 'gift', title: 'Gift ideas', text: 'A good umbrella. The cookbook she borrowed.' },
];

function Notes() {
  const [open, setOpen] = React.useState(null);
  const [last, setLast] = React.useState(NOTES[0]);
  const note = open || last;
  const show = (n) => { setLast(n); setOpen(n); };
  return (
    <>
      <Layout display="flex" itemSpacing={ 0 } style={ { flexWrap: 'wrap', gap: 16 } }>
        { NOTES.map((n) => (
          <Panel
            key={ n.id }
            data-pattern-note={ n.id }
            role="button"
            tabIndex={ 0 }
            style={ { width: 200, cursor: 'pointer' } }
            onClick={ () => show(n) }
            onKeyDown={ (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); show(n); } } }
          >
            <Text className="note-title" style={ { fontWeight: 600, display: 'block' } }>{ n.title }</Text>
            <Text variant="caption" tone="muted">{ n.text }</Text>
          </Panel>
        )) }
      </Layout>
      <Modal
        visible={ Boolean(open) }
        onClose={ () => setOpen(null) }
        title={ note.title }
        openFrom={ () => document.querySelector('[data-pattern-note="' + note.id + '"]') }
        openFromAnchors={ [{ origin: '.note-title', panel: '.modal-title' }] }
        footer={ <Button type="primary" onClick={ () => setOpen(null) }>Done</Button> }
      >
        <Text>{ note.text }</Text>
      </Modal>
    </>
  );
}

<Notes />`;

export function ExpandFromOrigin() {
  const { open, close } = motion.expandFrom;
  return (
    <div className="dx-page gd">
      <h1 className="dx-page-title">{ t('Expand from Origin') }</h1>
      <p className="dx-lede"><T>
        A panel grows out of the thing that was pressed, a card into its open note, and shrinks back into it when it
        closes. It is plain where the panel came from and where it went, which a panel that slides up from the edge of
        the screen never says.
      </T></p>

      <h2 className="gd-h2"><T>Try It</T></h2>
      <p className="gd-p"><T>Press a card. Esc, Done or a click outside closes it, back into the card.</T></p>
      <Example owner="Guide" code={ EXPAND_CODE } />

      <h2 className="gd-h2"><T>What Moves</T></h2>
      <ul className="gd-list">
        <li><T><strong>A frame grows</strong> from the card&apos;s place to the panel&apos;s, and turns from the card&apos;s color, edge, corners and shadow into the panel&apos;s on the way.</T></li>
        <li><T><strong>The card&apos;s words fade out and the panel&apos;s fade in</strong>, inside the frame. The two fades share one window of time, so the frame is never empty and nothing appears or goes in one frame.</T></li>
        <li><T><strong>One thing keeps its place</strong>, the anchor. A picture both show is kept corner on corner at the same width, the card&apos;s whole under the panel&apos;s until that one is whole, so it reads as one picture that grows. Else the title: the panel&apos;s starts at the card&apos;s text size, on the card&apos;s title.</T></li>
        <li><T><strong>The card is not drawn while the panel is open</strong>: it has become the panel. It is back in the frame the panel goes.</T></li>
        <li><T><strong>The dimmed page fades evenly</strong> over the same time. On the frame&apos;s own curve it would go dark in two frames.</T></li>
        <li><T><strong>Closing runs it backwards</strong>, in the Modal&apos;s own leaving time.</T></li>
      </ul>

      <h2 className="gd-h2"><T>When to Use It</T></h2>
      <ul className="gd-list">
        <li><T><strong>One thing opens into more of itself:</strong> a card into its note, a row into its details, a picture into its viewer (<a href={ href('Components', 'ImageViewer') }>ImageViewer</a>&apos;s <code>openFrom</code> is this for pictures).</T></li>
        <li><T><strong>The thing is on screen</strong> when it is pressed and when the panel closes. When it is not (scrolled away, removed), the panel comes and goes its usual way: that is built in.</T></li>
      </ul>

      <h2 className="gd-h2"><T>When Not To</T></h2>
      <ul className="gd-list">
        <li><T><strong>A panel that belongs to no one thing</strong>: a new item, settings, a confirm. Those open as a <a href={ href('Components', 'Modal') }>Modal</a> does, from below.</T></li>
        <li><T><strong>A phone&apos;s full-height panel.</strong> A <a href={ href('Components', 'Sheet') }>Sheet</a> rises from the bottom edge, where the thumb is, and is dragged back down.</T></li>
        <li><T><strong>A menu or popover.</strong> Those grow from their button: <a href={ href('Patterns', 'Grow from the button') }>Grow from the Button</a>.</T></li>
      </ul>

      <h2 className="gd-h2"><T>Measurements</T></h2>
      <Measures rows={ [
        ['Grows', s(open.ms), 'A little under a Modal’s 0.3s: it has less far to come.'],
        ['Shrinks', s(close.ms), 'A Modal’s leaving time, so the panel and its layers go in one frame.'],
        ['Curve', curve(open.easing), 'Starts at once and lands softly, both ways.'],
        ['Contents change places, opening', `${pct(open.fade[0])} to ${pct(open.fade[1])} of the time`, 'Early: the panel is there to read as it lands.'],
        ['Contents change places, closing', `${pct(close.fade[0])} to ${pct(close.fade[1])}`, 'In the middle: the card’s words are back before it lands.'],
        ['A shared picture, opening', `the card’s goes from ${pct(open.pictureFade[0])} to ${pct(open.pictureFade[1])}`, 'Only once the panel’s is whole, so the picture never dims.'],
        ['Title', 'never under half its size', 'Smaller words are not read anyway, and the jump in size would show.'],
      ] } />

      <h2 className="gd-h2"><T>Keyboard, Screen Readers and Motion</T></h2>
      <ul className="gd-list">
        <li><T><strong>Nothing changes for a keyboard or a screen reader.</strong> It is the Modal it always was: focus goes in, Tab stays inside, Esc closes, focus goes back to the card. The layers that move are hidden from screen readers.</T></li>
        <li><T><strong>Reduced motion:</strong> nothing grows. The panel fades in and out as a Modal does with less motion.</T></li>
        <li><T><strong>No flashing:</strong> every layer fades; nothing appears or goes in one frame.</T></li>
      </ul>

      <h2 className="gd-h2"><T>How to Build It</T></h2>
      <p className="gd-p"><T>
        <a href={ href('Components', 'Modal') }>Modal</a>&apos;s <code>openFrom</code> (the element, or a function that
        finds it) and <code>openFromAnchors</code> (pairs of selectors: one in the card, one in the modal), in React
        and Respawn. For a panel of your own, <code>expandFrom(box, origin, {'{'} opening, anchors {'}'})</code> runs
        the same move on any box that is already laid out where it will rest; call the <code>clear</code> it returns
        in the frame the panel is hidden. The frames are plain numbers (<code>expandSteps</code>), for React Native.
      </T></p>
    </div>
  );
}

const FLOAT_CODE = `import React from 'react';
import { Layout, Panel, SegmentedControl, Text, useFloatUp } from '@nurvus/ui';

const VIEWS = {
  Notes: ['Paint for the hallway', 'Trip in March', 'Gift ideas', 'Books to read', 'Garden plan', 'Recipes'],
  Reminders: ['Call the plumber', 'Renew the pass', 'Water the fern'],
  Archive: ['Old shopping list', 'Moving checklist', 'Last year’s taxes', 'Wedding speech'],
};

function Tabs() {
  const [view, setView] = React.useState('Notes');
  // Each card floats up when it comes into view; again when the tab changes.
  const cards = useFloatUp({ children: true, key: view });
  return (
    <Layout display="flex" flexDirection="column" itemSpacing={ 16 }>
      <SegmentedControl label="View" options={ Object.keys(VIEWS).map((v) => ({ value: v, label: v })) } value={ view } onChange={ setView } />
      <div ref={ cards } style={ { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 16 } }>
        { VIEWS[view].map((title) => (
          <Panel key={ view + title }><Text style={ { fontWeight: 600 } }>{ title }</Text></Panel>
        )) }
      </div>
    </Layout>
  );
}

<Tabs />`;

export function FloatUpPattern() {
  const { rise, stagger, view } = motion.floatUp;
  return (
    <div className="dx-page gd">
      <h1 className="dx-page-title">{ t('Float Up') }</h1>
      <p className="dx-lede"><T>
        Content comes into view by rising { rise.from.translatePx }px into place as it fades in, once. For a page&apos;s
        sections as they are scrolled to, and for a view&apos;s content when a tab changes: it says &ldquo;this is
        new&rdquo; without making anyone wait for it.
      </T></p>

      <h2 className="gd-h2"><T>Try It</T></h2>
      <p className="gd-p"><T>Change the view. The cards that arrive together follow one another { s(stagger.stepMs) } apart.</T></p>
      <Example owner="Guide" code={ FLOAT_CODE } />

      <h2 className="gd-h2"><T>The Rules</T></h2>
      <ul className="gd-list">
        <li><T><strong>Once.</strong> A part floats up the first time it comes into view, and never again while it is on the page. Scrolling back up finds everything where it was.</T></li>
        <li><T><strong>Only what is new.</strong> A tab&apos;s content, a section scrolled to. Never the bar, the menu or anything that was already there.</T></li>
        <li><T><strong>A short queue.</strong> Parts that arrive together are { s(stagger.stepMs) } apart, and the fourth and later go with the third: the last is { s(stagger.stepMs * stagger.maxSteps) } behind the first, however many there are.</T></li>
        <li><T><strong>Nothing can be pressed late.</strong> A part is in its place for the pointer and the keyboard from the start; only what is drawn moves.</T></li>
        <li><T><strong>Not for what people wait on.</strong> A list that is loading shows a <a href={ href('Patterns', 'Loading') }>skeleton</a>; what replaces it fades in, in place.</T></li>
      </ul>

      <h2 className="gd-h2"><T>Measurements</T></h2>
      <Measures rows={ [
        ['Rise', `${rise.from.translatePx}px`, 'Far enough to see, near enough that nothing crosses its neighbor.'],
        ['Time', s(rise.ms), 'Most of the way is covered in the first 0.25s; the rest is the settle.'],
        ['Rise curve', curve(rise.easing), 'Fast at first, a long settle: it floats, it does not slide.'],
        ['Fade curve', rise.fadeEasing, 'Even, so the words can be read before the rise has ended.'],
        ['Apart', `${s(stagger.stepMs)}, up to ${stagger.maxSteps} steps`, 'A queue people see, never one they wait in.'],
        ['In view', `${pct(view.threshold)} of it, ${view.bottomMarginPercent}% clear of the bottom edge`, 'It starts when it can be seen, not at the very edge of the window.'],
      ] } />

      <h2 className="gd-h2"><T>Screen Readers and Motion</T></h2>
      <ul className="gd-list">
        <li><T><strong>Reduced motion:</strong> nothing is hidden and nothing moves. Everything is simply there.</T></li>
        <li><T><strong>Screen readers</strong> read the content from the start: it is on the page, only see-through for a moment.</T></li>
        <li><T><strong>Without scripts</strong> nothing is ever hidden: the script adds the class that hides, so it can always show.</T></li>
      </ul>

      <h2 className="gd-h2"><T>How to Build It</T></h2>
      <p className="gd-p"><T>
        React: <code>useFloatUp({'{'} children: true, key: tab {'}'})</code> gives a ref for the list; each direct child
        floats up, and again when <code>key</code> changes. Respawn, or any page: <code>floatUp(elements)</code>, which
        returns a function that stops it. Both add the class <code>nurvus-float-up</code> and take it off again once
        the part has landed.
      </T></p>
    </div>
  );
}

const POP_CODE = `import React from 'react';
import { Button, Dropdown, Layout, Panel, Text } from '@nurvus/ui';

function Pops() {
  const [state, setState] = React.useState('closed');
  // Shown: nurvus-pop-in. On the way out: nurvus-pop-out, kept on the page until it has played.
  const toggle = () => {
    if (state === 'open') { setState('leaving'); setTimeout(() => setState('closed'), 150); } else setState('open');
  };
  return (
    <Layout display="flex" itemSpacing={ 16 } style={ { minHeight: 220, alignItems: 'flex-start' } }>
      <Dropdown id="pattern-file" label="File" sections={ [{ items: [{ label: 'Rename', onClick: () => {} }, { label: 'Duplicate', onClick: () => {} }, { label: 'Move to a Folder', onClick: () => {} }] }] } />
      <div style={ { position: 'relative' } }>
        <Button type="secondary" aria-expanded={ state === 'open' } onClick={ toggle }>A Panel of Your Own</Button>
        { state !== 'closed' ? (
          <Panel
            className={ state === 'open' ? 'nurvus-pop-in' : 'nurvus-pop-out' }
            style={ { position: 'absolute', top: 'calc(100% + 4px)', left: 0, width: 240, '--nurvus-pop-origin': 'top left' } }
          >
            <Text>It grows out of the corner nearest its button, and shrinks back into it.</Text>
          </Panel>
        ) : null }
      </div>
    </Layout>
  );
}

<Pops />`;

// How Floating Parts Are Placed: each part's own numbers, read from src/floatFit.ts (FLOATS).
const FLOAT_PARTS = [
  ['Tooltip', 'Tooltip', FLOATS.tooltip, 'The side and the edge are its placement and align props. A label has nothing to scroll to.'],
  ['Dropdown', 'Dropdown', FLOATS.dropdown, 'Its align prop picks the edge of the button.'],
  ['Select', 'Select', FLOATS.select, 'A list wider than the window wraps its long options.'],
  ['DateField', 'DateField', FLOATS.calendar, 'The calendar. Fixed to the window, so a scrolling pane does not clip it.'],
  ['TimeField', 'TimeField', FLOATS.times, 'The list of times, from 640 wide; under that it is in a Sheet. At least as wide as its field.'],
];
const EDGE = { start: 'its start edge', center: 'its middle', end: 'its end edge' };

function FloatParts() {
  return (
    <div className="dx-table-scroll gd-tiers-box">
      <table className="gd-tiers" id="float-parts">
        <thead><tr><th>{ tx('Part') }</th><th>{ tx('Gap') }</th><th>{ tx('Opens') }</th><th>{ tx('Lines up with') }</th><th>{ tx('Cut to the room') }</th><th>{ tx('Notes') }</th></tr></thead>
        <tbody>
          { FLOAT_PARTS.map(([name, page, rules, note]) => (
            <tr key={ name }>
              <td><strong><a href={ href('Components', page) }>{ name }</a></strong></td>
              <td className="gd-value">{ rules.gap }</td>
              <td className="gd-value">{ tx(rules.side === 'top' ? 'above' : 'under') }</td>
              <td className="gd-value">{ tx(EDGE[rules.align]) }</td>
              <td className="gd-value">{ tx(rules.cut ? 'yes' : 'no') }</td>
              <td className="gd-use">{ tx(note) }</td>
            </tr>
          )) }
        </tbody>
      </table>
    </div>
  );
}

export function PopFromButton() {
  const { show, hide } = motion.dropdown;
  const tip = motion.tooltip.show;
  return (
    <div className="dx-page gd">
      <h1 className="dx-page-title">{ t('Grow from the Button') }</h1>
      <p className="dx-lede"><T>
        A menu, a popover or a small panel that a button opens grows out of that button: from { pct(show.from.scale) } of
        its size to whole, with a fade, from the corner nearest the button. It leaves the same way, backwards. So it is
        plain which button it belongs to, coming and going.
      </T></p>

      <h2 className="gd-h2"><T>Try It</T></h2>
      <p className="gd-p"><T>A Dropdown does it by itself. A panel of the app&apos;s own takes two classes.</T></p>
      <Example owner="Guide" code={ POP_CODE } />

      <h2 className="gd-h2"><T>The Rules</T></h2>
      <ul className="gd-list">
        <li><T><strong>From the button.</strong> The popup grows from the point on its edge nearest the button: its top left corner when it hangs under the button&apos;s left edge, top right when it lines up with the right, a bottom corner when it stands over the button.</T></li>
        <li><T><strong>{ pct(show.from.scale) }, not smaller.</strong> Far enough to see where it came from; near enough that its words never look like they zoom.</T></li>
        <li><T><strong>It leaves as it came.</strong> A popup that opens with motion and vanishes without it reads as a fault. Keep it on the page for the { s(hide.ms) } it takes.</T></li>
        <li><T><strong>Growing does not move it.</strong> Only its drawn size changes, so it is laid out, and can be measured, as if it were whole. Where it is laid out is the next section.</T></li>
        <li><T><strong>Not a <a href={ href('Components', 'Tooltip') }>Tooltip</a>.</strong> A tooltip is a label, not a panel: it keeps its own { Math.abs(tip.from.translatePx) }px slide in { s(tip.ms) }, and never grows.</T></li>
        <li><T><strong>Not a <a href={ href('Components', 'Modal') }>Modal</a> or a <a href={ href('Components', 'Sheet') }>Sheet</a>.</strong> Those belong to the page, not to a button, and have their own motion.</T></li>
      </ul>

      <h2 className="gd-h2" id="floating-parts"><T>How Floating Parts Are Placed</T></h2>
      <p className="gd-p"><T>
        Everything that opens beside a control is placed by the same three rules, from one file, so no part has a
        rule of its own to forget: a tooltip, a menu, a list, a calendar. A part gives only its own numbers. None of
        the rules needs a prop.
      </T></p>
      <ul className="gd-list">
        <li><T><strong>Shift.</strong> Where it would pass the left or right side of the window, it moves along until it ends { FLOAT_PADDING } inside. Its edge still follows the control where there is room.</T></li>
        <li><T><strong>Flip.</strong> Where the side it opens on has no room for it, { FLOAT_PADDING } from that edge of the window, and the other side has more, it takes the other side of the control, at the same gap.</T></li>
        <li><T><strong>Room.</strong> Where it is taller than the side it took, it is cut to that side&apos;s room and scrolls, so its last row can still be reached. It is never cut under { FLOAT_MIN_ROOM }, about three rows. A tooltip is never cut.</T></li>
        <li><T><strong>Before it shows, and while it is open.</strong> It is placed each time it opens, before it is seen, so it never opens in the wrong place. Open, it is placed again in any frame its control has moved: the window changes size, the page or a box the control is in scrolls, the layout shifts above it. Its own scrolling places nothing, and a cut list keeps where it was scrolled to.</T></li>
        <li><T><strong>Closed, it takes no room.</strong> A tooltip, a menu and a list wait in the page, hidden. A hidden part at its size still counts for how far a page can be slid, so each is shrunk to nothing once it has left, and is its size again the moment it opens: a control at the window&apos;s right edge never makes the page wider than the window.</T></li>
        <li><T><strong>The window is what it is kept inside.</strong> A box that clips what passes it (<code>overflow: hidden</code>) still clips a tooltip, a menu and a list, which sit beside their control in the page: give such a box the room. A calendar and a list of times are fixed to the window, above the page, and are not clipped.</T></li>
      </ul>
      <FloatParts />
      <p className="gd-p"><T>
        In <code>@nurvus/native</code> a Select&apos;s list, a Tooltip and a Heatmap&apos;s bubble keep the same rules
        with the same numbers, counted inside the screen&apos;s safe area. A DateField and a TimeField open in a Sheet
        there, so there is nothing to place. Each part&apos;s page has a Collisions example to try them.
      </T></p>

      <h2 className="gd-h2"><T>Measurements</T></h2>
      <Measures rows={ [
        ['Opens', `${s(show.ms)}, ${curve(show.easing)}`, 'Quick to start, soft to land. 0.15s reads as a snap over this distance.'],
        ['Closes', `${s(hide.ms)}, ${curve(hide.easing)}`, 'Leaving is faster than arriving: nobody watches it go.'],
        ['From', `${pct(show.from.scale)} of its size, see-through`, 'The same place it leaves to.'],
        ['Origin', 'the corner nearest the button', 'top left by default; --nurvus-pop-origin for a panel of your own.'],
      ] } />

      <h2 className="gd-h2"><T>Motion</T></h2>
      <ul className="gd-list">
        <li><T><strong>Reduced motion:</strong> a Dropdown opens and closes at once; a panel with the classes fades without growing.</T></li>
      </ul>

      <h2 className="gd-h2"><T>How to Build It</T></h2>
      <p className="gd-p"><T>
        <a href={ href('Components', 'Dropdown') }>Dropdown</a> has it built in. For a popover or panel of your own:
        the class <code>nurvus-pop-in</code> when it is shown and <code>nurvus-pop-out</code> on its way out, with
        <code> --nurvus-pop-origin</code> set to the point nearest the button (<code>top right</code>,
        <code> 24px 100%</code>). Both are in <code>@nurvus/ui</code>&apos;s CSS and read their numbers from the same
        file as the Dropdown.
      </T></p>
    </div>
  );
}
