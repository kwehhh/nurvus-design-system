A message in the flow of the page, about the page: a failure to fix, a warning, a result, a hint. It stays until what it says changes (or it is dismissed); for news that comes and goes on its own, use a toast.

**The rules.**

- **Say what happened, then what to do.** "Couldn't open billing. Your card details are safe; try again in a minute." The title is optional: use one when the box holds more than one sentence.
- **The words carry the meaning.** The tone's color and icon only draw the eye (WCAG 1.4.1); the words are the theme's text color, checked at 4.5:1 on every tone's wash in every theme when the themes are built.
- **The box is seen in every theme.** The tone tints the box's fill and draws its edge at full strength, which reads 3:1 or more on the page and on a card, so the box's shape does not depend on the fill alone. In a light theme a tenth of the tone in white leaves a near-grey that does not read as its tone, so each fill is worked out from the theme's own color at one lightness and one strength of color (`--nv-danger-wash`, `--nv-success-wash`, `--nv-info-wash`, `--nv-warning-wash`). A success fill and edge are a leaf green even where the theme's success is a teal, which reads as blue beside info (`--nv-success-edge`); the tick keeps the theme's success. A warning's edge is a brighter step of its amber (`--nv-warning-edge`). In a dark theme the tones are already bright: the fill is a tenth of the tone over the page (16% for a warning) and the edge the tone itself.
- **Danger is announced at once** (`role="alert"`), the other tones politely (`role="status"`). Put a danger callout where the failure is: at the top of the form or the page it stops, not under one button.
- **One action at most**, and only when it is the way out (Try Again, Update Card).

### Tones
info for a notice or a hint, success when it worked, warning when it may not, danger when it failed.
```jsx
import { Callout, Stack } from '@nurvus/ui';

<Stack gap={ 12 } style={ { maxWidth: 520 } }>
  <Callout tone="info">Drafts are kept for 14 days on the Free plan.</Callout>
  <Callout tone="success">Your slices are ready to download.</Callout>
  <Callout tone="warning">This picture is larger than 40 megapixels, so it may be slow to slice.</Callout>
  <Callout tone="danger">Couldn't reach the server. Check your connection and try again.</Callout>
</Stack>
```

### With a Title and an Action
```jsx
import { Button, Callout } from '@nurvus/ui';

<Callout
  tone="danger"
  title="Payment failed"
  action={ <Button type="secondary" size="small">Update Card</Button> }
  style={ { maxWidth: 520 } }
>
  Your card was declined. Pro stays on for 7 more days while you update it.
</Callout>
```

### Dismissible
`onDismiss` adds a close button (28px, named "Dismiss" for screen readers, or `dismissLabel`). Hide the callout in it.
```jsx
import React from 'react';
import { Button, Callout } from '@nurvus/ui';

function Notice() {
  const [shown, setShown] = React.useState(true);
  if (!shown) return <Button type="ghost" size="small" onClick={ () => setShown(true) }>Show It Again</Button>;
  return (
    <Callout tone="info" onDismiss={ () => setShown(false) } style={ { maxWidth: 520 } }>
      Signed-out work is deleted after 48 hours. <a className="nurvus link" href="#/Components/Link">Sign up</a> to keep it.
    </Callout>
  );
}

<Notice />
```

```js respawn
import { Button, Callout, spawn } from '@nurvus/ui/respawn';

// Dismissed, it gives way to a button that brings it back.
const notice = Callout({
  tone: 'info',
  onDismiss: () => notice.replaceWith(again),
  style: { maxWidth: 520 },
  children: [
    'Signed-out work is deleted after 48 hours. ',
    spawn({ tag: 'a', className: 'nurvus link', href: '#/Components/Link', children: 'Sign up' }),
    ' to keep it.',
  ],
});
const again = Button({ type: 'ghost', size: 'small', onClick: () => again.replaceWith(notice), children: 'Show It Again' });

document.getElementById('app').append(notice);
```
