One card for what goes up and what comes down. It floats over the page while a transfer runs: a mark, what it is, a small Progress bar and how far in words. [UploadCard](#/Components/UploadCard) and [DownloadCard](#/Components/DownloadCard) are this card with their own defaults and words, so the two never drift apart: the same box, mark, type, motion and timing.

### Up and Down
`kind` picks the arrow and the words: `"upload"` or `"download"`. Count it in bytes (`loaded`, `total`) and the line reads "1.2 MB of 4.0 MB · 30%"; with no bytes to count, give a `percent`. `name` is its title, any words: a file's name, or what it is of.
```jsx
import { Layout, TransferCard } from '@nurvus/ui';

<Layout itemSpacing={ 16 } style={ { maxWidth: 420 } }>
  <TransferCard kind="upload" name="Kitchen, before" what="3 pictures" loaded={ 1.2e6 } total={ 4e6 } animate={ false } />
  <TransferCard kind="download" name="Blade Sign, Garland Ave" what="22 photos" loaded={ 240.3e6 } total={ 734e6 } animate={ false } />
  <TransferCard kind="upload" name="Your photo" what="your photo" percent={ 60 } animate={ false } />
</Layout>
```

```js respawn
import { Layout, TransferCard } from '@nurvus/ui/respawn';

document.getElementById('app').append(
  Layout({
    itemSpacing: 16,
    style: { maxWidth: '420px' },
    children: [
      TransferCard({ kind: 'upload', name: 'Kitchen, before', what: '3 pictures', loaded: 1.2e6, total: 4e6, animate: false }),
      TransferCard({ kind: 'download', name: 'Blade Sign, Garland Ave', what: '22 photos', loaded: 240.3e6, total: 734e6, animate: false }),
      TransferCard({ kind: 'upload', name: 'Your photo', what: 'your photo', percent: 60, animate: false }),
    ],
  }),
);
```

### How It Ends
Four ends, each said in words and shown by the mark, never by color alone.

- **Done** (`done`): the bar fills, the mark turns to a check in the success green, and the card **stays 1.5 seconds**, long enough to see it finish, then fades away and calls `onGone`. `stay` keeps it until `visible` is false.
- **A warning** (`status="warning"`): it finished with a catch. It stays, with the `note`.
- **Failed** (`status="failed"`): the bar stops where it got to, in the danger color, and the line says it couldn't and why (`note`). It stays: there is something to read.
- **Dismiss**: give a failed card `onDismiss` and it gets an X at its end. Set `visible` false there.
- **Try now**: give a failed card `onRetry` and it gets a small text button before the X (see Try Now, at the end of this page).

```jsx
import React from 'react';
import { Layout, TransferCard } from '@nurvus/ui';

function Ends() {
  const [failed, setFailed] = React.useState(true);
  return (
    <Layout itemSpacing={ 16 } style={ { maxWidth: 420 } }>
      <TransferCard kind="upload" name="Kitchen, before" what="3 pictures" total={ 4e6 } done stay animate={ false } />
      <TransferCard kind="download" name="Pylon Sign, Valley Mall" what="20 of 22 photos" total={ 680.2e6 } status="warning" note="2 couldn't be found" animate={ false } />
      { failed ? (
        <TransferCard
          kind="upload"
          name="Kitchen, after"
          what="2 pictures"
          loaded={ 0.8e6 }
          total={ 2.6e6 }
          status="failed"
          detail="Kept on this device. They go up with the next sync."
          onDismiss={ () => setFailed(false) }
          animate={ false }
        />
      ) : null }
    </Layout>
  );
}

<Ends />
```

```js respawn
import { Layout, TransferCard } from '@nurvus/ui/respawn';

const failed = TransferCard({
  kind: 'upload',
  name: 'Kitchen, after',
  what: '2 pictures',
  loaded: 0.8e6,
  total: 2.6e6,
  status: 'failed',
  detail: 'Kept on this device. They go up with the next sync.',
  animate: false,
  onDismiss: () => failed.remove(),
});

document.getElementById('app').append(
  Layout({
    itemSpacing: 16,
    style: { maxWidth: '420px' },
    children: [
      TransferCard({ kind: 'upload', name: 'Kitchen, before', what: '3 pictures', total: 4e6, done: true, stay: true, animate: false }),
      TransferCard({ kind: 'download', name: 'Pylon Sign, Valley Mall', what: '20 of 22 photos', total: 680.2e6, status: 'warning', note: "2 couldn't be found", animate: false }),
      failed,
    ],
  }),
);
```

### Coming and Going
It rises 16 and fades in when it is put on the page, in 0.25s; done, it stays 1.5 seconds, then fades out dropping back 8, and calls `onGone`: take it off the page there. When the device asks for less motion it fades without moving. `animate={ false }` puts it there, and takes it away, at once. The numbers are the one copy every card reads ([Motion](#/Foundations/Motion), Floating card). Place it yourself, absolute or fixed, above the bar it belongs to: it goes over the content, so nothing on the page moves.
```jsx
import React from 'react';
import { Button, Layout, TransferCard } from '@nurvus/ui';

function TryIt() {
  const TOTAL = 4e6;
  const [run, setRun] = React.useState(null);
  React.useEffect(() => {
    if (!run || run.loaded >= TOTAL || run.failed) return undefined;
    const timer = setTimeout(() => setRun((r) => {
      const loaded = Math.min(TOTAL, r.loaded + 0.5e6);
      return { ...r, loaded, failed: r.fails && loaded >= 2e6 };
    }), 150);
    return () => clearTimeout(timer);
  }, [run]);
  return (
    <Layout itemSpacing={ 16 } style={ { position: 'relative', maxWidth: 420, minHeight: 140 } }>
      <Layout direction="row" itemSpacing={ 8 }>
        <Button type="secondary" icon="upload" disabled={ !!run } onClick={ () => setRun({ loaded: 0, fails: false, failed: false, visible: true }) }>Upload</Button>
        <Button type="secondary" disabled={ !!run } onClick={ () => setRun({ loaded: 0, fails: true, failed: false, visible: true }) }>Upload That Fails</Button>
      </Layout>
      { run ? (
        <TransferCard
          kind="upload"
          name="Kitchen, before"
          what="3 pictures"
          loaded={ run.loaded }
          total={ TOTAL }
          done={ run.loaded >= TOTAL }
          status={ run.failed ? 'failed' : undefined }
          note="The connection dropped"
          visible={ run.visible }
          onDismiss={ () => setRun((r) => ({ ...r, visible: false })) }
          onGone={ () => setRun(null) }
          style={ { position: 'absolute', left: 0, right: 0, bottom: 0, width: 'auto' } }
        />
      ) : null }
    </Layout>
  );
}

<TryIt />
```

```js respawn
import { Button, Layout, TransferCard } from '@nurvus/ui/respawn';

const TOTAL = 4e6;
const box = Layout({ itemSpacing: 16, style: { position: 'relative', maxWidth: '420px', minHeight: '140px' } });
const start = (fails) => {
  buttons.forEach((b) => { b.disabled = true; });
  let loaded = 0;
  const card = TransferCard({
    kind: 'upload',
    name: 'Kitchen, before',
    what: '3 pictures',
    total: TOTAL,
    note: 'The connection dropped',
    style: { position: 'absolute', left: '0', right: '0', bottom: '0', width: 'auto' },
    onDismiss: () => card.update({ visible: false }),
    // Gone: off the page, and the buttons back.
    onGone: () => { card.remove(); buttons.forEach((b) => { b.disabled = false; }); },
  });
  box.append(card);
  const step = () => {
    loaded = Math.min(TOTAL, loaded + 0.5e6);
    if (fails && loaded >= 2e6) { card.update({ loaded, status: 'failed' }); return; }
    card.update({ loaded, done: loaded >= TOTAL });
    if (loaded < TOTAL) setTimeout(step, 150);
  };
  setTimeout(step, 150);
};
const buttons = [
  Button({ type: 'secondary', icon: 'upload', children: 'Upload', onClick: () => start(false) }),
  Button({ type: 'secondary', children: 'Upload That Fails', onClick: () => start(true) }),
];
box.append(Layout({ direction: 'row', itemSpacing: 8, children: buttons }));

document.getElementById('app').append(box);
```

### A Picture, and Words of Your Own
A `thumbnail` takes the mark's place, 44 square; `video` puts a play mark on it. `icon={ false }` leaves the words and the bar alone. `detail` is the line under the bar in your own words ("2 of 5" for work counted in things, not bytes), and `said` what screen readers hear.
```jsx
import { Layout, TransferCard } from '@nurvus/ui';

<Layout itemSpacing={ 16 } style={ { maxWidth: 420 } }>
  <TransferCard
    kind="upload"
    name="Walk round the garden"
    what="the video"
    percent={ 75 }
    video
    animate={ false }
    thumbnail="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 44 44'%3E%3Crect width='44' height='44' fill='%23586f4a'/%3E%3Crect y='28' width='44' height='16' fill='%233d5232'/%3E%3C/svg%3E"
  />
  <TransferCard kind="upload" name="Getting pictures ready" percent={ 40 } detail="2 of 5" said="Getting pictures ready." animate={ false } />
  <TransferCard kind="download" name="Quote, March.pdf" loaded={ 120e3 } total={ 1e6 } icon={ false } animate={ false } />
</Layout>
```

```js respawn
import { Layout, TransferCard } from '@nurvus/ui/respawn';

document.getElementById('app').append(
  Layout({
    itemSpacing: 16,
    style: { maxWidth: '420px' },
    children: [
      TransferCard({
        kind: 'upload',
        name: 'Walk round the garden',
        what: 'the video',
        percent: 75,
        video: true,
        animate: false,
        thumbnail: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 44 44'%3E%3Crect width='44' height='44' fill='%23586f4a'/%3E%3Crect y='28' width='44' height='16' fill='%233d5232'/%3E%3C/svg%3E",
      }),
      TransferCard({ kind: 'upload', name: 'Getting pictures ready', percent: 40, detail: '2 of 5', said: 'Getting pictures ready.', animate: false }),
      TransferCard({ kind: 'download', name: 'Quote, March.pdf', loaded: 120e3, total: 1e6, icon: false, animate: false }),
    ],
  }),
);
```

Screen readers hear "Uploading Kitchen, before, 3 pictures." when it starts and when the next one does, "Uploaded Kitchen, before, 3 pictures." once it is done and "Couldn't upload Kitchen, before, 3 pictures." with the note when it failed, not every percent. Its status is on the page empty first and gets the words a moment later, in the same place for as long as the card is up: some screen readers skip a status that arrives already filled.

On a phone, `@nurvus/native` has the same card with the same props, times and words.

### Work That Is Not a Transfer
Work done on the device (pictures being made smaller before they go up) is neither up nor down. Give `icon` a name and that icon is the mark while it goes; the check and the signs still follow when it ends. `barLabel` is the bar's name for screen readers in your own words, and `detail` and `said` the rest. While it goes the line under the bar is one line, cut short with an ellipsis, so the card keeps its height as the numbers change; once it says why it failed, or the catch, the line wraps so that can always be read.
```jsx
import { Layout, TransferCard } from '@nurvus/ui';

<Layout itemSpacing={ 16 } style={ { maxWidth: 300 } }>
  <TransferCard name="Adding pictures" icon="image" percent={ 40 } detail="2 of 5" barLabel="Adding 5 pictures" said="Adding 5 pictures" animate={ false } />
  <TransferCard kind="upload" name="Kitchen, before" what="pictures from the kitchen walk-through" loaded={ 49e3 } total={ 147e3 } animate={ false } />
</Layout>
```

```js respawn
import { Layout, TransferCard } from '@nurvus/ui/respawn';

document.getElementById('app').append(
  Layout({
    itemSpacing: 16,
    style: { maxWidth: '300px' },
    children: [
      TransferCard({ name: 'Adding pictures', icon: 'image', percent: 40, detail: '2 of 5', barLabel: 'Adding 5 pictures', said: 'Adding 5 pictures', animate: false }),
      TransferCard({ kind: 'upload', name: 'Kitchen, before', what: 'pictures from the kitchen walk-through', loaded: 49e3, total: 147e3, animate: false }),
    ],
  }),
);
```

### Try Now
A failed card says why, and the person is looking right at it: give it `onRetry` and it offers **Try now**, a small text button before the Dismiss X, so they can start it again without hunting the page for a button. Start it again in `onRetry` (clear `status`). `retryLabel` names it in your own words. Give `onDismiss` too: trying again is offered, never forced, and a failure that will sort itself out (a note kept on the device goes up with the next sync) can simply be put away. Tab reaches Try now first, then Dismiss; the two sit 4 apart and are never squeezed. The words keep 144 of width beside them, so on a card too narrow for both (under about 350 wide) the buttons go to a row of their own under the words, at its end: the reason it failed is never a column a few letters wide. Leave `onRetry` out when trying again can't help, or when the page has its own Try Again beside what failed.
```jsx
import React from 'react';
import { Layout, TransferCard } from '@nurvus/ui';

function Retry() {
  const [card, setCard] = React.useState({ failed: true, done: false, hidden: false });
  // Tried again: this time it goes through.
  React.useEffect(() => {
    if (card.failed || card.done) return undefined;
    const timer = setTimeout(() => setCard((c) => ({ ...c, done: true })), 1200);
    return () => clearTimeout(timer);
  }, [card.failed, card.done]);
  return (
    <Layout itemSpacing={ 16 } style={ { maxWidth: 420 } }>
      { card.hidden ? null : (
        <TransferCard
          kind="upload"
          name="Kitchen, after"
          what="2 pictures"
          loaded={ card.done ? 2.6e6 : 0.8e6 }
          total={ 2.6e6 }
          done={ card.done }
          stay
          status={ card.failed ? 'failed' : undefined }
          note="The connection dropped"
          onRetry={ () => setCard((c) => ({ ...c, failed: false })) }
          onDismiss={ () => setCard((c) => ({ ...c, hidden: true })) }
          animate={ false }
        />
      ) }
    </Layout>
  );
}

<Retry />
```

```js respawn
import { Layout, TransferCard } from '@nurvus/ui/respawn';

const card = TransferCard({
  kind: 'upload',
  name: 'Kitchen, after',
  what: '2 pictures',
  loaded: 0.8e6,
  total: 2.6e6,
  stay: true,
  status: 'failed',
  note: 'The connection dropped',
  animate: false,
  // Tried again: this time it goes through.
  onRetry: () => {
    card.update({ status: undefined });
    setTimeout(() => card.update({ loaded: 2.6e6, done: true }), 1200);
  },
  onDismiss: () => card.remove(),
});

document.getElementById('app').append(
  Layout({ itemSpacing: 16, style: { maxWidth: '420px' }, children: [card] }),
);
```

### Live Progress
Drive the card yourself. The slider sets how far it is; Start runs it to the end and Pause holds it; the status buttons show each state the card has. Watch the bar glide to each new share (0.3s, quick to start, so it keeps up with its words), the check when it is done, and Try now on a failed card, which starts it again here. This card uses `barMotion="sweep"` (the next section).
```jsx
import React from 'react';
import { Button, Layout, SegmentedControl, Slider, TransferCard } from '@nurvus/ui';

function Live() {
  const [percent, setPercent] = React.useState(40);
  const [running, setRunning] = React.useState(false);
  const [status, setStatus] = React.useState('going');
  // Full, it is done, whatever the buttons say.
  const shown = status === 'going' && percent >= 100 ? 'done' : status;
  const runs = running && shown === 'going';
  React.useEffect(() => {
    if (!runs) return undefined;
    const timer = setInterval(() => setPercent((p) => Math.min(100, p + 2)), 200);
    return () => clearInterval(timer);
  }, [runs]);
  const reset = () => { setPercent(0); setRunning(false); setStatus('going'); };
  return (
    <Layout itemSpacing={ 16 } style={ { maxWidth: 420 } }>
      <TransferCard
        kind="upload"
        name="Kitchen, before"
        what="3 pictures"
        percent={ percent }
        barMotion="sweep"
        waiting={ shown === 'waiting' }
        done={ shown === 'done' }
        status={ shown === 'failed' ? 'failed' : undefined }
        note="The connection dropped"
        onRetry={ () => { setStatus('going'); setRunning(true); } }
        stay
        animate={ false }
      />
      <Slider label="Percent" value={ percent } onChange={ setPercent } showValue format={ (v) => `${v}%` } />
      <Layout direction="row" itemSpacing={ 8 }>
        <Button type="secondary" disabled={ shown !== 'going' } onClick={ () => setRunning(!runs) }>{ runs ? 'Pause' : 'Start' }</Button>
        <Button type="secondary" onClick={ reset }>Reset</Button>
      </Layout>
      <SegmentedControl
        size="small"
        label="Status"
        value={ shown }
        onChange={ setStatus }
        options={ [
          { value: 'going', label: 'Going' },
          { value: 'waiting', label: 'Waiting' },
          { value: 'done', label: 'Done' },
          { value: 'failed', label: 'Failed' },
        ] }
      />
    </Layout>
  );
}

<Live />
```

```js respawn
import { Button, Layout, SegmentedControl, Slider, TransferCard } from '@nurvus/ui/respawn';

let percent = 40;
let running = false;
let status = 'going';
let timer;
// Full, it is done, whatever the buttons say.
const shown = () => (status === 'going' && percent >= 100 ? 'done' : status);
const runs = () => running && shown() === 'going';

const card = TransferCard({
  kind: 'upload',
  name: 'Kitchen, before',
  what: '3 pictures',
  percent,
  barMotion: 'sweep',
  note: 'The connection dropped',
  stay: true,
  animate: false,
  onRetry: () => { status = 'going'; running = true; draw(); },
});
const slider = Slider({ label: 'Percent', value: percent, showValue: true, format: (v) => `${v}%`, onChange: (v) => { percent = v; draw(false); } });
const startButton = Button({ type: 'secondary', children: 'Start', onClick: () => { running = !runs(); draw(); } });
const resetButton = Button({ type: 'secondary', children: 'Reset', onClick: () => { percent = 0; running = false; status = 'going'; draw(); } });
const states = SegmentedControl({
  size: 'small',
  label: 'Status',
  value: status,
  onChange: (value) => { status = value; draw(); },
  options: [
    { value: 'going', label: 'Going' },
    { value: 'waiting', label: 'Waiting' },
    { value: 'done', label: 'Done' },
    { value: 'failed', label: 'Failed' },
  ],
});

// Everything from the three values. The slider is left alone while it is the one being moved.
function draw(moveSlider = true) {
  const now = shown();
  card.update({ percent, waiting: now === 'waiting', done: now === 'done', status: now === 'failed' ? 'failed' : undefined });
  if (moveSlider) slider.update({ value: percent });
  startButton.update({ children: runs() ? 'Pause' : 'Start', disabled: now !== 'going' });
  states.update({ value: now });
  clearInterval(timer);
  if (runs()) timer = setInterval(() => { percent = Math.min(100, percent + 2); draw(); }, 200);
}

document.getElementById('app').append(
  Layout({
    itemSpacing: 16,
    style: { maxWidth: '420px' },
    children: [card, slider, Layout({ direction: 'row', itemSpacing: 8, children: [startButton, resetButton] }), states],
  }),
);
```

### The Bar While It Goes
`barMotion` lets the filled part show the transfer is alive between two shares, for a share that changes rarely (a large file on a slow connection). It runs only while the card goes with something to show: a bar that is empty, done or failed is still, so the motion never competes with how it ended. When the device asks for less motion nothing moves. The times are the one copy ([Motion](#/Foundations/Motion), Transfer bar).

- **A · None** (the default): a plain bar; the glide to each new share is the only motion. Use it when the share changes several times a second: the bar is already moving.
- **B · Sweep** (suggested): a soft light crosses the filled part, then rests, every 1.8s. Use it for a card that floats over a page someone is still working in: it shows life and rests long enough not to pull the eye.
- **C · Stripes**: slanted stripes run along the filled part without a rest. Use it on a screen that is only the transfer (an import step, an installer), where the bar is the thing to watch.
- **D · Pulse**: the filled part fades to 55% and back every 1.6s. The quietest; use it for a small bar among other content, where a moving light would be lost.

`@nurvus/native` draws None and Sweep; Stripes and Pulse are the web's, and draw a plain bar on a phone.
```jsx
import { Layout, TransferCard } from '@nurvus/ui';

<Layout itemSpacing={ 16 } style={ { maxWidth: 420 } }>
  <TransferCard kind="upload" name="A · None" what="3 pictures" percent={ 60 } animate={ false } />
  <TransferCard kind="upload" name="B · Sweep" what="3 pictures" percent={ 60 } barMotion="sweep" animate={ false } />
  <TransferCard kind="upload" name="C · Stripes" what="3 pictures" percent={ 60 } barMotion="stripes" animate={ false } />
  <TransferCard kind="upload" name="D · Pulse" what="3 pictures" percent={ 60 } barMotion="pulse" animate={ false } />
</Layout>
```

```js respawn
import { Layout, TransferCard } from '@nurvus/ui/respawn';

document.getElementById('app').append(
  Layout({
    itemSpacing: 16,
    style: { maxWidth: '420px' },
    children: [
      TransferCard({ kind: 'upload', name: 'A · None', what: '3 pictures', percent: 60, animate: false }),
      TransferCard({ kind: 'upload', name: 'B · Sweep', what: '3 pictures', percent: 60, barMotion: 'sweep', animate: false }),
      TransferCard({ kind: 'upload', name: 'C · Stripes', what: '3 pictures', percent: 60, barMotion: 'stripes', animate: false }),
      TransferCard({ kind: 'upload', name: 'D · Pulse', what: '3 pictures', percent: 60, barMotion: 'pulse', animate: false }),
    ],
  }),
);
```

### Waiting
`waiting` says nothing is moving right now: a piece slides along the track, the fill dims where it got to, and the words say Waiting to upload in place of Uploading, so it is never read as progress. Screen readers hear it once when it starts to wait and once when it goes again. With less motion asked for, the piece rests at the track's start and the words carry it.

Show it in two cases, and clear it at the next progress:

- **Before the first part**, when the start is not in the app's hands: it is queued behind others, the device is offline, or a server is still preparing the file.
- **Stalled**: no progress for 5 seconds (`TRANSFER_STALL_MS`; `transferStalled(lastMovedAt, Date.now())` says so). Shorter, and a slow moment on a phone network would be called a stall; longer, and a frozen bar looks broken.

A transfer that has stopped for good is not waiting: that is `status="failed"`, with why, and Try now.
```jsx
import { Layout, TransferCard } from '@nurvus/ui';

<Layout itemSpacing={ 16 } style={ { maxWidth: 420 } }>
  <TransferCard kind="upload" name="Kitchen, before" what="3 pictures" waiting animate={ false } />
  <TransferCard kind="download" name="Blade Sign, Garland Ave" what="22 photos" loaded={ 240.3e6 } total={ 734e6 } waiting animate={ false } />
</Layout>
```

```js respawn
import { Layout, TransferCard } from '@nurvus/ui/respawn';

document.getElementById('app').append(
  Layout({
    itemSpacing: 16,
    style: { maxWidth: '420px' },
    children: [
      TransferCard({ kind: 'upload', name: 'Kitchen, before', what: '3 pictures', waiting: true, animate: false }),
      TransferCard({ kind: 'download', name: 'Blade Sign, Garland Ave', what: '22 photos', loaded: 240.3e6, total: 734e6, waiting: true, animate: false }),
    ],
  }),
);
```
