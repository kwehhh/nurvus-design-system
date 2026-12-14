import React from 'react';
import { Button, Panel, Sheet, Tag, Text, TextField, UploadCard } from '@nurvus/ui';
import { href } from '../router';
import './Guides.scss';
import './Patterns.scss';
import './ShotList.scss';

// The shots' pictures, drawn (no photographs on the docs site), 44 square like FieldRun's.
const svg = (body) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44">${body}</svg>`)}`;
const PICS = {
  outside: svg('<rect width="44" height="44" fill="#9db4c9"/><rect y="34" width="44" height="10" fill="#6f7d5e"/><rect x="9" y="8" width="26" height="24" fill="#dbe6ef" stroke="#4b5e71" stroke-width="2"/><path d="M22 8v24M9 20h26" stroke="#4b5e71" stroke-width="2"/>'),
  inside: svg('<rect width="44" height="44" fill="#c9b38f"/><rect y="34" width="44" height="10" fill="#8c7a5e"/><rect x="10" y="7" width="24" height="22" fill="#f3ead7" stroke="#7a6a52" stroke-width="2"/><path d="M22 7v22M10 18h24" stroke="#7a6a52" stroke-width="2"/>'),
  glass: svg('<rect width="44" height="44" fill="#b9c9d6"/><path d="M6 10l14 10 6-6 12 16M20 20l-4 16" stroke="#ffffff" stroke-width="1.6" fill="none"/>'),
  address: svg('<rect width="44" height="44" fill="#a7a29a"/><rect x="8" y="12" width="28" height="20" rx="2" fill="#2f3a48"/><path d="M13 22h6M23 22h8" stroke="#f4f1ea" stroke-width="3" stroke-linecap="round"/>'),
  closer: svg('<rect width="44" height="44" fill="#2f3a48"/><path d="M6 22h12M24 22h14" stroke="#f4f1ea" stroke-width="5" stroke-linecap="round"/>'),
  site: svg('<rect width="44" height="44" fill="#a9bcd0"/><rect y="36" width="44" height="8" fill="#7d8a6a"/><rect x="6" y="16" width="32" height="20" fill="#e5e1d8" stroke="#5d5a54" stroke-width="1.5"/><rect x="4" y="13" width="36" height="4" fill="#5d5a54"/><rect x="18" y="26" width="8" height="10" fill="#8d8a83"/>'),
  street: svg('<rect width="44" height="44" fill="#b8c4cc"/><rect y="34" width="44" height="10" fill="#6d6d6d"/><rect x="2" y="20" width="20" height="14" fill="#d8d2c4"/><rect x="24" y="14" width="18" height="20" fill="#c9c1b0"/>'),
  sign: svg('<rect width="44" height="44" fill="#4a5568"/><rect x="20.5" y="24" width="3" height="20" fill="#2d3340"/><rect x="8" y="8" width="28" height="16" rx="2" fill="#f2c14e"/><path d="M13 14h18M13 19h12" stroke="#4a3a10" stroke-width="2" stroke-linecap="round"/>'),
  timer: svg('<rect width="44" height="44" fill="#8a8f96"/><rect x="12" y="8" width="20" height="26" rx="2" fill="#d9dcdf" stroke="#3e4349" stroke-width="2"/><circle cx="22" cy="19" r="6" fill="none" stroke="#3e4349" stroke-width="2"/><path d="M22 19v-4" stroke="#b03a2e" stroke-width="2" stroke-linecap="round"/>'),
};

// The limits line under the first heading (the server's own numbers in FieldRun; these are its test server's).
const LIMITS = 'Photos up to 23 MB. Videos up to 2 minutes and 1 GB.';
const LIMITS_DESK = `${LIMITS} Or drag them from your computer onto a shot.`;

/** A drawn screen, a phone's or a desk's, with a caption under it. */
function Screen({ device, caption, bar, children }) {
  return (
    <figure className={ `sl-frame sl-frame-${device}` }>
      <div className="sl-screen">
        <div className="sl-page">{ children }</div>
        { bar }
      </div>
      <figcaption>{ caption }</figcaption>
    </figure>
  );
}

