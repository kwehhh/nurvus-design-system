Says that something finished, when the work has no obvious place on the page: a save, a copy, a send. Put one `ToastHost` on the page, once, at the end of the app; then call `toast.success()`, `toast.info()`, `toast.warning()` or `toast.error()` from anywhere, with no provider or prop to pass down.

### One at a Time
One at a time, at the foot of the screen, for 3 seconds, or 0.4 s a word for eight words or more (`toastMsFor`); a pointer or focus on it keeps it there. Screen readers hear the words (a status); Dismiss closes it.
```jsx
import { Button, ToastHost, toast } from '@nurvus/ui';

<div style={ { display: 'flex', flexWrap: 'wrap', gap: 8 } }>
  <Button type="secondary" onClick={ () => toast.success('Saved') }>Save</Button>
  <Button type="secondary" icon="copy" onClick={ () => toast.success('Link copied') }>Copy the Link</Button>
  <Button type="secondary" onClick={ () => toast.error('Could not send. Check the connection and try again.') }>Send (Fails)</Button>
  <ToastHost />
</div>
```

### Four Tones
Success when it worked, info for a fact worth a second (a link copied, a filter on), warning when it worked with a catch, danger when it did not. The card is the same in every tone; only the icon and its disc take the color, and the words say it either way. For something that stays on the page, use a [Callout](#/Components/Callout). The page's one `ToastHost`, in the example above, shows these.
```jsx
import { Button, Layout, toast } from '@nurvus/ui';

<Layout display="flex" itemSpacing={ 8 }>
  <Button type="secondary" onClick={ () => toast.success('2 photos on the customer link.') }>Success</Button>
  <Button type="secondary" onClick={ () => toast.info('Link copied') }>Info</Button>
  <Button type="secondary" onClick={ () => toast.warning('Saved. The customer link is switched off.') }>Warning</Button>
  <Button type="secondary" onClick={ () => toast.error('Could not send. Try again.') }>Danger</Button>
</Layout>
```

### Over a Tab Bar
Not for what is wrong with something typed: that goes under the field, where it gets fixed ([TextField](#/Components/TextField)'s `error`). Over a tab bar or a pinned action bar, lift it with `--toast-bottom` on the host, so it never covers the control that caused it:
```jsx static
<ToastHost style={ { '--toast-bottom': '5rem' } } />
```
