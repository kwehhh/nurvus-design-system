**Rules.** A link is the accent colour, and it answers the pointer in shape as well as colour: under the pointer it takes a step toward the text colour and a 2px underline; pressed, a further step, the underline kept. Colour alone is too faint a change to count on, and some people can't see it at all. Keyboard focus draws the accent ring.

**Its size is the words around it.** A Link sets no size of its own, so in a sentence it is the sentence's size, and by itself it takes its container's: 14 in a form, a card or a table, 16 in running text. Put it in a [Text](#/Components/Text) to give it one.

| What | Prop | Draws |
|---|---|---|
| A link | none | The accent. |
| To something destructive, or inside an error | `tone="danger"` | The theme's danger colour, with the same hover and pressed steps. The colour says nothing to some readers, so the words say it: "Delete Account". |
| Not available now | `disabled` | Grey, no underline. It has no address, so Tab passes it and a press does nothing; screen readers hear a link that is unavailable. Say why beside it when the reason is not plain. |
| With an icon | `icon` | The icon before the words, at their size, 4 from them. |
| To another site | `external` | Opens a new tab (`target`, `rel`) and ends with the external mark. Say so in the words too. |

A Link goes to another page. For an action on this page that should look like a link, use a [LinkButton](#/Components/LinkButton).

### Every Tone and State
What a Link can be, at a glance: each tone, disabled, with an icon, to another site, and at the two sizes it most often takes.
```jsx
import { Layout, Link, Text } from '@nurvus/ui';

const Group = ({ name, children }) => (
  <Layout itemSpacing={ 8 }>
    <Text variant="caption" tone="muted">{ name }</Text>
    <Layout display="flex" alignItems="center" itemSpacing={ 0 } style={ { flexWrap: 'wrap', gap: '16px 32px', minHeight: 24 } }>{ children }</Layout>
  </Layout>
);

<Layout itemSpacing={ 24 }>
  <Group name="Tones: accent (as given), danger">
    <Link href="#/Components/Link">View Invoice</Link>
    <Link href="#/Components/Link" tone="danger">Delete Account</Link>
  </Group>
  <Group name="Disabled: no address, no focus">
    <Link href="#/Components/Link" disabled>View Invoice</Link>
    <Link href="#/Components/Link" tone="danger" disabled>Delete Account</Link>
  </Group>
  <Group name="With an icon, and to another site">
    <Link href="#/Components/Link" icon="arrow-left">Back to Runs</Link>
    <Link href="#/Components/Link" icon="map-pin">Open the Map</Link>
    <Link href="https://github.com/kwehhh/nurvus-design-system" external>NURVUS UI on GitHub (opens in a new tab)</Link>
  </Group>
  <Group name="At the size of its words: 14, 16">
    <Text variant="caption"><Link href="#/Components/Link">Forgot your password?</Link></Text>
    <Text variant="body"><Link href="#/Components/Link">Forgot your password?</Link></Text>
  </Group>
  <Group name="In a sentence">
    <Text variant="body">Read the <Link href="#/Components/Link">terms</Link> before you send the run, or <Link href="#/Components/Link" tone="danger">cancel it</Link>.</Text>
  </Group>
</Layout>
```

### A Link
```jsx
import { Link } from '@nurvus/ui';

<Link href="#/Components/Link">Link on Me</Link>
```

### A Danger Link
For a link to something destructive, or one inside an error message.
```jsx
import { Link } from '@nurvus/ui';

<Link href="#/Components/Link" tone="danger">Delete Account</Link>
```

### A Disabled Link
It keeps its place and its words, and does nothing.
```jsx
import { Link } from '@nurvus/ui';

<Link href="#/Components/Link" disabled>View Invoice</Link>
```

### Opening Another Site
`external` opens a new tab and marks the link. Say so in the text.
```jsx
import { Link } from '@nurvus/ui';

<Link href="https://github.com/kwehhh/nurvus-design-system" external>
  NURVUS UI on GitHub (opens in a new tab)
</Link>
```
