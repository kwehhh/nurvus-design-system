A panel that rises from the foot of the screen over the page (or, with `side="right"`, slides in beside it), for a short task that belongs to the page under it: request changes, give a run back, pick one of a few actions. For a task that needs the whole screen, a [FullPageModal](#/Components/FullPageModal).

### A Short Task
It is a modal dialog: focus moves into it, Tab stays inside, Esc or a click on the page behind closes it, and focus goes back to the button that opened it. The page behind stops scrolling. A tall one scrolls inside.
```jsx
import React from 'react';
import { Button, Layout, Sheet, TextField } from '@nurvus/ui';

const RequestChanges = () => {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button type="secondary" onClick={ () => setOpen(true) }>Request Changes</Button>
      <Sheet visible={ open } onClose={ () => setOpen(false) } title="Request changes">
        <Layout display="flex" flexDirection="column" itemSpacing={ 16 }>
          <TextField label="What needs to change?" multiline placeholder="e.g. a wider shot of the front" />
          <Layout display="flex" itemSpacing={ 8 } justifyContent="flex-end">
            <Button onClick={ () => setOpen(false) }>Send to the Runner</Button>
            <Button type="secondary" onClick={ () => setOpen(false) }>Cancel</Button>
          </Layout>
        </Layout>
      </Sheet>
    </>
  );
};
<RequestChanges />
```

### Beside the Page
`side="right"`: it slides in from the window's right edge, its whole height and at most 25rem wide (the whole width on a narrow screen), for a list to look at beside the page, such as a desk's notifications (John, 8 Dec 2026: FieldRun's notifications, "a sidebar swipe over panel"). Nothing at its foot says how to leave it, so a Close sits beside its title; Esc and a click on the page behind close it too, and focus goes back to the button that opened it.
```jsx
import React from 'react';
import { Button, Layout, Sheet, Text } from '@nurvus/ui';

const NOTICES = [
  ['Dana Ruiz sent the photos', 'Method Juice install is ready to approve.'],
  ['Kamil accepted a run', 'Blade sign at 7 Water St, due Friday.'],
  ['A message on Pylon sign', '“Gate code is 4471, the lot is round the back.”'],
];

const Notifications = () => {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button type="secondary" icon="bell" onClick={ () => setOpen(true) }>Notifications</Button>
      <Sheet visible={ open } onClose={ () => setOpen(false) } side="right" title="Notifications">
        <Layout display="flex" flexDirection="column" itemSpacing={ 16 }>
          { NOTICES.map(([title, body]) => (
            <div key={ title }>
              <Text as="p" weight="semibold">{ title }</Text>
              <Text as="p" tone="muted">{ body }</Text>
            </div>
          )) }
        </Layout>
      </Sheet>
    </>
  );
};
<Notifications />
```

### A List of Actions

`variant="action"`: a short list, 24 under it instead of 48. With no title, give it a `label`.

```jsx
import React from 'react';
import { Button, Layout, Sheet } from '@nurvus/ui';

const More = () => {
  const [open, setOpen] = React.useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button type="secondary" icon="more-horizontal" onClick={ () => setOpen(true) }>More</Button>
      <Sheet visible={ open } onClose={ close } variant="action" label="Run actions">
        <Layout display="flex" flexDirection="column" itemSpacing={ 8 }>
          <Button type="secondary" icon="share" onClick={ close }>Share the Run</Button>
          <Button type="secondary" icon="edit" onClick={ close }>Edit the Run</Button>
          <Button type="secondary" icon="delete" onClick={ close }>Cancel the Run</Button>
        </Layout>
      </Sheet>
    </>
  );
};
<More />
```
