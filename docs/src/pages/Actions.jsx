import React from 'react';
import { Button, Layout, Sheet, Text, ToastHost, toast } from '@nurvus/ui';
import { href } from '../router';
import { t } from '../i18n';
import T, { tx } from '../i18n/T';
import './Guides.scss';
import './Patterns.scss';

/** A drawn example: a desk's row, or a phone's (a row of two, or a stack), with a caption under it. */
function Demo({ phone = false, stack = phone, caption, children }) {
  return (
    <figure className={ `pt-demo${phone ? ' pt-demo-phone' : ''}` }>
      <div className="pt-demo-stage">
        <div className={ stack ? 'pt-stack' : 'pt-row' }>{ children }</div>
      </div>
      <figcaption>{ tx(caption) }</figcaption>
    </figure>
  );
}

/**
 * Rule 10, drawn: a row of buttons with each one's box outlined (a ghost has no box at rest), and under it the space
 * between each two, read from the page (getBoundingClientRect), so the words can't drift from what is drawn.
 */
function GapDemo({ end = false, caption, children }) {
  const row = React.useRef(null);
  const [gaps, setGaps] = React.useState([]);
  React.useEffect(() => {
    const read = () => {
      const boxes = [...row.current.children].map((el) => el.getBoundingClientRect());
      // Only between two on one line: a row that wrapped has no gap to read across its lines.
      setGaps(boxes.slice(1).map((box, i) => (Math.abs(box.top - boxes[i].top) < boxes[i].height / 2 ? Math.round(box.left - boxes[i].right) : null)));
    };
    read();
    const resize = new ResizeObserver(read);
    resize.observe(row.current);
    return () => resize.disconnect();
  }, []);
  const between = gaps.filter((gap) => gap !== null);
  return (
    <figure className="pt-demo">
      <div className="pt-demo-stage">
        <div className={ `pt-row pt-boxes${end ? ' pt-row-end' : ''}` } ref={ row }>{ children }</div>
      </div>
      <figcaption>
        { tx(caption) }
        { between.length > 0 && <> { tx('Measured, box to box:') } { between.join(', ') } px.</> }
      </figcaption>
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
        <figcaption><T>The × beside the title, in reach from anywhere in the sheet</T></figcaption>
      </figure>
      <Demo caption="Open one: the × closes it, from the foot or beside the page; Esc and a click behind still work">
        <Button type="secondary" onClick={ () => setOpen('bottom') }>Open From the Foot</Button>
        <Button type="secondary" onClick={ () => setOpen('right') }>Open Beside the Page</Button>
      </Demo>
      <Sheet visible={ open === 'bottom' } onClose={ close } title="Request Changes" footer={ <><Button type="secondary" onClick={ close }>Cancel</Button><Button onClick={ close }>Send</Button></> }>
        <Text><T>The × is the way out from anywhere in it; Cancel is the way out beside Send.</T></Text>
      </Sheet>
      <Sheet visible={ open === 'right' } side="right" onClose={ close } title="Notifications">
        <Text><T>Beside the page, the same × in the same place.</T></Text>
      </Sheet>
    </div>
  );
}

/** Rule 8, live: a side sheet with no title still draws its heading row, for the Close. */
const UPDATES = ['Photos are in for Run 12', 'Dana asked for changes', 'Run 14 was approved', 'Kamil joined the team'];
function SideSheetNoTitleDemo() {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="pt-demos">
      <Demo caption="A sheet beside the page with no title: its × stays at the top. Esc and a click behind close it too on a desk; on a phone the × is the only way out">
        <Button type="secondary" onClick={ () => setOpen(true) }>Open Notifications</Button>
      </Demo>
      <Sheet visible={ open } side="right" onClose={ () => setOpen(false) } label="Notifications">
        <ul className="pt-people">{ UPDATES.map((row) => <li key={ row }><Text>{ row }</Text></li>) }</ul>
      </Sheet>
    </div>
  );
}

