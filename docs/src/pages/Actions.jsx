import React from 'react';
import { Button } from '@nurvus/ui';
import { href } from '../router';
import './Guides.scss';
import './Patterns.scss';

/** A drawn example: a desk's row, or a phone's stack, with a caption under it. */
function Demo({ phone = false, caption, children }) {
  return (
    <figure className={ `pt-demo${phone ? ' pt-demo-phone' : ''}` }>
      <div className="pt-demo-stage">
        <div className={ phone ? 'pt-stack' : 'pt-row' }>{ children }</div>
      </div>
      <figcaption>{ caption }</figcaption>
    </figure>
  );
}

// What the rules turned up, in NURVUS and in FieldRun.
const FINDINGS = [
  ['FieldRun’s template editor', 'had Remove Template, then Save Changes, and on a phone Remove on top.', 'Save Changes, then Remove Template; on a phone, Save on top (John, 8 Dec 2026).'],
  ['Its Remove Template', 'was a ghost button, words with no box, beside a filled Save.', 'A secondary button, a box of its own at Save’s height (John, 8 Dec 2026: “the ghost button as a secondary button”).'],
  ['Its confirm', 'had Keep It, then the red Remove Template.', 'The red Remove Template, then Keep It, the same size.'],
  ['NURVUS’s own Sheet example', 'had Cancel, then Send to the Runner.', 'Send to the Runner, then Cancel, secondary (John, 8 Dec 2026).'],
  ['FieldRun’s profile photo and company logo', 'had Change Photo, then a red ghost Remove: red words with no box (John, 8 Dec 2026: option 12a).', 'Change Photo stays secondary; Remove is the filled red button, and still asks (John, 9 Dec 2026: “Make the remove buttons actual red buttons.. no ghost button”).'],
  ['FieldRun’s template editor, again', 'had Save Changes, then a secondary Remove Template, and no way out but the back arrow.', 'Save Changes, Cancel, then the red Remove Template (John, 10 Dec 2026: “remove template should be red, also add a cancel button”).'],
  ['FieldRun’s sheets and forms', 'ended with a ghost Cancel: words with no box under a filled action (Company details, Send This Run).', 'Cancel is secondary, a box at the action’s size, as Keep It is (John, 8 Dec 2026: “make cancel a secondary button”).'],
];

