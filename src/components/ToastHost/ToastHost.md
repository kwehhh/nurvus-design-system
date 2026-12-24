Says that something finished, when the work has no obvious place on the page: a save, a copy, a send. Put one `ToastHost` on the page, once, at the end of the app; then call `toast.success()`, `toast.info()`, `toast.warning()` or `toast.error()` from anywhere, with no provider or prop to pass down.

### At the Foot of the Screen
At the foot of the screen, for 3 seconds, or 0.4 s a word for eight words or more (`toastMsFor`); a pointer or focus on it keeps it there. Screen readers hear the words (a status); Dismiss closes it.
```jsx
import { Button, ToastHost, toast } from '@nurvus/ui';

<div style={ { display: 'flex', flexWrap: 'wrap', gap: 8 } }>
  <Button type="secondary" onClick={ () => toast.success('Saved') }>Save</Button>
  <Button type="secondary" icon="copy" onClick={ () => toast.success('Link copied') }>Copy the Link</Button>
  <Button type="secondary" onClick={ () => toast.error('Could not send. Check the connection and try again.') }>Send (Fails)</Button>
  <ToastHost />
</div>
```

### Several at Once
A second toast does not replace the first: they stack, 8 apart, the newest at the front (the foot, nearest where it came from). From three, they pile behind the newest: each one behind shows 8 of its top edge and is drawn 5% smaller, with its words hidden, so three quick saves never cover the page. A pointer on the pile, Tab to one of its Dismiss buttons, or a press opens it into the whole stack, and none leaves while it is open. Let go, and each takes the time it had left, never under 1.5 seconds, so the oldest goes first. At most five show (`TOAST_CAP`): a sixth sends the oldest away. Screen readers hear each one's words as it comes. The page's one `ToastHost`, in the example above, shows these.
```jsx
import { Button, Layout, toast } from '@nurvus/ui';

<Layout display="flex" itemSpacing={ 8 }>
  <Button type="secondary" onClick={ () => { toast.success('Photo 1 saved'); toast.success('Photo 2 saved'); } }>Save Two</Button>
  <Button type="secondary" onClick={ () => { toast.success('Run sent'); toast.info('Link copied'); toast.warning('Saved. The customer link is switched off.'); } }>Send Three</Button>
  <Button type="ghost" onClick={ () => toast.dismiss() }>Dismiss All</Button>
</Layout>
```

### One Action: Undo
When the work can be taken back, the toast carries the way to do it: a second argument, `{ action: { label, onPress } }`, puts one button after the words. A press runs it and sends the toast away. Such a toast stays at least 8 seconds (`TOAST_ACTION_MS`), since there is something to read, reach and press, and screen readers hear "Undo available." after its words. One action only, in a word or two; never the only way to do it, because the toast leaves: keep the same action on the page (the Trash still holds the note). The page's one `ToastHost`, in the first example, shows these.
```jsx
import { Button, Layout, toast } from '@nurvus/ui';

<Layout display="flex" itemSpacing={ 8 }>
  <Button type="secondary" icon="trash" onClick={ () => toast.success('Note moved to Trash', { action: { label: 'Undo', onPress: () => toast.info('Note restored') } }) }>Move to Trash</Button>
  <Button type="secondary" onClick={ () => toast.error('Could not send.', { action: { label: 'Try Again', onPress: () => toast.success('Sent') } }) }>Send (Fails)</Button>
</Layout>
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
