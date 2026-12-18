Somewhere on a page that takes files dragged from the computer: a row for one shot, a card of attachments, a list. It draws nothing of its own until files are over it; then a dashed outline in the accent, over what it wraps, says what a drop does ("Drop to add to Front door"). A drag of text or a link from the page leaves it alone.

Rules:
- An addition, never the only way: keep the button that opens the file picker beside it. A drag needs a mouse and two hands' worth of windows; a phone and a keyboard have neither.
- After a row of pictures, that button can be an [Add Slot](#/Patterns/Add%20slot): a dashed "+" the size of a thumbnail, right after them, that takes a drop of its own.
- Say what the drop does, in the words of what it wraps: "Drop to add to Front door", not "Drop files here".
- `accept` as an `<input type="file">` writes it. What it turns away comes to `onRefuse`: say why, in words (a [Callout](#/Components/Callout) or a toast), never silently.
- One per thing that takes files. A zone round the whole page as well catches a drop that missed, and does nothing with it: the browser would otherwise open the file in place of the page.

### Over a Row
Drag a file from your computer over the row.
```jsx
import { DropZone, Panel, SummaryRow } from '@nurvus/ui';

const [said, setSaid] = React.useState('Nothing dropped yet');

<Panel title="Shots" padding="small" style={ { maxWidth: 480 } }>
  <DropZone
    label="Drop to add to Front door"
    accept="image/*,video/*,.heic"
    onDrop={ (files) => setSaid(`${files.length} added to Front door`) }
    onRefuse={ (files) => setSaid(`${files.length} turned away: photos and videos only`) }
  >
    <SummaryRow label="Front door" value={ said } />
  </DropZone>
  <DropZone label="Drop to add to Kitchen" disabled>
    <SummaryRow label="Kitchen" value="Full: 2 is the limit" />
  </DropZone>
</Panel>
```

```js respawn
import { DropZone, Panel, SummaryRow } from '@nurvus/ui/respawn';

// What happened to the last drop, in Front door's row.
const front = SummaryRow({ label: 'Front door', value: 'Nothing dropped yet' });
const say = (value) => front.update({ value });

document.getElementById('app').append(Panel({
  title: 'Shots',
  padding: 'small',
  style: { maxWidth: 480 },
  children: [
    DropZone({
      label: 'Drop to add to Front door',
      accept: 'image/*,video/*,.heic',
      onDrop: (files) => say(`${files.length} added to Front door`),
      onRefuse: (files) => say(`${files.length} turned away: photos and videos only`),
      children: front,
    }),
    DropZone({ label: 'Drop to add to Kitchen', disabled: true, children: SummaryRow({ label: 'Kitchen', value: 'Full: 2 is the limit' }) }),
  ],
}));
```
