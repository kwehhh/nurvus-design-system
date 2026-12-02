**Which size, when.** The five heights step by 8px (24, 32, 40, 48, 56), on the [spacing grid](#/Foundations/Spacing). Pick the size by where the button sits:

| Size | Height | Use it for |
|---|---|---|
| `mini` | 24px | Dense table rows and inline row actions, with a mouse. 24px is the smallest target WCAG 2.2 allows (2.5.8), too small for the main button on a phone. |
| `small` | 32px | Toolbars, headers, card actions, icon buttons on desktop. |
| `medium` (default) | 40px | Forms, dialogs, everyday actions. |
| `large` | 48px | The main action on phones (Material's touch target is 48px, Apple's 44pt) and a page's main call to action. |
| `extra-large` | 56px | Hero and landing-page calls to action only. |

**Three rules.**

- **One primary per view or section.** The filled `primary` button is the one thing to do next; everything else is `secondary`.
- **One size per row.** Buttons side by side share a size.
- **Fields match the button beside them.** A field next to a `small` button is 32px tall; next to `medium`, 40px.

Basic Example
```jsx
import React from 'react';
import { Button, Layout } from '@nurvus/ui';

<Layout display="flex" itemSpacing={ 32 }>
  <Layout display="flex">
    <Layout
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      itemSpacing={ 12 }
    >
      <Button type="primary" size="extra-large">Hello</Button>
      <Button type="primary" size="large">Hello</Button>
      <Button type="primary" size="medium">Hello</Button>
      <Button type="primary" size="small">Hello</Button>
      <Button type="primary" size="mini">Hello</Button>
    </Layout>
    <Layout
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      itemSpacing={ 12 }
    >
      <Button type="primary" disabled={ true } size="extra-large">Hello</Button>
      <Button type="primary" disabled={ true } size="large">Hello</Button>
      <Button type="primary" disabled={ true } size="medium">Hello</Button>
      <Button type="primary" disabled={ true } size="small">Hello</Button>
      <Button type="primary" disabled={ true } size="mini">Hello</Button>
    </Layout>
  </Layout>
  <Layout display="flex">
    <Layout
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      itemSpacing={ 12 }
    >
      <Button type="secondary" size="extra-large">Hello</Button>
      <Button type="secondary" size="large">Hello</Button>
      <Button type="secondary" size="medium">Hello</Button>
      <Button type="secondary" size="small">Hello</Button>
      <Button type="secondary" size="mini">Hello</Button>
    </Layout>
    <Layout
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      itemSpacing={ 12 }
    >
      <Button type="secondary" disabled={ true } size="extra-large">Hello</Button>
      <Button type="secondary" disabled={ true } size="large">Hello</Button>
      <Button type="secondary" disabled={ true } size="medium">Hello</Button>
      <Button type="secondary" disabled={ true } size="small">Hello</Button>
      <Button type="secondary" disabled={ true } size="mini">Hello</Button>
    </Layout>
  </Layout>
</Layout>
```

onClick Example
```jsx
import React from 'react';
import { Button, Layout } from '@nurvus/ui';

<Layout display="flex">
  <Button onClick={ () => console.log('You Clicked Me!') }>Hello</Button>
  <Button onClick={ () => console.log(`You Can't Click Me!`) } disabled={ true }>Hello</Button>
</Layout>
```
