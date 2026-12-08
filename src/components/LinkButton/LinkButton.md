An action that looks like a link: the accent's words and no box, at rest, hovered, pressed or working. For a small action that belongs to one thing on the page, where a button's box would be heavier than the thing it serves: + New Template at the end of a field's label, Use My Location beside an address (John, 8 Dec 2026: "can we do like a 'link' button? it looks like link text then? so no background, a new component").

**The rules.**

- **It does something here; a Link goes somewhere.** A LinkButton is a `<button>`: it acts on this page (opens a form, fills a field). To open another page, use a [Link](#/Components/Link), or a Button with `href` for a call to action.
- **No box, ever.** The words carry it. Hovered and pressed they darken toward the text (86%, then 74% of the accent, as a blue ghost Button's do) and take an underline, so the change is not color alone. Every theme checks the words at 4.5:1 at rest, hovered and pressed, on the page and on a card, when the themes are built.
- **The words of a small Button.** 14px at weight 500, a 16px leading icon drawn 2px, 8 from the words. It is 24 tall, WCAG 2.5.8's floor, the words in its middle, and nothing at its sides, so its words end where it does: line it up by its words. On a touch screen it reaches 44 to the finger, invisibly, as a small Button does.
- **Labels are Title Case, and an add leads with a +**, as on a Button.
- **Keyboard focus is a slim ring.** 2px of the accent, the LinkButton's own 24 tall and 4 out at each side, with corners of 4 (John, 8 Dec 2026, of four drawn: "Use C, slim"). A Link's ring, 2 outside all round, made it 32 tall, and at a label's end it crossed the field below by 2. It shows for a keyboard's focus only, never a click's.
- **Working: the ring stands where the LinkButton is anchored.** `loading` sets the words aside for Button's ring in their color, so at a label's end the ring sits on the field's right edge, not alone in the gap the words leave (John, 8 Dec 2026: "Loader should be right aligned to the input.. not 'floating'"). Unlike a Button it does not keep its width (a LinkButton ends a row, so nothing after it moves); it stays 24px wide, WCAG 2.5.8's floor, the ring at its end. It keeps the keyboard's focus, and screen readers still hear its words and that it is busy. Disabled, it is half strength, like every control.
- **Not for a page's main action.** That is a primary Button. Not among other buttons either: beside a Button, use a ghost Button so the two share a height.

### A link button
```jsx
import { LinkButton, Layout } from '@nurvus/ui';

<Layout display="flex" alignItems="center" itemSpacing={ 24 }>
  <LinkButton icon="add" htmlType="button">New Template</LinkButton>
  <LinkButton icon="navigate" htmlType="button">Use My Location</LinkButton>
  <LinkButton htmlType="button">Show All</LinkButton>
</Layout>
```

### Working and disabled
```jsx
import { LinkButton, Layout } from '@nurvus/ui';

<Layout display="flex" alignItems="center" itemSpacing={ 24 }>
  <LinkButton icon="navigate" htmlType="button" loading>Use My Location</LinkButton>
  <LinkButton icon="add" htmlType="button" disabled>New Template</LinkButton>
</Layout>
```

### At the end of a field's label
The label at the left, the action at the right, the field under both: the action is about this field only.
```jsx
import { LinkButton, Layout, TextField } from '@nurvus/ui';

<div style={ { maxWidth: 420 } }>
  <Layout display="flex" alignItems="center" justifyContent="space-between" style={ { marginBottom: 4 } }>
    <span style={ { fontSize: 14, fontWeight: 600 } }>Site address</span>
    <LinkButton icon="navigate" htmlType="button">Use My Location</LinkButton>
  </Layout>
  <TextField label="Site address" hideLabel placeholder="Street, City, State" />
</div>
```

### Working, at the end of a field's label
While it works, the ring stands where the words ended: on the field's right edge.
```jsx
import { LinkButton, Layout, TextField } from '@nurvus/ui';

<div style={ { maxWidth: 420 } }>
  <Layout display="flex" alignItems="center" justifyContent="space-between" style={ { marginBottom: 4 } }>
    <span style={ { fontSize: 14, fontWeight: 600 } }>Site address</span>
    <LinkButton icon="navigate" htmlType="button" loading>Use My Location</LinkButton>
  </Layout>
  <TextField label="Site address" hideLabel placeholder="Street, City, State" />
</div>
```
