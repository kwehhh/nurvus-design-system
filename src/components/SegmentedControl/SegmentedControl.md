From johnyagiz.dev's private stats page (Day / Week / Month, and the period over it), after the trial that rebuilt it from NURVUS parts and found only Buttons in a [ButtonGroup](#/Components/ButtonGroup) for it (John, 17 Dec 2026: "add all of these"). One choice from a few, side by side in a track: the chosen one is raised, with a ring and the text colour, so it is told by more than its colour, and says so to a screen reader (`aria-pressed`). Or, with `variant="pills"`, each choice its own pill and the chosen one filled with the accent. `options` are the choices, `label` names the group ("Group by"). It changes what is on show at once; for a choice that is saved or sent, use radio buttons in a form.

### Day, Week or Month
The people chart's grouping, kept by the page: `value` and `onChange`. Each choice is a button and its own tab stop; Space or Enter chooses.
```jsx
import React from 'react';
import { SegmentedControl, Text } from '@nurvus/ui';

function Grouping() {
  const [by, setBy] = React.useState('day');
  return (
    <div>
      <SegmentedControl
        label="Group by"
        value={ by }
        onChange={ setBy }
        options={ [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }] }
      />
      <Text as="p" variant="caption" tone="muted" style={ { marginTop: 8 } }>People per { by }</Text>
    </div>
  );
}

<Grouping />
```

```js respawn
import { SegmentedControl, Text, spawn } from '@nurvus/ui/respawn';

// The control keeps its choice itself (a press rebuilds it in place); onChange(value) changes the line under it.
const note = Text({ as: 'p', variant: 'caption', tone: 'muted', style: { marginTop: 8 }, children: 'People per day' });
document.getElementById('app').append(spawn({
  tag: 'div',
  children: [
    SegmentedControl({
      label: 'Group by',
      value: 'day',
      onChange: (by) => note.update({ children: `People per ${by}` }),
      options: [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }],
    }),
    note,
  ],
}));
```

### Small, in a Panel's Header
`size="small"` (each choice 24px tall) for a [Panel](#/Components/Panel)'s `actions`. Leave `value` out and it keeps its own, starting at `defaultValue` (or the first choice); a choice can be `disabled`.
```jsx
import { Panel, SegmentedControl, Text } from '@nurvus/ui';

<Panel
  title="People"
  subtitle="Last 30 days"
  actions={ <SegmentedControl size="small" label="Group by" defaultValue="week" options={ [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month', disabled: true }] } /> }
  style={ { maxWidth: 480 } }
>
  <Text as="p" variant="body">The chart goes here.</Text>
</Panel>
```

### Pills
`variant="pills"` for a row of periods or filters at the top of a page (the stats page's "Last 7 days", "Last 30 days"…): no track, each choice its own pill, and the chosen one filled with the accent and edged in it. Keep the track for a few words inside a card.
```jsx
import { SegmentedControl } from '@nurvus/ui';

<SegmentedControl variant="pills" label="Period" defaultValue="7" options={ [{ value: '7', label: 'Last 7 days' }, { value: '30', label: 'Last 30 days' }, { value: '90', label: 'Last 90 days' }, { value: 'all', label: 'All time' }] } />
```

### In the Dark Theme
```jsx
import { SegmentedControl } from '@nurvus/ui';

<div data-theme="tokyo-neon" style={ { padding: 16, borderRadius: 12, background: 'var(--nv-bg)' } }>
  <SegmentedControl label="Period" defaultValue="30" options={ [{ value: '7', label: 'Last 7 days' }, { value: '30', label: 'Last 30 days' }, { value: '90', label: 'Last 90 days' }, { value: 'all', label: 'All time' }] } />
  <div style={ { height: 12 } } />
  <SegmentedControl variant="pills" label="Period, as pills" defaultValue="7" options={ [{ value: '7', label: 'Last 7 days' }, { value: '30', label: 'Last 30 days' }, { value: '90', label: 'Last 90 days' }, { value: 'all', label: 'All time' }] } />
</div>
```

### Rules
- **Two to five short choices.** More, or long words, belong in a [Select](#/Components/Select).
- **Told by more than colour.** The chosen choice has the card colour, the text colour and a ring in border-strong (3:1 on the page in every theme). As pills, the chosen one is filled with accent-fill, its words in on-accent, and edged in accent (3:1 on the page in every theme). In forced colours it is the system's Highlight.
- **It shows, it does not save.** A press changes what is on the page at once. A setting that is saved goes in a form with radio buttons.
