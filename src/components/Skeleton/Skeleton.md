Where something will be while it loads: a block the size of what comes there (a title, a line of text, a caption, a Button, a picture, a face), the accent at 10% over whatever is under it, moving. Use it for a page, or a part of one, whose shape you know: the blocks stand where the parts will be, so nothing moves when they arrive. Never a flat, still grey block: that reads as something that failed. These are translucent (each takes the tint of the page or the card it is on, in every theme), moving, and shaped like what comes. Three looks, all usable: **combined** (the default), **sheen** and **pulse**. Why: John, 15 Dec 2026, choosing FieldRun's loading look ("A + pulse 3 s"): "this one A + pulse.. can you also keep 3 version for nurvus.. pulse, combined and A... so we have them all usable.. they are all good..". When there is no shape to draw yet, a big [Loader](#/Components/Loader) says it instead; how the two are used and when they show: [Loading](#/Patterns/Loading).

### Three Looks
The same run card loading, once in each look. **Combined**, the default and FieldRun's pick: the sheen's band of light crossing every 3.2 s, on the subtle 3 s pulse. **Sheen** (A): the accent at 10%, a band of the accent at 14% crossing left to right every 3.2 s (in its first three quarters, then a rest); the band is fixed to the window, so it crosses every block on the page at once. **Pulse**: the block breathing from itself to 70% of itself and back every 3 s, no band. When the system asks for less motion, every look holds still: the tint alone, at full strength.
```jsx
import { Grid, Skeleton, Stack, Text } from '@nurvus/ui';

// Read once by screen readers, seen by nobody: the blocks themselves are hidden from them.
const unseen = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' };

const RunCard = ({ look }) => (
  <div aria-busy="true" style={ { padding: 16, borderRadius: 12, background: 'var(--nv-surface)' } }>
    <span role="status" style={ unseen }>Loading the run…</span>
    <Stack direction="row" align="center" gap={ 12 }>
      <Skeleton kind="picture" look={ look } />
      <div style={ { flex: 1 } }>
        <Skeleton kind="title" width={ 76 } look={ look } />
        <Skeleton kind="caption" width={ 48 } look={ look } />
      </div>
    </Stack>
    <div style={ { margin: '12px 0 16px' } }>
      <Skeleton width={ 94 } look={ look } />
      <Skeleton width={ 86 } look={ look } />
      <Skeleton width={ 38 } look={ look } />
    </div>
    <Stack direction="row" align="center" gap={ 12 }>
      <Skeleton kind="face" look={ look } />
      <Skeleton kind="caption" width={ 40 } look={ look } />
      <Skeleton kind="button" look={ look } style={ { marginLeft: 'auto' } } />
    </Stack>
  </div>
);

<Grid columns={ { base: 1, md: 3 } } gap={ 16 }>
  { [
    ['combined', 'Combined (the default)', 'The band every 3.2 s on the 3 s pulse.'],
    ['sheen', 'Sheen (A)', 'A band of light every 3.2 s.'],
    ['pulse', 'Pulse', 'To 70% and back every 3 s.'],
  ].map(([look, name, about]) => (
    <figure key={ look } style={ { margin: 0 } }>
      <RunCard look={ look } />
      <figcaption style={ { marginTop: 8 } }>
        <Text weight="semibold">{ name }</Text>
        <Text as="p" variant="caption" tone="muted" style={ { margin: 0 } }>{ `look="${look}": ${about}` }</Text>
      </figcaption>
    </figure>
  )) }
</Grid>
```

