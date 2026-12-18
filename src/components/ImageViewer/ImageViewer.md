Photos, full screen, to look at closely: a measurement on a tape, a wall's surface, a serial number. Made for reviewing site photos quickly (FieldRun, Spokane call, 10 Dec 2026: "fast review with zoom… lets support hot keys").

### Look Closely
Click the photo to zoom in where you clicked, then drag to move around; click again for the whole photo. A mouse wheel or a trackpad pinch zooms smoothly where the pointer is (`wheelScale`, d3-zoom's curve), and never zooms the page around it. − and + step through Image Slicer's 10%, 25%, 50%, Fit (100%), 200%, 400% and 800%, the wheel goes anywhere between, and Fit goes back; zoomed out, the photo sits in the middle. ← and → show the previous and next photo, each starting at Fit; with more than one, every photo sits small in a strip along the bottom, the one shown ringed in the accent, and a click on one goes to it (give each a `thumb`, a small copy, or the strip draws `src`). It is a modal dialog: Tab stays inside, Esc closes, and focus goes back to what opened it. It is controlled, like a Sheet: it shows `images[index]` and asks for another through `onIndexChange`.
```jsx
import React from 'react';
import { Button, ImageViewer } from '@nurvus/ui';

// Sample photos drawn here, so the example needs nothing from the network.
const photo = (label, hue) => `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200" viewBox="0 0 1600 1200">`
  + `<rect width="1600" height="1200" fill="hsl(${hue} 35% 42%)"/>`
  + `<rect x="420" y="360" width="760" height="300" rx="12" fill="hsl(${hue} 30% 88%)"/>`
  + `<text x="800" y="540" font-family="sans-serif" font-size="96" text-anchor="middle" fill="hsl(${hue} 40% 22%)">${label}</text>`
  + `<text x="800" y="1100" font-family="monospace" font-size="28" text-anchor="middle" fill="white">48 in × 30 in · tape in frame</text>`
  + `</svg>`,
)}`;
const PHOTOS = [
  { src: photo('Wall Sign', 215), alt: 'The sign wall, straight on', caption: 'Sign wall, straight on' },
  { src: photo('Width', 150), alt: 'The wall measured with a tape', caption: 'Width × height with tape' },
  { src: photo('J-Box', 25), alt: 'The electrical box behind the sign', caption: 'Electrical / J-box' },
];

const Review = () => {
  const [index, setIndex] = React.useState(null);
  return (
    <>
      <Button type="secondary" icon="image" onClick={ () => setIndex(0) }>Open the Photos</Button>
      <ImageViewer images={ PHOTOS } index={ index } onIndexChange={ setIndex } onClose={ () => setIndex(null) } label="Photos of Wall Sign" />
    </>
  );
};
<Review />
```

```js respawn
import { Button, ImageViewer } from '@nurvus/ui/respawn';

// Sample photos drawn here, so the example needs nothing from the network.
const photo = (label, hue) => `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200" viewBox="0 0 1600 1200">`
  + `<rect width="1600" height="1200" fill="hsl(${hue} 35% 42%)"/>`
  + `<rect x="420" y="360" width="760" height="300" rx="12" fill="hsl(${hue} 30% 88%)"/>`
  + `<text x="800" y="540" font-family="sans-serif" font-size="96" text-anchor="middle" fill="hsl(${hue} 40% 22%)">${label}</text>`
  + `<text x="800" y="1100" font-family="monospace" font-size="28" text-anchor="middle" fill="white">48 in × 30 in · tape in frame</text>`
  + `</svg>`,
)}`;
const PHOTOS = [
  { src: photo('Wall Sign', 215), alt: 'The sign wall, straight on', caption: 'Sign wall, straight on' },
  { src: photo('Width', 150), alt: 'The wall measured with a tape', caption: 'Width × height with tape' },
  { src: photo('J-Box', 25), alt: 'The electrical box behind the sign', caption: 'Electrical / J-box' },
];

// Closed (index null) it is an empty hidden element; update({ index }) opens it at a photo.
const viewer = ImageViewer({
  images: PHOTOS,
  index: null,
  onIndexChange: (index) => viewer.update({ index }),
  onClose: () => viewer.update({ index: null }),
  label: 'Photos of Wall Sign',
});

document.getElementById('app').append(
  Button({ type: 'secondary', icon: 'image', onClick: () => viewer.update({ index: 0 }), children: 'Open the Photos' }),
  viewer,
);
```

