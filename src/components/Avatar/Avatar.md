### Beside a Name
So two people called Dana can be told apart. When there is no photo, or it fails to load, the initials show: the first and last word of the name.
```jsx
import { Avatar, Layout, Text } from '@nurvus/ui';

<Layout display="flex" flexDirection="column" itemSpacing={ 16 }>
  <Layout display="flex" alignItems="center" itemSpacing={ 16 }>
    <Avatar size="small" name="Dana Reyes" />
    <Avatar name="Kamil" />
    <Avatar size="large" name="Ana María de la Cruz" />
    <Avatar size="large" name="Broken Photo" src="https://example.invalid/nope.jpg" />
  </Layout>
  <Layout display="flex" alignItems="center" itemSpacing={ 8 }>
    <Avatar size="small" name="Dana Reyes" />
    <Text>Dana Reyes</Text>
  </Layout>
</Layout>
```
