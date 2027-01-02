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

The tooltip describes the control (`aria-describedby`): screen readers say the control's own name first ("Save, button"), then the tooltip. So a tooltip never replaces a name: an icon-only button still needs its `aria-label`. And the name never replaces the tooltip: every button that is an icon alone needs one, with its name, under the pointer and on keyboard focus, because an `aria-label` is heard only by a screen reader and a sighted person is left to guess what the icon does. It is an accessibility requirement of NURVUS, not a nicety ([Button](#/Components/Button) says the rule). Keep tooltips to a few words, and never put links or buttons in them: nothing inside a tooltip can be reached by keyboard.

### On Two Lines
When a control does two things, the tooltip says each on its own line: the first is what a press does, the second the other way in, such as a hold or a key. Break the lines with `<br />`; each line stays on one row, as the tooltip never wraps. Two lines at most, a few words each: a third thing belongs on the page, not in the tooltip. The same rule as Patterns › Press and Hold.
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

### Beside a Control
With `placement="right"` or `placement="left"` the tooltip is beside its control, 8 from that side, centred on the control's height. For a column of icon buttons, such as a narrow sidebar: a tooltip under or over one button would cover the next button's row, and beside the column it covers none. Left and right are the window's own sides, in right-to-left too: a sidebar that changes sides with the reading direction passes the other one. `align="start"` puts the tops of the control and the tooltip level, and `align="end"` their bottom edges.

The window is still its only bound, by the same two rules turned a quarter. Where it would pass the top or the foot of the window it moves along until it ends 8 inside, and where the side asked for has no room for it, 8 from that side of the window, and the opposite side has more, it takes the opposite side. It never goes above or below instead, and a box that clips its contents does not cut it. It slides 4 out of its control, across, as one under a control slides 4 down, and not at all when the device asks for less motion. Point at each button in the first column, or Tab down it; the second column's tooltips are at its left.
```jsx
import { Button, Icon, Layout, Tooltip } from '@nurvus/ui';

<Layout display="flex" style={ { padding: '8px 0', maxWidth: '20rem', justifyContent: 'space-between' } }>
  <Layout display="flex" flexDirection="column" itemSpacing={ 4 }>
    <Tooltip id="tip-side-home" content="Home" shortcut={ ['G', 'H'] } placement="right">
      <Button size="small" type="ghost" aria-label="Home"><Icon name="home" /></Button>
    </Tooltip>
    <Tooltip id="tip-side-search" content="Search" shortcut={ ['/'] } placement="right">
      <Button size="small" type="ghost" aria-label="Search"><Icon name="search" /></Button>
    </Tooltip>
    <Tooltip id="tip-side-folders" content="Folders" placement="right">
      <Button size="small" type="ghost" aria-label="Folders"><Icon name="folder" /></Button>
    </Tooltip>
    <Tooltip id="tip-side-settings" content="Settings" placement="right">
      <Button size="small" type="ghost" aria-label="Settings"><Icon name="settings" /></Button>
    </Tooltip>
  </Layout>
  <Layout display="flex" flexDirection="column" itemSpacing={ 4 }>
    <Tooltip id="tip-side-share" content="Share a link" placement="left">
      <Button size="small" type="ghost" aria-label="Share"><Icon name="share" /></Button>
    </Tooltip>
    <Tooltip id="tip-side-remind" content={ <>Remind now<br />Hold to add a note</> } placement="left" align="start">
      <Button size="small" type="ghost" aria-label="Remind"><Icon name="bell" /></Button>
    </Tooltip>
  </Layout>
</Layout>
```

