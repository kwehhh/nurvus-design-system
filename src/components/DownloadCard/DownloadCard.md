### Over the Page
What is coming down, on a card that floats over the page: what it is of, a small Progress bar and how far in words. It goes **over** the content, not into it, so nothing on the page moves when a download starts or ends. Place it yourself, absolute or fixed, just above the bar it belongs to; it takes no pointer, so the page under it still answers a click or a finger. UploadCard's twin, from FieldRun's Download All (John, 19 Dec 2026: "will be nice to see a progress overlay, similar to how we do with uploading").

Give it `received` and, when the server says it (Content-Length), `total`, both in bytes: the words say "240.3 MB of 734.0 MB · 33%". Without a `total` they count what has come.
```jsx
import { DownloadCard, Panel, SummaryRow } from '@nurvus/ui';

<div style={ { position: 'relative', maxWidth: 420, paddingBottom: 72 } }>
  <Panel title="Files for the Visit" padding="small">
    <SummaryRow label="Photos" value="22" />
    <SummaryRow label="Videos" value="2" />
  </Panel>
  <DownloadCard
    name="Blade Sign, Garland Ave"
    what="22 photos"
    received={ 240.3e6 }
    total={ 734e6 }
    style={ { position: 'absolute', left: 0, right: 0, bottom: 0, width: 'auto' } }
  />
</div>
```

### Every State
Each one still, side by side: starting, a third of the way, most of the way with one more waiting, done, done with a catch, and failed (John, 19 Dec 2026: "Where is the success version? failed? and warning? also the progress bars? we need to add more of those on there..."). `stay` keeps the done one up here; on a page it fades 1.5 seconds after it finishes.

`status="failed"`: it stopped. The mark turns to the error sign in the danger color, the bar stays where it got to, in the same red, and the words say it couldn't, and why: give the why as `note` ("The connection dropped"), or the words say where it stopped. `status="warning"`: it finished with a catch. Say what came as `what` ("20 of 22 photos") and the catch as `note` ("2 couldn't be found"): the warning sign, and a full bar in the warning color. Neither fades by itself: there is something to read, and nothing on the card can be pressed, so put Try Again, or what comes next, on the page beside it, and take the card away with `visible={ false }` once that is dealt with. It is never the color alone: the sign and the words change too.
```jsx
import { DownloadCard, Layout } from '@nurvus/ui';

<Layout itemSpacing={ 16 } style={ { maxWidth: 520 } }>
  <DownloadCard name="Blade Sign, Garland Ave" what="22 photos" />
  <DownloadCard name="Blade Sign, Garland Ave" what="22 photos" received={ 256.9e6 } total={ 734e6 } />
  <DownloadCard name="Blade Sign, Garland Ave" what="22 photos" received={ 587.2e6 } total={ 734e6 } more={ 1 } />
  <DownloadCard name="Blade Sign, Garland Ave" what="22 photos" received={ 734e6 } total={ 734e6 } done stay />
  <DownloadCard name="Pylon Sign, Valley Mall" what="20 of 22 photos" received={ 680.2e6 } total={ 680.2e6 } status="warning" note="2 couldn't be found" />
  <DownloadCard name="Wall Sign, Division St" what="18 photos" received={ 240.3e6 } total={ 612e6 } status="failed" note="The connection dropped" />
</Layout>
```

### Starting, and No Size
Before the first part arrives it says it is starting. A server that doesn't say the size gets the count alone, and the bar waits at the start. `more` says how many wait behind it.
```jsx
import { DownloadCard, Layout } from '@nurvus/ui';

<Layout itemSpacing={ 16 } style={ { maxWidth: 420 } }>
  <DownloadCard name="Blade Sign, Garland Ave" what="22 photos" more={ 1 } />
  <DownloadCard name="Walk round the sign" what="the video" received={ 96.4e6 } />
</Layout>
```

### How It Comes and Goes
It rises 16 and fades in when it is put on the page. Set `done` when it has all come down: the bar fills, the words say "Downloaded 22 photos · 734.0 MB", and it **stays 1.5 seconds**, long enough to see it finish, then fades away and calls `onGone`: take it off the page there (John, 19 Dec 2026: "animate up and fade in, and fade out when complete, let it sit for about 1.5 seconds, then dismiss"). `visible={ false }` takes it away at once, fading: one that was stopped, or a failed one once the page has dealt with it (Every State, above). Both ways take the toast's 250 ms and curve. With less motion asked for, it fades without moving.

Its mark says which, on one plain tile throughout: the arrow in the accent while it comes down, then a check in the success green, the full bar's own green (John, 19 Dec 2026: "make the download icon a blue primary color"; then "I just want a green checkmark.. the background container color was fine as it was"). The bar glides to each new share ([Progress](#/Components/Progress)).
```jsx
import React from 'react';
import { Button, DownloadCard, Layout } from '@nurvus/ui';

function TryIt() {
  const [received, setReceived] = React.useState(-1);
  const total = 734e6;
  React.useEffect(() => {
    if (received < 0 || received >= total) return undefined;
    const timer = setTimeout(() => setReceived((got) => Math.min(total, got + 61e6)), 120);
    return () => clearTimeout(timer);
  }, [received]);
  return (
    <Layout itemSpacing={ 16 } style={ { position: 'relative', maxWidth: 420, minHeight: 140 } }>
      <Button type="secondary" icon="download" disabled={ received >= 0 } onClick={ () => setReceived(0) }>Download All</Button>
      { received >= 0 ? (
        <DownloadCard
          name="Blade Sign, Garland Ave"
          what="22 photos"
          received={ received }
          total={ total }
          done={ received >= total }
          onGone={ () => setReceived(-1) }
          style={ { position: 'absolute', left: 0, right: 0, bottom: 0, width: 'auto' } }
        />
      ) : null }
    </Layout>
  );
}

<TryIt />
```

```js respawn
import { Button, DownloadCard, Layout } from '@nurvus/ui/respawn';

const total = 734e6;
const box = Layout({ itemSpacing: 16, style: { position: 'relative', maxWidth: '420px', minHeight: '140px' } });
const start = Button({
  type: 'secondary',
  icon: 'download',
  children: 'Download All',
  onClick: () => {
    start.disabled = true;
    let received = 0;
    const card = DownloadCard({
      name: 'Blade Sign, Garland Ave',
      what: '22 photos',
      total,
      style: { position: 'absolute', left: '0', right: '0', bottom: '0', width: 'auto' },
      // Faded away: off the page, and the button back.
      onGone: () => { card.remove(); start.disabled = false; },
    });
    box.append(card);
    const step = () => {
      received = Math.min(total, received + 61e6);
      card.update({ received, done: received >= total });
      if (received < total) setTimeout(step, 120);
    };
    setTimeout(step, 120);
  },
});
box.append(start);

document.getElementById('app').append(box);
```

Screen readers hear "Downloading Blade Sign, Garland Ave, 22 photos." when it starts and when the next one does, and "Downloaded Blade Sign, Garland Ave, 22 photos." when it is done, not every percent; a failed one, "Couldn't download Wall Sign, Division St, 18 photos. The connection dropped." Its status is on the page empty first and gets the words a moment later, in the same place for as long as the card is up. The bar inside is a progressbar with its value ("100%, Done" at the end), for anyone who asks. Nothing on the card can be pressed: put Stop or Retry on the page.

The words, sizes, speed and hold are `src/download.ts`, which @nurvus/native's DownloadCard is copied from, so a phone app's card says and does the same.
