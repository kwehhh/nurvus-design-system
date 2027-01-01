import React from 'react';
import { Button, Tooltip } from '@nurvus/ui';
import metrics from '../../../src/components/Button/metrics.json';
import Example from '../examples/Example';
import { href } from '../router';
import { t } from '../i18n';
import T, { tx } from '../i18n/T';
import './Guides.scss';
import './Patterns.scss';
import './PressHold.scss';

// From the docs' header switch: hold it 1 s for every theme, with a line that goes round the button while held, from
// 0.3 s, so the two read as one fluid motion. Button's onHold draws it; this page says when to use it.

const { time, ringDelay, cancelMove } = metrics.hold;
const s = (ms) => `${ms / 1000} s`;

const MEASURES = [
  ['Hold', s(time), 'Long enough that nobody does it by chance, short enough to feel like a shortcut. Button’s holdTime.'],
  ['Ring starts', `after ${s(ringDelay)}`, `A click is over well before it, so a click never shows a ring (at once, it “looks weird for a single click”).`],
  ['Ring fills', `in ${s(time - ringDelay)}`, 'The time left, from the top, round to the right; full the moment the hold is done.'],
  ['Ring', '2 wide, 1 out, the accent', 'Where the focus ring is, so it reads as “this button”. Its corners are the button’s + 3.'],
  ['Ring on a row', 'inside the row', 'A list clips what leaves a row, and its rows are 4 apart. Its corners are the row’s.'],
  ['Lets go', `moving ${cancelMove}px`, 'A finger that slides off a button is scrolling or changing its mind.'],
];

const CODE = `import { Button, Tooltip } from '@nurvus/ui';

<Tooltip id="add-tip" content={ <>Add one<br />Hold to add ten</> }>
  <Button icon="add" onClick={ addOne } onHold={ addTen }>Add</Button>
</Tooltip>
<Button type="secondary" onClick={ addTen }>Add Ten</Button>

// React Native (@nurvus/native): the same props; onHold is the long press.
<Button icon="add" onPress={ addOne } onHold={ addTen }>Add</Button>

// A Menu's row: onHold on the item. A press follows the link; held, onHold runs in its place.
<Menu sections={ [{ items: [
  { label: 'Reminders', href: '/reminders', onHold: openCalendar },
] }] } />

// Your own element: spread the hook's handlers on it, and say its corner for the ring.
import { useHold } from '@nurvus/ui';

function Card({ onOpen, onPeek }) {
  const hold = useHold(onPeek, 1000, { onClick: onOpen });
  return <div role="button" tabIndex={ 0 } style={ { '--nurvus-hold-radius': '12px' } } { ...hold }>Open</div>;
}

// Respawn: the same on an element you made.
import { watchHold } from '@nurvus/ui/respawn';

watchHold(card, onPeek);`;

/** The page's own try-out: Add, and held, ten; Add Ten is the other way. */
function Counter() {
  const [n, setN] = React.useState(0);
  return (
    <div className="ph-demo">
      <Tooltip id="ph-add-tip" content={ <>Add one<br />Hold to add ten</> }>
        <Button icon="add" onClick={ () => setN((v) => v + 1) } onHold={ () => setN((v) => v + 10) }>Add</Button>
      </Tooltip>
      <Button type="secondary" onClick={ () => setN((v) => v + 10) }>Add Ten</Button>
      <span className="ph-count" role="status">{ n }</span>
    </div>
  );
}

