import React from 'react';
import { Button, Sheet, Text } from '@nurvus/ui';
import { href } from '../router';
import './Guides.scss';
import './Patterns.scss';

/** A drawn example: a desk's row, or a phone's (a row of two, or a stack), with a caption under it. */
function Demo({ phone = false, stack = phone, caption, children }) {
  return (
    <figure className={ `pt-demo${phone ? ' pt-demo-phone' : ''}` }>
      <div className="pt-demo-stage">
        <div className={ stack ? 'pt-stack' : 'pt-row' }>{ children }</div>
      </div>
      <figcaption>{ caption }</figcaption>
    </figure>
  );
}

/** Rule 8, live: a sheet from the foot and one beside the page, each with the Close beside its title. */
function CloseDemo() {
  const [open, setOpen] = React.useState(null);
  const close = () => setOpen(null);
  return (
    <div className="pt-demos">
      <figure className="pt-demo pt-demo-phone">
        <div className="pt-demo-stage">
          <div className="pt-head">
            <Text weight="semibold">Watchers</Text>
            <Button type="ghost" tone="muted" icon="close" aria-label="Close" />
          </div>
          <Text tone="muted">They&apos;ll get a notification when the photos are in.</Text>
        </div>
        <figcaption>The × beside the title, in reach from anywhere in the sheet</figcaption>
      </figure>
      <Demo caption="Open one: the × closes it, from the foot or beside the page; Esc and a click behind still work">
        <Button type="secondary" onClick={ () => setOpen('bottom') }>Open From the Foot</Button>
        <Button type="secondary" onClick={ () => setOpen('right') }>Open Beside the Page</Button>
      </Demo>
      <Sheet visible={ open === 'bottom' } onClose={ close } title="Request Changes" footer={ <><Button type="secondary" onClick={ close }>Cancel</Button><Button onClick={ close }>Send</Button></> }>
        <Text>The × is the way out from anywhere in it; Cancel is the way out beside Send.</Text>
      </Sheet>
      <Sheet visible={ open === 'right' } side="right" onClose={ close } title="Notifications">
        <Text>Beside the page, the same × in the same place.</Text>
      </Sheet>
    </div>
  );
}

