### In Place of a Picture
When a picture can't be shown (gone from the server, offline, a file the browser can't read), put this where it would have been: diagonal stripes, a picture with a slash through it, and what happened in words. It fills the box the picture would have filled, so the page doesn't jump: give that box the picture's size, and its rounded corners are kept. Screen readers read it as an image named by its words.
```jsx
import { ImageFallback } from '@nurvus/ui';

<div style={ { width: 320, maxWidth: '100%', aspectRatio: '16 / 10', border: '1px solid var(--nv-border)', borderRadius: 12 } }>
  <ImageFallback />
</div>
```

### On Any Card or Tint
The stripes are the text color, faint, and the words and icon are the text color itself, so it reads the same on the page, on a card and on a tinted one, in every theme. (From WordMe.sh: its lightest grey was about 3.5:1 on a pink note, and even the normal grey only 4.23:1 over the stripes.)
```jsx
import { ImageFallback, Layout } from '@nurvus/ui';

<Layout display="flex" itemSpacing={ 12 } style={ { flexWrap: 'wrap' } }>
  { ['var(--nv-bg)', 'var(--nv-surface)', 'var(--nv-accent-soft)', 'color-mix(in srgb, var(--nv-danger) 14%, var(--nv-surface))'].map((tint) => (
    <div key={ tint } style={ { width: 160, height: 120, borderRadius: 12, border: '1px solid var(--nv-border)', background: tint } }>
      <ImageFallback />
    </div>
  )) }
</Layout>
```

### Sizes, and the Icon Alone
Small (an icon 16, words 12) for a card's corner, medium (20 and 14, the default), large (32 and 16) for a picture shown big. In a thumbnail too small for words, `iconOnly` keeps the icon; screen readers still read the words. Say more in `label` where you know more.
```jsx
import { ImageFallback, Layout } from '@nurvus/ui';

<Layout display="flex" alignItems="flex-start" itemSpacing={ 16 } style={ { flexWrap: 'wrap' } }>
  <Layout display="flex" itemSpacing={ 8 }>
    { [1, 2, 3].map((n) => (
      <div key={ n } style={ { width: 64, height: 64, borderRadius: 8, border: '1px solid var(--nv-border)' } }>
        <ImageFallback size="small" iconOnly label={ `Photo ${n} not available` } />
      </div>
    )) }
  </Layout>
  <div style={ { width: 160, height: 120, borderRadius: 12, border: '1px solid var(--nv-border)' } }>
    <ImageFallback size="small" />
  </div>
  <div style={ { width: 320, maxWidth: '100%', height: 200, borderRadius: 12, border: '1px solid var(--nv-border)' } }>
    <ImageFallback size="large" label="Image not available (offline?)" />
  </div>
</Layout>
```

### A Video Without Its Frame
A video shows its first frame with a play mark. Where that frame can't be drawn (the file is missing, or the browser can't open its format), it takes the same stripes with `icon="play"` and its own words, so a wall of photos and videos reads as one kind of stand-in, and a video is never mistaken for a photo. John, 20 Dec 2026, of FieldRun's dark Video tiles: "if so they should maintain a similar appearance to the no photo icons".
```jsx
import { ImageFallback, Layout } from '@nurvus/ui';

<Layout display="flex" itemSpacing={ 8 }>
  { [['image-off', 'Photo not available'], ['image-off', 'Photo not available'], ['play', 'Video'], ['play', 'Video']].map(([icon, label], n) => (
    <div key={ n } style={ { width: 96, height: 96, borderRadius: 8, overflow: 'hidden', border: '1px solid var(--nv-border)' } }>
      <ImageFallback size="small" icon={ icon } label={ label } />
    </div>
  )) }
</Layout>
```

### When a Picture Fails to Load
Swap the picture for its stand-in when the browser says it can't load it (`onError`). This one points at an address that never answers.
```jsx
import React from 'react';
import { ImageFallback } from '@nurvus/ui';

const Photo = ({ src, alt }) => {
  const [failed, setFailed] = React.useState(false);
  return (
    <div style={ { width: 240, height: 160, overflow: 'hidden', borderRadius: 12, border: '1px solid var(--nv-border)' } }>
      { failed
        ? <ImageFallback label={ `${alt}: not available` } />
        : <img src={ src } alt={ alt } onError={ () => setFailed(true) } style={ { width: '100%', height: '100%', objectFit: 'cover' } } /> }
    </div>
  );
};

<Photo src="https://example.invalid/front-door.jpg" alt="The front door" />
```

```js respawn
import { ImageFallback, spawn } from '@nurvus/ui/respawn';

// A photo that can't be loaded gives way to ImageFallback, in its place.
function Photo({ src, alt }) {
  const box = spawn({
    tag: 'div',
    style: { width: 240, height: 160, overflow: 'hidden', borderRadius: 12, border: '1px solid var(--nv-border)' },
    children: spawn({
      tag: 'img',
      src,
      alt,
      onError: () => box.replaceChildren(ImageFallback({ label: `${alt}: not available` })),
      style: { width: '100%', height: '100%', objectFit: 'cover' },
    }),
  });
  return box;
}

document.getElementById('app').append(Photo({ src: 'https://example.invalid/front-door.jpg', alt: 'The front door' }));
```