```js respawn
import { Button, Icon, Layout, Tooltip } from '@nurvus/ui/respawn';

const tip = (id, content, name, icon, more) => Tooltip({
  id,
  content,
  placement: 'right',
  ...more,
  children: Button({ size: 'small', type: 'ghost', 'aria-label': name, children: Icon({ name: icon }) }),
});

document.getElementById('app').append(Layout({
  display: 'flex',
  style: { padding: '8px 0', maxWidth: '20rem', justifyContent: 'space-between' },
  children: [
    Layout({
      display: 'flex',
      flexDirection: 'column',
      itemSpacing: 4,
      children: [
        tip('tip-side-home', 'Home', 'Home', 'home', { shortcut: ['G', 'H'] }),
        tip('tip-side-search', 'Search', 'Search', 'search', { shortcut: ['/'] }),
        tip('tip-side-folders', 'Folders', 'Folders', 'folder'),
        tip('tip-side-settings', 'Settings', 'Settings', 'settings'),
      ],
    }),
    Layout({
      display: 'flex',
      flexDirection: 'column',
      itemSpacing: 4,
      children: [
        tip('tip-side-share', 'Share a link', 'Share', 'share', { placement: 'left' }),
        tip('tip-side-remind', ['Remind now', { tag: 'br' }, 'Hold to add a note'], 'Remind', 'bell', { placement: 'left', align: 'start' }),
      ],
    }),
  ],
}));
```

