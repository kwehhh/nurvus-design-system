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