/** Patterns: where buttons go, in what order, and which kind each one is. */
export default function Actions() {
  return (
    <div className="dx-page gd">
      <h1 className="dx-page-title">Actions</h1>
      <p className="dx-lede">
        Where buttons go, in what order, and which kind each is. The kinds themselves are
        on <a href={ href('Components', 'Button') }>Button</a> and <a href={ href('Components', 'LinkButton') }>LinkButton</a>;
        the words on them are on <a href={ href('Patterns', 'Writing') }>Writing</a>.
      </p>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">1</span>One primary per view or section</h2>
      <p className="gd-p">
        The filled <code>primary</code> button is the one thing to do next. Everything beside it is <code>secondary</code>,
        or <code>ghost</code> among words, but a remove, which is red (rule 3). Two blue buttons side by side ask the
        reader to choose between them.
      </p>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">2</span>The action first</h2>
      <p className="gd-p">
        In a row, the button the person came for comes first: Save Changes, then Cancel, then Remove Template. On a
        phone the row stacks, and it is on top. In a confirm, the go-ahead comes first, then the way out. John, 8 Dec
        2026: &ldquo;save goes first... then on mobile, it will be the top button as well&rdquo;.
      </p>
      <div className="pt-demos">
        <Demo caption="A desk: the action, the way out, then the remove">
          <Button>Save Changes</Button>
          <Button type="secondary">Cancel</Button>
          <Button type="danger">Remove Template</Button>
        </Demo>
        <Demo phone caption="A phone: the action on top">
          <Button>Save Changes</Button>
          <Button type="secondary">Cancel</Button>
          <Button type="danger">Remove Template</Button>
        </Demo>
      </div>
      <p className="gd-p">
        <strong>The order on screen is the order in the code.</strong> Never move a button with <code>row-reverse</code>{ ' ' }
        or <code>order</code>: Tab and a screen reader follow the code, so they would meet the buttons in a different
        order from the eye (WCAG 1.3.2 and 2.4.3). Write them in the order they are seen.
      </p>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">3</span>A remove is red, and asks first</h2>
      <p className="gd-p">
        A button that removes or deletes is <code>danger</code> wherever it stands, and asks first
        (<a href={ href('Components', 'Button') }>Button</a>). Alone: Delete My Account on a settings page. Beside the thing
        it removes, after a quiet action of its own: a photo&apos;s Change Photo, then Remove. In a form&apos;s row, last,
        after its action and Cancel: Save Changes, Cancel, then Remove Template, so the eye meets the action first and the
        remove last. Pressed, it asks, and the go-ahead in that question is the red one too. John, 10 Dec 2026:
        &ldquo;remove template should be red&rdquo; (it was <code>secondary</code> beside Save from 8 Dec).
      </p>
      <div className="pt-demos">
        <Demo caption="Beside what it removes: Change Photo, then a red Remove">
          <Button type="secondary">Change Photo</Button>
          <Button type="danger">Remove</Button>
        </Demo>
        <Demo caption="In a form&apos;s row: last, after the action and Cancel">
          <Button>Save Changes</Button>
          <Button type="secondary">Cancel</Button>
          <Button type="danger">Remove Template</Button>
        </Demo>
      </div>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">4</span>A confirm: the red go-ahead, then Keep It, the same size</h2>
      <p className="gd-p">
        The confirm says what goes (&ldquo;Remove your photo?&rdquo;). The go-ahead is the same <code>danger</code> button
        that names the action; the way out is a <code>secondary</code> at the same size that says what stays. In a short
        row the two can take the place of the button that asked; otherwise
        a <a href={ href('Components', 'Sheet') }>Sheet</a> asks, as FieldRun&apos;s template editor does now that its row
        has three buttons.
      </p>
      <div className="pt-demos">
        <Demo caption="Asked in place: the go-ahead, then the way out">
          <Button type="danger">Remove Template</Button>
          <Button type="secondary">Keep It</Button>
        </Demo>
        <Demo phone caption="A phone: the go-ahead on top">
          <Button type="danger">Remove Photo</Button>
          <Button type="secondary">Keep It</Button>
        </Demo>
      </div>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">5</span>A sheet or a form: its action, then a secondary Cancel</h2>
      <p className="gd-p">
        A sheet or a form that does a task (request changes, give a run back, edit company details) ends with its
        action, then Cancel as <code>secondary</code>: a box of its own at the action&apos;s size, as Keep It is in a
        confirm, so the way out reads as a button, not as words under it. A sheet that asks before a remove uses
        rule 4 instead.
      </p>
      <div className="pt-demos">
        <Demo caption="Request changes: send, then close">
          <Button>Send to the Runner</Button>
          <Button type="secondary">Cancel</Button>
        </Demo>
      </div>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">6</span>A small action for one field sits at the end of its label</h2>
      <p className="gd-p">
        An action that belongs to one field (+ New Template beside a template picker, Use My Location beside an address)
        is a <a href={ href('Components', 'LinkButton') }>LinkButton</a> at the end of that field&apos;s label: no box,
        24 tall, its keyboard focus a slim ring. Working, its ring stands on the field&apos;s right edge. Among other
        buttons, use a ghost Button instead, so the row shares a height.
      </p>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">7</span>One size per row</h2>
      <p className="gd-p">
        Buttons side by side share a size, and a field beside a button matches its height
        (<a href={ href('Components', 'Button') }>Button</a>). A row of options a person picks from is
        a <a href={ href('Components', 'ButtonGroup') }>ButtonGroup</a>.
      </p>

      <h2 className="gd-h2">What the rules turned up</h2>
      <div className="dx-table-scroll">
        <table className="gd-tiers">
          <thead><tr><th>Where</th><th>Was</th><th>Now</th></tr></thead>
          <tbody>
            { FINDINGS.map(([where, was, now]) => (
              <tr key={ where }><td><strong>{ where }</strong></td><td className="gd-use">{ was }</td><td className="gd-use">{ now }</td></tr>
            )) }
          </tbody>
        </table>
      </div>
    </div>
  );
}