// What the rules turned up, in NURVUS and in FieldRun.
const FINDINGS = [
  ['NURVUS’s Sheet, from the foot', 'had no Close: only Esc and a click behind it, which nobody sees, and a phone has neither.', 'A Close beside its title on every sheet, as the side sheet and Modal had (rule 8). FieldRun’s Sheet the same.'],
  ['FieldRun’s run page, its foot bar', 'had Finish Run 48 tall, Remind All 32 and Request Changes 40 in one row (rule 7).', 'All three 40, the size of the page’s other main buttons.'],
  ['FieldRun’s template editor', 'had Remove Template, then Save Changes, and on a phone Remove on top.', 'Save Changes, then Remove Template; on a phone, Save on top (John, 8 Dec 2026).'],
  ['Its Remove Template', 'was a ghost button, words with no box, beside a filled Save.', 'A secondary button, a box of its own at Save’s height (John, 8 Dec 2026: “the ghost button as a secondary button”).'],
  ['Its confirm', 'had Keep It, then the red Remove Template.', 'The red Remove Template, then Keep It, the same size.'],
  ['NURVUS’s own Sheet example', 'had Cancel, then Send to the Runner.', 'Send to the Runner, then Cancel, secondary (John, 8 Dec 2026).'],
  ['FieldRun’s profile photo and company logo', 'had Change Photo, then a red ghost Remove: red words with no box (John, 8 Dec 2026: option 12a).', 'Change Photo stays secondary; Remove is the filled red button, and still asks (John, 9 Dec 2026: “Make the remove buttons actual red buttons.. no ghost button”).'],
  ['FieldRun’s template editor, again', 'had Save Changes, then a secondary Remove Template, and no way out but the back arrow.', 'Save Changes, Cancel, then the red Remove Template (John, 10 Dec 2026: “remove template should be red, also add a cancel button”).'],
  ['FieldRun’s sheets and forms', 'ended with a ghost Cancel: words with no box under a filled action (Company details, Send This Run).', 'Cancel is secondary, a box at the action’s size, as Keep It is (John, 8 Dec 2026: “make cancel a secondary button”).'],
  ['Every row, NURVUS’s and FieldRun’s', 'put the action first: Save Changes, then Cancel; a confirm’s go-ahead, then Keep It (8 Dec 2026).', 'The way out first, the action at the right edge, as Apple and Material order a row (John, 19 Dec 2026: “Cancel | Save everywhere”). FieldRun’s rows follow one at a time.'],
  ['FieldRun’s confirms (Remove File and nine more)', 'stacked the red go-ahead on top and Keep under it on a phone (rule 4 until 19 Dec 2026).', 'Keep, then the red go-ahead, in one row at the sheet’s foot, as Cancel | Save Details (John, 19 Dec 2026, of Remove File: “match the Cancel and Save Details button style”).'],
  ['FieldRun’s Edit Details', 'had Save Details in the middle of the sheet and Done at its end, and the sheet’s 48 under its content sat outside what scrolls, cutting the last row off.', 'Cancel | Save Details in the sheet’s footer, pinned, sharing the width (option C2; John, 19 Dec 2026: “YES C2 works”).'],
  ['NURVUS’s Modal and Sheet footers', 'cut their row into two equal halves whatever the words, so on a phone Create Your Account ran past its half (white words on a white Modal) and React Native cut it to “Create Y…”.', 'Side by side while each fits at its own width, the shorter one taking what is left; otherwise stacked, full width, the action on top and first for Tab too, in React, Respawn and React Native (John, 21 Dec 2026: “1A 2B”).'],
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

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">1</span>One Primary per View or Section</h2>
      <p className="gd-p">
        The filled <code>primary</code> button is the one thing to do next. Everything beside it is <code>secondary</code>,
        or <code>ghost</code> among words, but a remove, which is red (rule 3). Two blue buttons side by side ask the
        reader to choose between them. Equal choices with no next thing among them (a sign-in&apos;s Continue with
        Google, Continue with Apple) are each an <code>outline</code>: white with a hairline.
      </p>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">2</span>The Way Out, Then the Action</h2>
      <p className="gd-p">
        In a row, the way out comes first and the button the person came for last, at the right edge, where the eye
        ends and the thumb rests: Cancel, then Save Changes. It is the platforms&apos; order. Apple: &ldquo;Cancel buttons
        are typically on the leading side of a row&rdquo;; Material: &ldquo;The confirmation button is always closest to
        the edge&rdquo;. On a phone a row of two stays a row while each button has room for its own width, its words and
        its 16 on each side, with the gap between; otherwise the two stack, full width, 8 apart
        (<a href={ href('Components', 'Button') }>Button</a> › Side by Side, or Stacked; John, 21 Dec 2026: &ldquo;1A&rdquo;).
        When buttons must stack (three of them, or long words), the action is on top and the way out under it, as both
        platforms stack them. John, 19 Dec 2026, for every row: &ldquo;Cancel | Save everywhere&rdquo; (from 8 Dec it was
        the action first).
      </p>
      <div className="pt-demos">
        <Demo caption="A desk: the way out, then the action at the edge">
          <Button type="secondary">Cancel</Button>
          <Button>Save Changes</Button>
        </Demo>
        <Demo phone stack={ false } caption="A phone: a row of two stays a row">
          <Button type="secondary">Cancel</Button>
          <Button>Save</Button>
        </Demo>
        <Demo phone caption="A phone, two long ones: the action on top">
          <Button>Create Your Account</Button>
          <Button type="secondary">Keep Editing</Button>
        </Demo>
        <Demo phone caption="A phone, three: the action on top">
          <Button>Save Changes</Button>
          <Button type="secondary">Cancel</Button>
          <Button type="danger">Remove Template</Button>
        </Demo>
      </div>
      <p className="gd-p">
        <strong>The order on screen is the order in the code.</strong> Never move a button with <code>row-reverse</code>{ ' ' }
        or <code>order</code>: Tab and a screen reader follow the code, so they would meet the buttons in a different
        order from the eye (WCAG 1.3.2 and 2.4.3). Write them in the order they are seen: a stack is written top
        first, not as the row turned round. A <a href={ href('Components', 'Modal') }>Modal</a>&apos;s
        or <a href={ href('Components', 'Sheet') }>Sheet</a>&apos;s <code>footer</code> is written as its row, the way out
        first; when its buttons stack, the footer turns their order round itself, in the code of the page, not with CSS,
        so the action comes first there too and Tab still follows the eye (John, 21 Dec 2026: &ldquo;1A&rdquo;).
      </p>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">3</span>A Remove Is Red, and Asks First</h2>
      <p className="gd-p">
        A button that removes or deletes is <code>danger</code> wherever it stands, and asks first
        (<a href={ href('Components', 'Button') }>Button</a>). Alone: Delete My Account on a settings page. Beside the thing
        it removes, after a quiet action of its own: a photo&apos;s Change Photo, then Remove. In a form&apos;s row, first
        and set apart at the left, with Cancel and the action together at the right edge: Remove Template, then Cancel,
        Save Changes, so a hurried press at the edge never lands on the remove. On a phone&apos;s stack it is last, under
        Cancel. Pressed, it asks, and the go-ahead in that question is the red one too. John, 10 Dec 2026:
        &ldquo;remove template should be red&rdquo; (it was <code>secondary</code> beside Save from 8 Dec).
      </p>
      <div className="pt-demos">
        <Demo caption="Beside what it removes: Change Photo, then a red Remove">
          <Button type="secondary">Change Photo</Button>
          <Button type="danger">Remove</Button>
        </Demo>
        <Demo caption="In a form&apos;s row: the remove apart at the left, the action at the edge">
          <Button type="danger">Remove Template</Button>
          <span className="pt-gap" aria-hidden="true" />
          <Button type="secondary">Cancel</Button>
          <Button>Save Changes</Button>
        </Demo>
      </div>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">4</span>A Confirm: Keep It, Then the Red Go-Ahead, in One Row</h2>
      <p className="gd-p">
        The confirm says what goes (&ldquo;Remove this file?&rdquo;). The way out is a <code>secondary</code> that says
        what stays, on the left; the go-ahead is the <code>danger</code> button that names the action, on the right, the
        same size. On a phone too they are one row sharing the width, as Apple&apos;s two-button alerts and
        Material&apos;s dialogs set them, and as rule 5 sets a sheet&apos;s Cancel and its action: one way out, one way on,
        in the same places everywhere. Each keeps at least its own width; when the two don&apos;t fit side by side at
        their own widths, they stack, full width, the go-ahead on top (John, 21 Dec 2026: &ldquo;1A 2B&rdquo;). In a <a href={ href('Components', 'Modal') }>Modal</a> from 640 wide up the two sit
        at its right edge instead, each its own width, as macOS and Material set a dialog&apos;s buttons (John, 20 Dec
        2026, on the Modal test card: &ldquo;these are the settings I like&rdquo;). When a <a href={ href('Components', 'Sheet') }>Sheet</a> asks, the row is its
        pinned <code>footer</code>. In a short row the two can take the place of the button that asked; otherwise a
        Sheet asks, as FieldRun&apos;s template editor does now that its row has three buttons. John, 19 Dec 2026, of
        FieldRun&apos;s Remove File (stacked, red on top): &ldquo;Should we also update the Remove File Keep file button
        structure to match the Cancel and Save Details button style we just changed?&rdquo;
      </p>
      <div className="pt-demos">
        <Demo caption="Asked in place: the way out, then the go-ahead">
          <Button type="secondary">Keep It</Button>
          <Button type="danger">Remove Template</Button>
        </Demo>
        <Demo phone stack={ false } caption="A phone: one row, at the sheet&apos;s foot">
          <Button type="secondary">Keep File</Button>
          <Button type="danger">Remove File</Button>
        </Demo>
      </div>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">5</span>A Sheet: Cancel, Then Its Action, Pinned at Its Foot</h2>
      <p className="gd-p">
        A sheet that does a task (request changes, edit the details, give a run back) puts its two buttons in
        its <a href={ href('Components', 'Sheet') }>Sheet</a>&apos;s <code>footer</code>: Cancel as <code>secondary</code> on
        the left, the action on the right, sharing the width (each at least its own width; stacked, the action on top,
        when the two don&apos;t fit), pinned under a hairline while the rest scrolls. Both stay
        in reach however long the sheet, with the keyboard up too: a row of two takes about half the height of a stack,
        so more of the field being typed in stays in view. A form on a page ends the same way, in a row. A sheet that
        asks before a remove uses rule 4. John, 19 Dec 2026, of FieldRun&apos;s Edit Details (option C2): &ldquo;YES C2
        works&rdquo;.
      </p>
      <div className="pt-demos">
        <Demo phone stack={ false } caption="Request changes: close, then send, at the sheet&apos;s foot">
          <Button type="secondary">Cancel</Button>
          <Button>Send</Button>
        </Demo>
      </div>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">6</span>A Small Action for One Field Sits at the End of Its Label</h2>
      <p className="gd-p">
        An action that belongs to one field (+ New Template beside a template picker, Use My Location beside an address)
        is a <a href={ href('Components', 'LinkButton') }>LinkButton</a> at the end of that field&apos;s label: no box,
        24 tall, its keyboard focus a slim ring. Working, its ring stands on the field&apos;s right edge. Among other
        buttons, use a ghost Button instead, so the row shares a height.
      </p>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">7</span>One Size per Row</h2>
      <p className="gd-p">
        Buttons side by side share a size, and a field beside a button matches its height
        (<a href={ href('Components', 'Button') }>Button</a>). A row of options a person picks from is
        a <a href={ href('Components', 'ButtonGroup') }>ButtonGroup</a>.
      </p>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">8</span>Every Modal and Popover Has a Close You Can See</h2>
      <p className="gd-p">
        Whatever opens over the page and holds the keyboard inside it
        (a <a href={ href('Components', 'Sheet') }>Sheet</a>, a <a href={ href('Components', 'Modal') }>Modal</a>,
        a <a href={ href('Components', 'FullPageModal') }>FullPageModal</a>, a popover with controls in it) has a Close
        you can see: a ghost × named &ldquo;Close&rdquo;, beside its title, the same on every side it comes from. Esc and a
        click on the page behind close it too, but neither can be seen, and on a phone neither exists: a person who
        doesn&apos;t know them, or uses a switch or a screen reader, needs a button (WCAG 2.1.2, No Keyboard Trap; the
        ARIA dialog pattern asks for a visible close in the tab order). A Cancel in the footer stays: it is the way out
        beside the action (rule 5), and the × is the way out from anywhere in it. Not for a menu or a list that drops
        down: choosing closes it, and Esc, Tab or a click away (the ARIA menu pattern), nor for a Tooltip, which holds
        nothing to press.
      </p>
      <CloseDemo />

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">9</span>What Phone Apps Do</h2>
      <p className="gd-p">
        Checked 19 Dec 2026 against the platforms&apos; guides and apps people use (John: &ldquo;which method is most
        common for mobile apps?&rdquo;). Nobody publishes counts; this is what the guides say and the apps do.
      </p>
      <ul className="gd-list">
        <li><strong>Native iPhone apps: Cancel and Save in the top bar.</strong> Apple: &ldquo;for sheets with a single
          view, the Cancel button belongs on the leading edge of the top toolbar. When present, the Done button belongs on
          the trailing edge&rdquo; (<a href="https://developer.apple.com/design/human-interface-guidelines/sheets">Human Interface Guidelines: Sheets</a>).
          SwiftUI places them there by itself (<a href="https://developer.apple.com/documentation/swiftui/toolbaritemplacement/cancellationaction">cancellationAction</a>, <a href="https://developer.apple.com/documentation/swiftui/toolbaritemplacement/confirmationaction">confirmationAction</a>).</li>
        <li><strong>Native Android apps: a form&apos;s X and Save in the top bar; a short dialog&apos;s buttons in a row.</strong> Material:
          &ldquo;To save a selection in a full-screen dialog, use Save. The close icon or dismissive action, such as Cancel
          or Back, should close the dialog&rdquo;; in a dialog, &ldquo;The confirmation button is always closest to the
          edge&rdquo; and, when it scrolls, &ldquo;buttons pinned at the bottom&rdquo; (<a href="https://m3.material.io/components/dialogs/guidelines">Material 3: Dialogs</a>).
          Google Calendar: &ldquo;At the top right, tap Save&rdquo; (<a href="https://support.google.com/calendar/answer/72143">Create an event</a>).</li>
        <li><strong>The web on a phone, and filter sheets: a row pinned at the foot.</strong> The way out on the left,
          the action on the right: Airbnb&apos;s filters (Clear all, then Show 1,000+ places), Ant Design
          Mobile&apos;s <a href="https://mobile.ant.design/components/dialog">Dialog</a>. Ionic&apos;s <a href="https://ionicframework.com/docs/api/modal">Modal</a>, made
          for both, puts them in its top bar, as the native apps do.</li>
        <li><strong>Stacked, the action on top:</strong> for a yes-or-no question or long words. Material marks it
          &ldquo;Caution: Stacked buttons accommodate longer button text, but take up more room.&rdquo;</li>
      </ul>
      <p className="gd-p">
        <strong>NURVUS pins the row at the sheet&apos;s foot</strong> (rule 5): one way on the web and in a React Native
        app, where the thumb is, with the platforms&apos; order. An app that is native only may put Cancel and Save in its
        top bar instead, as its platform does; keep the order: the way out leading, the action trailing.
      </p>

      <h2 className="gd-h2">What the Rules Turned Up</h2>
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