/** The bar pinned at the foot: one primary button that counts until every shot is in. Anything floating over the page sits on its top edge. */
function SendBar({ children, disabled = false, onClick, over }) {
  return (
    <div className="sl-bar">
      { over }
      <Button type="primary" size="large" disabled={ disabled } onClick={ onClick }>{ children }</Button>
    </div>
  );
}

/** A heading over a card of shots: red when it lists what the office asked for. The first carries the limits. */
function Group({ title, flagged = false, hint, children }) {
  return (
    <div className="sl-group">
      <Text as="p" variant="body" weight="semibold" className={ flagged ? 'sl-flagged' : undefined }>{ title }</Text>
      { hint && <Text as="p" variant="caption" tone="muted">{ hint }</Text> }
      <Panel className="sl-list">{ children }</Panel>
    </div>
  );
}

/**
 * One shot. Its name, what the office wrote under it, and on a run sent back
 * what to fix; then its buttons; then every photo on it, a line each.
 * A phone: Take a Photo, Record a Video, Upload under the name (FieldRun draws
 * them as one row of three tiles; NURVUS has no tile, so they stack here).
 * A desk: no camera, so Upload alone, at the right. A full shot says its limit
 * instead. `busy`: which of the phone's buttons is uploading (0, 1 or 2).
 */
function Shot({ device, name, description, fix, camera = 'Take a Photo', upload = 'Upload', full = false, busy = null, children }) {
  const buttons = full ? <Text variant="caption" tone="muted" className="sl-limit">4 is the limit</Text> : device === 'phone' ? (
    <div className="sl-buttons">
      { [['camera', camera], ['video', 'Record a Video'], ['image', upload]].map(([icon, label], i) => (
        <Button
          key={ icon }
          type="secondary"
          icon={ icon }
          disabled={ busy !== null && busy !== i }
          aria-disabled={ busy === i ? 'true' : undefined }
          aria-busy={ busy === i ? 'true' : undefined }
        >
          { busy === i ? 'Uploading…' : label }
        </Button>
      )) }
    </div>
  ) : <Button type="secondary" icon="image">{ upload }</Button>;
  return (
    <div className="sl-shot" data-device={ device }>
      <div className="sl-shot-top">
        <div className="sl-shot-name">
          <Text as="p" variant="body" weight="semibold">{ name }</Text>
          { description && <Text as="p" variant="caption" tone="muted">{ description }</Text> }
          { fix && <Text as="p" variant="caption"><Text weight="semibold">To fix:</Text> { fix }</Text> }
        </div>
        { buttons }
      </div>
      { children && <div className="sl-photos">{ children }</div> }
    </div>
  );
}

/** One photo on a shot: the picture, what it is, and its one action at the end. */
function Photo({ src, alt, faded, children, action }) {
  return (
    <div className="sl-photo">
      <img className="sl-thumb" src={ src } alt={ alt } data-faded={ faded } />
      <div className="sl-photo-body">{ children }</div>
      { action }
    </div>
  );
}

/** Taken this round: + Add a Note, closed until pressed; pressed, a field for the note. */
function Taken({ src, shot, n = 1 }) {
  const [open, setOpen] = React.useState(false);
  const which = `photo ${n} of ${shot}`;
  return (
    <Photo src={ src } alt={ `Photo ${n} of ${shot}` }>
      { open
        ? <TextField label={ `Note on ${which}` } hideLabel multiline placeholder="What should the office know about this photo?" autoFocus />
        : <Button type="ghost" icon="add" aria-label={ `Add a note to ${which}` } onClick={ () => setOpen(true) }>Add a Note</Button> }
    </Photo>
  );
}

