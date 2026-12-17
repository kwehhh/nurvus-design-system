### Beside Its Name
A theme, drawn small: its page, a card on it and a dot of its accent, in that theme's own colors whatever the page around it uses. Put the theme's name beside it: the swatch is then hidden from screen readers, so the name isn't read twice. Each theme's CSS must be loaded (`import '@nurvus/ui/themes/paper.css'`, or `all.css` for every one); a theme that isn't loaded draws in the page's own colors.
```jsx
import { Layout, Text, ThemeSwatch } from '@nurvus/ui';

<Layout display="flex" flexDirection="column" itemSpacing={ 8 }>
  { [['apollo-white', 'Apollo White'], ['dopamine', 'Dopamine'], ['paper', 'Paper'], ['newsprint', 'Newsprint'], ['tokyo-neon', 'Tokyo Neon'], ['outworld', 'Outworld']].map(([id, name]) => (
    <Layout key={ id } display="flex" alignItems="center" itemSpacing={ 12 }>
      <ThemeSwatch theme={ id } />
      <Text>{ name }</Text>
    </Layout>
  )) }
</Layout>
```

### Several: Surprise Me
Several themes draw a little fan of them, for a choice that isn't one theme: "Surprise me" (a different one each visit) or "follows the device" (a light and a dark one).
```jsx
import { Layout, Text, ThemeSwatch } from '@nurvus/ui';

<Layout display="flex" flexDirection="column" itemSpacing={ 8 }>
  <Layout display="flex" alignItems="center" itemSpacing={ 12 }>
    <ThemeSwatch theme={ ['paper', 'dopamine', 'newsprint'] } />
    <Text>Surprise me</Text>
  </Layout>
  <Layout display="flex" alignItems="center" itemSpacing={ 12 }>
    <ThemeSwatch theme={ ['apollo-white', 'tokyo-neon'] } />
    <Text>Follow the device</Text>
  </Layout>
</Layout>
```

### Three Sizes, Named When Alone
32 × 24, 40 × 32 (the default) or 64 × 48. With no name beside it, give it a `label`: screen readers then read it as an image ("Outworld").
```jsx
import { Layout, ThemeSwatch } from '@nurvus/ui';

<Layout display="flex" alignItems="center" itemSpacing={ 16 }>
  <ThemeSwatch size="small" theme="outworld" label="Outworld" />
  <ThemeSwatch theme="outworld" label="Outworld" />
  <ThemeSwatch size="large" theme="outworld" label="Outworld" />
  <ThemeSwatch size="large" theme={ ['paper', 'dopamine', 'newsprint'] } label="Paper, Dopamine or Newsprint" />
</Layout>
```

### In a Card
In an [OptionCard](#/Components/OptionCard)'s `media`, to choose a theme: Patterns › [Choose a Theme](#/Patterns/Choose%20a%20theme).
