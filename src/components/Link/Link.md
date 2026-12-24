**Rules.** A link is the accent colour, and it answers the pointer in shape as well as colour: under the pointer it takes a step toward the text colour and a 2px underline; pressed, a further step, the underline kept. Colour alone is too faint a change to count on, and some people can't see it at all. Keyboard focus draws the accent ring.

### A Link
```jsx
import { Link } from '@nurvus/ui';

<Link href="#/Components/Link">Link on Me</Link>
```

### Opening Another Site
Add `target` and `rel`, and say so in the text.
```jsx
import { Link } from '@nurvus/ui';

<Link href="https://github.com/kwehhh/nurvus-design-system" target="_blank" rel="noopener noreferrer">
  NURVUS UI on GitHub (opens in a new tab)
</Link>
```
