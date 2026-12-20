import React from 'react';
import { Button, Tooltip } from '@nurvus/ui';
import metrics from '../../../src/components/Button/metrics.json';
import Example from '../examples/Example';
import { href } from '../router';
import './Guides.scss';
import './Patterns.scss';
import './PressHold.scss';

// From the docs' header switch (John, 19 Dec 2026: hold it 1 s for every theme; of the ring round it while held: "the
// line that goes around the button is perfect!! add this as a button or pattern"; the ring from 0.3 s: "when you
// combine them, its really fluid"). Button's onHold draws it; this page says when to use it.

const { time, ringDelay, cancelMove } = metrics.hold;
const s = (ms) => `${ms / 1000} s`;

const MEASURES = [
  ['Hold', s(time), 'Long enough that nobody does it by chance, short enough to feel like a shortcut. Button’s holdTime.'],
  ['Ring starts', `after ${s(ringDelay)}`, `A click is over well before it, so a click never shows a ring (at once, it “looks weird for a single click”).`],
  ['Ring fills', `in ${s(time - ringDelay)}`, 'The time left, from the top, round to the right; full the moment the hold is done.'],
  ['Ring', '2 wide, 1 out, the accent', 'Where the focus ring is, so it reads as “this button”. Its corners are the button’s + 3.'],
  ['Lets go', `moving ${cancelMove}px`, 'A finger that slides off a button is scrolling or changing its mind.'],
];

const CODE = `import { Button, Tooltip } from '@nurvus/ui';

<Tooltip id="add-tip" content={ <>Add one<br />Hold to add ten</> }>
  <Button icon="add" onClick={ addOne } onHold={ addTen }>Add</Button>
</Tooltip>
<Button type="secondary" onClick={ addTen }>Add Ten</Button>

// React Native (@nurvus/native): the same props; onHold is the long press.
<Button icon="add" onPress={ addOne } onHold={ addTen }>Add</Button>`;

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
      <h1 className="dx-page-title">Press and Hold</h1>
      <p className="dx-lede">
        A second action on the same button: press it for its own action, hold it { s(time) } for another. While it is
        held, a ring in the accent fills round it, so the wait shows it is working. It is a shortcut, never the only way.
        From this site&apos;s Day / Night switch, top right: hold it for every theme.
      </p>

      <h2 className="gd-h2">Try It</h2>
      <p className="gd-p">
        Press Add for one; hold it for ten. Add Ten does the same as the hold, for a keyboard, a screen reader, or anyone
        who never finds the hold.
      </p>
      <Counter />

      <h2 className="gd-h2">When to Use It</h2>
      <ul className="gd-list">
        <li><strong>More of the same choice:</strong> the Day / Night switch flips between two themes, held it offers all of them.</li>
        <li><strong>A bigger step:</strong> + adds one, held it adds ten.</li>
        <li><strong>Something easy to take back.</strong> Opening a menu (Esc closes it), a step you can step back. The hold acts while the finger is still down, so it must be easy to undo (WCAG 2.5.2).</li>
      </ul>

      <h2 className="gd-h2">When Not To</h2>
      <ul className="gd-list">
        <li><strong>The only way to something.</strong> Nobody sees a hold. The same choice must be somewhere else too: a key (↓ on the switch), a menu, a page (Themes).</li>
        <li><strong>Anything that removes, sends or pays.</strong> Those ask first, with a <a href={ href('Components', 'Button') }>Button</a> that says what happens.</li>
        <li><strong>A link.</strong> A held link opens the phone&apos;s own menu (Open in New Tab, Copy); Button&apos;s onHold is off with <code>href</code>.</li>
        <li><strong>Two holds side by side.</strong> One button with a hold per view, so it stays a surprise worth learning.</li>
      </ul>

      <h2 className="gd-h2">Say It</h2>
      <ul className="gd-list">
        <li><strong>In the tooltip, on its own line.</strong> The first line is the press (&ldquo;Night: Tokyo Neon&rdquo;), the second the hold (&ldquo;Hold, or press ↓, for every theme&rdquo;). The tooltip describes the button (<code>aria-describedby</code>), so a screen reader hears both.</li>
        <li><strong>Name the other way in the same line</strong>, when there is a key for it.</li>
      </ul>

      <h2 className="gd-h2">Measurements</h2>
      <p className="gd-p">In Button&apos;s metrics.json (<code>hold</code>), which @nurvus/native reads too.</p>
      <div className="dx-table-scroll gd-tiers-box">
        <table className="gd-tiers">
          <thead><tr><th>Part</th><th>Value</th><th>Why</th></tr></thead>
          <tbody>
            { MEASURES.map(([part, value, why]) => (
              <tr key={ part }><td><strong>{ part }</strong></td><td className="gd-value">{ value }</td><td className="gd-use">{ why }</td></tr>
            )) }
          </tbody>
        </table>
      </div>

      <h2 className="gd-h2">Keyboard, Screen Readers and Motion</h2>
      <ul className="gd-list">
        <li><strong>A keyboard has its own way</strong> (WCAG 2.1.1): a key on the button (↓ for a menu), or the button the hold stands in for. A key&apos;s Enter or Space is always the press.</li>
        <li><strong>Letting go after a hold does nothing more.</strong> The press does not also run, so a hold never flips the switch as well.</li>
        <li><strong>Not a gesture to learn</strong> (WCAG 2.5.1): one finger, held still, no path.</li>
        <li><strong>Reduced motion:</strong> the ring is whole at once, without sweeping round.</li>
        <li><strong>On a phone</strong> it is the long press: no copy or look-up bubble, no menu of the browser&apos;s own.</li>
      </ul>

      <h2 className="gd-h2">How to Build It</h2>
      <p className="gd-p">
        <a href={ href('Components', 'Button') }>Button</a>&apos;s <code>onHold</code>, and <code>holdTime</code> when it
        should not be { s(time) }. The ring, the wait before it, the click that is not passed on and the phone&apos;s long
        press are Button&apos;s own.
      </p>
      <Example owner="Guide" code={ CODE } mode="static" lang="text" />
    </div>
  );
}