export default function PressHoldPage() {
  return (
    <div className="dx-page gd ph">
      <h1 className="dx-page-title">{ t('Press and Hold') }</h1>
      <p className="dx-lede"><T>
        A second action on the same button: press it for its own action, hold it { s(time) } for another. While it is
        held, a ring in the accent fills round it, so the wait shows it is working. It is a shortcut, never the only way.
        From this site&apos;s Day / Night switch, top right: hold it for every theme.
      </T></p>

      <h2 className="gd-h2"><T>Try It</T></h2>
      <p className="gd-p"><T>
        Press Add for one; hold it for ten. Add Ten does the same as the hold, for a keyboard, a screen reader, or anyone
        who never finds the hold.
      </T></p>
      <Counter />

      <h2 className="gd-h2"><T>Where It Works</T></h2>
      <ul className="gd-list">
        <li><T><strong>A Button:</strong> <code>onHold</code>. The ring is drawn round it, 1 out.</T></li>
        <li><T><strong>A Menu&apos;s row:</strong> <code>onHold</code> on the item, a link or an action. The ring is drawn inside the row, where its focus ring is, as the list clips what leaves a row. Held, a link row is not followed; a mouse&apos;s right click still opens the browser&apos;s own menu on it.</T></li>
        <li><T><strong>Your own element:</strong> the <code>useHold</code> hook in React, <code>watchHold</code> in Respawn. Both draw the same ring; say the element&apos;s corner in <code>--nurvus-hold-radius</code>.</T></li>
      </ul>
      <p className="gd-p"><T>
        Wherever it is, a hold is only ever a shortcut to something also reachable another way, and the ring is the sign
        that a hold does something: whatever can be held draws it, and nothing that cannot be held does.
      </T></p>

      <h2 className="gd-h2"><T>When to Use It</T></h2>
      <ul className="gd-list">
        <li><T><strong>More of the same choice:</strong> the Day / Night switch flips between two themes, held it offers all of them.</T></li>
        <li><T><strong>A bigger step:</strong> + adds one, held it adds ten.</T></li>
        <li><T><strong>Something easy to take back.</strong> Opening a menu (Esc closes it), a step you can step back. The hold acts while the finger is still down, so it must be easy to undo (WCAG 2.5.2).</T></li>
      </ul>

      <h2 className="gd-h2"><T>When Not To</T></h2>
      <ul className="gd-list">
        <li><T><strong>The only way to something.</strong> Nobody sees a hold. The same choice must be somewhere else too: a key (↓ on the switch), a menu, a page (Themes).</T></li>
        <li><T><strong>Anything that removes, sends or pays.</strong> Those ask first, with a <a href={ href('Components', 'Button') }>Button</a> that says what happens.</T></li>
        <li><T><strong>A link among words, or one drawn as a button.</strong> A held link opens the phone&apos;s own menu (Open in New Tab, Copy); Button&apos;s onHold is off with <code>href</code>. A Menu&apos;s row is the one link that can be held: the hold takes the long press&apos;s place there.</T></li>
        <li><T><strong>Two holds side by side.</strong> One button with a hold per view, so it stays a surprise worth learning.</T></li>
      </ul>

      <h2 className="gd-h2"><T>Say It</T></h2>
      <ul className="gd-list">
        <li><T><strong>In the tooltip, on its own line.</strong> The first line is the press (&ldquo;Night: Tokyo Neon&rdquo;), the second the hold (&ldquo;Hold, or press ↓, for every theme&rdquo;). The tooltip describes the button (<code>aria-describedby</code>), so a screen reader hears both.</T></li>
        <li><T><strong>Name the other way in the same line</strong>, when there is a key for it.</T></li>
      </ul>

      <h2 className="gd-h2"><T>Measurements</T></h2>
      <p className="gd-p"><T>In Button&apos;s metrics.json (<code>hold</code>), which @nurvus/native reads too.</T></p>
      <div className="dx-table-scroll gd-tiers-box">
        <table className="gd-tiers">
          <thead><tr><th>{ tx('Part') }</th><th>{ tx('Value') }</th><th>{ tx('Why') }</th></tr></thead>
          <tbody>
            { MEASURES.map(([part, value, why]) => (
              <tr key={ part }><td><strong>{ tx(part) }</strong></td><td className="gd-value">{ tx(value) }</td><td className="gd-use">{ tx(why) }</td></tr>
            )) }
          </tbody>
        </table>
      </div>

      <h2 className="gd-h2"><T>Keyboard, Screen Readers and Motion</T></h2>
      <ul className="gd-list">
        <li><T><strong>A keyboard has its own way</strong> (WCAG 2.1.1): a key on the button (↓ for a menu), or the button the hold stands in for. A key&apos;s Enter or Space is always the press.</T></li>
        <li><T><strong>Letting go after a hold does nothing more.</strong> The press does not also run, so a hold never flips the switch as well.</T></li>
        <li><T><strong>Not a gesture to learn</strong> (WCAG 2.5.1): one finger, held still, no path.</T></li>
        <li><T><strong>Reduced motion:</strong> the ring is whole at once, without sweeping round.</T></li>
        <li><T><strong>On a phone</strong> it is the long press: no copy or look-up bubble, no menu of the browser&apos;s own.</T></li>
      </ul>

      <h2 className="gd-h2"><T>How to Build It</T></h2>
      <p className="gd-p"><T>
        <a href={ href('Components', 'Button') }>Button</a>&apos;s <code>onHold</code>, and <code>holdTime</code> when it
        should not be { s(time) }. The ring, the wait before it, the click that is not passed on and the phone&apos;s long
        press are Button&apos;s own.
      </T></p>
      <p className="gd-p"><T>
        A <a href={ href('Components', 'Menu') }>Menu</a> row takes <code>onHold</code> and <code>holdTime</code> on its
        item. For your own element, spread what <code>useHold(onHold, holdTime)</code> returns on it; in Respawn,
        call <code>watchHold(element, onHold, holdTime)</code>.
      </T></p>
      <Example owner="Guide" code={ CODE } mode="static" lang="text" />
    </div>
  );
}