/** Rule 3, live: a row's × asks before the row goes; Keep It closes, the red go-ahead removes. */
const PEOPLE = ['dana@example.com', 'kamil@example.com', 'ana@example.com'];
function RemoveDemo() {
  const [people, setPeople] = React.useState(PEOPLE);
  const [asking, setAsking] = React.useState(null);
  // The name stays in the question while the sheet slides away.
  const [named, setNamed] = React.useState('');
  const ask = (who) => { setNamed(who); setAsking(who); };
  const keep = () => setAsking(null);
  const remove = () => { setPeople((list) => list.filter((who) => who !== asking)); setAsking(null); };
  return (
    <div className="pt-demos">
      <figure className="pt-demo">
        <div className="pt-demo-stage">
          <ul className="pt-people">
            { people.map((who) => (
              <li key={ who }>
                <Text>{ who }</Text>
                <Button type="ghost" tone="muted" size="small" icon="close" aria-label={ `Remove ${who}` } onClick={ () => ask(who) } />
              </li>
            )) }
          </ul>
          { people.length === 0 && <Text tone="muted">Nobody is watching this run.</Text> }
          { people.length < PEOPLE.length && (
            <div className="pt-people-reset"><Button type="secondary" size="small" onClick={ () => setPeople(PEOPLE) }>Put Them Back</Button></div>
          ) }
        </div>
        <figcaption><T>Press a row&apos;s ×: it asks first. Keep It closes; the red Remove Watcher takes the row away</T></figcaption>
      </figure>
      <Sheet
        visible={ asking !== null }
        onClose={ keep }
        title={ `Remove ${named}?` }
        footer={ <><Button type="secondary" onClick={ keep }>Keep It</Button><Button type="danger" onClick={ remove }>Remove Watcher</Button></> }
      >
        <Text>They stop getting notifications about this run. You can add them again.</Text>
      </Sheet>
    </div>
  );
}

/**
 * Rule 3's one remove that does not ask, live: a linked note's × takes the link away at once, and the toast's Undo
 * puts it back in its place. The rows keep their order (what is gone is left out of the same list), so Undo restores
 * exactly what was there. The page's one ToastHost is here.
 */
const LINKED = ['Groceries', 'Trip to Lisbon', 'Reading List'];
function UnlinkDemo() {
  const [gone, setGone] = React.useState([]);
  const unlink = (note) => {
    setGone((list) => [...list, note]);
    toast.success(`Link to ${note} removed`, { action: { label: 'Undo', onPress: () => setGone((list) => list.filter((n) => n !== note)) } });
  };
  const shown = LINKED.filter((note) => !gone.includes(note));
  return (
    <div className="pt-demos">
      <figure className="pt-demo">
        <div className="pt-demo-stage">
          <ul className="pt-people">
            { shown.map((note) => (
              <li key={ note }>
                <Text>{ note }</Text>
                <Button type="ghost" tone="muted" size="small" icon="close" aria-label={ `Remove link to ${note}` } onClick={ () => unlink(note) } />
              </li>
            )) }
          </ul>
          { shown.length === 0 && <Text tone="muted">No linked notes.</Text> }
          { gone.length > 0 && (
            <div className="pt-people-reset"><Button type="secondary" size="small" onClick={ () => setGone([]) }>Link Them Again</Button></div>
          ) }
        </div>
        <figcaption><T>Press a linked note&apos;s ×: the link goes at once, with no question; for 8 seconds the toast&apos;s Undo puts it back where it was. No note is deleted</T></figcaption>
      </figure>
      <ToastHost />
    </div>
  );
}

