Says that something finished, when the work has no obvious place on the page: a save, a copy, a send. Put one `ToastHost` on the page, once, at the end of the app; then call `toast.success()` or `toast.error()` from anywhere, with no provider or prop to pass down.

### One at a Time
One at a time, at the foot of the screen, for 4 seconds; a pointer or focus on it keeps it there. Screen readers hear the words (a status); Dismiss closes it.
```jsx
import { Button, Layout, ToastHost, toast } from '@nurvus/ui';

<Layout display="flex" itemSpacing={ 8 }>
  <Button type="secondary" onClick={ () => toast.success('Saved') }>Save</Button>
  <Button type="secondary" icon="copy" onClick={ () => toast.success('Link copied') }>Copy the Link</Button>
  <Button type="secondary" onClick={ () => toast.error('Could not send. Check the connection and try again.') }>Send (Fails)</Button>
  <ToastHost />
</Layout>
```

### Over a Tab Bar
Not for what is wrong with something typed: that goes under the field, where it gets fixed ([TextField](#/Components/TextField)'s `error`). Over a tab bar or a pinned action bar, lift it with `--toast-bottom` on the host, so it never covers the control that caused it:
```jsx static
<ToastHost style={ { '--toast-bottom': '5rem' } } />
```
