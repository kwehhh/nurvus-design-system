### With a Shortcut
A short label for a control, most useful on icon-only buttons; with `shortcut`, its keyboard shortcut as key caps. Point at a button and rest, or Tab to it: the tooltip shows. Press Esc to hide it; move the pointer onto it and it stays.
```jsx
import { Button, Icon, Layout, Tooltip } from '@nurvus/ui';

<Layout display="flex" itemSpacing={ 16 } style={ { padding: '8px 0 48px' } }>
  <Tooltip id="tip-save" content="Save" shortcut={ ['⌘', 'S'] }>
    <Button size="small" type="secondary" aria-label="Save"><Icon name="download" /></Button>
  </Tooltip>
  <Tooltip id="tip-share" content="Share a link">
    <Button size="small" type="secondary" aria-label="Share"><Icon name="share" /></Button>
  </Tooltip>
  <Tooltip id="tip-settings" content="Settings" shortcut={ ['⌘', ','] } placement="bottom" align="start">
    <Button size="small" type="secondary" aria-label="Settings"><Icon name="settings" /></Button>
  </Tooltip>
</Layout>
```

The tooltip describes the control (`aria-describedby`): screen readers say the control's own name first ("Save, button"), then the tooltip. So a tooltip never replaces a name: an icon-only button still needs its `aria-label`. Keep tooltips to a few words, and never put links or buttons in them: nothing inside a tooltip can be reached by keyboard.

### On Two Lines
When a control does two things, the tooltip says each on its own line: the first is what a press does, the second the other way in, such as a hold or a key. Break the lines with `<br />`; each line stays on one row, as the tooltip never wraps. Two lines at most, a few words each: a third thing belongs on the page, not in the tooltip. The same rule as Patterns › Press and Hold (John, 21 Dec 2026: "the lines should be broken into two separate paragraphs like NURVUS").
```jsx
import { Button, Layout, Tooltip } from '@nurvus/ui';

<Layout display="flex" itemSpacing={ 16 } style={ { padding: '8px 0 72px' } }>
  <Tooltip id="tip-remind" content={ <>Remind Patty now<br />Hold, or press ↓, to add a note</> }>
    <Button size="small" type="secondary" icon="bell">Remind</Button>
  </Tooltip>
  <Tooltip id="tip-add" content={ <>Add one<br />Hold to add ten</> }>
    <Button size="small" type="secondary" icon="add">Add</Button>
  </Tooltip>
</Layout>
```

Screen readers hear both lines, one after the other, after the control's name: "Remind, button. Remind Patty now. Hold, or press ↓, to add a note."
