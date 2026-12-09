A panel that rises from the foot of the screen over the page, for a short task that belongs to the page under it: request changes, give a run back, pick one of a few actions. For a task that needs the whole screen, a [FullPageModal](#/Components/FullPageModal).

### A short task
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

### A list of actions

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