// What the rules turned up, in NURVUS and in FieldRun.
const FINDINGS = [
  ['NURVUS’s Sheet, from the foot', 'had no Close: only Esc and a click behind it, which nobody sees, and a phone has neither.', 'A Close beside its title on every sheet that has one, as the side sheet and Modal had (rule 8). FieldRun’s Sheet the same.'],
  ['FieldRun’s run page, its foot bar', 'had Finish Run 48 tall, Remind All 32 and Request Changes 40 in one row (rule 7).', 'All three 40, the size of the page’s other main buttons.'],
  ['FieldRun’s template editor', 'had Remove Template, then Save Changes, and on a phone Remove on top.', 'Save Changes, then Remove Template; on a phone, Save on top.'],
  ['Its Remove Template', 'was a ghost button, words with no box, beside a filled Save.', 'A secondary button, a box of its own at Save’s height.'],
  ['Its confirm', 'had Keep It, then the red Remove Template.', 'The red Remove Template, then Keep It, the same size.'],
  ['NURVUS’s own Sheet example', 'had Cancel, then Send to the Runner.', 'Send to the Runner, then Cancel, secondary.'],
  ['FieldRun’s profile photo and company logo', 'had Change Photo, then a red ghost Remove: red words with no box.', 'Change Photo stays secondary; Remove is the filled red button, and still asks.'],
  ['FieldRun’s template editor, again', 'had Save Changes, then a secondary Remove Template, and no way out but the back arrow.', 'Save Changes, Cancel, then the red Remove Template.'],
  ['FieldRun’s sheets and forms', 'ended with a ghost Cancel: words with no box under a filled action (Company details, Send This Run).', 'Cancel is secondary, a box at the action’s size, as Keep It is.'],
  ['Every row, NURVUS’s and FieldRun’s', 'put the action first: Save Changes, then Cancel; a confirm’s go-ahead, then Keep It.', 'The way out first, the action at the right edge, as Apple and Material order a row. FieldRun’s rows follow one at a time.'],
  ['FieldRun’s confirms (Remove File and nine more)', 'stacked the red go-ahead on top and Keep under it on a phone, as rule 4 then said.', 'Keep, then the red go-ahead, in one row at the sheet’s foot, as Cancel | Save Details.'],
  ['FieldRun’s Edit Details', 'had Save Details in the middle of the sheet and Done at its end, and the sheet’s 48 under its content sat outside what scrolls, cutting the last row off.', 'Cancel | Save Details in the sheet’s footer, pinned, sharing the width.'],
  ['NURVUS’s Modal and Sheet footers', 'cut their row into two equal halves whatever the words, so on a phone Create Your Account ran past its half (white words on a white Modal) and React Native cut it to “Create Y…”.', 'Side by side while each fits at its own width, the shorter one taking what is left; otherwise stacked, full width, the action on top and first for Tab too, in React, Respawn and React Native.'],
];

