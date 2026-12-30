The top of a page: a short `eyebrow` line over the `title` (where the page sits), the title in display type as the page's `<h1>`, a `description` under it, `actions` at the right, and anything else under it all as `children` (the period, filters). One per page.

### A Report's Header
The eyebrow in small spaced capitals in the accent, the title, when it was last updated, a button at the right, and a [SegmentedControl](#/Components/SegmentedControl) for the period under it. On a phone the button wraps under the words.
```jsx
import React from 'react';
import { Button, PageHeader, SegmentedControl } from '@nurvus/ui';

function Header() {
  const [range, setRange] = React.useState('30');
  return (
    <PageHeader
      eyebrow="Reports"
      title="Who's visiting"
      description="Last updated Wed, Dec 17, 9:00 AM"
      actions={ <Button size="small" type="secondary">Every request</Button> }
    >
      <SegmentedControl
        label="Period"
        value={ range }
        onChange={ setRange }
        options={ [
          { value: '7', label: 'Last 7 days' },
          { value: '30', label: 'Last 30 days' },
          { value: '90', label: 'Last 90 days' },
          { value: 'all', label: 'All time' },
        ] }
      />
    </PageHeader>
  );
}

<Header />
```

```js respawn
import { Button, PageHeader, SegmentedControl } from '@nurvus/ui/respawn';

// The SegmentedControl keeps its choice itself (a press rebuilds it in place); onChange(value) tells the app.
let range = '30';
document.getElementById('app').append(PageHeader({
  eyebrow: 'Reports',
  title: "Who's visiting",
  description: 'Last updated Wed, Dec 17, 9:00 AM',
  actions: Button({ size: 'small', type: 'secondary', children: 'Every request' }),
  children: SegmentedControl({
    label: 'Period',
    value: range,
    onChange: (value) => { range = value; },
    options: [
      { value: '7', label: 'Last 7 days' },
      { value: '30', label: 'Last 30 days' },
      { value: '90', label: 'Last 90 days' },
      { value: 'all', label: 'All time' },
    ],
  }),
}));
```

### Just the Title
`title` alone, or with a `description`. Inside a page (a settings section that leads its own part) `level={ 2 }` makes it an `<h2>`, so the page keeps one `<h1>`.
```jsx
import { PageHeader } from '@nurvus/ui';

<PageHeader title="Billing" description="Your plan, your cards and every invoice." level={ 2 } />
```

### A Smaller Description
`descriptionSize="small"` sets the description in the caption role, 14 on 20, where it is 16. Use it over a dense page of small type (a dashboard), so the line under the title does not read larger than the page it introduces.
```jsx
import { PageHeader } from '@nurvus/ui';

<PageHeader eyebrow="Reports" title="Visitors" description="Updated a minute ago. Counts people, not page loads." descriptionSize="small" level={ 2 } />
```

### Rules
- **One per page, and its title the page's `<h1>`.** A header for a part of a page takes `level={ 2 }` (or 3), so the headings go in order.
- **The eyebrow is where, not what.** A few words over the title ("Settings", "Reports"), in the accent at 0.75rem, spaced capitals; the title says what the page is. Both are read in order, the eyebrow first.
- **Actions are few.** The page's main action, one or two buttons; they line up with the bottom of the words and wrap under them on a phone.
