### One Choice of a Few
One choice of a few, when each reads as a sentence. A real radio button, drawn as a card: the whole card is the target, cards with the same `name` are one group (Tab enters it once, the arrow keys move the choice), and chosen is never color alone: the radio's own state, the ticked disc, and the fill. A compact card has no disc: chosen, it turns solid, 3:1 or more against an unchosen card, with a ring inside its edge. For short words ("Day", "Week") use a [ButtonGroup](#/Components/ButtonGroup); for a long list, a [Select](#/Components/Select).
```jsx
import React from 'react';
import { Layout, OptionCard } from '@nurvus/ui';

const Who = () => {
  const [who, setWho] = React.useState('team');
  return (
    <Layout role="radiogroup" aria-label="Who is doing this?" display="flex" flexDirection="column" itemSpacing={ 8 } style={ { maxWidth: 460 } }>
      <OptionCard name="who" value="team" icon="users" title="Someone on my team" description="They see it on their Today." checked={ who === 'team' } onChange={ setWho } />
      <OptionCard name="who" value="board" icon="globe" title="Anyone nearby" description="It goes on the board for runners near the address." checked={ who === 'board' } onChange={ setWho } />
      <OptionCard name="who" value="me" icon="user" title="Me" checked={ who === 'me' } onChange={ setWho } />
    </Layout>
  );
};
<Who />
```

```js respawn
import { Layout, OptionCard } from '@nurvus/ui/respawn';

// The cards are radio buttons: the chosen look follows the radio by itself; onChange(value) tells the app.
let who = 'team';
const pick = (value) => { who = value; };
document.getElementById('app').append(Layout({
  role: 'radiogroup',
  'aria-label': 'Who is doing this?',
  display: 'flex',
  flexDirection: 'column',
  itemSpacing: 8,
  style: { maxWidth: 460 },
  children: [
    OptionCard({ name: 'who', value: 'team', icon: 'users', title: 'Someone on my team', description: 'They see it on their Today.', checked: who === 'team', onChange: pick }),
    OptionCard({ name: 'who', value: 'board', icon: 'globe', title: 'Anyone nearby', description: 'It goes on the board for runners near the address.', checked: who === 'board', onChange: pick }),
    OptionCard({ name: 'who', value: 'me', icon: 'user', title: 'Me', checked: who === 'me', onChange: pick }),
  ],
}));
```

### Compact

Two or three across, for a title of about three words: centred, the icon on the title's line, no disc. Chosen, it is drawn edge, gap, fill.

```jsx
import React from 'react';
import { Layout, OptionCard } from '@nurvus/ui';

const Kind = () => {
  const [kind, setKind] = React.useState('photo');
  return (
    <Layout role="radiogroup" aria-label="Send back" display="flex" itemSpacing={ 8 } style={ { maxWidth: 460 } }>
      <OptionCard compact name="kind" value="photo" icon="camera" title="Photo" checked={ kind === 'photo' } onChange={ setKind } />
      <OptionCard compact name="kind" value="video" icon="video" title="Video" description="Up to 2 minutes" checked={ kind === 'video' } onChange={ setKind } />
    </Layout>
  );
};
<Kind />
```

```js respawn
import { Layout, OptionCard } from '@nurvus/ui/respawn';

// The chosen look follows the radio by itself; onChange(value) tells the app.
let kind = 'photo';
const pick = (value) => { kind = value; };
document.getElementById('app').append(Layout({
  role: 'radiogroup',
  'aria-label': 'Send back',
  display: 'flex',
  itemSpacing: 8,
  style: { maxWidth: 460 },
  children: [
    OptionCard({ compact: true, name: 'kind', value: 'photo', icon: 'camera', title: 'Photo', checked: kind === 'photo', onChange: pick }),
    OptionCard({ compact: true, name: 'kind', value: 'video', icon: 'video', title: 'Video', description: 'Up to 2 minutes', checked: kind === 'video', onChange: pick }),
  ],
}));
```

### A Choice Inside a Choice

`emphasis="outline"` for the question inside a chosen answer: two filled cards, one in the other, give a refinement the weight of the decision around it. Shown but not choosable: `disabled`.

```jsx
import React from 'react';
import { Layout, OptionCard } from '@nurvus/ui';

const Person = () => {
  const [person, setPerson] = React.useState('dana');
  return (
    <Layout role="radiogroup" aria-label="Which of your team?" display="flex" flexDirection="column" itemSpacing={ 8 } style={ { maxWidth: 460 } }>
      <OptionCard emphasis="outline" name="person" value="dana" title="Dana Reyes" checked={ person === 'dana' } onChange={ setPerson } />
      <OptionCard emphasis="outline" name="person" value="kamil" title="Kamil" checked={ person === 'kamil' } onChange={ setPerson } />
      <OptionCard emphasis="outline" name="person" value="john" title="John (has it now)" disabled checked={ false } readOnly />
    </Layout>
  );
};
<Person />
```