/** Sent in the last round: dimmed, its note with it, and Remove; removed, it says so in place, with Undo. */
function SentBefore({ src, shot, note, sentBack = false }) {
  const [removed, setRemoved] = React.useState(false);
  if (removed) {
    return (
      <Photo src={ src } alt={ `Photo of ${shot}, removed from this send` } faded="removed" action={ <Button type="ghost" aria-label={ `Undo: put the photo of ${shot} back` } onClick={ () => setRemoved(false) }>Undo</Button> }>
        <Text as="p" variant="caption" tone="muted">Removed from this send</Text>
      </Photo>
    );
  }
  return (
    <Photo src={ src } alt={ `Photo of ${shot}, sent before` } faded="sent" action={ <Button type="ghost" aria-label={ `Remove this photo of ${shot} from the next send` } onClick={ () => setRemoved(true) }>Remove</Button> }>
      <Text as="p" variant="caption" tone="muted">{ sentBack ? 'Sent back · replaced when you add a new one' : 'Sent before' }</Text>
      { note && <Text as="p" variant="caption" tone="muted" className="sl-note">{ note }</Text> }
    </Photo>
  );
}

/** The first run's three shots, with what is on each so far. */
function FirstRun({ device, taken = 0, busy = null }) {
  return (
    <Group title="Subject Checklist" hint={ device === 'desk' ? LIMITS_DESK : LIMITS }>
      <Shot device={ device } name="Each window, outside" upload={ taken > 0 ? 'Upload Another' : 'Upload' }>
        { taken > 0 && <Taken src={ PICS.outside } shot="Each window, outside" /> }
      </Shot>
      <Shot device={ device } name="Each window, inside" upload={ taken > 1 ? 'Upload Another' : 'Upload' } busy={ busy }>
        { taken > 1 && <Taken src={ PICS.inside } shot="Each window, inside" /> }
      </Shot>
      <Shot device={ device } name="Any damage to the glass" upload={ taken > 2 ? 'Upload Another' : 'Upload' }>
        { taken > 2 && <Taken src={ PICS.glass } shot="Any damage to the glass" /> }
      </Shot>
    </Group>
  );
}

/** Review and Submit, the sheet, Send to the Office, then the run as it waits. */
function ReviewAndSend() {
  const [state, setState] = React.useState('ready'); // ready | reviewing | sent
  const shots = [['Each window, outside', PICS.outside, 'The left pane has the old decal under it.'], ['Each window, inside', PICS.inside, ''], ['Any damage to the glass', PICS.glass, '']];
  const sent = state === 'sent';
  return (
    <Screen
      device="phone"
      caption={ sent
        ? <span className="sl-caption-row">After sending: the list is gone, and the run waits on the office. <Button type="ghost" size="small" onClick={ () => setState('ready') }>Start Again</Button></span>
        : 'Every shot is in: Review and Submit opens the sheet' }
      bar={ sent ? null : <SendBar onClick={ () => setState('reviewing') }>Review and Submit</SendBar> }
    >
      <div className="sl-tags">
        { sent ? <Tag tone="warning">Sent · awaiting review</Tag> : <Tag tone="info">Yours · in progress</Tag> }
      </div>
      { sent
        ? <Panel><Text as="p" variant="body" className="sl-centered" role="status">Submitted. Waiting on requester review.</Text></Panel>
        : <FirstRun device="phone" taken={ 3 } /> }
      <Sheet visible={ state === 'reviewing' } onClose={ () => setState('ready') } title="Send these photos">
        <div className="sl-review">
          <Text as="p" variant="caption" tone="muted">Harbor Signs will see exactly this.</Text>
          { shots.map(([name, src, note]) => (
            <div key={ name } className="sl-review-shot">
              <Text as="p" variant="caption" weight="semibold">{ name }</Text>
              <img className="sl-thumb sl-thumb-big" src={ src } alt={ `Photo of ${name}` } />
              { note && <Text as="p" variant="caption" tone="muted">{ `“${note}”` }</Text> }
            </div>
          )) }
          <div className="sl-sheet-actions">
            <Button type="primary" size="large" onClick={ () => setState('sent') }>Send to the Office</Button>
            <Button type="ghost" onClick={ () => setState('ready') }>Keep Editing</Button>
          </div>
        </div>
      </Sheet>
    </Screen>
  );
}