### Collisions
A tooltip stays inside the window, by the rules every floating part keeps ([How Floating Parts Are Placed](#/Patterns/Grow%20from%20the%20button#floating-parts)). Two of them apply to it, and they need no prop:

- **Shift.** Where it would pass the left or right side of the window, it moves along until it ends 8 inside. A tooltip wider than the window starts 8 from the left, so its first words are the ones on screen.
- **Flip.** Where the side asked for (`placement`) has no room for it, 8 from the top or the foot of the window, and the other side has more, it takes the other side.

A tooltip that is not showing takes no room: hidden at its size it would still count for how far the page slides, and a row of buttons at a phone's right edge would make the page wider than the window.

It is placed each time it opens, before it shows, so a control that has moved, or a window that has changed size, is taken as it is; and again while it is open in any frame its control has moved, so a tooltip shown by the keyboard takes the other side once the page has scrolled its control to the foot of the window. It is never cut: a label has nothing to scroll to. The 8 is the padding, the same step as the gap between the control and its tooltip. Press the button to put four controls at the sides of the window, two under the header and two at the foot, then point at each.
```jsx
import { Button, Icon, Layout, Tooltip } from '@nurvus/ui';

const Demo = () => {
  const [corners, setCorners] = React.useState(false);
  const at = (place) => (corners ? { position: 'fixed', zIndex: 1200, ...place } : undefined);
  return (
    <Layout display="flex" itemSpacing={ 16 } style={ { padding: '8px 0 48px', flexWrap: 'wrap' } }>
      <Button size="small" type="secondary" onClick={ () => setCorners(!corners) }>
        { corners ? 'Put them back' : 'Put them at the sides' }
      </Button>
      <span style={ at({ top: 72, left: 8 }) }>
        <Tooltip id="tip-corner-1" content="Left side: shifted right">
          <Button size="small" type="secondary" aria-label="Left side"><Icon name="settings" /></Button>
        </Tooltip>
      </span>
      <span style={ at({ top: 72, right: 8 }) }>
        <Tooltip id="tip-corner-2" content="Right side: shifted left">
          <Button size="small" type="secondary" aria-label="Right side"><Icon name="share" /></Button>
        </Tooltip>
      </span>
      <span style={ at({ bottom: 8, left: 8 }) }>
        <Tooltip id="tip-corner-3" content="Bottom left: shifted right, flipped above">
          <Button size="small" type="secondary" aria-label="Bottom left"><Icon name="download" /></Button>
        </Tooltip>
      </span>
      <span style={ at({ bottom: 8, right: 8 }) }>
        <Tooltip id="tip-corner-4" content="Bottom right: shifted left, flipped above">
          <Button size="small" type="secondary" aria-label="Bottom right"><Icon name="bell" /></Button>
        </Tooltip>
      </span>
    </Layout>
  );
};

<Demo />
```

```js respawn
import { Button, Icon, Layout, Tooltip, spawn } from '@nurvus/ui/respawn';

// Each control sits in a span: fixed at a side of the window while they are out, in the row otherwise.
const places = [{ top: 72, left: 8 }, { top: 72, right: 8 }, { bottom: 8, left: 8 }, { bottom: 8, right: 8 }];
const tips = [
  ['tip-corner-1', 'Left side: shifted right', 'Left side', 'settings'],
  ['tip-corner-2', 'Right side: shifted left', 'Right side', 'share'],
  ['tip-corner-3', 'Bottom left: shifted right, flipped above', 'Bottom left', 'download'],
  ['tip-corner-4', 'Bottom right: shifted left, flipped above', 'Bottom right', 'bell'],
];
const spans = tips.map(([id, content, name, icon]) => spawn({
  tag: 'span',
  children: Tooltip({
    id,
    content,
    children: Button({ size: 'small', type: 'secondary', 'aria-label': name, children: Icon({ name: icon }) }),
  }),
}));

let corners = false;
let toggle = Button({ size: 'small', type: 'secondary', onClick: move, children: 'Put them at the sides' });
function move() {
  corners = !corners;
  spans.forEach((span, i) => {
    span.removeAttribute('style');
    if (corners) Object.assign(span.style, { position: 'fixed', zIndex: 1200 }, Object.fromEntries(Object.entries(places[i]).map(([side, px]) => [side, `${px}px`])));
  });
  toggle = toggle.update({ children: corners ? 'Put them back' : 'Put them at the sides' });
}

document.getElementById('app').append(Layout({
  display: 'flex',
  itemSpacing: 16,
  style: { padding: '8px 0 48px', flexWrap: 'wrap' },
  children: [toggle, ...spans],
}));
```

`align="start"` and `align="end"` still say which edge of the control it lines up with where there is room; near a side of the window the shift takes over, whichever is set. The window is what it is kept inside: a box that clips what passes it (`overflow: hidden`) still clips a tooltip, so give such a box the room, or put the control's tooltip on the side that has it.

### Disabled
With `disabled`, the tooltip never shows, and one that is showing goes at once. For a control whose menu or panel is open under it: the tooltip would cover what the control just opened. Press the button to turn its tooltip off, and again to turn it back on.

Set `disabled`; do not take the Tooltip away from round the control. Taking it away makes the control a new element, so it loses the keyboard's focus and whatever state it held. Disabled, the control is the same element with nothing of the tooltip's on it: it is not described by it (`aria-describedby` is left off), since a description nobody can see is not said either.
```jsx
import { Button, Layout, Tooltip } from '@nurvus/ui';

const Demo = () => {
  const [open, setOpen] = React.useState(false);
  return (
    <Layout display="flex" itemSpacing={ 16 } style={ { padding: '8px 0 48px' } }>
      <Tooltip id="tip-account" content="Your account" disabled={ open }>
        <Button size="small" type="secondary" aria-expanded={ open } onClick={ () => setOpen(!open) }>
          { open ? 'Menu open: no tooltip' : 'Account' }
        </Button>
      </Tooltip>
    </Layout>
  );
};

<Demo />
```

```js respawn
import { Button, Layout, Tooltip } from '@nurvus/ui/respawn';

let open = false;
const button = Button({ size: 'small', type: 'secondary', 'aria-expanded': false, onClick: press, children: 'Account' });
let tooltip = Tooltip({ id: 'tip-account', content: 'Your account', children: button });
function press() {
  open = !open;
  button.setAttribute('aria-expanded', String(open));
  button.textContent = open ? 'Menu open: no tooltip' : 'Account';
  // The same button goes into the rebuilt tooltip, so it keeps the focus.
  tooltip = tooltip.update({ disabled: open });
  button.focus();
}

document.getElementById('app').append(Layout({
  display: 'flex',
  itemSpacing: 16,
  style: { padding: '8px 0 48px' },
  children: [tooltip],
}));
```