### Keys for Everything
Z zooms in where the pointer is; + and − zoom in and out; 0 goes back to Fit; ← → move between photos; Esc closes; ? shows the keys. Give it `actions` for commands of your own, each with a key: they sit in the bar, carry `aria-keyshortcuts`, and join the Keys panel.
```jsx
import React from 'react';
import { Button, ImageViewer, Text } from '@nurvus/ui';

const photo = (label, hue) => `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200"><rect width="1600" height="1200" fill="hsl(${hue} 35% 42%)"/>`
  + `<text x="800" y="620" font-family="sans-serif" font-size="96" text-anchor="middle" fill="white">${label}</text></svg>`,
)}`;
const PHOTOS = [
  { src: photo('Front', 215), alt: 'The building front', caption: 'Building front, wide' },
  { src: photo('Street', 280), alt: 'The street, as a driver sees it', caption: 'Street view' },
];

const WithActions = () => {
  const [index, setIndex] = React.useState(null);
  const [said, setSaid] = React.useState('Nothing yet.');
  return (
    <>
      <Button type="secondary" onClick={ () => setIndex(0) }>Open, Then Press ? or D</Button>
      <Text variant="caption" tone="muted">{ said }</Text>
      <ImageViewer
        images={ PHOTOS }
        index={ index }
        onIndexChange={ setIndex }
        onClose={ () => setIndex(null) }
        actions={ [
          { key: 'D', label: 'Download', icon: 'download', onAction: (i) => setSaid(`Download: ${PHOTOS[i].caption}`) },
          { key: 'S', label: 'On Customer Link', icon: 'link', onAction: (i) => setSaid(`Shared: ${PHOTOS[i].caption}`) },
        ] }
      />
    </>
  );
};
<WithActions />
```

```js respawn
import { Button, ImageViewer, Text } from '@nurvus/ui/respawn';

const photo = (label, hue) => `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200"><rect width="1600" height="1200" fill="hsl(${hue} 35% 42%)"/>`
  + `<text x="800" y="620" font-family="sans-serif" font-size="96" text-anchor="middle" fill="white">${label}</text></svg>`,
)}`;
const PHOTOS = [
  { src: photo('Front', 215), alt: 'The building front', caption: 'Building front, wide' },
  { src: photo('Street', 280), alt: 'The street, as a driver sees it', caption: 'Street view' },
];

// What the last action did, under the button.
const said = Text({ variant: 'caption', tone: 'muted', children: 'Nothing yet.' });
const viewer = ImageViewer({
  images: PHOTOS,
  index: null,
  onIndexChange: (index) => viewer.update({ index }),
  onClose: () => viewer.update({ index: null }),
  actions: [
    { key: 'D', label: 'Download', icon: 'download', onAction: (i) => said.update({ children: `Download: ${PHOTOS[i].caption}` }) },
    { key: 'S', label: 'On Customer Link', icon: 'link', onAction: (i) => said.update({ children: `Shared: ${PHOTOS[i].caption}` }) },
  ],
});

document.getElementById('app').append(
  Button({ type: 'secondary', onClick: () => viewer.update({ index: 0 }), children: 'Open, Then Press ? or D' }),
  said,
  viewer,
);
```

### Beside It, and All at Once
`aside` puts a panel at the right, beside the photo, about the one shown: its details, its tags. It is 20rem on a window of 60rem or more, and not drawn on a narrower one, so keep what it holds reachable from the page too. `grid` offers All Photos in the bar: every photo at once, as tiles; a click opens one, and Esc goes back to the photo (FieldRun, 11 Dec 2026: "up one level").
```jsx
import React from 'react';
import { Button, ImageViewer, Tag, Text, Title } from '@nurvus/ui';

const photo = (label, hue) => `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200"><rect width="1600" height="1200" fill="hsl(${hue} 35% 42%)"/>`
  + `<text x="800" y="620" font-family="sans-serif" font-size="96" text-anchor="middle" fill="white">${label}</text></svg>`,
)}`;
const PHOTOS = [
  { src: photo('Front', 215), alt: 'Building front, wide', caption: 'Building front, wide', tags: ['Before Install'] },
  { src: photo('Footing', 30), alt: 'Base and footing', caption: 'Base and footing', tags: ['Footing', 'Before Install'] },
  { src: photo('Power', 120), alt: 'Power and disconnect', caption: 'Power and disconnect', tags: ['Electrical'] },
  { src: photo('Street', 280), alt: 'Street view', caption: 'Street view', tags: [] },
];

const WithDetails = () => {
  const [index, setIndex] = React.useState(null);
  const shown = index === null ? null : PHOTOS[index];
  return (
    <>
      <Button type="secondary" icon="image" onClick={ () => setIndex(1) }>Open With Its Details</Button>
      <ImageViewer
        images={ PHOTOS }
        index={ index }
        onIndexChange={ setIndex }
        onClose={ () => setIndex(null) }
        label="Photos of Pylon Sign"
        grid
        aside={ shown && (
          <div style={ { display: 'grid', gap: 16 } }>
            <Title level={ 3 }>This Photo</Title>
            <Text>{ shown.caption }</Text>
            <div style={ { display: 'flex', flexWrap: 'wrap', gap: 8 } }>
              { shown.tags.length ? shown.tags.map((t) => <Tag key={ t }>{ t }</Tag>) : <Text tone="muted">No tags yet.</Text> }
            </div>
          </div>
        ) }
      />
    </>
  );
};
<WithDetails />
```

