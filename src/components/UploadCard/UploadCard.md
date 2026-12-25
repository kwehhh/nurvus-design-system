### Over the Page
What is uploading, on a card that floats over the page: its picture, its name, a small Progress bar and the share in words. It goes **over** the content, not into it, so nothing on the page moves when an upload starts or ends. Place it yourself, absolute or fixed, just above the bar it belongs to. It takes no pointer, so the page under it still answers a click or a finger.
```jsx
import { Panel, SummaryRow, UploadCard } from '@nurvus/ui';

<div style={ { position: 'relative', maxWidth: 420, paddingBottom: 72 } }>
  <Panel title="Shots" padding="small">
    <SummaryRow label="Front door" value="Uploading" />
    <SummaryRow label="Kitchen" value="Waiting" />
    <SummaryRow label="Back garden" value="Waiting" />
  </Panel>
  <UploadCard
    name="Front door"
    kind="photo"
    percent={ 40 }
    more={ 2 }
    thumbnail="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 44 44'%3E%3Crect width='44' height='44' fill='%23c9b38f'/%3E%3Crect y='30' width='44' height='14' fill='%237a6a52'/%3E%3Crect x='15' y='10' width='14' height='24' fill='%23553f2c'/%3E%3C/svg%3E"
    style={ { position: 'absolute', left: 0, right: 0, bottom: 0, width: 'auto' } }
  />
</div>
```

### A Video, and No Picture
`kind="video"` puts a play mark on the picture. Without a `thumbnail` it is the words and the bar alone.
```jsx
import { Layout, UploadCard } from '@nurvus/ui';

<Layout itemSpacing={ 16 } style={ { maxWidth: 420 } }>
  <UploadCard
    name="Walk round the garden"
    kind="video"
    percent={ 75 }
    thumbnail="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 44 44'%3E%3Crect width='44' height='44' fill='%23586f4a'/%3E%3Crect y='28' width='44' height='16' fill='%233d5232'/%3E%3C/svg%3E"
  />
  <UploadCard name="Quote, March.pdf" percent={ 12 } />
</Layout>
```

### An Icon, Coming and Going
Three things it does only when asked, so a card already on a page stays as it is.

- `icon`: with no `thumbnail`, a mark at its start: the upload arrow in the accent, then a check in the success green.
- `animate`: it rises 16 and fades in when it is put on the page, and fades out when it goes, as [DownloadCard](#/Components/DownloadCard) does. With less motion asked for, it fades without moving.
- `done`: the bar fills, the words say "Uploaded the file", and it **stays 1.5 seconds**, long enough to see it finish, then goes and calls `onGone`: take it off the page there. `visible={ false }` takes it away at once.

```jsx
import React from 'react';
import { Button, Layout, UploadCard } from '@nurvus/ui';

function TryIt() {
  const [percent, setPercent] = React.useState(-1);
  React.useEffect(() => {
    if (percent < 0 || percent >= 100) return undefined;
    const timer = setTimeout(() => setPercent((p) => Math.min(100, p + 10)), 120);
    return () => clearTimeout(timer);
  }, [percent]);
  return (
    <Layout itemSpacing={ 16 } style={ { position: 'relative', maxWidth: 420, minHeight: 140 } }>
      <Button type="secondary" icon="upload" disabled={ percent >= 0 } onClick={ () => setPercent(0) }>Upload</Button>
      { percent >= 0 ? (
        <UploadCard
          name="Quote, March.pdf"
          percent={ percent }
          icon
          animate
          done={ percent >= 100 }
          onGone={ () => setPercent(-1) }
          style={ { position: 'absolute', left: 0, right: 0, bottom: 0, width: 'auto' } }
        />
      ) : null }
    </Layout>
  );
}

<TryIt />
```

```js respawn
import { Button, Layout, UploadCard } from '@nurvus/ui/respawn';

const box = Layout({ itemSpacing: 16, style: { position: 'relative', maxWidth: '420px', minHeight: '140px' } });
const start = Button({
  type: 'secondary',
  icon: 'upload',
  children: 'Upload',
  onClick: () => {
    start.disabled = true;
    let percent = 0;
    const card = UploadCard({
      name: 'Quote, March.pdf',
      icon: true,
      animate: true,
      style: { position: 'absolute', left: '0', right: '0', bottom: '0', width: 'auto' },
      // Gone: off the page, and the button back.
      onGone: () => { card.remove(); start.disabled = false; },
    });
    box.append(card);
    const step = () => {
      percent = Math.min(100, percent + 10);
      card.update({ percent, done: percent >= 100 });
      if (percent < 100) setTimeout(step, 120);
    };
    setTimeout(step, 120);
  },
});
box.append(start);

document.getElementById('app').append(box);
```

### When It Fails, and Counting in Bytes
A failed upload (`status="failed"`) stops the bar where it got to, in the danger color, turns the mark to an error sign and says it couldn't, and why (`note`). It stays until `visible` is false; give it `onDismiss` and it gets an X at its end to press. `name` is any words, not only a file's name ("Your photo"). With `loaded` and `total` in bytes, and `what` in a few words, the line counts them. `detail` is the line in your own words.
```jsx
import React from 'react';
import { Layout, UploadCard } from '@nurvus/ui';

function Failed() {
  const [shown, setShown] = React.useState(true);
  return (
    <Layout itemSpacing={ 16 } style={ { maxWidth: 420 } }>
      <UploadCard name="Kitchen, before" what="3 pictures" loaded={ 1.2e6 } total={ 4e6 } icon />
      { shown ? (
        <UploadCard name="Your photo" kind="photo" percent={ 35 } icon status="failed" note="The connection dropped" onDismiss={ () => setShown(false) } />
      ) : null }
    </Layout>
  );
}

<Failed />
```

```js respawn
import { Layout, UploadCard } from '@nurvus/ui/respawn';

const failed = UploadCard({ name: 'Your photo', kind: 'photo', percent: 35, icon: true, status: 'failed', note: 'The connection dropped', onDismiss: () => failed.remove() });

document.getElementById('app').append(
  Layout({
    itemSpacing: 16,
    style: { maxWidth: '420px' },
    children: [
      UploadCard({ name: 'Kitchen, before', what: '3 pictures', loaded: 1.2e6, total: 4e6, icon: true }),
      failed,
    ],
  }),
);
```

Screen readers hear "Uploading Front door. 2 more waiting." when it starts and when the next one does, and "Uploaded Front door." once it is `done`, not every percent. Its status is on the page empty first and gets the words a moment later, in the same place for as long as the card is up: some screen readers skip a status that arrives already holding words. The bar inside is a progressbar with its value, for anyone who asks. Nothing on the card can be pressed: put Cancel or Retry on the page.

It is [TransferCard](#/Components/TransferCard) going up: one card for uploads and downloads, with [DownloadCard](#/Components/DownloadCard) the other way, which always has its mark and always rises in. UploadCard keeps its own defaults (no mark, no motion until asked) so a card already on a page stays as it is.