/** Patterns: where buttons go, in what order, and which kind each one is. */
export default function Actions() {
  return (
    <div className="dx-page gd">
      <h1 className="dx-page-title">{ t('Actions') }</h1>
      <p className="dx-lede"><T>
        Where buttons go, in what order, and which kind each is. The kinds themselves are
        on <a href={ href('Components', 'Button') }>Button</a> and <a href={ href('Components', 'LinkButton') }>LinkButton</a>;
        the words on them are on <a href={ href('Patterns', 'Writing') }>Writing</a>.
      </T></p>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">1</span><T>One Primary per View or Section</T></h2>
      <p className="gd-p"><T>
        The filled <code>primary</code> button is the one thing to do next. Everything beside it is <code>secondary</code>,
        or <code>ghost</code> among words, but a remove, which is red (rule 3). Two blue buttons side by side ask the
        reader to choose between them. Equal choices with no next thing among them (a sign-in&apos;s Continue with
        Google, Continue with Apple) are each an <code>outline</code>: white with a hairline.
      </T></p>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">2</span><T>The Way Out, Then the Action</T></h2>
      <p className="gd-p"><T>
        In a row, the way out comes first and the button the person came for last, at the right edge, where the eye
        ends and the thumb rests: Cancel, then Save Changes. It is the platforms&apos; order. Apple: &ldquo;Cancel buttons
        are typically on the leading side of a row&rdquo;; Material: &ldquo;The confirmation button is always closest to
        the edge&rdquo;. On a phone a row of two stays a row while each button has room for its own width, its words and
        its 16 on each side, with the gap between; otherwise the two stack, full width, 8 apart
        (<a href={ href('Components', 'Button') }>Button</a> › Side by Side, or Stacked).
        When buttons must stack (three of them, or long words), the action is on top and the way out under it, as both
        platforms stack them.
      </T></p>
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
      <p className="gd-p"><T>
        <strong>The order on screen is the order in the code.</strong> Never move a button with <code>row-reverse</code>{ ' ' }
        or <code>order</code>: Tab and a screen reader follow the code, so they would meet the buttons in a different
        order from the eye (WCAG 1.3.2 and 2.4.3). Write them in the order they are seen: a stack is written top
        first, not as the row turned round. A <a href={ href('Components', 'Modal') }>Modal</a>&apos;s
        or <a href={ href('Components', 'Sheet') }>Sheet</a>&apos;s <code>footer</code> is written as its row, the way out
        first; when its buttons stack, the footer turns their order round itself, in the code of the page, not with CSS,
        so the action comes first there too and Tab still follows the eye.
      </T></p>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">3</span><T>A Remove Is Red, and Always Asks First</T></h2>
      <p className="gd-p"><T>
        A button that removes or deletes is <code>danger</code> wherever it stands, and asks first
        (<a href={ href('Components', 'Button') }>Button</a>). Alone: Delete My Account on a settings page. Beside the thing
        it removes, after a quiet action of its own: a photo&apos;s Change Photo, then Remove. In a form&apos;s row, first
        and set apart at the left, with Cancel and the action together at the right edge: Remove Template, then Cancel,
        Save Changes, so a hurried press at the edge never lands on the remove. On a phone&apos;s stack it is last, under
        Cancel. Pressed, it asks, and the go-ahead in that question is the red one too.
      </T></p>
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
      <p className="gd-p"><T>
        <strong>Every remove asks, however small.</strong> A red Delete, a Remove among words, the quiet × at the end
        of one row: pressing it opens a confirm, and nothing goes until the go-ahead in it is pressed. One row out of a
        list asks too. A × is small and sits beside other things to press, so a slip of the finger lands on it; and
        if some removes ask and others don&apos;t, nobody can know which are safe to touch. The confirm is rule 4&apos;s:
        it names what goes, then Keep It, then the red go-ahead, in one row. A × that only closes or hides something
        (a sheet&apos;s Close, a notification&apos;s Dismiss, clearing a search box) removes nothing, so it doesn&apos;t ask.
        One remove may skip the question, and only one: a remove that deletes nothing and that Undo puts back (below).
      </T></p>
      <RemoveDemo />
      <p className="gd-p"><T>
        <strong>Taking a link away is a remove too.</strong> A button that ends a link between two things (a note
        linked to another, a person watching a run, a tag on a photo) deletes neither of them, and it is still
        <code>danger</code>, and it still asks: to the person pressing it, something they had is gone from where it was,
        and they can&apos;t tell from the button whether the thing itself went with it. So the question says what stays
        (&ldquo;The note itself is kept&rdquo;). Because nothing was deleted, it can be put back: when it is done, say so
        with an Undo (<a href={ href('Components', 'Toast') }>Toast</a>), which a delete can&apos;t offer. The Undo comes
        after the question, not in place of it, but for the one case below.
      </T></p>
      <p className="gd-p"><T>
        <strong>One remove may skip the question: it deletes nothing, and Undo puts it back.</strong> The small × on a
        thing that is only linked (a linked note&apos;s card, a tag on a photo, a note in a folder) may take the link away
        at once, with no confirm, when all three of these hold. Nothing is deleted: only the link, the tag or the
        membership goes, and both things it joined are still there, whole. One press undoes it: a toast says what went
        and carries Undo (<a href={ href('Components', 'ToastHost') }>ToastHost</a>), and it stays at least 8 seconds
        (<code>TOAST_ACTION_MS</code>), longer while a pointer or the keyboard is on it. And Undo puts back exactly what
        was there: the same link, in the same place in its list, with nothing else changed. If any one of the three
        fails, it asks, as every other remove does: something is deleted; an email went out or someone lost their
        access, which Undo can&apos;t take back; the page leaves before the toast can be pressed. The question is there
        so that a slip costs nothing. Here a slip already costs only one press within 8 seconds, and a question on every
        × of a row of cards costs every press, which teaches people to press through questions. What it looks like
        stays the same: the × is the quiet one, a small muted <code>ghost</code> Button with the close icon and a name
        that says what it takes away (Remove link to Groceries), not red, as a row&apos;s × is not. Red stays on a button
        that says Remove in words, on anything that deletes, and on the go-ahead of a confirm. The toast is never the
        only way back: the link can be made again where links are made.
      </T></p>
      <UnlinkDemo />
      <p className="gd-p"><T>
        <strong>A button that only removes is red; one that adds and removes is Save Changes, under a line that says both.</strong> In
        a list where ticking adds and unticking takes away (<a href={ href('Patterns', 'Picking several from a list') }>Picking Several from a List</a>),
        one button does both. While it only adds it is <code>primary</code> and names it with the count: Link 2 Notes.
        When it only removes it is <code>danger</code> and names what goes: Remove 1 Link. When it does both it is a
        plain <code>primary</code> Save Changes, and a line just above the buttons says what will change, the adding
        first: 2 to link, 1 to remove. Red means &ldquo;this press only takes away&rdquo;; a red button that also adds
        misleads, because half of what it does is not a removal, and it makes a safe change look like a dangerous one.
        The line is what keeps Save Changes honest: it names what goes before the press, in words, beside the button.
        Here the list is the question: each removal was chosen row by row, Cancel beside the button keeps everything,
        and the line names what goes, so it doesn&apos;t ask a second time. Asking twice teaches people to press through.
        With nothing changed it is disabled and says what the list is for (Link a Note).
      </T></p>
      <p className="gd-p"><T>
        In a <a href={ href('Components', 'Modal') }>Modal</a> or a <a href={ href('Components', 'Sheet') }>Sheet</a>, give that line as <code>footerNote</code>: it sits above the footer&apos;s buttons and stays in view while the rows scroll. Describe the action by it (<code>aria-describedby</code>), so a screen reader hears the line with the button.
      </T></p>
      <div className="pt-demos">
        <Demo caption="It only adds: primary">
          <Button type="secondary">Cancel</Button>
          <Button>Link 2 Notes</Button>
        </Demo>
        <Demo caption="It only removes: red, and it names what goes">
          <Button type="secondary">Cancel</Button>
          <Button type="danger">Remove 1 Link</Button>
        </Demo>
        <Demo caption="It does both: Save Changes, primary, under a line that says both">
          <Layout display="flex" flexDirection="column" itemSpacing={ 8 }>
            <Text tone="muted" variant="caption" style={ { textAlign: 'end' } }>2 to link, 1 to remove</Text>
            <Layout display="flex" itemSpacing={ 8 } justifyContent="flex-end">
              <Button type="secondary">Cancel</Button>
              <Button>Save Changes</Button>
            </Layout>
          </Layout>
        </Demo>
      </div>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">4</span><T>A Confirm: Keep It, Then the Red Go-Ahead, in One Row</T></h2>
      <p className="gd-p"><T>
        The confirm says what goes (&ldquo;Remove this file?&rdquo;). The way out is a <code>secondary</code> that says
        what stays, on the left; the go-ahead is the <code>danger</code> button that names the action, on the right, the
        same size. On a phone too they are one row sharing the width, as Apple&apos;s two-button alerts and
        Material&apos;s dialogs set them, and as rule 5 sets a sheet&apos;s Cancel and its action: one way out, one way on,
        in the same places everywhere. Each keeps at least its own width; when the two don&apos;t fit side by side at
        their own widths, they stack, full width, the go-ahead on top. In a <a href={ href('Components', 'Modal') }>Modal</a> from 640 wide up the two sit
        at its right edge instead, each its own width, as macOS and Material set a dialog&apos;s buttons. When a <a href={ href('Components', 'Sheet') }>Sheet</a> asks, the row is its
        pinned <code>footer</code>. In a short row the two can take the place of the button that asked; otherwise a
        Sheet asks, as FieldRun&apos;s template editor does now that its row has three buttons.
      </T></p>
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

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">5</span><T>A Sheet: Cancel, Then Its Action, Pinned at Its Foot</T></h2>
      <p className="gd-p"><T>
        A sheet that does a task (request changes, edit the details, give a run back) puts its two buttons in
        its <a href={ href('Components', 'Sheet') }>Sheet</a>&apos;s <code>footer</code>: Cancel as <code>secondary</code> on
        the left, the action on the right, sharing the width (each at least its own width; stacked, the action on top,
        when the two don&apos;t fit), pinned under a hairline while the rest scrolls. Both stay
        in reach however long the sheet, with the keyboard up too: a row of two takes about half the height of a stack,
        so more of the field being typed in stays in view. A form on a page ends the same way, in a row. A sheet that
        asks before a remove uses rule 4.
      </T></p>
      <div className="pt-demos">
        <Demo phone stack={ false } caption="Request changes: close, then send, at the sheet&apos;s foot">
          <Button type="secondary">Cancel</Button>
          <Button>Send</Button>
        </Demo>
      </div>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">6</span><T>A Small Action for One Field Sits at the End of Its Label</T></h2>
      <p className="gd-p"><T>
        An action that belongs to one field (+ New Template beside a template picker, Use My Location beside an address)
        is a <a href={ href('Components', 'LinkButton') }>LinkButton</a> at the end of that field&apos;s label: no box,
        24 tall, its keyboard focus a slim ring. Working, its ring stands on the field&apos;s right edge. Among other
        buttons, use a ghost Button instead, so the row shares a height.
      </T></p>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">7</span><T>One Size per Row</T></h2>
      <p className="gd-p"><T>
        Buttons side by side share a size, and a field beside a button matches its height
        (<a href={ href('Components', 'Button') }>Button</a>). A row of options a person picks from is
        a <a href={ href('Components', 'ButtonGroup') }>ButtonGroup</a>.
      </T></p>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">8</span><T>Every Modal and Popover Has a Close You Can See</T></h2>
      <p className="gd-p"><T>
        Whatever opens over the page and holds the keyboard inside it
        (a <a href={ href('Components', 'Sheet') }>Sheet</a>, a <a href={ href('Components', 'Modal') }>Modal</a>,
        a <a href={ href('Components', 'FullPageModal') }>FullPageModal</a>, a popover with controls in it) has a Close
        you can see: a ghost × named &ldquo;Close&rdquo;, beside its title, the same on every side it comes from. Esc and a
        click on the page behind close it too, but neither can be seen, and on a phone neither exists: a person who
        doesn&apos;t know them, or uses a switch or a screen reader, needs a button (WCAG 2.1.2, No Keyboard Trap; the
        ARIA dialog pattern asks for a visible close in the tab order). A Cancel in the footer stays: it is the way out
        beside the action (rule 5), and the × is the way out from anywhere in it. Not for a menu or a list that drops
        down: choosing closes it, and Esc, Tab or a click away (the ARIA menu pattern), nor for a Tooltip, which holds
        nothing to press. A Sheet from the foot with no title is a short list of actions: it draws no heading row,
        so no ×, and ends with a way out you can see (a Close or a Cancel row) instead.
      </T></p>
      <CloseDemo />

      <h2 className="gd-h2" id="s-side-sheet-without-a-title"><T>A Side Sheet with No Title Keeps Its ×</T></h2>
      <p className="gd-p"><T>
        A Sheet beside the page with no title still draws its heading row, empty but for the Close. It has no handle
        to swipe, and on a phone it covers the window, so there is no page behind to press and no Esc: the × is the
        only way out a person can see. The row costs one line above the content, and every side sheet closes from the
        same place.
      </T></p>
      <SideSheetNoTitleDemo />

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">9</span><T>What Phone Apps Do</T></h2>
      <p className="gd-p"><T>
        What the platforms&apos; guides say and the apps people use do. Nobody publishes counts.
      </T></p>
      <ul className="gd-list">
        <li><T><strong>Native iPhone apps: Cancel and Save in the top bar.</strong> Apple: &ldquo;for sheets with a single
          view, the Cancel button belongs on the leading edge of the top toolbar. When present, the Done button belongs on
          the trailing edge&rdquo; (<a href="https://developer.apple.com/design/human-interface-guidelines/sheets">Human Interface Guidelines: Sheets</a>).
          SwiftUI places them there by itself (<a href="https://developer.apple.com/documentation/swiftui/toolbaritemplacement/cancellationaction">cancellationAction</a>, <a href="https://developer.apple.com/documentation/swiftui/toolbaritemplacement/confirmationaction">confirmationAction</a>).</T></li>
        <li><T><strong>Native Android apps: a form&apos;s X and Save in the top bar; a short dialog&apos;s buttons in a row.</strong> Material:
          &ldquo;To save a selection in a full-screen dialog, use Save. The close icon or dismissive action, such as Cancel
          or Back, should close the dialog&rdquo;; in a dialog, &ldquo;The confirmation button is always closest to the
          edge&rdquo; and, when it scrolls, &ldquo;buttons pinned at the bottom&rdquo; (<a href="https://m3.material.io/components/dialogs/guidelines">Material 3: Dialogs</a>).
          Google Calendar: &ldquo;At the top right, tap Save&rdquo; (<a href="https://support.google.com/calendar/answer/72143">Create an event</a>).</T></li>
        <li><T><strong>The web on a phone, and filter sheets: a row pinned at the foot.</strong> The way out on the left,
          the action on the right: Airbnb&apos;s filters (Clear all, then Show 1,000+ places), Ant Design
          Mobile&apos;s <a href="https://mobile.ant.design/components/dialog">Dialog</a>. Ionic&apos;s <a href="https://ionicframework.com/docs/api/modal">Modal</a>, made
          for both, puts them in its top bar, as the native apps do.</T></li>
        <li><T><strong>Stacked, the action on top:</strong> for a yes-or-no question or long words. Material marks it
          &ldquo;Caution: Stacked buttons accommodate longer button text, but take up more room.&rdquo;</T></li>
      </ul>
      <p className="gd-p"><T>
        <strong>NURVUS pins the row at the sheet&apos;s foot</strong> (rule 5): one way on the web and in a React Native
        app, where the thumb is, with the platforms&apos; order. An app that is native only may put Cancel and Save in its
        top bar instead, as its platform does; keep the order: the way out leading, the action trailing.
      </T></p>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">10</span><T>Buttons in a Row Sit 8 Apart</T></h2>
      <p className="gd-p"><T>
        Buttons side by side sit 8 apart, measured from box to box, whatever their type. A <code>ghost</code> has no
        box at rest, but it has one under the pointer and under a press, and at 8 its fill never touches its
        neighbour. Measured from the words instead, two ghosts would sit closer and their fills would run together.
        8 is the scale&apos;s gap for things that work together
        (<a href={ href('Foundations', 'Spacing') }>Spacing</a>), and what stacked buttons keep between them too. Set it
        once, on the row (<code>gap: 8px</code>), never as a margin on each button. A <a href={ href('Components', 'Modal') }>Modal</a>&apos;s
        and a <a href={ href('Components', 'Sheet') }>Sheet</a>&apos;s <code>footer</code> draw their own row, with 12
        between their two buttons, and frame it as the window is framed: the same room above the buttons as under them
        and beside them.
      </T></p>
      <p className="gd-p"><T>
        A <code>flush</code> ghost hangs its padding outside its line on both sides
        (<a href={ href('Components', 'Button') }>Button</a> › Flush), so in a row its box would lie over its
        neighbour&apos;s. In a row, only the last button may be flush, where its words end on the row&apos;s edge, and it
        takes its hanging padding back on the inner side
        (<code>{ 'style={ { marginInlineStart: 0 } }' }</code>), so its box is still 8 from the one before it.
      </T></p>
      <div className="pt-demos">
        <GapDemo caption="A secondary and two ghosts. The dashes are each button&rsquo;s box.">
          <Button type="secondary">Create Link</Button>
          <Button type="ghost">Download</Button>
          <Button type="ghost">Download All</Button>
        </GapDemo>
        <GapDemo end caption="At the row&rsquo;s end, the last one flush: its words end on the edge, its inner padding given back.">
          <Button type="ghost">Download</Button>
          <Button type="ghost" flush style={ { marginInlineStart: 0 } }>Download All</Button>
        </GapDemo>
      </div>

      <h2 className="gd-h2"><T>What the Rules Turned Up</T></h2>
      <div className="dx-table-scroll">
        <table className="gd-tiers">
          <thead><tr><th>{ tx('Where') }</th><th>{ tx('Was') }</th><th>{ tx('Now') }</th></tr></thead>
          <tbody>
            { FINDINGS.map(([where, was, now]) => (
              <tr key={ where }><td><strong>{ tx(where) }</strong></td><td className="gd-use">{ tx(was) }</td><td className="gd-use">{ tx(now) }</td></tr>
            )) }
          </tbody>
        </table>
      </div>
    </div>
  );
}