```js respawn
import { Layout, OptionCard } from '@nurvus/ui/respawn';

// The chosen look follows the radio by itself; onChange(value) tells the app.
let person = 'dana';
const pick = (value) => { person = value; };
document.getElementById('app').append(Layout({
  role: 'radiogroup',
  'aria-label': 'Which of your team?',
  display: 'flex',
  flexDirection: 'column',
  itemSpacing: 8,
  style: { maxWidth: 460 },
  children: [
    OptionCard({ emphasis: 'outline', name: 'person', value: 'dana', title: 'Dana Reyes', checked: person === 'dana', onChange: pick }),
    OptionCard({ emphasis: 'outline', name: 'person', value: 'kamil', title: 'Kamil', checked: person === 'kamil', onChange: pick }),
    OptionCard({ emphasis: 'outline', name: 'person', value: 'john', title: 'John (has it now)', disabled: true, checked: false, readOnly: true }),
  ],
}));
```

Name the group: `role="radiogroup"` and `aria-label` on the row (or a `<fieldset>` and its `<legend>`).

### With a Picture

`media` puts a small picture before the words (above them when compact): a [ThemeSwatch](#/Components/ThemeSwatch) for a theme, an [Avatar](#/Components/Avatar) for a person. The title still says what it is, so the picture is hidden from screen readers. For a theme, `emphasis="outline"` keeps the card's own ground around the swatch, so its colors read true; the whole pattern is Patterns › [Choose a Theme](#/Patterns/Choose%20a%20theme).

```jsx
import React from 'react';
import { Avatar, Layout, OptionCard, ThemeSwatch } from '@nurvus/ui';

const Pictures = () => {
  const [theme, setTheme] = React.useState('paper');
  const [who, setWho] = React.useState('mara');
  return (
    <Layout display="flex" flexDirection="column" itemSpacing={ 16 } style={ { maxWidth: 460 } }>
      <Layout role="radiogroup" aria-label="Theme" display="flex" itemSpacing={ 8 }>
        <OptionCard emphasis="outline" name="oc-theme" value="paper" media={ <ThemeSwatch theme="paper" /> } title="Paper" description="Warm paper, one blue" checked={ theme === 'paper' } onChange={ setTheme } />
        <OptionCard emphasis="outline" name="oc-theme" value="newsprint" media={ <ThemeSwatch theme="newsprint" /> } title="Newsprint" description="Black ink, a yellow highlighter" checked={ theme === 'newsprint' } onChange={ setTheme } />
      </Layout>
      <Layout role="radiogroup" aria-label="Who has it?" display="flex" flexDirection="column" itemSpacing={ 8 }>
        <OptionCard name="oc-who" value="mara" media={ <Avatar size="small" name="Mara Okafor" /> } title="Mara Okafor" checked={ who === 'mara' } onChange={ setWho } />
        <OptionCard name="oc-who" value="theo" media={ <Avatar size="small" name="Theo" /> } title="Theo" checked={ who === 'theo' } onChange={ setWho } />
      </Layout>
    </Layout>
  );
};
<Pictures />
```

```js respawn
import { Avatar, Layout, OptionCard, ThemeSwatch } from '@nurvus/ui/respawn';

// Two groups of radio cards; each card's look follows its radio by itself.
let theme = 'paper';
let who = 'mara';
document.getElementById('app').append(Layout({
  display: 'flex',
  flexDirection: 'column',
  itemSpacing: 16,
  style: { maxWidth: 460 },
  children: [
    Layout({
      role: 'radiogroup',
      'aria-label': 'Theme',
      display: 'flex',
      itemSpacing: 8,
      children: [
        OptionCard({ emphasis: 'outline', name: 'oc-theme', value: 'paper', media: ThemeSwatch({ theme: 'paper' }), title: 'Paper', description: 'Warm paper, one blue', checked: theme === 'paper', onChange: (value) => { theme = value; } }),
        OptionCard({ emphasis: 'outline', name: 'oc-theme', value: 'newsprint', media: ThemeSwatch({ theme: 'newsprint' }), title: 'Newsprint', description: 'Black ink, a yellow highlighter', checked: theme === 'newsprint', onChange: (value) => { theme = value; } }),
      ],
    }),
    Layout({
      role: 'radiogroup',
      'aria-label': 'Who has it?',
      display: 'flex',
      flexDirection: 'column',
      itemSpacing: 8,
      children: [
        OptionCard({ name: 'oc-who', value: 'mara', media: Avatar({ size: 'small', name: 'Mara Okafor' }), title: 'Mara Okafor', checked: who === 'mara', onChange: (value) => { who = value; } }),
        OptionCard({ name: 'oc-who', value: 'theo', media: Avatar({ size: 'small', name: 'Theo' }), title: 'Theo', checked: who === 'theo', onChange: (value) => { who = value; } }),
      ],
    }),
  ],
}));
```
