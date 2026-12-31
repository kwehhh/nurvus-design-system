### The Sun by Day, the Moon by Night
The light / dark switch: a ghost icon button showing the sun while the light side is on and the moon while the dark side is. When `dark` changes, the two turn a quarter circle and swap, one shrinking and fading out as the other grows in (0.5 s); with reduced motion they swap at once. The motion is the component's own, so every app that uses it moves the same way. It does not set the theme: your app keeps `dark` and sets its own theme in `onChange`, so it works with any pair of themes. Under the pointer and with the keyboard on it the sun or moon grows a little, as every icon-alone ghost [Button](#/Components/Button) does (`iconGrow={false}` leaves it still). Click it.
```jsx
import React from 'react';
import { Text, ThemeToggle } from '@nurvus/ui';

function Stage() {
  const [dark, setDark] = React.useState(false);
  return (
    <div data-theme={ dark ? 'tokyo-neon' : 'apollo-white' } style={ { display: 'flex', alignItems: 'center', gap: 12, padding: 16, borderRadius: 12, border: '1px solid var(--nv-border)', background: 'var(--nv-bg)', color: 'var(--nv-text)' } }>
      <ThemeToggle dark={ dark } onChange={ setDark } />
      <Text>{ dark ? 'Tokyo Neon' : 'Apollo White' }</Text>
    </div>
  );
}

<Stage />
```

```js respawn
import { Text, ThemeToggle, spawn } from '@nurvus/ui/respawn';

// update({ dark }) changes the switch in place, so the sun and moon turn.
let dark = false;
const name = Text({ children: 'Apollo White' });
const toggle = ThemeToggle({
  dark,
  onChange: (next) => {
    dark = next;
    toggle.update({ dark });
    stage.setAttribute('data-theme', dark ? 'tokyo-neon' : 'apollo-white');
    name.textContent = dark ? 'Tokyo Neon' : 'Apollo White';
  },
});
const stage = spawn({
  tag: 'div',
  'data-theme': 'apollo-white',
  style: { display: 'flex', alignItems: 'center', gap: 12, padding: 16, borderRadius: 12, border: '1px solid var(--nv-border)', background: 'var(--nv-bg)', color: 'var(--nv-text)' },
  children: [toggle, name],
});
document.getElementById('app').append(stage);
```

### For the Whole Page
The switch only says which side to go to. To turn the whole page, NURVUS's own `setTheme` and `currentTheme` do the work in one line (each theme's CSS must be loaded: `import '@nurvus/ui/themes/tokyo-neon.css'`).
```jsx static
import React from 'react';
import { ThemeToggle, currentTheme, setTheme } from '@nurvus/ui';

function SiteThemeToggle() {
  const [dark, setDark] = React.useState(() => currentTheme().mode === 'dark');
  return <ThemeToggle dark={ dark } onChange={ (next) => { setTheme(next ? 'tokyo-neon' : 'apollo-white'); setDark(next); } } />;
}
```

