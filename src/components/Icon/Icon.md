### Any Icon, Any Size, Any Color
What an Icon can be, at a glance: any of the set by `name`, as tall as its words' capitals or a `size` of its own, in its text's color or one it is given, and with a `label` when it stands alone and means something. Every icon is in **Foundations → Icons**.
```jsx
import { Icon, Layout, Text } from '@nurvus/ui';

const names = ['add', 'search', 'download', 'share', 'settings', 'mail', 'users', 'globe'];

<Layout display="flex" flexDirection="column" itemSpacing={ 24 }>
  <Layout display="flex" alignItems="center" itemSpacing={ 16 }>
    { names.map((name) => <Icon key={ name } name={ name } size={ 24 } />) }
  </Layout>
  <Layout display="flex" alignItems="center" itemSpacing={ 16 }>
    <Icon name="layers" size={ 16 } />
    <Icon name="layers" size={ 24 } />
    <Icon name="layers" size={ 32 } />
    <Icon name="layers" size={ 48 } />
  </Layout>
  <Layout display="flex" alignItems="center" itemSpacing={ 16 }>
    <Icon name="info" size={ 24 } style={ { color: 'var(--nv-accent)' } } />
    <Icon name="check" size={ 24 } label="Saved" style={ { color: 'var(--nv-success)' } } />
    <Icon name="warning" size={ 24 } label="Unsaved changes" style={ { color: 'var(--nv-warning)' } } />
    <Icon name="close" size={ 24 } label="Failed" style={ { color: 'var(--nv-danger)' } } />
  </Layout>
  <Text tone="muted"><Icon name="info" /> Beside words, their size and color.</Text>
</Layout>
```

### Sized and Colored by Its Text
With no `size` an icon fits the words beside it: drawn as tall as a capital letter, standing on the baseline, so it is never taller than its words. It takes their color too. `size="1em"` draws a box as tall as the text size instead. Every icon is in **Foundations → Icons**.
```jsx
import { Icon, Layout, Text, Title } from '@nurvus/ui';

<Layout itemSpacing={ 12 }>
  <Title level={ 3 }><Icon name="layers" /> Layers</Title>
  <Text as="p" variant="body"><Icon name="info" /> Body text, and its icon is body size.</Text>
  <Text as="p" variant="caption" tone="muted"><Icon name="check" /> A caption, a smaller icon.</Text>
</Layout>
```

### In a Button
Put the icon beside the words. An icon alone needs a `label`, which screen readers read; with words beside it, leave the label out (the icon is decorative).
```jsx
import { Button, Icon } from '@nurvus/ui';

<div style={ { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 } }>
  <Button type="primary"><Icon name="add" /> New Layer</Button>
  <Button type="secondary"><Icon name="download" /> Export</Button>
  <Button type="secondary" aria-label="Delete layer"><Icon name="delete" /></Button>
  <Icon name="warning" label="Unsaved changes" size={ 24 } style={ { color: 'var(--nv-warning)' } } />
</div>
```