```js respawn
import { Button, ImageViewer, Tag, Text, Title, spawn } from '@nurvus/ui/respawn';

const photo = (label, hue) => `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200"><rect width="1600" height="1200" fill="hsl(${hue} 35% 42%)"/>`
  + `<text x="800" y="620" font-family="sans-serif" font-size="96" text-anchor="middle" fill="white">${label}</text></svg>`,
)}`;
const PHOTOS = [
  { src: photo('Front', 215), alt: 'Building front, wide', caption: 'Building front, wide', tags: ['Before Install'] },
  { src: photo('Footing', 30), alt: 'Base and footing', caption: 'Base and footing', tags: ['Footing', 'Before Install'] },
  { src: photo('Power', 120), alt: 'Power and disconnect', caption: 'Power and disconnect', tags: ['Electrical'] },
  { src: photo('Street', 280), alt: 'Street view', caption: 'Street view', tags: [] },
];

// The panel beside the photo, for the photo shown.
const aside = (index) => {
  const shown = index === null ? null : PHOTOS[index];
  return shown && spawn({
    tag: 'div',
    style: { display: 'grid', gap: 16 },
    children: [
      Title({ level: 3, children: 'This Photo' }),
      Text({ children: shown.caption }),
      spawn({
        tag: 'div',
        style: { display: 'flex', flexWrap: 'wrap', gap: 8 },
        children: shown.tags.length ? shown.tags.map((t) => Tag({ children: t })) : Text({ tone: 'muted', children: 'No tags yet.' }),
      }),
    ],
  });
};
const show = (index) => viewer.update({ index, aside: aside(index) });
const viewer = ImageViewer({
  images: PHOTOS,
  index: null,
  onIndexChange: show,
  onClose: () => show(null),
  label: 'Photos of Pylon Sign',
  grid: true,
  aside: aside(null),
});

document.getElementById('app').append(
  Button({ type: 'secondary', icon: 'image', onClick: () => show(1), children: 'Open With Its Details' }),
  viewer,
);
```

### When a Photo Can't Be Shown
A photo that can't be loaded (gone from the server, offline, a file the browser can't read) shows [ImageFallback](#/Components/ImageFallback) in its place, read as "*its alt*: not available", and the zoom is put away for it: there is nothing to look at closely. Its thumbnail in the strip, and its tile in All Photos, show the stand-in too. Closing the viewer forgets what failed, so the next time it opens it tries again. The second photo here points at an address that never answers (WordMe.sh, 17 Dec 2026).
```jsx
import React from 'react';
import { Button, ImageViewer } from '@nurvus/ui';

const photo = (label, hue) => `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200"><rect width="1600" height="1200" fill="hsl(${hue} 35% 42%)"/>`
  + `<text x="800" y="620" font-family="sans-serif" font-size="96" text-anchor="middle" fill="white">${label}</text></svg>`,
)}`;
const PHOTOS = [
  { src: photo('Front', 215), alt: 'The building front', caption: 'Building front, wide' },
  { src: 'https://example.invalid/street.jpg', alt: 'The street, as a driver sees it', caption: 'Street view' },
  { src: photo('Power', 120), alt: 'Power and disconnect', caption: 'Power and disconnect' },
];

const OneMissing = () => {
  const [index, setIndex] = React.useState(null);
  return (
    <>
      <Button type="secondary" icon="image" onClick={ () => setIndex(1) }>Open the One That Can't Load</Button>
      <ImageViewer images={ PHOTOS } index={ index } onIndexChange={ setIndex } onClose={ () => setIndex(null) } label="Photos of Pylon Sign" grid />
    </>
  );
};
<OneMissing />
```

```js respawn
import { Button, ImageViewer } from '@nurvus/ui/respawn';

const photo = (label, hue) => `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200"><rect width="1600" height="1200" fill="hsl(${hue} 35% 42%)"/>`
  + `<text x="800" y="620" font-family="sans-serif" font-size="96" text-anchor="middle" fill="white">${label}</text></svg>`,
)}`;
const PHOTOS = [
  { src: photo('Front', 215), alt: 'The building front', caption: 'Building front, wide' },
  { src: 'https://example.invalid/street.jpg', alt: 'The street, as a driver sees it', caption: 'Street view' },
  { src: photo('Power', 120), alt: 'Power and disconnect', caption: 'Power and disconnect' },
];

const viewer = ImageViewer({
  images: PHOTOS,
  index: null,
  onIndexChange: (index) => viewer.update({ index }),
  onClose: () => viewer.update({ index: null }),
  label: 'Photos of Pylon Sign',
  grid: true,
});

document.getElementById('app').append(
  Button({ type: 'secondary', icon: 'image', onClick: () => viewer.update({ index: 1 }), children: "Open the One That Can't Load" }),
  viewer,
);
```

On a phone, people pinch and double-tap instead; this component is for the web (FieldRun's phone app draws its own viewer to the same rules).
