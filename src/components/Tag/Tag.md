### Tones
A small label for a status or a name. Each tone uses the theme's own color, so it reads in every theme. Its corners are 6, not a pill: a small part's corners step 2 at a time with its size, under a mini Button's 8.
```jsx
import { Layout, Tag } from '@nurvus/ui';

<Layout display="flex" itemSpacing={ 8 } style={ { flexWrap: 'wrap' } }>
  <Tag>neutral</Tag>
  <Tag tone="accent">preview</Tag>
  <Tag tone="success">new</Tag>
  <Tag tone="warning">beta</Tag>
  <Tag tone="danger">deprecated</Tag>
  <Tag tone="info">demo</Tag>
</Layout>
```

### Code Words
`variant="code"` is the look for words of code: a project's tech stack, a tool, a file type. The mono face at 600, 12px on a 16 line, 4 above and below and 8 at the sides, no edge, so 24 tall; its fill is the accent's fill at 12%, its words the text color, as johnyagiz.dev's project cards draw their tech words. A status tone tints it with its own color instead. The words are 9.92:1 or better on every tint, over the page and over a card, in every theme (Tokyo Neon's warning on a card the lowest), checked when the themes are built. For a status or a label, keep the default look.
```jsx
import { Layout, Tag } from '@nurvus/ui';

<Layout display="flex" itemSpacing={ 8 } style={ { flexWrap: 'wrap' } }>
  <Tag variant="code">TypeScript</Tag>
  <Tag variant="code">React</Tag>
  <Tag variant="code">SCSS</Tag>
  <Tag variant="code">Vite</Tag>
</Layout>
```

### Large
`size="large"` is a roomier tag: 28 tall in both looks, 12 at the sides, the words still 12px. The default look has 4 above and below inside its edge; the code look, with no edge, 6. Its corners are 8, by NURVUS's rule for small parts: corners step 2 at a time with the size (small 4, medium 6, large 8). For tags that are read more than glanced at, such as a project's tech stack on a card. Medium stays the default: 22 tall, 24 in the code look, corners 6.
```jsx
import { Layout, Tag } from '@nurvus/ui';

<Layout display="flex" itemSpacing={ 8 } style={ { flexWrap: 'wrap' } }>
  <Tag size="large" tone="success">live</Tag>
  <Tag size="large" tone="accent">new</Tag>
  <Tag size="large" variant="code">TypeScript</Tag>
  <Tag size="large" variant="code">React</Tag>
</Layout>
```

### Solid
`variant="solid"` is a filled chip, for a short code that must stand out in a row of text: a continent beside a country, a request's method beside its address. The fill is the tone's own and the words the colour made for it, 4.5:1 in every theme. Use it for a few codes in a row; a page of filled chips shouts, and for a status the default look is enough.
```jsx
import { Layout, Tag } from '@nurvus/ui';

<Layout display="flex" itemSpacing={ 8 } style={ { flexWrap: 'wrap' } }>
  <Tag variant="solid">EU</Tag>
  <Tag variant="solid" tone="accent">GET</Tag>
  <Tag variant="solid" tone="warning">POST</Tag>
  <Tag variant="solid" tone="success">200</Tag>
  <Tag variant="solid" tone="danger">500</Tag>
  <Tag variant="solid" tone="info">HEAD</Tag>
</Layout>
```

### Small
`size="small"` is 18 tall in every look, 4 at the sides, the words 11px, corners 4: for a tag in a table's row or a line of small type, where a 22 tag would push the row taller.
```jsx
import { Layout, Tag, Text } from '@nurvus/ui';

<Layout display="flex" itemSpacing={ 8 } style={ { flexWrap: 'wrap', alignItems: 'center' } }>
  <Tag size="small" variant="solid">NA</Tag>
  <Text variant="caption">United States</Text>
  <Tag size="small" variant="solid" tone="accent">GET</Tag>
  <Tag size="small">HTTP/1.1</Tag>
  <Tag size="small" variant="code">SCSS</Tag>
</Layout>
```

### With an Icon
`icon` puts a small picture before the words, as tall as their capitals and 4 from them: an icon's name, or your own element, which is set as tall as a named icon and keeps its shape (its width follows from its `viewBox`). Use it where a number needs its kind shown, such as how many notes a note is linked to. Screen readers skip the icon, so when the words alone would not say what the tag means, give the tag a label.
```jsx
import { Layout, Tag } from '@nurvus/ui';

<Layout display="flex" itemSpacing={ 8 } style={ { flexWrap: 'wrap', alignItems: 'center' } }>
  <Tag icon="link" role="img" aria-label="Linked to 3 notes">3</Tag>
  <Tag icon="check" tone="success">Saved</Tag>
  <Tag icon="link" size="small">2</Tag>
</Layout>
```
