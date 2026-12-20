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

Screen readers hear "Uploading Front door. 2 more waiting." when it starts and when the next one does, not every percent. Its status is on the page empty first and gets the words a moment later, in the same place for as long as the card is up: some screen readers skip a status that arrives already holding words. The bar inside is a progressbar with its value, for anyone who asks. Nothing on the card can be pressed: put Cancel or Retry on the page.

Its twin for the other way: [DownloadCard](#/Components/DownloadCard), which rises in, fills, says it is done for 1.5 seconds and fades away.