### With a Tooltip
The button has no words, so say where a click goes in a [Tooltip](#/Components/Tooltip): the side it will switch to, not the side it is on. Its name stays the same on both sides ("Dark mode"); the switch's state says which is on.
```jsx
import React from 'react';
import { ThemeToggle, Tooltip } from '@nurvus/ui';

function WithTip() {
  const [dark, setDark] = React.useState(false);
  return (
    <div data-theme={ dark ? 'tokyo-neon' : 'apollo-white' } style={ { display: 'flex', alignItems: 'center', gap: 12, padding: 16, borderRadius: 12, border: '1px solid var(--nv-border)', background: 'var(--nv-bg)', color: 'var(--nv-text)' } }>
      <Tooltip id="theme-toggle-tip" content={ dark ? 'Day: Apollo White' : 'Night: Tokyo Neon' } align="start">
        <ThemeToggle dark={ dark } onChange={ setDark } />
      </Tooltip>
    </div>
  );
}

<WithTip />
```

```js respawn
import { ThemeToggle, Tooltip, spawn } from '@nurvus/ui/respawn';

let dark = false;
const toggle = ThemeToggle({
  dark,
  onChange: (next) => {
    dark = next;
    toggle.update({ dark });
    stage.setAttribute('data-theme', dark ? 'tokyo-neon' : 'apollo-white');
    tip.querySelector('.tooltip').textContent = dark ? 'Day: Apollo White' : 'Night: Tokyo Neon';
  },
});
const tip = Tooltip({ id: 'theme-toggle-tip', content: 'Night: Tokyo Neon', align: 'start', children: toggle });
const stage = spawn({
  tag: 'div',
  'data-theme': 'apollo-white',
  style: { display: 'flex', alignItems: 'center', gap: 12, padding: 16, borderRadius: 12, border: '1px solid var(--nv-border)', background: 'var(--nv-bg)', color: 'var(--nv-text)' },
  children: tip,
});
document.getElementById('app').append(stage);
```

### Held for Every Theme
A site with more than two themes can open them all from the same button: `onHold` runs when it is held 1 s (`holdTime`), a ring fills round it from 0.3 s, and letting go after it does not also switch. A hold is a shortcut, never the only way ([Press and Hold](#/Patterns/Press%20and%20hold)): here <kbd>↓</kbd> on the switch opens the same menu, and its tooltip says so. A click still goes between the two sides.
```jsx
import React from 'react';
import { Menu, Text, ThemeToggle, Tooltip } from '@nurvus/ui';

const THEMES = [['paper', 'Paper'], ['dopamine', 'Dopamine'], ['tokyo-neon', 'Tokyo Neon'], ['nether', 'Nether']];
const DARK = ['tokyo-neon', 'nether'];

function EveryTheme() {
  const [theme, setTheme] = React.useState('paper');
  const [open, setOpen] = React.useState(false);
  const toggle = React.useRef(null);
  const menu = React.useRef(null);
  const pick = (id) => { setTheme(id); setOpen(false); toggle.current.focus(); };
  // Opened, the focus goes to the theme in use; Esc closes it and puts the focus back on the switch.
  React.useEffect(() => { if (open) menu.current.querySelector('[aria-checked="true"]').focus(); }, [open]);
  return (
    <div data-theme={ theme } style={ { display: 'flex', alignItems: 'flex-start', gap: 12, padding: 16, borderRadius: 12, border: '1px solid var(--nv-border)', background: 'var(--nv-bg)', color: 'var(--nv-text)' } }>
      <Tooltip id="theme-toggle-hold-tip" content="Hold, or press ↓, for every theme" align="start">
        <ThemeToggle
          ref={ toggle }
          dark={ DARK.includes(theme) }
          onChange={ (next) => pick(next ? 'tokyo-neon' : 'paper') }
          onHold={ () => setOpen(true) }
          onKeyDown={ (event) => { if (event.key === 'ArrowDown') { event.preventDefault(); setOpen(true); } } }
        />
      </Tooltip>
      { open ? (
        <div ref={ menu } style={ { width: '12rem', padding: 4, borderRadius: 10, border: '1px solid var(--nv-border)', background: 'var(--nv-surface)' } } onKeyDown={ (event) => { if (event.key === 'Escape') { setOpen(false); toggle.current.focus(); } } }>
          <Menu id="theme-toggle-menu" label="Themes" sections={ [{ items: THEMES.map(([id, name]) => ({ label: name, checked: theme === id, onSelect: () => pick(id) })) }] } />
        </div>
      ) : <Text variant="caption" tone="muted" style={ { alignSelf: 'center' } }>{ THEMES.find(([id]) => id === theme)[1] }</Text> }
    </div>
  );
}

<EveryTheme />
```

```js respawn
import { Menu, Text, ThemeToggle, Tooltip, spawn } from '@nurvus/ui/respawn';

const THEMES = [['paper', 'Paper'], ['dopamine', 'Dopamine'], ['tokyo-neon', 'Tokyo Neon'], ['nether', 'Nether']];
const DARK = ['tokyo-neon', 'nether'];
let theme = 'paper';
const nameOf = () => THEMES.find(([id]) => id === theme)[1];

const note = Text({ variant: 'caption', tone: 'muted', style: { alignSelf: 'center' }, children: nameOf() });
let box = null;
const close = () => { if (box) { box.replaceWith(note); box = null; } };
const pick = (id) => {
  theme = id;
  stage.setAttribute('data-theme', theme);
  note.textContent = nameOf();
  toggle.update({ dark: DARK.includes(theme) });
  close();
  toggle.focus();
};
// Opened, the focus goes to the theme in use; Esc closes it and puts the focus back on the switch.
const open = () => {
  if (box) return;
  box = spawn({
    tag: 'div',
    style: { width: '12rem', padding: 4, borderRadius: 10, border: '1px solid var(--nv-border)', background: 'var(--nv-surface)' },
    onKeyDown: (event) => { if (event.key === 'Escape') { close(); toggle.focus(); } },
    children: Menu({ id: 'theme-toggle-menu', label: 'Themes', sections: [{ items: THEMES.map(([id, name]) => ({ label: name, checked: theme === id, onSelect: () => pick(id) })) }] }),
  });
  note.replaceWith(box);
  box.querySelector('[aria-checked="true"]').focus();
};
const toggle = ThemeToggle({
  dark: false,
  onChange: (next) => pick(next ? 'tokyo-neon' : 'paper'),
  onHold: open,
  onKeyDown: (event) => { if (event.key === 'ArrowDown') { event.preventDefault(); open(); } },
});
const stage = spawn({
  tag: 'div',
  'data-theme': theme,
  style: { display: 'flex', alignItems: 'flex-start', gap: 12, padding: 16, borderRadius: 12, border: '1px solid var(--nv-border)', background: 'var(--nv-bg)', color: 'var(--nv-text)' },
  children: [Tooltip({ id: 'theme-toggle-hold-tip', content: 'Hold, or press ↓, for every theme', align: 'start', children: toggle }), note],
});
document.getElementById('app').append(stage);
```

### In a Header
Beside other icon buttons it is one of them: the same square, the same wash under the pointer, the same 20px icon (16px on mini) with the set's own line, as the icon [Button](#/Components/Button)s beside it. It goes at the end of the bar, with the account's and the app's own settings.
```jsx
import React from 'react';
import { Button, Text, ThemeToggle } from '@nurvus/ui';

function Bar() {
  const [dark, setDark] = React.useState(false);
  return (
    <div data-theme={ dark ? 'tokyo-neon' : 'apollo-white' } style={ { display: 'flex', alignItems: 'center', gap: 4, padding: '8px 16px', borderRadius: 12, border: '1px solid var(--nv-border)', background: 'var(--nv-bg)', color: 'var(--nv-text)' } }>
      <Text weight="semibold" style={ { marginRight: 'auto' } }>Notes</Text>
      <Button type="ghost" size="small" icon="search" aria-label="Search" />
      <Button type="ghost" size="small" icon="bell" aria-label="Notifications" />
      <ThemeToggle dark={ dark } onChange={ setDark } />
    </div>
  );
}

<Bar />
```

```js respawn
import { Button, Text, ThemeToggle, spawn } from '@nurvus/ui/respawn';

let dark = false;
const toggle = ThemeToggle({
  dark,
  onChange: (next) => {
    dark = next;
    toggle.update({ dark });
    bar.setAttribute('data-theme', dark ? 'tokyo-neon' : 'apollo-white');
  },
});
const bar = spawn({
  tag: 'div',
  'data-theme': 'apollo-white',
  style: { display: 'flex', alignItems: 'center', gap: 4, padding: '8px 16px', borderRadius: 12, border: '1px solid var(--nv-border)', background: 'var(--nv-bg)', color: 'var(--nv-text)' },
  children: [
    Text({ weight: 'semibold', style: { marginRight: 'auto' }, children: 'Notes' }),
    Button({ type: 'ghost', size: 'small', icon: 'search', 'aria-label': 'Search' }),
    Button({ type: 'ghost', size: 'small', icon: 'bell', 'aria-label': 'Notifications' }),
    toggle,
  ],
});
document.getElementById('app').append(bar);
```

### Sizes
A [Button](#/Components/Button)'s sizes, as a square: 24, 32 (the default), 40, 48 and 56, with the icon each size draws (20; 16 on mini). Mini is for a mouse; on a touch screen use 32 or more, which reach 44 to the finger.
```jsx
import React from 'react';
import { Layout, ThemeToggle } from '@nurvus/ui';

function Sizes() {
  const [dark, setDark] = React.useState(false);
  return (
    <Layout display="flex" alignItems="center" itemSpacing={ 8 }>
      { ['mini', 'small', 'medium', 'large', 'extra-large'].map((size) => (
        <ThemeToggle key={ size } size={ size } dark={ dark } onChange={ setDark } label={ `Dark mode (${size})` } />
      )) }
    </Layout>
  );
}

<Sizes />
```

```js respawn
import { Layout, ThemeToggle } from '@nurvus/ui/respawn';

// One side for all five: a click on any turns them all, in place.
let dark = false;
const flip = (next) => { dark = next; toggles.forEach((toggle) => toggle.update({ dark })); };
const toggles = ['mini', 'small', 'medium', 'large', 'extra-large'].map((size) => ThemeToggle({ size, dark, onChange: flip, label: `Dark mode (${size})` }));

document.getElementById('app').append(Layout({ display: 'flex', alignItems: 'center', itemSpacing: 8, children: toggles }));
```

Keep one switch for two sides. For three or more choices that are all equal (System, Light, Dark), use a [SegmentedControl](#/Components/SegmentedControl) or a [Menu](#/Components/Menu) with a check; to choose a theme by how it looks, [ThemeSwatch](#/Components/ThemeSwatch) on an [OptionCard](#/Components/OptionCard).
