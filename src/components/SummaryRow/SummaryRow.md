One line of a dashboard: what it is, how many or how much, and a way in. With `href` it is a link and with `onClick` a button, and it gets a chevron; without either it is a plain row. Rows in a stack get a hairline between them.

### Urgent
`urgent` only when the row needs someone to act: the value turns accent and bold. On every row, it would mean nothing.
```jsx
import { Panel, SummaryRow } from '@nurvus/ui';

<Panel title="Today" padding="small" style={ { maxWidth: 420 } }>
  <SummaryRow label="Waiting on you" value="3" urgent href="#/Components/SummaryRow" />
  <SummaryRow label="In progress" value="5" href="#/Components/SummaryRow" />
  <SummaryRow label="Done this week" value="12" href="#/Components/SummaryRow" />
  <SummaryRow label="Paid this month" value="$1,240.00" />
</Panel>
```

A screen reader says the label and the value as the row's name: "Waiting on you 3, link".

### A Long Value
The label keeps its words and a long value wraps at the right, so on a phone an email or an address never pushes the label out of the row. A label longer than the row less 6rem ends in "…".
```jsx
import { Panel, SummaryRow } from '@nurvus/ui';

<Panel title="Account" padding="small" style={ { maxWidth: 320 } }>
  <SummaryRow label="Name" value="Ada Lovelace" />
  <SummaryRow label="Email" value="ada.lovelace@analytical-engine.example.com" />
</Panel>
```
