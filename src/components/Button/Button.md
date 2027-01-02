<!-- lede: A button is an action the person takes, there and then: save, send, add, open a dialog. Reach for `primary` for the one thing to do next, `secondary` for what sits beside it and `ghost` for a small action among words; to take the person to another page, use a [Link](#/Components/Link), which navigates where a button acts. -->
**Which type, when.** Pick a button by what pressing it does, not by how loud it should look. Read down: the first row that fits is the one.

| Pressing it | Type | Looks | For example |
|---|---|---|---|
| does the one thing to do next, here | `primary` | filled with the accent, or in ink: `tone="ink"` | Create Run, Approve Photos, Send Again while an answer is awaited |
| does something else beside it, or closes without doing it | `secondary` | a quiet grey box: the text's color at 8% | Preview Their Page, Cancel, Keep It |
| is one of several equal choices side by side, or sits on a tinted page where a grey box reads wrong | `outline` | white with a hairline (`--nv-raised`) | Continue with Google, Continue with Apple, Continue with SSO |
| deletes something that does not come back, after a confirm; and that confirm's go-ahead | `danger` | filled red | Delete Account, Remove Template, the confirm's Cancel Request |
| calls off something still going, or removes among words where a box would shout | `ghost` + `tone="danger"` | red words, no box | Cancel Request, Stop Sharing, a toolbar's Remove |
| is a small action among words: a toolbar, a header, under a label | `ghost` | words, no box | Reassign, See Pricing, + Add Another Approver |
| should be found where there is nothing yet | `ghost` + `tone="accent"` | blue words | + Add a Licence on an empty list |
| is a quiet control beside content | `ghost` + `tone="muted"` | grey words, or a grey icon alone | a row's ×, + Describe It |
| belongs to one field, at the end of its label | [LinkButton](#/Components/LinkButton) | the accent's words, underlined when hovered | + New Template, + Add Their Name |

A ghost that sits under a label or in a column of text takes `flush`, so its words line up with the text around it (Flush, below).

**Which size, when.** The five heights step by 8px (24, 32, 40, 48, 56), on the [spacing grid](#/Foundations/Spacing). Pick the size by where the button sits:

| Size | Height | Use it for |
|---|---|---|
| `mini` | 24px | Dense table rows and inline row actions, with a mouse. 24px is the smallest target WCAG 2.2 allows (2.5.8), too small for the main button on a phone. |
| `small` | 32px | Toolbars, headers, card actions, icon buttons on desktop. |
| `medium` (default) | 40px | Forms, dialogs, everyday actions. |
| `large` | 48px | The main action on phones (Material's touch target is 48px, Apple's 44pt) and a page's main call to action. |
| `extra-large` | 56px | Hero and landing-page calls to action only. |

**The sizes are data.** Height, the padding at the sides, the corners, the label and the icon at each size live in one file, `src/components/Button/metrics.json` (`@nurvus/ui/metrics/button.json`). This page's styles are generated from it, and an app that is not on the web (FieldRun's phone app) copies it by machine instead of by hand. Change a size there, never in `Button.scss`.

**44 to the finger.** On a touch screen, `medium` and `small` reach 44px tall to the finger (Apple's 44pt, WCAG 2.5.5): the button draws at its own height and an invisible margin above and below takes the rest. A square button (an icon or the wings alone) is as short sideways as it is tall, so its margin runs round every side. Leave 8px between stacked buttons so the margins don't decide which one a finger gets. `mini` doesn't grow: it is for a mouse.

**The rules.**

- **One primary per view or section.** The filled `primary` button is the one thing to do next; everything else is `secondary`, a sheet's or a form's Cancel too: a box of its own at the action's size, as a confirm's Keep It is. A section with nothing in it yet makes adding the first thing its primary: + Add Photo where there is no photo.
- **The primary in ink.** `type="primary" tone="ink"` fills the primary with the text color and writes its words in the page's: black with white words on a light theme, white with dark words on a dark one. It is still the one primary of its view, an alternative to the blue, never a second primary beside it: pick one of the two for a view. Take the ink where color is already speaking (a hero over a colored background, a page of photos or charts, a brand whose color is not the accent) and the blue everywhere else. Its words are 13.45:1 or more on it in every theme (Tokyo Neon the lowest), its fill 12.73:1 or more against a card, both checked when the themes are built. Its sizes, focus ring and disabled half strength are the primary's; its hover and press step toward its words (below). A count in it turns over as in the blue one: the page's color with the text on it.
- **Removing is `danger`, and asks first.** A button that removes or deletes something (Remove, Delete Account) is `type="danger"`: filled red with white words, built the way `primary` is (`danger-fill` with `on-danger`, checked at 4.5:1 in every theme). Pressing it opens a confirm that says what goes ("Remove your photo?"), with a secondary to keep it (Keep It), then the same danger button to go ahead, at the edge. Beside the view's primary it keeps its red too, first in the row and set apart at the left, with Cancel and Save Changes together at the right edge ([Patterns → Actions](#/Patterns/Actions)). Beside the thing it removes, next to a quiet action of its own (a photo's Change Photo, then Remove), it keeps its red, `type="danger"`: Change Photo is the secondary beside it, so nothing filled competes. It still asks first. Every remove asks, however small: a row's quiet × opens the same confirm before the row goes ([Patterns → Actions](#/Patterns/Actions), rule 3). One remove may skip the question: one that deletes nothing (it takes a link, a tag or a membership away and both things remain) and that a toast's Undo puts back exactly, in one press within its 8 seconds (rule 3 says when).
- **`outline` where a grey box reads wrong.** `type="outline"` is white with a 1px edge in `border-strong`, the edge a field has, its words in `text`. The edge is 3:1 or more against the page and a card in every theme, so it reads as a button and not a label ([WCAG 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)), and a white button beside a field matches it. Its fill is `--nv-raised`, the color a thing lifted off the page takes: the lighter of the page and the card, worked out for every theme, not picked. So it is white in Apollo White, Paper and Newsprint, Dopamine's near-white page (#FFFCF7), and the raised card in a dark theme. On a card of that same color (Paper's white card, a dark theme's) only its edge shows. It is as quiet as `secondary`, and `secondary` stays the button beside a primary. Take the outline for equal choices side by side, where none is the next thing to do: a sign-in's Continue with Google, Continue with Apple and Continue with SSO, as [Cloudflare's sign-in](https://dash.cloudflare.com/login) draws them. Take it too on a tinted page or a colored band, where the text's grey wash muddies the color under it; a white one stays clean. One look per row: never an outline beside a secondary. Hovered, the text washes into its fill at 6%; pressed, 12%: smaller steps than secondary's 8, 14 and 20, as it starts from a solid fill. Its words are 9.42:1 or better on all three in every theme (Tokyo Neon, pressed), checked when the themes are built. The edge is drawn inside it, so it is exactly as tall and as wide as the other types at every size; its sizes, shapes, icons, focus ring, disabled half strength and loading are theirs.
- **Calling off is a red ghost; deleting is filled red.** Withdrawing something still going, which can be asked again (Cancel Request, Stop Sharing), is `type="ghost" tone="danger"`: red, because it undoes; without a box, because it is not the next thing to do. It still asks first, and the confirm's go-ahead is the filled `danger`, then a `secondary` to keep it (Keep Asking). Deleting something that does not come back stays the filled `danger` (above). Name it by what stops (Cancel Request, not Stop Asking), and let the confirm say what happens.
- **Among words, `ghost`.** A button in a toolbar or a line of text, or a link that stands alone (See Pricing, a footer's links) is `type="ghost"`: no fill, its words in `text`. Hovered, the words' own color washes over it at 8%; pressed, 14%: the steps `secondary` takes from its own 8% (Material calls this wash a state layer). Disabled, it fades to half, like every control. Every theme checks the words at 4.5:1 on both washes, on the page and on a card, when the themes are built. One that takes you to another page is a link: give it `href` (it is made as an `<a>`, see below). A link inside a sentence stays a [Link](#/Components/Link).
- **An action that should read as a link is a [LinkButton](#/Components/LinkButton).** No box in any state, the accent's words underlined when hovered: for a small action that belongs to one thing, at the end of a field's label (+ New Template, Use My Location). Beside other buttons, keep a ghost Button, so the row shares a height.
- **A ghost's tone, when its words matter.** `tone="accent"` gives a ghost blue words, for an action that should be found: + Add a Licence on a list with nothing in it. Hovered and pressed they darken toward the text (86%, then 74%) over the accent at 8% and 14%, so they only get clearer: 4.91:1 or better in every theme, on the page and on a card. `tone="danger"` gives it red words, built the same way with the red (4.99:1 or better: Apollo White on a card), for a remove among words, where a box would not fit: in a toolbar or a line of text. Beside what it removes, a remove is the filled `danger` (above). `tone="muted"` gives it grey words (`text-muted`, 5.73:1 or better), for a quiet control beside content: + Describe It under a shot; an icon alone takes `text-subtle` (3.10:1 or better: an icon is not text, WCAG 1.4.11 asks 3:1), a row's remove × or a header's bell. Hovered and pressed, a grey ghost takes the text's wash at 8% and 14%, as a plain ghost does, not its own grey's: in a dark theme the grey's was too faint to see. Both are checked in every theme when the themes are built.
- **An icon alone is square; `round` is for buttons that float, or a round app.** A button with an icon and no label is as wide as it is tall and is named by its `aria-label` ("Close photo"). `shape="round"` gives it corners of half its height: a circle, or a pill with words. Use it for buttons over a photo or a map (a viewer's Close, Previous and Next), where a circle reads as floating rather than as part of the page. It is also for an app whose look is round throughout, its search box a round TextField (`shape="round"`) and its buttons pills beside it, as on WordMe.sh's home page. One look per app: round everywhere or nowhere, never one pill among square buttons.
- **An icon alone shows its name in a tooltip.** An accessibility requirement: every button that is an icon alone is wrapped in a [Tooltip](#/Components/Tooltip) that says its name, under the pointer and on keyboard focus. The `aria-label` names it for a screen reader and nobody else: a sighted person meets a bare glyph and has to guess what a press will do, and a glyph that is plain to its author (a cross, an arrow, three dots) is not plain to everyone. Say the same words in both: `<Tooltip id="tip-close" content="Close"><Button type="ghost" tone="muted" icon="close" aria-label="Close" /></Tooltip>`. A control drawn on a canvas keeps the rule with a tooltip of its own (NodeMap's Remove Link). NURVUS's own icon-only Buttons are checked by a test that reads its sources; the ones still without a tooltip are named on their pages as known gaps.
- **An icon alone is 20px, 16px on mini.** With no words there is no capital to fit and the icon is the button's whole meaning, so it fills its square: a close ×, a header's bell. It keeps the set's own line (1.67px at 20, 1.33px at 16) and its square stays its size's, so the row and the finger keep their measure. `iconSize` (px) draws it at another size where a bar asks for one; 32 crowds a 40 square. With a label it is ignored: words set the icon's size.
- **A close button's X grows when you point at it.** On an icon-alone button with the `close` icon, the X grows to 1.25 of its size under the pointer and with the keyboard on it, in 0.24s, and goes back when you leave: the X answers before the click, so "this closes" is felt first. Only the icon moves: the button's box, its reach and its hover wash keep their size, so nothing around it shifts. A disabled button does not grow, and with reduced motion nothing moves. Nothing to set: Button does it for every close button (Modal's, Sheet's and ImageViewer's Close), and Callout's dismiss, a toast's and TextField's clear do the same. The numbers are `close.grow` in `@nurvus/ui/motion.json`.
- **Hovered and pressed, a filled button moves away from its words.** Its fill is mixed toward the opposite of its words (`--nv-accent-press`, `--nv-danger-press`: black under white words, white under dark ones), so the words only get clearer, never fainter: 4.5:1 or better in every theme, hovered or pressed, checked when the themes are built. Every theme gets the two values; nobody picks them. The ink primary is the one exception: its fill is already the darkest color of a light theme and the lightest of a dark one, so moving away from its words left nothing to see (0.1 to 0.6 L* in the dark themes). It takes the same steps toward its words instead, 86% hovered and 74% pressed, and they stay 6.19:1 or better (Apollo White, pressed); its fill stays 5.52:1 or more against a card.
- **Disabled is half strength, everywhere.** A button that can't be pressed yet is the whole of itself at 50%, like every disabled control in NURVUS (fields, checkboxes, option cards: `$disabled-opacity`), so it keeps its colour and its words still read: 2.25:1 or more against it in every theme. At 30%, the blue one's words were 1.59:1, too faint to read. WCAG sets no floor for a disabled control; this one is ours.
- **One size per row.** Buttons side by side share a size.
- **Side by side, 8 apart.** Buttons in a row sit 8 apart, box to box, whatever their type, so a ghost's hover fill never touches its neighbour: put `gap: 8px` on the row, not a margin on each button ([Patterns → Actions](#/Patterns/Actions), rule 10). A `flush` ghost hangs its padding off both sides, so in a row only the last may be flush, and only on its outer side (`flush="end"`). A Modal's and a Sheet's `footer` draw their own row, 12 between their two.
- **Its words stay on one line.** A Button's words always stay on one line, so a row too narrow for them takes shorter words (Save, not Save Changes) or its buttons stacked (the next rule). Squeezed, a button runs past its row rather than break its words onto two lines ("Create / account"). React Native's label is one line too (`labelLines` in `metrics.json`).
- **Two side by side, or stacked.** Put two buttons side by side only when each one has room for its words plus 32px (16 on each side); otherwise stack them, full width, one above the other, 8 apart. Stacked, the action goes on top and the way out under it ([Patterns → Actions](#/Patterns/Actions)). Side by Side, or Stacked, below, shows both. A [Modal](#/Components/Modal)'s and a [Sheet](#/Components/Sheet)'s `footer` does it by itself, and puts the action first for Tab and a screen reader too. The 8 is `stackGap` in `metrics.json`.
- **Fields match the button beside them.** A field next to a `small` button is 32px tall; next to `medium`, 40px.
- **Labels are Title Case.** A button's label capitalizes its words: Create Run, Add Photo, Approve the Photos, Send It Again. In the middle of a label, articles (a, an, the), and, but, or, nor, for, so, yet, and short prepositions (as, at, by, in, of, on, per, to, via, with, from, into) stay lower case; the first and last word never do. A label is a command, set apart from the sentences around it. Headings take the same case ([Title](#/Components/Title), [Anchor](#/Components/Anchor)). Everything else (field labels, table column titles, tags, messages, links in a sentence) stays sentence case. **A label or heading that asks a question is a sentence**, so it is sentence case and ends in its question mark: "Anything else to mention?", "Which shots need another look?".
- **No three dots at the end of a label.** Choose Two Pictures, not Choose Two Pictures...; Rename, not Rename…, also when the button opens a dialog, a picker or a form. The dots add nothing a person acts on, read as a label cut short or still loading, and end up on some buttons and not on others. The same for a link's words and a menu's items. A status while work goes on has none either: a busy button says Saving, and its ring shows that it is going ([Patterns → Writing](#/Patterns/Writing)).
- **An action that adds leads with a +.** `icon="add"`: + Add Photo, + Create Run, + Add a Note. The plus says "this makes something new" before the words do, and every add looks the same everywhere. Write the plus as the icon, never as a typed "+" in the label. Other buttons get an icon only when it adds meaning (download, share), never as decoration.
- **Beside words, the icon is as tall as the label's capitals, with a 1.5px line.** At every size: a 12.22px box beside 14px words, 13.97px beside 16px, 10.48px beside 12px, so the icon is never taller than its label ([Icons](#/Foundations/Icons) measures it). The line is the width of the label's own strokes (Inter 500 at 14px measures 1.50px), so the + and "Create Run" weigh the same: a 2px line read thick, and the set's own at that size (1.02px) read thin. `icon` and `iconStroke` in `metrics.json` hold both, for the web and React Native. Icons outside a button keep their own weight.

### Every Type, with Icons and States
What a Button can be, at a glance: each type, a ghost's tones, an icon before the words or alone, the five sizes, and how one looks disabled, working and with a count. Each has a section of its own below, with when to use it.
```jsx
import { Badge, Button, Stack, Text } from '@nurvus/ui';

const Group = ({ name, children }) => (
  <Stack gap={ 8 }>
    <Text variant="caption" tone="muted">{ name }</Text>
    <Stack direction="row" gap={ 8 } align="center" wrap>{ children }</Stack>
  </Stack>
);

<Stack gap={ 24 }>
  <Group name="Types">
    <Button type="primary">Primary</Button>
    <Button type="primary" tone="ink">Primary Ink</Button>
    <Button type="secondary">Secondary</Button>
    <Button type="outline">Outline</Button>
    <Button type="ghost">Ghost</Button>
    <Button type="danger">Danger</Button>
  </Group>
  <Group name="A ghost's tones">
    <Button type="ghost" tone="accent">Accent</Button>
    <Button type="ghost" tone="muted">Muted</Button>
    <Button type="ghost" tone="danger">Danger</Button>
  </Group>
  <Group name="With an icon, and an icon alone">
    <Button icon="add">Add Photo</Button>
    <Button type="secondary" icon="download">Download</Button>
    <Button type="outline" icon="share">Share</Button>
    <Button type="ghost" tone="accent" icon="add">Add a Note</Button>
    <Button type="secondary" icon="settings" aria-label="Settings" />
    <Button type="ghost" tone="muted" icon="close" aria-label="Close" />
    <Button type="secondary" shape="round" icon="chevron-right" aria-label="Next photo" />
  </Group>
  <Group name="Sizes">
    <Button type="secondary" size="extra-large">Extra Large</Button>
    <Button type="secondary" size="large">Large</Button>
    <Button type="secondary" size="medium">Medium</Button>
    <Button type="secondary" size="small">Small</Button>
    <Button type="secondary" size="mini">Mini</Button>
  </Group>
  <Group name="Disabled, working, with a count, a pill">
    <Button disabled>Save Changes</Button>
    <Button type="secondary" disabled>Cancel</Button>
    <Button loading>Save Changes</Button>
    <Button type="secondary" loading>Send</Button>
    <Button>Waiting on You <Badge count={ 3 } /></Button>
    <Button shape="round" icon="add">Create Run</Button>
  </Group>
</Stack>
```

### Sizes, and When to Use Each
The five sizes side by side, each with its height and where it goes. The words are 16px on extra-large and large and 14px below (12 on mini), all at 500. The words set the width, with 16px at each side for extra-large and large, then 14, 12 and 10, so a button narrows as it shortens (a round one takes half its height: Round, below); the corners are 12px down to medium, then 10 and 8; the numbers are in `metrics.json`.

**Drawn and measured.** The five again, on one floor, every number read from the buttons as this page draws them, and the sentences under each drawing too: change a size in `metrics.json` and the drawings change with it. They are drawn as `secondary`, so the marks read in every theme; every type has these sizes. Switch the shape to set a round button's sides, half its height, beside the default's.

<!-- figure button-sizes-side-by-side -->

**On top of each other.** The same five as outlines, centred on one point, so each size shows as a ring around the one under it: a step taller, a little wider at each end, and wider again where its words and its icon step up. Under them, what each step adds.

<!-- figure button-sizes-on-top -->

**Where a button's width comes from.** Its height is its size's; its width is what it holds, left to right: a side, the icon, the gap, the words, the other side. So two buttons of one size differ only by their words, and a longer label makes a button wider, never taller.

<!-- figure button-width-parts -->
```jsx
import React from 'react';
import { Button, Text } from '@nurvus/ui';

const sizes = [
  ['extra-large', '56px', 'Hero and landing-page calls to action only.'],
  ['large', '48px', 'The main action on a phone, and a page\'s main call to action.'],
  ['medium', '40px', 'Forms, dialogs and everyday actions. The default.'],
  ['small', '32px', 'Toolbars, headers, card actions, icon buttons on a desktop.'],
  ['mini', '24px', 'Dense table rows and inline row actions, with a mouse only.'],
];

<div style={ { display: 'grid', gridTemplateColumns: 'max-content max-content 1fr', alignItems: 'center', justifyItems: 'start', columnGap: 24, rowGap: 16 } }>
  { sizes.map(([size, height, use]) => (
    <React.Fragment key={ size }>
      <Button type="primary" icon="add" size={ size }>Add Photo</Button>
      <Text variant="mono">{ size } · { height }</Text>
      <Text as="p" variant="caption" tone="muted">{ use }</Text>
    </React.Fragment>
  )) }
</div>
```

### Primary
The one thing to do next, filled with the accent: one per view or section. Each size, then disabled.
```jsx
import { Button, Layout } from '@nurvus/ui';

<Layout display="flex" itemSpacing={ 32 }>
  <Layout display="flex" flexDirection="column" alignItems="center" justifyContent="center" itemSpacing={ 12 }>
    <Button type="primary" size="extra-large">Hello</Button>
    <Button type="primary" size="large">Hello</Button>
    <Button type="primary" size="medium">Hello</Button>
    <Button type="primary" size="small">Hello</Button>
    <Button type="primary" size="mini">Hello</Button>
  </Layout>
  <Layout display="flex" flexDirection="column" alignItems="center" justifyContent="center" itemSpacing={ 12 }>
    <Button type="primary" disabled={ true } size="extra-large">Hello</Button>
    <Button type="primary" disabled={ true } size="large">Hello</Button>
    <Button type="primary" disabled={ true } size="medium">Hello</Button>
    <Button type="primary" disabled={ true } size="small">Hello</Button>
    <Button type="primary" disabled={ true } size="mini">Hello</Button>
  </Layout>
</Layout>
```

### Primary Ink
The primary in the text color, its words in the page's: black here, white in a dark theme (switch the theme to see it turn). Each size, then disabled; then as a page's pair, beside a secondary of its size, and with a count. Point at one, then hold it down: it steps toward its words.
```jsx
import { Badge, Button, Layout } from '@nurvus/ui';

<Layout display="flex" flexDirection="column" itemSpacing={ 32 }>
  <Layout display="flex" itemSpacing={ 32 }>
    <Layout display="flex" flexDirection="column" alignItems="center" justifyContent="center" itemSpacing={ 12 }>
      <Button type="primary" tone="ink" size="extra-large">Hello</Button>
      <Button type="primary" tone="ink" size="large">Hello</Button>
      <Button type="primary" tone="ink" size="medium">Hello</Button>
      <Button type="primary" tone="ink" size="small">Hello</Button>
      <Button type="primary" tone="ink" size="mini">Hello</Button>
    </Layout>
    <Layout display="flex" flexDirection="column" alignItems="center" justifyContent="center" itemSpacing={ 12 }>
      <Button type="primary" tone="ink" disabled={ true } size="extra-large">Hello</Button>
      <Button type="primary" tone="ink" disabled={ true } size="large">Hello</Button>
      <Button type="primary" tone="ink" disabled={ true } size="medium">Hello</Button>
      <Button type="primary" tone="ink" disabled={ true } size="small">Hello</Button>
      <Button type="primary" tone="ink" disabled={ true } size="mini">Hello</Button>
    </Layout>
  </Layout>
  <div style={ { display: 'flex', flexWrap: 'wrap', gap: 8 } }>
    <Button type="primary" tone="ink" size="large" href="#/Guides/React">Get Started</Button>
    <Button type="secondary" size="large" href="#/Components">Browse Components</Button>
    <Button type="primary" tone="ink" size="large">Waiting on You <Badge count={ 3 } /></Button>
  </div>
</Layout>
```

### Secondary
Everything else: a quiet fill of the words' own color. Each size, then disabled.
```jsx
import { Button, Layout } from '@nurvus/ui';

<Layout display="flex" itemSpacing={ 32 }>
  <Layout display="flex" flexDirection="column" alignItems="center" justifyContent="center" itemSpacing={ 12 }>
    <Button type="secondary" size="extra-large">Hello</Button>
    <Button type="secondary" size="large">Hello</Button>
    <Button type="secondary" size="medium">Hello</Button>
    <Button type="secondary" size="small">Hello</Button>
    <Button type="secondary" size="mini">Hello</Button>
  </Layout>
  <Layout display="flex" flexDirection="column" alignItems="center" justifyContent="center" itemSpacing={ 12 }>
    <Button type="secondary" disabled={ true } size="extra-large">Hello</Button>
    <Button type="secondary" disabled={ true } size="large">Hello</Button>
    <Button type="secondary" disabled={ true } size="medium">Hello</Button>
    <Button type="secondary" disabled={ true } size="small">Hello</Button>
    <Button type="secondary" disabled={ true } size="mini">Hello</Button>
  </Layout>
</Layout>
```

### Outline
White with a field's edge (3:1 on the page), its words in the text color; in a dark theme, the raised card's color (switch the theme to see it turn). As quiet as a secondary, for equal choices side by side and for a tinted page. Each size, then disabled; two with an icon; then a sign-in's three ways in, none of them the next thing to do. Point at one, then hold it down: the text washes in at 6%, then 12%.
```jsx
import { Button, Layout } from '@nurvus/ui';

<Layout display="flex" flexDirection="column" itemSpacing={ 32 }>
  <Layout display="flex" itemSpacing={ 32 }>
    <Layout display="flex" flexDirection="column" alignItems="center" justifyContent="center" itemSpacing={ 12 }>
      <Button type="outline" size="extra-large">Hello</Button>
      <Button type="outline" size="large">Hello</Button>
      <Button type="outline" size="medium">Hello</Button>
      <Button type="outline" size="small">Hello</Button>
      <Button type="outline" size="mini">Hello</Button>
    </Layout>
    <Layout display="flex" flexDirection="column" alignItems="center" justifyContent="center" itemSpacing={ 12 }>
      <Button type="outline" disabled={ true } size="extra-large">Hello</Button>
      <Button type="outline" disabled={ true } size="large">Hello</Button>
      <Button type="outline" disabled={ true } size="medium">Hello</Button>
      <Button type="outline" disabled={ true } size="small">Hello</Button>
      <Button type="outline" disabled={ true } size="mini">Hello</Button>
    </Layout>
  </Layout>
  <div style={ { display: 'flex', flexWrap: 'wrap', gap: 8 } }>
    <Button type="outline" icon="camera">Take a Photo</Button>
    <Button type="outline" icon="upload">Upload Photos</Button>
  </div>
  <Layout display="flex" flexDirection="column" itemSpacing={ 8 } style={ { maxWidth: 320 } }>
    <Button type="outline" size="large">Continue with Google</Button>
    <Button type="outline" size="large">Continue with Apple</Button>
    <Button type="outline" size="large">Continue with SSO</Button>
  </Layout>
</Layout>
```

### Ghost
No fill until the pointer is over it (its words' color at 8%) or it is pressed (14%); faded when it can't be pressed. Point at one, then hold it down.
```jsx
import { Button } from '@nurvus/ui';

<div style={ { display: 'flex', flexWrap: 'wrap', gap: 8 } }>
  <Button type="ghost" role="link">See Pricing</Button>
  <Button type="ghost" icon="add">New Template</Button>
  <Button type="ghost" disabled={ true }>Clear Template</Button>
</div>
```

### Flush
A ghost under a label or in a column of text lines up with that text when it is `flush`: the padding is still there, so the hover wash keeps its room, but it hangs outside the line (a negative margin at each side the size of the padding). Without it, the words sit one padding in from the column, which reads as a mistake. Radix Themes draws every ghost button this way ([its Button](https://www.radix-ui.com/themes/docs/components/button): "they use a negative margin to optically align themselves against their siblings while maintaining the padding in active and hover states"; [button.css](https://github.com/radix-ui/themes/blob/main/packages/radix-ui-themes/src/components/button.css)). The design system owns the margin, so a page never writes one. Leave it off in a row of buttons, where the boxes should line up instead.

**The eye lines up the drawing, not its box.** An icon alone sits in the middle of its square, so the drawing ends well inside the button's edge: a medium Close is a 20px icon in a 40px square, 10 in, and its × is drawn 4.17 inside the icon's own box (5 of the set's 24), so the × ends 14.17px short of the edge its button stands on. Under it a line and a column of text run to that edge, and the × reads as out of line. With `flush` the button is pulled out by exactly that room, so the drawn × ends on the edge. Nothing else changes: the square keeps its size, the finger its 44, and what is beside it stays where it was.

- **`flush="end"`** hangs it out at the end of its row (a window's Close), **`flush="start"`** at the start (a Back arrow), `flush` alone on both sides.
- **How far is worked out, not typed**: (the button's height − the icon) ÷ 2, plus the icon's own margin, from Button's `metrics.json` (`iconInk`: 2 of 24 for the set, 5 for `close`). `flushPull(size, icon)` gives the px, for a part that draws its own.
- **Its focus ring is drawn inside its square.** 2 out, as on other buttons, it would leave the window the button now stands at the edge of.
- **Leave it room.** The square hangs into the container's padding, so the padding must be more than the pull: 16 leaves 1.83 between the hover wash and the edge. In less than 16, do not use it.
- **A ghost only.** A button with a box of its own lines up by its box.

A [Sheet](#/Components/Sheet)'s and a [Modal](#/Components/Modal)'s Close are flush at the end, so an app never sets it there. Words keep the rule above: a ghost with words hangs out by its padding, and takes `start` and `end` too, for the last button of a row.

Point at each Reassign and each × to see the wash.
```jsx
import { Button, Layout, Text } from '@nurvus/ui';

const Column = ({ flush }) => (
  <div style={ { display: 'grid', gap: 4, justifyItems: 'start' } }>
    <Text variant="caption" tone="muted">Reviewer</Text>
    <Text variant="body" weight="semibold">Chris Test</Text>
    <Button type="ghost" size="small" flush={ flush }>Reassign</Button>
    <Text variant="caption" tone="muted">{ flush ? 'flush: the words line up' : 'not flush: one padding in' }</Text>
  </div>
);

const Head = ({ flush }) => (
  <div style={ { width: 280, padding: 16, border: '1px solid var(--nv-border)', borderRadius: 12 } }>
    <div style={ { display: 'flex', alignItems: 'center', gap: 8 } }>
      <Text variant="body" weight="semibold" style={ { flex: 1 } }>Notifications</Text>
      <Button type="ghost" tone="muted" icon="close" flush={ flush } aria-label={ flush ? 'Close, flush' : 'Close, not flush' } />
    </div>
    <div style={ { display: 'flex', gap: 8, paddingTop: 8, borderTop: '1px solid var(--nv-border)' } }>
      <Text variant="caption" tone="muted" style={ { flex: 1 } }>{ flush ? 'flush: the × ends on the line' : 'not flush: 14px short' }</Text>
      <Text variant="caption" tone="subtle">2m ago</Text>
    </div>
  </div>
);

<div style={ { display: 'grid', gap: 24 } }>
  <Layout display="flex" itemSpacing={ 16 }>
    <Column flush={ false } />
    <Column flush={ true } />
  </Layout>
  <div style={ { display: 'flex', flexWrap: 'wrap', gap: 16 } }>
    <Head flush={ false } />
    <Head flush="end" />
  </div>
</div>
```

### One Card, Each Kind
The table at the top on one card: waiting on someone's answer, Send Again is the one thing to do next (`primary`), Preview Their Page is beside it (`secondary`), + Add Another Approver adds someone (`ghost`, accent), and Remove Approver takes this person off (`ghost`, `tone="danger"`). Its confirm says what stops, then goes ahead with the filled `danger` or keeps it with a `secondary`. The card's layout is on [Panel → A Status Card](#/Components/Panel).
```jsx
import { Button, Panel, Tag, Text } from '@nurvus/ui';

<div style={ { display: 'grid', gap: 16, maxWidth: 560 } }>
  <Panel>
    <div style={ { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 12 } }>
      <Tag>Waiting</Tag>
      <Text variant="body" weight="semibold" style={ { flex: 1 } }>Waiting for Dana Lee</Text>
      <Button type="ghost" tone="accent" icon="add">Add Another Approver</Button>
    </div>
    <div style={ { display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 8 } }>
      <div style={ { flex: 1 } }>
        <Text as="p" variant="caption" tone="muted">We emailed Dana Lee a link of their own, to approve the photos or say what to change.</Text>
        <div style={ { display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 } }>
          <Button type="primary">Send Again</Button>
          <Button type="secondary">Preview Their Page</Button>
        </div>
      </div>
      <Button type="ghost" tone="danger" size="small">Remove Approver</Button>
    </div>
  </Panel>
  <Panel title="Remove This Approver?">
    <Text as="p" variant="body" tone="muted">Dana Lee's link stops working: they can't approve or comment any more. What they said stays. To have someone approve in their place, while they're away for example, add another approver.</Text>
    <div style={ { display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 } }>
      <Button type="danger">Remove Approver</Button>
      <Button type="secondary">Keep Approver</Button>
    </div>
  </Panel>
</div>
```

### Side by Side, or Stacked
Two buttons sit side by side only when each one has room for its words plus 32px, 16 on each side. Otherwise they stack, full width, 8 apart. Cancel and Save Changes have that room on a phone, so they stay side by side. Continue with Google and Continue with Apple don't, so on a phone they stack; on a wider screen they sit side by side again. Narrow the window to see them go. These two are equal choices, so their order doesn't change; for a way out and an action, write the stack with the action on top ([Patterns → Actions](#/Patterns/Actions)).
```jsx
import { Button } from '@nurvus/ui';

// Each button is never narrower than its words and its 16 on each side. The second pair wraps when the two don't fit
// side by side, and each then takes the full width.
const each = { flex: '1 1 0', minWidth: 'max-content' };

<div style={ { display: 'grid', gap: 24, maxWidth: 480 } }>
  <div style={ { display: 'flex', gap: 8 } }>
    <Button type="secondary" size="large" style={ each }>Cancel</Button>
    <Button size="large" style={ each }>Save Changes</Button>
  </div>
  <div style={ { display: 'flex', flexWrap: 'wrap', gap: 8 } }>
    <Button type="outline" size="large" style={ each }>Continue with Google</Button>
    <Button type="outline" size="large" style={ each }>Continue with Apple</Button>
  </div>
</div>
```

### Ghost Tones
Blue words for an action that should be found, red ones for a remove among words, grey ones for a quiet control beside content; an icon alone in the lighter grey. Point at each, then hold it down: the blue and the red words darken as the wash comes in.
```jsx
import { Button } from '@nurvus/ui';

<div style={ { display: 'flex', flexWrap: 'wrap', gap: 8 } }>
  <Button type="ghost" tone="accent" icon="add">Add a Licence</Button>
  <Button type="ghost" tone="danger">Remove</Button>
  <Button type="ghost" tone="muted" icon="add">Describe It</Button>
  <Button type="ghost" tone="muted" icon="close" aria-label="Remove the close-up" />
  <Button type="ghost" tone="muted" icon="bell" aria-label="Notifications" />
  <Button type="ghost" tone="accent" icon="add" disabled={ true }>Add a Licence</Button>
</div>
```

### Danger
Filled red with white words, for an action that removes or deletes; it asks before it does.
```jsx
import { Button } from '@nurvus/ui';

<div style={ { display: 'flex', flexWrap: 'wrap', gap: 8 } }>
  <Button type="secondary">Change Photo</Button>
  <Button type="danger">Remove</Button>
  <Button type="danger" disabled={ true }>Remove</Button>
</div>
```

### With an Icon
```jsx
import { Button } from '@nurvus/ui';

<div style={ { display: 'flex', flexWrap: 'wrap', gap: 8 } }>
  <Button icon="add">Create Run</Button>
  <Button type="secondary" icon="add">Add Photo</Button>
  <Button type="secondary" size="small" icon="add">Add a Note</Button>
  <Button type="secondary" icon="download">Download</Button>
</div>
```

### A Row of Icon Tools
A ghost button that is an icon alone has no box at rest, so its icon is the whole button. Under the pointer and with the keyboard on it the icon grows to 1.15 of its size in 0.2s and goes back when you leave, so every tool in a row answers the same way; on a touch screen it grows while pressed. Only the icon moves: the square, its reach and its focus ring stay, and nothing beside it shifts. It is on for every icon-alone ghost: `iconGrow={false}` leaves one still, and `iconGrow` gives another type's icon-alone button the same step. A button whose picture is your own (an svg or an img as its child, with no `icon`) takes `iconGrow` too, and that picture grows the same way; [ThemeToggle](#/Components/ThemeToggle) and [NavToggle](#/Components/NavToggle) grow theirs unless told not to. A close X keeps its own larger step (1.25). A disabled button does not grow, and nothing moves when the device asks for less motion. Give each one an `aria-label`: an icon has no words.
```jsx
import { Button, Layout } from '@nurvus/ui';

<Layout display="flex" itemSpacing={ 4 }>
  <Button type="ghost" tone="muted" size="small" icon="palette" aria-label="Color" />
  <Button type="ghost" tone="muted" size="small" icon="tag" aria-label="Labels" />
  <Button type="ghost" tone="muted" size="small" icon="alarm" aria-label="Reminder" />
  <Button type="ghost" tone="muted" size="small" icon="image" aria-label="Add images" />
  <Button type="ghost" tone="muted" size="small" icon="archive" aria-label="Archive" />
  <Button type="ghost" tone="muted" size="small" icon="delete" aria-label="Trash" disabled />
</Layout>
```

### One That Opens Something
A button that opens and shuts something under it (a panel of filters, a card's details) says so with `wings`: the chevron of everything that opens, after its words, ⌄ while shut and ⌃ while open. It is the one a Menu's sections, a Select and a Dropdown draw, so everything that opens looks and moves alike; with reduced motion it jumps. Give it the state (`wings={ open }`) and say it too (`aria-expanded`): the chevron is a drawing, not read. With no words and no icon it is a square button, named by its aria-label. For a list of actions under a button, use a [Dropdown](#/Components/Dropdown), which draws this button itself. A chevron that only points where something leads (a row's ›) is not this one.

```jsx
import React from 'react';
import { Button } from '@nurvus/ui';

function Filters() {
  const [open, setOpen] = React.useState(false);
  return (
    <div style={ { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 } }>
      <Button type="secondary" wings={ open } aria-expanded={ open } onClick={ () => setOpen(!open) }>Filters</Button>
      <Button type="ghost" wings={ open } aria-expanded={ open } aria-label={ open ? 'Hide the details' : 'Show the details' } onClick={ () => setOpen(!open) } />
    </div>
  );
}

<Filters />
```

```js respawn
import { Button, spawn } from '@nurvus/ui/respawn';

// Each press turns both chevrons and says the state.
let open = false;
const toggle = () => {
  open = !open;
  filters.update({ wings: open, 'aria-expanded': open });
  details.update({ wings: open, 'aria-expanded': open, 'aria-label': open ? 'Hide the details' : 'Show the details' });
};
const filters = Button({ type: 'secondary', wings: false, 'aria-expanded': false, onClick: toggle, children: 'Filters' });
const details = Button({ type: 'ghost', wings: false, 'aria-expanded': false, 'aria-label': 'Show the details', onClick: toggle });
document.getElementById('app').append(spawn({
  style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  children: [filters, details],
}));
```

### Round
A circle for an icon alone, a pill with words: for buttons that float over a photo or a map, and for an app whose look is round (with a round [TextField](#/Components/TextField) beside them). An icon alone is square at any shape and is named by its aria-label.

**A pill is wider.** With words, its sides are half its height, as its corners are: 28 at extra-large, 24, 20, 16 and 12 at mini (`paddingXRound` in `metrics.json`), where the square shape keeps 16, 16, 14, 12 and 10. The curve takes room from the sides, so a pill with the square's padding looked cramped at its ends; 20 and 28 are not 4px steps, they follow the corner. An icon alone stays a circle.
```jsx
import { Button, Layout } from '@nurvus/ui';

<Layout display="flex" itemSpacing={ 8 }>
  <Button type="secondary" shape="round" size="large" icon="chevron-left" aria-label="Previous photo" />
  <Button type="secondary" shape="round" size="large" icon="close" aria-label="Close photo" />
  <Button type="secondary" shape="round" size="large" icon="chevron-right" aria-label="Next photo" />
  <Button shape="round" icon="add">Create Run</Button>
</Layout>
```

### With a Count
A [Badge](#/Components/Badge) after the label says how many; inside a primary button it turns over so it stays a pill.
```jsx
import { Badge, Button } from '@nurvus/ui';

<div style={ { display: 'flex', flexWrap: 'wrap', gap: 8 } }>
  <Button>Waiting on you <Badge count={ 3 } /></Button>
  <Button type="secondary">Unread <Badge count={ 12 } /></Button>
</div>
```

### On Click
```jsx
import React from 'react';
import { Button, Layout } from '@nurvus/ui';

<Layout display="flex">
  <Button onClick={ () => console.log('You Clicked Me!') }>Hello</Button>
  <Button onClick={ () => console.log(`You Can't Click Me!`) } disabled={ true }>Hello</Button>
</Layout>
```

### While It Works
`loading` for an action that waits on a server. The button keeps its exact size, so nothing around it moves; its words fade out and a ring in their color turns in their place. It stays focusable, but a click, Enter or Space does nothing until the work is done, and screen readers hear that it is busy (`aria-busy`). With reduced motion the ring brightens and dims instead of turning. Say what happened afterwards, in words, near the button ("Saved").

Once the ring shows, it stays **at least 400 ms**, even when the server answers sooner, as a skeleton does (Patterns › Loading): a ring seen for a tenth of a second reads as a flicker, not as work. What follows waits for it too: the word that says it is done, the sheet or dialog that closes, the list that changes under it. Wait for the work and the 400 ms together, `Promise.all([work, wait(400)])`, then end `loading`.
```jsx
import React from 'react';
import { Button } from '@nurvus/ui';

function Save() {
  const [working, setWorking] = React.useState(false);
  const [done, setDone] = React.useState('');
  const save = () => {
    setWorking(true);
    setDone('');
    setTimeout(() => { setWorking(false); setDone('Saved'); }, 2000);
  };
  return (
    <div style={ { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 } }>
      <Button loading={ working } onClick={ save }>Save Changes</Button>
      <Button type="secondary" loading={ true }>Send</Button>
      <Button type="danger" size="small" loading={ true }>Remove</Button>
      <Button type="ghost" icon="add" loading={ true }>Add Files</Button>
      { done ? <span role="status">{ done }</span> : null }
    </div>
  );
}

<Save />
```

```js respawn
import { Button, spawn } from '@nurvus/ui/respawn';

// Save Changes works for 2 seconds, then says so.
let status = null;
const save = Button({
  children: 'Save Changes',
  onClick: () => {
    save.update({ loading: true });
    if (status) { status.remove(); status = null; }
    setTimeout(() => {
      save.update({ loading: false });
      status = spawn({ tag: 'span', role: 'status', children: 'Saved' });
      row.append(status);
    }, 2000);
  },
});
const row = spawn({
  style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  children: [
    save,
    Button({ type: 'secondary', loading: true, children: 'Send' }),
    Button({ type: 'danger', size: 'small', loading: true, children: 'Remove' }),
    Button({ type: 'ghost', icon: 'add', loading: true, children: 'Add Files' }),
  ],
});
document.getElementById('app').append(row);
```

### Held for a Second Action
`onHold` gives the same button a second action when it is held: after 1 s (`holdTime`), onHold runs. A ring in the accent starts to draw round the button at 0.3 s, so a click never shows it, and fills as the hold goes on; letting go after it does not also click, and moving 10px or more lets go. On a phone it is the long press. A hold is a shortcut, never the only way: give the same action another way (here, Add Ten) and say so on the tooltip's second line. This site's Day / Night switch, top right, opens every theme this way. When to use it: [Patterns › Press and Hold](#/Patterns/Press%20and%20hold).
```jsx
import React from 'react';
import { Button, Layout, Tooltip } from '@nurvus/ui';

function Counter() {
  const [count, setCount] = React.useState(0);
  return (
    <Layout display="flex" alignItems="center" itemSpacing={ 8 }>
      <Tooltip id="button-hold-tip" content={ <>Add one<br />Hold to add ten</> }>
        <Button icon="add" onClick={ () => setCount((n) => n + 1) } onHold={ () => setCount((n) => n + 10) }>Add</Button>
      </Tooltip>
      <Button type="secondary" onClick={ () => setCount((n) => n + 10) }>Add Ten</Button>
      <span role="status">{ count }</span>
    </Layout>
  );
}

<Counter />
```

```js respawn
import { Button, Layout, Tooltip, spawn } from '@nurvus/ui/respawn';

// Add adds one, held 1 s it adds ten; Add Ten is the other way.
let count = 0;
const shown = spawn({ tag: 'span', role: 'status', children: '0' });
const add = (n) => { count += n; shown.textContent = String(count); };
const row = Layout({
  display: 'flex',
  alignItems: 'center',
  itemSpacing: 8,
  children: [
    Tooltip({
      id: 'button-hold-tip',
      content: ['Add one', { tag: 'br' }, 'Hold to add ten'],
      children: Button({ icon: 'add', children: 'Add', onClick: () => add(1), onHold: () => add(10) }),
    }),
    Button({ type: 'secondary', children: 'Add Ten', onClick: () => add(10) }),
    shown,
  ],
});
document.getElementById('app').append(row);
```

### A Link That Looks Like a Button
A call to action that opens another page is a link: give it `href` and it is drawn as this button but made as an `<a>`, so it opens in a new tab, copies as a link, and screen readers say "link". A link can't be disabled, so `disabled` is left off it. Drawn as a button, it takes Space as a button does: Space no longer scrolls the page, and the link opens when Space comes up; Enter works as on any link.
```jsx
import { Button, Layout } from '@nurvus/ui';

<Layout display="flex" itemSpacing={ 8 }>
  <Button href="#/Components/Button">Upgrade to Pro</Button>
  <Button type="ghost" href="#/Components/Link">See Pricing</Button>
</Layout>
```

### In a Form
`type` is the look, so the HTML type is `htmlType`. A `<button>` in a form sends it when pressed; give every other button in the form `htmlType="button"` (Cancel, Show password), and the one that sends it `htmlType="submit"`.
```jsx
import React from 'react';
import { Button, Layout, TextField } from '@nurvus/ui';

function Rename() {
  const [saved, setSaved] = React.useState('');
  return (
    <form onSubmit={ (event) => { event.preventDefault(); setSaved(new FormData(event.currentTarget).get('name')); } }>
      <Layout display="flex" flexDirection="column" itemSpacing={ 12 } style={ { maxWidth: 320 } }>
        <TextField label="Name" name="name" defaultValue="Front door" />
        <Layout display="flex" itemSpacing={ 8 }>
          <Button htmlType="button" type="secondary" onClick={ () => setSaved('') }>Cancel</Button>
          <Button htmlType="submit">Save</Button>
        </Layout>
        { saved ? <span role="status">Saved: { saved }</span> : null }
      </Layout>
    </form>
  );
}

<Rename />
```

```js respawn
import { Button, Layout, TextField, spawn } from '@nurvus/ui/respawn';

// Save sends the form; the line under it says what was saved, Cancel takes it away.
let status = null;
const say = (name) => {
  if (status) { status.remove(); status = null; }
  if (name) { status = spawn({ tag: 'span', role: 'status', children: `Saved: ${name}` }); column.append(status); }
};
const column = Layout({
  display: 'flex',
  flexDirection: 'column',
  itemSpacing: 12,
  style: { maxWidth: 320 },
  children: [
    TextField({ label: 'Name', name: 'name', defaultValue: 'Front door' }),
    Layout({
      display: 'flex',
      itemSpacing: 8,
      children: [
        Button({ htmlType: 'button', type: 'secondary', onClick: () => say(''), children: 'Cancel' }),
        Button({ htmlType: 'submit', children: 'Save' }),
      ],
    }),
  ],
});

document.getElementById('app').append(spawn({
  tag: 'form',
  onSubmit: (event) => { event.preventDefault(); say(new FormData(event.currentTarget).get('name')); },
  children: column,
}));
```