/** Patterns: FieldRun's shot list, the installer's capture screen, and what happens to it when the office sends it back. */
export default function ShotList() {
  return (
    <div className="dx-page gd sl">
      <h1 className="dx-page-title">Shot List</h1>
      <p className="dx-lede">
        The list of shots an installer works through on a job, in FieldRun: each shot by name, a way to take it or
        upload it, and a send button at the foot that counts until every shot is in. Then what changes when the office
        sends the set back, and how it is sent. FieldRun as it is today, on a phone and on a desk, drawn with NURVUS
        parts. The button kinds are on <a href={ href('Patterns', 'Actions') }>Actions</a>; the words on them
        on <a href={ href('Patterns', 'Writing') }>Writing</a>.
      </p>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">1</span>The First Visit</h2>
      <p className="gd-p">
        The list is headed Subject Checklist, with the limits in a muted line under it. One card holds the shots, a
        hairline between them. Each shot is its name, in semibold: it is the instruction, and everything round it is
        about it. What the office wrote under the shot, if anything, follows in muted type.
      </p>
      <p className="gd-p">
        <strong>On a phone</strong>, three buttons under the name: Take a Photo, Record a Video, Upload. The camera comes
        first: taking the photo there is the usual way, and the one that knows where it was taken. Upload is for a shot
        the installer already has. <strong>On a desk</strong> there is no camera, so a shot is one row, its name and
        Upload at the right, and the limits line adds &ldquo;Or drag them from your computer onto a shot&rdquo;: each
        row takes files dropped on it, a <a href={ href('Components', 'DropZone') }>DropZone</a>.
      </p>
      <p className="gd-p">
        The send button sits in a bar pinned at the foot, so it is never somewhere to go looking for. It is never a bare
        off button: it counts, <strong>0 of 3 Captured</strong>, and stays off until every shot has something on it.
      </p>
      <div className="sl-demos">
        <Screen device="phone" caption="A phone: three buttons under each name" bar={ <SendBar disabled>0 of 3 Captured</SendBar> }>
          <FirstRun device="phone" />
        </Screen>
        <Screen device="desk" caption="A desk: one row a shot, Upload at the right" bar={ <SendBar disabled>0 of 3 Captured</SendBar> }>
          <FirstRun device="desk" />
        </Screen>
      </div>
      <p className="gd-note">
        FieldRun draws the phone&apos;s three as one row of tiles, the icon above the words, each a third of the width.
        NURVUS has no tile button, so here they stack, the camera on top, 8 apart.
      </p>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">2</span>Part Done: 2 of 3 Captured</h2>
      <p className="gd-p">
        A photo on a shot is a line of its own under the buttons: the picture, small, so &ldquo;this photo&rdquo; is
        never a guess, and + Add a Note beside it. The note is closed until pressed: most photos need nothing said, and a
        field under every one is too many boxes. Once a shot has anything on it, its upload button
        says <strong>Upload Another</strong> (John, 25 Nov 2026: &ldquo;upload another should be based on at least one
        item uploaded&rdquo;). The bar counts what is in, 2 of 3 Captured, and is still off. Another way to draw Upload
        Another, kept for later, is a dashed &ldquo;+&rdquo; right after the pictures: <a href={ href('Patterns', 'Add slot') }>Add Slot</a>.
      </p>
      <div className="sl-demos">
        <Screen device="desk" caption="Two in: Upload Another on each, the bar still off. Press Add a Note to open its field." bar={ <SendBar disabled>2 of 3 Captured</SendBar> }>
          <FirstRun device="desk" taken={ 2 } />
        </Screen>
      </div>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">3</span>Uploading</h2>
      <p className="gd-p">
        The button that was pressed says <strong>Uploading…</strong> at full strength: it is busy, not off (greyed, it
        read as switched off; John, 4 Dec 2026). The shot&apos;s other buttons wait, at half strength.
        An <a href={ href('Components', 'UploadCard') }>UploadCard</a> floats over the page on the bar&apos;s top edge:
        the photo, the shot&apos;s name, a Progress bar and the share in words. It is over the list, not in it, so nothing
        moves while the installer reaches for the next shot (John, 5 Dec 2026: &ldquo;could we add it as an overlay that
        goes on top of the viewport so it doesn&apos;t change content positions?&rdquo;). Until it is in, the bar
        says <strong>Waiting for Photos to Upload</strong>: sending without it would hand the office a set missing a
        shot that exists.
      </p>
      <div className="sl-demos">
        <Screen
          device="phone"
          caption="A photo of the second shot on its way"
          bar={ (
            <SendBar disabled over={ <UploadCard name="Each window, inside" kind="photo" percent={ 40 } thumbnail={ PICS.inside } className="sl-upload" /> }>
              Waiting for Photos to Upload
            </SendBar>
          ) }
        >
          <FirstRun device="phone" taken={ 1 } busy={ 0 } />
        </Screen>
      </div>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">4</span>Sent Back for Changes</h2>
      <p className="gd-p">
        When the office sends the set back, the list splits under headings, so the work asked for comes
        first: <strong>Needs Another Shot</strong>, then <strong>New Shots</strong>, both in red, then <strong>Everything
        Else</strong> in the page&apos;s own ink. Every shot stays on the list: the office gets the whole set again, not
        only what changed. Everything Else is not called &ldquo;accepted&rdquo;: nothing is approved shot by shot, and
        the office may ask about any of it next time.
      </p>

      <h3 className="gd-h3">The Shot to Redo</h3>
      <p className="gd-p">
        Under the shot&apos;s name is what the office wrote on it, after <strong>To fix:</strong> in semibold (John, 11
        Dec 2026). The photo sent before is listed, dimmed: &ldquo;Sent back · replaced when you add a new one&rdquo;,
        with Remove. The upload button says <strong>Upload a Replacement</strong>, and on a phone the camera
        says <strong>Retake</strong>: a new photo replaces the old one, so &ldquo;another&rdquo; would promise an add
        that does not happen.
      </p>
      <p className="gd-p">
        Once one is in, the old photo leaves the list for one line, <strong>Replaces the one sent back.</strong>, and the
        button says <strong>Upload Another</strong>: the next one joins the new one.
      </p>
      <div className="sl-demos">
        <Screen device="desk" caption="Before: Upload a Replacement, the old photo dimmed" bar={ <SendBar disabled>2 of 3 Captured</SendBar> }>
          <Group title="Needs Another Shot" flagged hint={ LIMITS_DESK }>
            <Shot device="desk" name="Address or door number" description="Close enough to read the details" fix="Need one more close up" upload="Upload a Replacement">
              <SentBefore src={ PICS.address } shot="Address or door number" sentBack />
            </Shot>
          </Group>
        </Screen>
        <Screen device="desk" caption="One in: it replaces the old one; Upload Another" bar={ <SendBar>Review and Submit</SendBar> }>
          <Group title="Needs Another Shot" flagged hint={ LIMITS_DESK }>
            <Shot device="desk" name="Address or door number" description="Close enough to read the details" fix="Need one more close up" upload="Upload Another">
              <Text as="p" variant="caption" tone="muted">Replaces the one sent back.</Text>
              <Taken src={ PICS.closer } shot="Address or door number" />
            </Shot>
          </Group>
        </Screen>
      </div>

      <h3 className="gd-h3">Everything Else</h3>
      <p className="gd-p">
        The shots nobody mentioned. Their photos from last time are listed, dimmed, as <strong>Sent before</strong>, with
        the note each went with. Remove takes one out of the next send; nothing is deleted, it stays in the run&apos;s
        history, and Undo puts it back where it was (it was called Leave Out until John asked, 6 Dec 2026: &ldquo;what
        does the leave out buttons mean? Just remove? If so change it&rdquo;). A shot holding as many as it can take
        says <strong>4 is the limit</strong> in place of its button.
      </p>
      <div className="sl-demos">
        <Screen device="desk" caption="A full shot, then one with room. Press Remove, then Undo." bar={ <SendBar>Review and Submit</SendBar> }>
          <Group title="Everything Else">
            <Shot device="desk" name="Wide shot of the site" description="Stand back far enough to show the whole job" full>
              <SentBefore src={ PICS.site } shot="Wide shot of the site" note="From across the street." />
              <SentBefore src={ PICS.street } shot="Wide shot of the site" note="Another angle, from the parking lot." />
              <SentBefore src={ PICS.site } shot="Wide shot of the site" />
              <SentBefore src={ PICS.street } shot="Wide shot of the site" />
            </Shot>
            <Shot device="desk" name="The sign lit" upload="Upload Another">
              <SentBefore src={ PICS.sign } shot="The sign lit" />
            </Shot>
          </Group>
        </Screen>
      </div>

      <h3 className="gd-h3">New Shots</h3>
      <p className="gd-p">
        A shot the office added while reviewing, with nothing sent for it before, is new, not a redo: it sits
        under <strong>New Shots</strong>, red as well, and starts from Upload. &ldquo;Needs Another Shot&rdquo; over a
        photo never taken read as a mistake (the Spokane call, 10 Dec 2026). The three headings, in their order:
      </p>
      <div className="sl-demos">
        <Screen device="desk" caption="What was sent back, what was added, then the rest" bar={ <SendBar disabled>1 of 3 Captured</SendBar> }>
          <Group title="Needs Another Shot" flagged hint={ LIMITS_DESK }>
            <Shot device="desk" name="Address or door number" fix="Need one more close up" upload="Upload a Replacement">
              <SentBefore src={ PICS.address } shot="Address or door number" sentBack />
            </Shot>
          </Group>
          <Group title="New Shots" flagged hint={ LIMITS_DESK }>
            <Shot device="desk" name="The power and timer" description="Open the box so the timer shows" />
          </Group>
          <Group title="Everything Else">
            <Shot device="desk" name="The sign lit" upload="Upload Another">
              <SentBefore src={ PICS.sign } shot="The sign lit" />
            </Shot>
          </Group>
        </Screen>
      </div>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">5</span>Review and Submit, Then Send</h2>
      <p className="gd-p">
        With every shot in, the bar&apos;s button says <strong>Review and Submit</strong>. It opens
        a <a href={ href('Components', 'Sheet') }>Sheet</a> holding the whole set as the office will get it, in one
        look, not a wizard: each shot&apos;s photos, the notes that go with them, and &ldquo;Harbor Signs will see exactly
        this.&rdquo; On a run sent back, a redone shot shows only its new photos: the old ones are replaced, not
        sent. <strong>Send to the Office</strong> is the primary. <strong>Keep Editing</strong> is a ghost under it,
        never Cancel, which would read as throwing the photos away.
      </p>
      <p className="gd-p">
        Sent, the list and the bar are gone. The run&apos;s tag says Sent · awaiting review, and a card
        says <strong>Submitted. Waiting on requester review.</strong>
      </p>
      <div className="sl-demos">
        <ReviewAndSend />
      </div>

      <h2 className="gd-h2">Not in NURVUS Yet</h2>
      <ul className="gd-list">
        <li><strong>A tile button.</strong> The phone&apos;s row of three: the icon above the words, each an equal third, a second line for a long label (Upload a Replacement). The examples stack Buttons instead.</li>
        <li><strong>A thumbnail.</strong> A photo or a video small (44 in the list, 72 in the sheet), a play mark on a video, dimmed when sent before. The examples use a plain picture.</li>
        <li><strong>The pinned bar.</strong> A strip at the foot with one full-width button. <a href={ href('Components', 'Island') }>Island</a> is the page&apos;s decision floating as a pill, which this is not.</li>
        <li><strong>A red heading.</strong> <a href={ href('Components', 'Text') }>Text</a>&apos;s tones are default, muted and subtle; the two red headings take the theme&apos;s danger color.</li>
      </ul>
    </div>
  );
}