### The Size of What Comes
`kind` makes the block the thing it stands for, from the type scale and the components, so the swap moves nothing. A line of text takes its whole line and draws its block with 4 clear above and below: `title` 28 (a block of 20), `body` 24 (16), `caption` 20 (12), each rounded 4, so lines stack as text does. A `button` is a medium Button, 40 tall and rounded 12 (6rem wide unless `width` says). A `picture` is a square rounded 8 (64 unless `size` says), a `face` a circle (40, an Avatar's medium). Vary a line's `width`, so the lines read as text to come.
```jsx
import { Grid, Skeleton, Stack, Text } from '@nurvus/ui';

<Grid columns={ { base: 2, sm: 3 } } gap={ 16 }>
  { [
    ['title', 'A title, 22/28'],
    ['body', 'A line of text, 16/24'],
    ['caption', 'A caption, 14/20'],
    ['button', 'A Button, medium'],
    ['picture', 'A picture, 64'],
    ['face', 'A face, 40'],
  ].map(([kind, name]) => (
    <Stack key={ kind } gap={ 8 }>
      <div style={ { display: 'flex', alignItems: 'flex-end', height: 64 } }>
        <Skeleton kind={ kind } style={ { flex: kind === 'title' || kind === 'body' || kind === 'caption' ? 1 : 'none' } } />
      </div>
      <Text variant="caption" tone="muted">{ name }</Text>
    </Stack>
  )) }
</Grid>
```

### While Loading
The blocks are hidden from screen readers. Say what is loading once, for the region they fill: `aria-busy` on it, and one status (here a caption that shows; above it is unseen).
```jsx
import { Skeleton, Text } from '@nurvus/ui';

<div aria-busy="true" style={ { maxWidth: 420 } }>
  <Text variant="caption" tone="muted" role="status">Loading your runs…</Text>
  <Skeleton kind="title" width={ 60 } />
  <Skeleton width={ 92 } />
  <Skeleton width={ 70 } />
</div>
```

### When It Shows
The rule (John, 15 Dec 2026, of FieldRun's timing: "can you do min 400? and then when it goes from loading to page... can you make them opacity fade into like .3s or so? so it is a more pleasing transition to the page.."): the skeleton is there **at once**, from the first frame, and once shown it stays **at least 400 ms**, so it never blinks; when what loads replaces it, that **fades in over 300 ms**. With less motion it simply appears, no fade. A page whose data is already there shows neither: no skeleton and no fade. Try a quick load and a slow one: the quick one keeps the skeleton until 400 ms.
```jsx
import { Button, Skeleton, Stack, Text } from '@nurvus/ui';

// At once; once shown, at least 400 ms.
function useSteadyLoading(loading, atLeast = 400) {
  const [shown, setShown] = React.useState(loading);
  const since = React.useRef(0);
  React.useEffect(() => {
    if (loading) { since.current = Date.now(); setShown(true); return undefined; }
    const left = atLeast - (Date.now() - since.current);
    if (left <= 0) { setShown(false); return undefined; }
    const wait = setTimeout(() => setShown(false), left);
    return () => clearTimeout(wait);
  }, [loading, atLeast]);
  return loading || shown; // from the very first frame of a load
}

// What loads, faded in over 300 ms when it replaces a skeleton (not with less motion).
function FadeIn({ children }) {
  const box = React.useRef(null);
  React.useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    box.current.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
  }, []);
  return <div ref={ box }>{ children }</div>;
}

const Run = () => {
  const [loading, setLoading] = React.useState(false);
  const [replaced, setReplaced] = React.useState(false);
  const skeleton = useSteadyLoading(loading);
  const load = (ms) => { setLoading(true); setReplaced(true); setTimeout(() => setLoading(false), ms); };
  const page = (
    <>
      <Text variant="title" as="p" style={ { margin: '0 0 4px' } }>Storefront Sign, North Side</Text>
      <Text as="p" style={ { margin: 0 } }>Three photos asked for: the sign from across the street, each corner close up, the mounting.</Text>
    </>
  );
  return (
    <Stack gap={ 12 } style={ { maxWidth: 420 } }>
      <Stack direction="row" gap={ 8 } wrap>
        <Button size="small" type="secondary" onClick={ () => load(150) }>Load in 150 ms</Button>
        <Button size="small" type="secondary" onClick={ () => load(1200) }>Load in 1.2 s</Button>
      </Stack>
      <div aria-busy={ skeleton } style={ { minHeight: 76 } }>
        { skeleton ? (
          <>
            <Text variant="caption" tone="muted" role="status">Loading the run…</Text>
            <Skeleton kind="title" width={ 70 } />
            <Skeleton width={ 96 } />
          </>
        ) : replaced ? <FadeIn>{ page }</FadeIn> : page }
      </div>
    </Stack>
  );
};
<Run />
```

```js respawn
import { Button, Skeleton, Stack, Text, spawn } from '@nurvus/ui/respawn';

// What loads.
const page = () => [
  Text({ variant: 'title', as: 'p', style: { margin: '0 0 4px' }, children: 'Storefront Sign, North Side' }),
  Text({ as: 'p', style: { margin: 0 }, children: 'Three photos asked for: the sign from across the street, each corner close up, the mounting.' }),
];
const skeleton = () => [
  Text({ variant: 'caption', tone: 'muted', role: 'status', children: 'Loading the run…' }),
  Skeleton({ kind: 'title', width: 70 }),
  Skeleton({ width: 96 }),
];
const area = spawn({ tag: 'div', 'aria-busy': false, style: { minHeight: 76 }, children: page() });

// The skeleton at once; once shown, at least 400 ms. What loads fades in over 300 ms (not with less motion).
let loads = 0;
let since = 0;
const load = (ms) => {
  const mine = ++loads;
  since = Date.now();
  area.setAttribute('aria-busy', 'true');
  area.replaceChildren(...skeleton());
  setTimeout(() => setTimeout(() => {
    if (mine !== loads) return;
    area.setAttribute('aria-busy', 'false');
    const box = spawn({ tag: 'div', children: page() });
    area.replaceChildren(box);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
  }, Math.max(0, 400 - (Date.now() - since))), ms);
};

document.getElementById('app').append(Stack({
  gap: 12,
  style: { maxWidth: 420 },
  children: [
    Stack({
      direction: 'row',
      gap: 8,
      wrap: true,
      children: [
        Button({ size: 'small', type: 'secondary', onClick: () => load(150), children: 'Load in 150 ms' }),
        Button({ size: 'small', type: 'secondary', onClick: () => load(1200), children: 'Load in 1.2 s' }),
      ],
    }),
    area,
  ],
}));
```
