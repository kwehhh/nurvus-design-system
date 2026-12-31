Photos, full screen, to look at closely: a measurement on a tape, a wall's surface, a serial number. Made for reviewing site photos quickly.

### Look Closely
Click the photo to zoom in where you clicked, then drag to move around; click again for the whole photo. A click goes between two sizes that have names: from **Fit** to **100%**, the photo's own pixels, where you clicked, and from 100% or closer back to Fit, as a photo app's Actual Size. That is `clickZoom="actual"`, the default, so a click lands on the same percent in every app. `clickZoom="double"` goes to twice Fit instead, whatever percent that comes to (a photo that fits at 27% lands on 54%), and a second click goes back. A photo smaller than the window (it fits at 100% or more) has no bigger real size to zoom in to, so there a click doubles either way. Image Slicer's own canvas has no click zoom (a click there draws a slice); Cmd/Ctrl + 0 takes it to 100%. A mouse wheel or a trackpad pinch zooms smoothly where the pointer is (`wheelScale`, d3-zoom's curve), and never zooms the page around it. The percent is of the photo's own size, as in Image Slicer: **100% is its real pixels**, one of them to one of the screen's, and **Fit** is the whole photo in the window, whatever percent that is (a 4000 px photo on a laptop fits at about 30%; a small one may fit at 250%). Fit is where each photo opens, its button and 0 go back to it, and it is never 100% unless the photo happens to fit at its own size. − and + step through Image Slicer's 10%, 25%, 50%, 100%, 200%, 400% and 800% (from Fit at 31%, + goes to 50%), the wheel goes anywhere between, and Fit goes back; zoomed out, the photo sits in the middle, and a photo narrower than the window (a tall page) stays across its middle as it zooms in, until it is wider than the window, so a zoom with the pointer beside it never pushes it off. It zooms from 10% to 800% of the photo's own size, Image Slicer's limits, so a photo of any size can be seen at its real pixels and 8 times closer; a photo whose Fit is beyond them (a 20,000 px panorama fits under 10%, a 32 px icon over 800%) has the range widened to its Fit, so Fit is always in reach. The zoom reads whole percents (one decimal under 10%, where a whole number would hide a step), in digits of one width, so the readout holds its widest value and is never cut short. The zoom between − and + is a field, as in Image Slicer: click it (or Tab to it) and its number is selected, so a percent typed replaces it; Enter, Tab or a click away sets it (100 is the real size, about the photo's middle), and Esc leaves it as it was. A slider beside them zooms too: each step is a tenth of a doubling (about 7%), so 100% sits near its middle, not crowded at one end; on a phone the bar has no room for it, and a pinch zooms there. Until a photo has loaded (or for one with no size of its own, an SVG without width and height) the percent is of Fit. ← and → show the previous and next photo, each starting at Fit; with more than one, every photo sits small in a strip along the bottom, the one shown lined in the text color, and a click on one goes to it (give each a `thumb`, a small copy, or the strip draws `src`). It is a modal dialog: Tab stays inside, Esc closes, and focus goes back to what opened it. It is controlled, like a Sheet: it shows `images[index]` and asks for another through `onIndexChange`.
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

### Opens from the Picture Pressed
Give it the picture on the page that opens it (`openFrom`) and the viewer fades in while that picture grows from where it was pressed to its place in the viewer; closing, it goes back there while the viewer fades. People see where the photo came from and where it went, which a viewer that is simply there, then gone, does not say. `openFrom` is the element pressed (an `<img>`, or what holds it), its place on the screen (`{ left, top, width, height }`), or a function of the photo's index returning either: the viewer may close on another photo than it opened on, and then it goes back to that one's picture. In 0.3s, and 0.2s to close, on Modal's curve ([Motion](#/Foundations/Motion)). With no picture on the page to go back to (scrolled away, taken off), or when the device asks for less motion, it is a fade alone. Not set, the viewer opens and closes at once.
```jsx
import React from 'react';
import { ImageViewer } from '@nurvus/ui';

// Sample photos drawn here, so the example needs nothing from the network.
const photo = (label, hue) => `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200" viewBox="0 0 1600 1200">`
  + `<rect width="1600" height="1200" fill="hsl(${hue} 35% 42%)"/>`
  + `<rect x="420" y="360" width="760" height="300" rx="12" fill="hsl(${hue} 30% 88%)"/>`
  + `<text x="800" y="540" font-family="sans-serif" font-size="96" text-anchor="middle" fill="hsl(${hue} 40% 22%)">${label}</text>`
  + `</svg>`,
)}`;
const PHOTOS = [
  { src: photo('Wall Sign', 215), alt: 'The sign wall, straight on' },
  { src: photo('Width', 150), alt: 'The wall measured with a tape' },
  { src: photo('J-Box', 25), alt: 'The electrical box behind the sign' },
];
const thumb = { display: 'block', width: 128, height: 96, objectFit: 'cover', borderRadius: 12 };
const press = { padding: 0, border: 0, background: 'none', borderRadius: 12, cursor: 'zoom-in', font: 'inherit' };

const Gallery = () => {
  const [index, setIndex] = React.useState(null);
  const pictures = React.useRef([]);
  return (
    <>
      <div style={ { display: 'flex', flexWrap: 'wrap', gap: 16 } }>
        { PHOTOS.map((each, i) => (
          <button key={ each.alt } type="button" style={ press } aria-label={ `Open: ${each.alt}` } onClick={ () => setIndex(i) }>
            <img ref={ (el) => { pictures.current[i] = el; } } src={ each.src } alt="" style={ thumb } />
          </button>
        )) }
      </div>
      <ImageViewer
        images={ PHOTOS }
        index={ index }
        onIndexChange={ setIndex }
        onClose={ () => setIndex(null) }
        label="Photos of Wall Sign"
        openFrom={ (i) => pictures.current[i] }
      />
    </>
  );
};
<Gallery />
```

```js respawn
import { ImageViewer } from '@nurvus/ui/respawn';

// Sample photos drawn here, so the example needs nothing from the network.
const photo = (label, hue) => `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200" viewBox="0 0 1600 1200">`
  + `<rect width="1600" height="1200" fill="hsl(${hue} 35% 42%)"/>`
  + `<rect x="420" y="360" width="760" height="300" rx="12" fill="hsl(${hue} 30% 88%)"/>`
  + `<text x="800" y="540" font-family="sans-serif" font-size="96" text-anchor="middle" fill="hsl(${hue} 40% 22%)">${label}</text>`
  + `</svg>`,
)}`;
const PHOTOS = [
  { src: photo('Wall Sign', 215), alt: 'The sign wall, straight on' },
  { src: photo('Width', 150), alt: 'The wall measured with a tape' },
  { src: photo('J-Box', 25), alt: 'The electrical box behind the sign' },
];

// The pictures on the page: each opens the viewer at its photo, and the viewer goes back to the one it closes on.
const pictures = PHOTOS.map((each, i) => {
  const img = document.createElement('img');
  img.src = each.src;
  img.alt = '';
  Object.assign(img.style, { display: 'block', width: '128px', height: '96px', objectFit: 'cover', borderRadius: '12px' });
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', `Open: ${each.alt}`);
  Object.assign(button.style, { padding: '0', border: '0', background: 'none', borderRadius: '12px', cursor: 'zoom-in', font: 'inherit' });
  button.append(img);
  button.addEventListener('click', () => viewer.update({ index: i }));
  return { button, img };
});
const row = document.createElement('div');
Object.assign(row.style, { display: 'flex', flexWrap: 'wrap', gap: '16px' });
row.append(...pictures.map((p) => p.button));

const viewer = ImageViewer({
  images: PHOTOS,
  index: null,
  onIndexChange: (index) => viewer.update({ index }),
  onClose: () => viewer.update({ index: null }),
  label: 'Photos of Wall Sign',
  openFrom: (i) => pictures[i].img,
});

document.getElementById('app').append(row, viewer);
```

### Keys for Everything
Z zooms in where the pointer is; + and − zoom in and out; 0 goes back to Fit; ← → move between photos; Esc closes; ? shows the keys. Give it `actions` for commands of your own, each with a key: they sit in the bar, carry `aria-keyshortcuts`, and join the Keys panel. `title` puts a name at the start of the bar, before the count, for a viewer that is the whole page (Image Diff), and `subtitle` a muted line under it saying what the page is for (hidden under 40rem). Keys of yours that are not buttons (Image Diff's 1 to 4 for its modes) go in `keys`, `[{ keys: ['1'], does: 'Slide' }]`: the Keys panel lists them after the viewer's own, and your page handles them, as FieldRun's photo viewer does. A key typed into a field, a list or a slider anywhere in the viewer (the aside's notes, say) is the field's: a 0 goes into it, ← → move in it, and only Tab and Esc are the viewer's. A button or a link still pages and zooms. In the zoom field Enter sets what was typed and Esc leaves the zoom as it was, each handing focus back to the viewer, so a second Esc closes it; on the zoom slider ← → zoom out and in, Home and End go to 10% and 800%.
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
`aside` puts a panel at the right, beside the photo, about the one shown: its details, its tags, a note. A key typed into its note is the note's: a 0, + or ← → stays in the field. It is 20rem on a window of 60rem or more, and not drawn on a narrower one, so keep what it holds reachable from the page too. `grid` offers All Photos in the bar: every photo at once, as tiles; a click opens one, and Esc goes back to the photo. A tile's marks each mean one thing. The photo that was shown carries a line in the text color and the word **Current**: it says where you are, and nothing is selected here. The accent ring, set off from the picture, is keyboard focus alone. Under the pointer a tile's edge goes strong and its picture lightens, and more while pressed. The tiles sit 16 in from the sides, as the bar over them does, 16 apart across and 24 between rows, each name 8 under its picture; on a phone they are two across. **Which one you are on.** In the strip, and in All Photos, the current picture has a ring in the accent, 2 wide, outside a 2 gap of the ground's color, and the strip's other pictures are drawn at 60% until you point at one or reach it with the keyboard. The ring is read against the gap, never against the picture, so it shows on a white screenshot as on a dark photo: an edge drawn on the picture itself is lost against a picture of its own color. Keyboard focus is a ring in the text color further out, so the current one can show both, and nothing moves when the current one changes.
```jsx
import React from 'react';
import { Button, ImageViewer, Tag, Text, TextField, Title } from '@nurvus/ui';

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
            <TextField key={ index } label="Note" placeholder="A 0, + or ← → stays in here" />
          </div>
        ) }
      />
    </>
  );
};
<WithDetails />
```

```js respawn
import { Button, ImageViewer, Tag, Text, TextField, Title, spawn } from '@nurvus/ui/respawn';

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
      TextField({ label: 'Note', placeholder: 'A 0, + or ← → stays in here' }),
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
A photo that can't be loaded (gone from the server, offline, a file the browser can't read) shows [ImageFallback](#/Components/ImageFallback) in its place, read as "*its alt*: not available", and the zoom is put away for it: there is nothing to look at closely. Its thumbnail in the strip, and its tile in All Photos, show the stand-in too. Closing the viewer forgets what failed, so the next time it opens it tries again. The second photo here points at an address that never answers.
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

### Two Images, One Zoom
Layers over the photo zoom and move with it: put them in as children. They are drawn in the photo's own pixels, in a box as big as it, so an `<img>` (or a `<canvas>` marking the changes, or an `<svg>`) of the same size lies on it exactly, at every zoom. Here the after picture lies on the before: Split clips it from the divider to its end (`clip-path: inset(0 0 0 50%)`), Fade shows it through. `controls` puts your own controls in a row of the bar, on every width: a [SegmentedControl](#/Components/SegmentedControl) for Split or Fade and a [Slider](#/Components/Slider) for each. Keys pressed in them are theirs (← → move the Slider); only Tab and Esc are the viewer's there. The divider's line keeps 2 screen px at any zoom: `--nurvus-image-viewer-scale` is how many screen px one of the photo's px is now, so its width is `calc(2px / var(--nurvus-image-viewer-scale))`. Layers let every press through: a click still zooms, a drag still moves. Made for Image Diff.
```jsx
import React from 'react';
import { Button, ImageViewer, SegmentedControl, Slider } from '@nurvus/ui';

// Two pictures of one sign, a little different, drawn here so the example needs nothing from the network.
const sign = (words, board) => `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000">`
  + `<rect width="1600" height="1000" fill="hsl(215 35% 42%)"/>`
  + `<rect x="400" y="300" width="800" height="320" rx="16" fill="${board}"/>`
  + `<text x="800" y="500" font-family="sans-serif" font-size="110" text-anchor="middle" fill="hsl(215 40% 22%)">${words}</text>`
  + `<text x="800" y="900" font-family="monospace" font-size="28" text-anchor="middle" fill="white">48 in × 30 in</text>`
  + `</svg>`,
)}`;
const PHOTOS = [{ src: sign('Open', 'hsl(215 30% 88%)'), alt: 'The sign before: Open', caption: 'Before and after' }];
const AFTER = sign('Open Late', 'hsl(45 80% 82%)');
const MODES = [{ value: 'split', label: 'Split' }, { value: 'fade', label: 'Fade' }];
const percent = (v) => `${v}%`;
// The divider: 2 screen px at any zoom, on a 1px edge of the page's colour so it reads on any picture.
const line = (at) => ({
  position: 'absolute', top: 0, bottom: 0, left: `${at}%`, width: 'calc(2px / var(--nurvus-image-viewer-scale))', transform: 'translateX(-50%)',
  background: 'var(--nv-accent)', boxShadow: '0 0 0 calc(1px / var(--nurvus-image-viewer-scale)) var(--nv-bg)',
});

const Compare = () => {
  const [index, setIndex] = React.useState(null);
  const [mode, setMode] = React.useState('split');
  const [split, setSplit] = React.useState(50);
  const [fade, setFade] = React.useState(50);
  return (
    <>
      <Button type="secondary" icon="image" onClick={ () => setIndex(0) }>Compare Before and After</Button>
      <ImageViewer
        images={ PHOTOS }
        index={ index }
        onClose={ () => setIndex(null) }
        label="Before and after"
        controls={ (
          <>
            <SegmentedControl size="small" label="Compare by" value={ mode } onChange={ setMode } options={ MODES } />
            { mode === 'split'
              ? <Slider key="split" label="Divider" value={ split } onChange={ (v) => setSplit(v) } showValue format={ percent } style={ { flex: '1 1 12rem', maxWidth: 320 } } />
              : <Slider key="fade" label="Fade" value={ fade } onChange={ (v) => setFade(v) } showValue format={ percent } style={ { flex: '1 1 12rem', maxWidth: 320 } } /> }
          </>
        ) }
      >
        <img src={ AFTER } alt="The sign after: Open Late" style={ mode === 'split' ? { clipPath: `inset(0 0 0 ${split}%)` } : { opacity: fade / 100 } } />
        { mode === 'split' ? <div aria-hidden="true" style={ line(split) } /> : null }
      </ImageViewer>
    </>
  );
};
<Compare />
```

```js respawn
import { Button, ImageViewer, SegmentedControl, Slider, spawn } from '@nurvus/ui/respawn';

// Two pictures of one sign, a little different, drawn here so the example needs nothing from the network.
const sign = (words, board) => `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000">`
  + `<rect width="1600" height="1000" fill="hsl(215 35% 42%)"/>`
  + `<rect x="400" y="300" width="800" height="320" rx="16" fill="${board}"/>`
  + `<text x="800" y="500" font-family="sans-serif" font-size="110" text-anchor="middle" fill="hsl(215 40% 22%)">${words}</text>`
  + `<text x="800" y="900" font-family="monospace" font-size="28" text-anchor="middle" fill="white">48 in × 30 in</text>`
  + `</svg>`,
)}`;
const PHOTOS = [{ src: sign('Open', 'hsl(215 30% 88%)'), alt: 'The sign before: Open', caption: 'Before and after' }];
const AFTER = sign('Open Late', 'hsl(45 80% 82%)');
const MODES = [{ value: 'split', label: 'Split' }, { value: 'fade', label: 'Fade' }];
const percent = (v) => `${v}%`;
let mode = 'split';
let split = 50;
let fade = 50;

// The layers and the Sliders are made once and changed in place as they move: update() would rebuild the viewer, at Fit.
const after = spawn({ tag: 'img', src: AFTER, alt: 'The sign after: Open Late', style: { clipPath: 'inset(0 0 0 50%)' } });
const line = spawn({
  'aria-hidden': 'true',
  style: {
    position: 'absolute', top: 0, bottom: 0, left: '50%', width: 'calc(2px / var(--nurvus-image-viewer-scale))', transform: 'translateX(-50%)',
    background: 'var(--nv-accent)', boxShadow: '0 0 0 calc(1px / var(--nurvus-image-viewer-scale)) var(--nv-bg)',
  },
});
const draw = () => {
  after.style.clipPath = mode === 'split' ? `inset(0 0 0 ${split}%)` : '';
  after.style.opacity = mode === 'split' ? '' : String(fade / 100);
  line.style.left = `${split}%`;
  line.hidden = mode !== 'split';
  divider.hidden = mode !== 'split';
  fader.hidden = mode === 'split';
};
const size = { flex: '1 1 12rem', maxWidth: 320 };
const divider = Slider({ label: 'Divider', value: split, showValue: true, format: percent, style: size, onChange: (v) => { split = v; draw(); } });
const fader = Slider({ label: 'Fade', value: fade, showValue: true, format: percent, style: size, onChange: (v) => { fade = v; draw(); } });
fader.hidden = true;
// Made on each open, so it shows the choice last made.
const modes = () => SegmentedControl({ size: 'small', label: 'Compare by', value: mode, options: MODES, onChange: (v) => { mode = v; draw(); } });

const viewer = ImageViewer({
  images: PHOTOS,
  index: null,
  onClose: () => viewer.update({ index: null }),
  label: 'Before and after',
  children: [after, line],
});

document.getElementById('app').append(
  Button({ type: 'secondary', icon: 'image', onClick: () => viewer.update({ index: 0, controls: [modes(), divider, fader] }), children: 'Compare Before and After' }),
  viewer,
);
```

### Keep the Zoom from Photo to Photo
By itself each photo starts at Fit: photos of different things are looked at whole first. `keepZoom` is for pictures that are compared, two versions of one page flipped between: the next photo opens at the same percent of its own size, and at the very same place where the two have the same pixel size, so the part being compared stays under the eye. A photo of another size has no same place, and opens at that percent from its middle. Fit stays Fit. The percent, the slider, the minimap and `onViewChange` all say the new photo's view. Open it, zoom to 100% at the bottom right, and press →.
```jsx
import React from 'react';
import { Button, ImageViewer } from '@nurvus/ui';

// Two versions of one picture, the same size, and a third of another size; drawn here, so nothing comes from the network.
const version = (label, hue, w, h) => `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`
  + `<rect width="${w}" height="${h}" fill="hsl(${hue} 35% 42%)"/>`
  + `<rect x="${w - 520}" y="${h - 320}" width="440" height="240" rx="12" fill="hsl(${hue} 30% 88%)"/>`
  + `<text x="${w - 300}" y="${h - 180}" font-family="sans-serif" font-size="72" text-anchor="middle" fill="hsl(${hue} 40% 22%)">${label}</text>`
  + `</svg>`,
)}`;
const VERSIONS = [
  { src: version('Before', 215, 1600, 1200), alt: 'The page before the change', caption: 'Before' },
  { src: version('After', 150, 1600, 1200), alt: 'The page after the change', caption: 'After' },
  { src: version('Tall', 25, 900, 1800), alt: 'A taller picture', caption: 'Another size' },
];

const Compare = () => {
  const [index, setIndex] = React.useState(null);
  return (
    <>
      <Button type="secondary" icon="image" onClick={ () => setIndex(0) }>Open Before and After</Button>
      <ImageViewer keepZoom images={ VERSIONS } index={ index } onIndexChange={ setIndex } onClose={ () => setIndex(null) } label="Before and after" />
    </>
  );
};
<Compare />
```

```js respawn
import { Button, ImageViewer } from '@nurvus/ui/respawn';

// Two versions of one picture, the same size, and a third of another size; drawn here, so nothing comes from the network.
const version = (label, hue, w, h) => `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`
  + `<rect width="${w}" height="${h}" fill="hsl(${hue} 35% 42%)"/>`
  + `<rect x="${w - 520}" y="${h - 320}" width="440" height="240" rx="12" fill="hsl(${hue} 30% 88%)"/>`
  + `<text x="${w - 300}" y="${h - 180}" font-family="sans-serif" font-size="72" text-anchor="middle" fill="hsl(${hue} 40% 22%)">${label}</text>`
  + `</svg>`,
)}`;
const VERSIONS = [
  { src: version('Before', 215, 1600, 1200), alt: 'The page before the change', caption: 'Before' },
  { src: version('After', 150, 1600, 1200), alt: 'The page after the change', caption: 'After' },
  { src: version('Tall', 25, 900, 1800), alt: 'A taller picture', caption: 'Another size' },
];

// keepZoom: the zoom is kept from one update({ index }) to the next.
const viewer = ImageViewer({
  keepZoom: true,
  images: VERSIONS,
  index: null,
  onIndexChange: (index) => viewer.update({ index }),
  onClose: () => viewer.update({ index: null }),
  label: 'Before and after',
});

document.getElementById('app').append(
  Button({ type: 'secondary', icon: 'image', onClick: () => viewer.update({ index: 0 }), children: 'Open Before and After' }),
  viewer,
);
```

### A Long Page, and Its Minimap
A whole web page caught in one picture is many screens tall. Zoomed in on it, a **minimap** sits over a corner of the stage: the whole photo, small, with a box round the part in view. Press anywhere on it to go there, drag the box to move what you see, and with focus on it (Tab) the arrow keys move a tenth of the window, Page Up and Page Down nine tenths, Home and End to the top and the bottom; it says where that is ("40% to 46% down, 0% to 100% across"), and +, − and 0 still zoom. Outside the box the photo sits under the stage's colour at half, so the part in view stands out. It is for the pointer and the keys alike: until now the keys could zoom a photo but not move it. `minimap` is when it shows: `'auto'` (the default) while the photo doesn't fit the window, and not at Fit; `'on'` at Fit too; `'off'` never. `minimapPlacement` is its corner, `'bottom-right'` (the default) or `'top-right'`, 16 in from the edges as the arrows are, and never over the previous / next arrow: it is only as tall as the room between its corner and the arrow. `minimapSize` is how big it may be, the whole photo fitted in `'small'`'s 128 × 192 (the default) or `'medium'`'s 192 × 288; a frame narrower than 24 is widened to 24, the photo in its middle, so a page 25 times taller than wide still has something to press. It draws the photo itself (`src`), from its lighter copy when it has one, so with layers over the photo it shows the photo under them; its box moves in a layer of its own, so the picture under it isn't drawn again (drawn from the full picture, a drag on Image Diff's iPhone page came at half the frame rate). Its sizes are in ImageViewer's `metrics.json` (`@nurvus/ui/metrics/image-viewer.json`) and its rules, which have no DOM in them, in `src/imageViewer.ts`: React Native has no ImageViewer yet, and one would copy both. Made for Image Diff's whole pages, 2880 × 11334 and 1179 × 30411.

Huge pictures move smoothly and don't flicker. A step eases in 0.15s, CSS's ease-out, as − and + always did: a click, − and +, a key, Fit, the field. The wheel, a pinch, the zoom slider and the minimap ease the same way: they give a new place every frame, and each starts the ease again from where the photo is drawn, a 60th of a second in, so the photo keeps up with a fast wheel and comes to rest within 0.15s of the last. A drag follows the pointer at once, and with less motion asked for (prefers-reduced-motion) nothing eases. The viewer draws each ease itself, a frame at a time (`EASE_MS`, `GLIDE_START` and `easeView` in `src/imageViewer.ts`): a CSS transition restarted for every wheel step left Image Diff's 1179 × 30411 page blank or half drawn for a frame.

A picture over 16 million px gets a **lighter copy** (`lightCopy`, `'auto'` by default): the viewer makes it itself, in the browser, once, with 8 million px at most, and draws it while the photo zooms and wherever it is as sharp as the screen (zoomed out, at Fit); still and zoomed in closer, the picture itself is drawn again, so what you look at closely is always the real thing. A picture of 2880 × 10518 px is 121 MB once opened, and Image Diff shows two at once: too much for the memory Chrome keeps opened pictures in, so each time one was drawn at a new size Chrome opened the PNG again (85 to 117 ms), and the frame waited: a zoom stuttered as it began, and the iPhone page (1179 × 28980) zoomed at about 10 frames a second. The copy is the same picture with fewer px (half each way, for those pages), a lossless PNG: zoomed out it looks the same, as the screen shrinks the picture anyway; zoomed in close it is softer, and there the picture itself takes over. It is made in a worker (fetched again from the browser's cache, opened at its size, saved), in 0.3 to 0.6 s, while the page's frames come on time; in Firefox the page opens the picture and hands it to the worker, as Firefox's worker held the page up 0.2 s opening it itself (the copy is the same to the last px); a browser with no worker makes it on the page. Zoomed in, the picture itself takes over from its copy only once the browser has opened it out of the way (`decode()`, 0.1 to 0.2 s, the copy drawn meanwhile), in Safari only: Safari's engine opened it on the page's own thread as it took over, and the zoom waited 0.1 to 0.17 s. A picture another site serves without CORS can't be read, so it has none and is drawn as before. Of the layers, the copy holds a copy of their pictures (`<img>`, each from its own lighter copy), kept in step as they change (a divider's clip-path); the rest (a line, a canvas) stays over it. `'off'` draws the picture itself, always. The rules (`LIGHT_OVER`, `LIGHT_MOST`, `lightSize`, `lightShows`) have no DOM in them, in `src/imageViewer.ts`, for a React Native viewer to keep. Before it, two tries drew a copy of the full picture ahead: they took the flicker away but not the wait. React and Respawn do the same.
```jsx
import React from 'react';
import { Button, ImageViewer } from '@nurvus/ui';

// A long page, 1200 × 12000, drawn here so the example needs nothing from the network: twelve sections to find.
const SECTIONS = ['Hero', 'About', 'Numbers', 'Skills', 'Career', 'Projects', 'Writing', 'Talks', 'Press', 'Contact', 'Privacy', 'Footer'];
const section = (name, i) => {
  const hue = (i * 30) % 360;
  const lines = [0, 1, 2, 3].map((n) => `<rect x="140" y="${330 + n * 120}" width="${880 - n * 160}" height="40" rx="8" fill="hsl(${hue} 25% 62%)"/>`).join('');
  return `<g transform="translate(0 ${i * 1000})"><rect x="80" y="80" width="1040" height="840" rx="24" fill="hsl(${hue} 30% 26%)"/>`
    + `<text x="140" y="230" font-family="sans-serif" font-size="80" fill="white">${i + 1} · ${name}</text>${lines}</g>`;
};
const page = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="12000" viewBox="0 0 1200 12000">`
  + `<rect width="1200" height="12000" fill="hsl(230 25% 14%)"/>${SECTIONS.map(section).join('')}</svg>`,
)}`;
const PAGES = [{ src: page, alt: 'A long page of twelve sections', caption: 'Whole page, 1200 × 12000' }];

const LongPage = () => {
  const [index, setIndex] = React.useState(null);
  return (
    <>
      <Button type="secondary" icon="image" onClick={ () => setIndex(0) }>Open the Long Page</Button>
      <ImageViewer images={ PAGES } index={ index } onClose={ () => setIndex(null) } label="A long page" clickZoom="actual" />
    </>
  );
};
<LongPage />
```

```js respawn
import { Button, ImageViewer } from '@nurvus/ui/respawn';

// A long page, 1200 × 12000, drawn here so the example needs nothing from the network: twelve sections to find.
const SECTIONS = ['Hero', 'About', 'Numbers', 'Skills', 'Career', 'Projects', 'Writing', 'Talks', 'Press', 'Contact', 'Privacy', 'Footer'];
const section = (name, i) => {
  const hue = (i * 30) % 360;
  const lines = [0, 1, 2, 3].map((n) => `<rect x="140" y="${330 + n * 120}" width="${880 - n * 160}" height="40" rx="8" fill="hsl(${hue} 25% 62%)"/>`).join('');
  return `<g transform="translate(0 ${i * 1000})"><rect x="80" y="80" width="1040" height="840" rx="24" fill="hsl(${hue} 30% 26%)"/>`
    + `<text x="140" y="230" font-family="sans-serif" font-size="80" fill="white">${i + 1} · ${name}</text>${lines}</g>`;
};
const page = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="12000" viewBox="0 0 1200 12000">`
  + `<rect width="1200" height="12000" fill="hsl(230 25% 14%)"/>${SECTIONS.map(section).join('')}</svg>`,
)}`;
const PAGES = [{ src: page, alt: 'A long page of twelve sections', caption: 'Whole page, 1200 × 12000' }];

const viewer = ImageViewer({
  images: PAGES,
  index: null,
  onClose: () => viewer.update({ index: null }),
  label: 'A long page',
  clickZoom: 'actual',
});

document.getElementById('app').append(
  Button({ type: 'secondary', icon: 'image', onClick: () => viewer.update({ index: 0 }), children: 'Open the Long Page' }),
  viewer,
);
```

### Rulers and Guides
`rulers` offers a Rulers button in the bar (and the R key). Showing, a ruler runs along the top and the left of the photo, numbered in the photo's own pixels at any zoom. Drag down out of the top ruler for a guide across the photo, or right out of the left one for a guide down it. Drag a guide to move it, and back into its ruler to take it away. Each guide says where it is, and between two neighbours the ruler says how far apart they are. Use it to see what lines up: here the third card sits 6 lower than the other two, and a guide at 200 shows it. By keys: Enter on a ruler drops a guide in the middle of what is in view; on a guide the arrows move it by 1 (with Shift, by 10) and Delete takes it away. Keep the guides yourself with `guides` and `onGuidesChange` to save them or to share them between two viewers; `rulersShown` and `onRulersShownChange` do the same for the button.
```jsx
import React from 'react';
import { Button, ImageViewer } from '@nurvus/ui';

// A page drawn here (nothing from the network): three cards that should share a top edge; the third sits 6 lower.
const page = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='1600' height='1000' viewBox='0 0 1600 1000'>`
  + `<rect width='1600' height='1000' fill='#f3f4f7'/><rect width='1600' height='96' fill='#27314a'/>`
  + `<rect x='120' y='200' width='400' height='280' rx='16' fill='#fff' stroke='#c9cedb'/>`
  + `<rect x='600' y='200' width='400' height='280' rx='16' fill='#fff' stroke='#c9cedb'/>`
  + `<rect x='1080' y='206' width='400' height='280' rx='16' fill='#fff' stroke='#c9cedb'/>`
  + `<rect x='120' y='560' width='1360' height='320' rx='16' fill='#fff' stroke='#c9cedb'/>`
  + `</svg>`,
)}`;
const PAGES = [{ src: page, alt: 'A page with three cards in a row and one wide card under them', caption: 'Layout' }];

const Measure = () => {
  const [index, setIndex] = React.useState(null);
  const [shown, setShown] = React.useState(true);
  const [guides, setGuides] = React.useState({ x: [120], y: [200] });
  return (
    <>
      <Button type="secondary" icon="image" onClick={ () => setIndex(0) }>Open with Rulers</Button>
      <ImageViewer
        rulers
        rulersShown={ shown }
        onRulersShownChange={ setShown }
        guides={ guides }
        onGuidesChange={ setGuides }
        images={ PAGES }
        index={ index }
        onIndexChange={ setIndex }
        onClose={ () => setIndex(null) }
        label="Layout"
      />
    </>
  );
};
<Measure />
```

```js respawn
import { Button, ImageViewer } from '@nurvus/ui/respawn';

// A page drawn here (nothing from the network): three cards that should share a top edge; the third sits 6 lower.
const page = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='1600' height='1000' viewBox='0 0 1600 1000'>`
  + `<rect width='1600' height='1000' fill='#f3f4f7'/><rect width='1600' height='96' fill='#27314a'/>`
  + `<rect x='120' y='200' width='400' height='280' rx='16' fill='#fff' stroke='#c9cedb'/>`
  + `<rect x='600' y='200' width='400' height='280' rx='16' fill='#fff' stroke='#c9cedb'/>`
  + `<rect x='1080' y='206' width='400' height='280' rx='16' fill='#fff' stroke='#c9cedb'/>`
  + `<rect x='120' y='560' width='1360' height='320' rx='16' fill='#fff' stroke='#c9cedb'/>`
  + `</svg>`,
)}`;
const PAGES = [{ src: page, alt: 'A page with three cards in a row and one wide card under them', caption: 'Layout' }];

// The viewer keeps the guides and whether the rulers show from one update() to the next.
const viewer = ImageViewer({
  rulers: true,
  rulersShown: true,
  guides: { x: [120], y: [200] },
  images: PAGES,
  index: null,
  onIndexChange: (index) => viewer.update({ index }),
  onClose: () => viewer.update({ index: null }),
  label: 'Layout',
});

document.getElementById('app').append(
  Button({ type: 'secondary', icon: 'image', onClick: () => viewer.update({ index: 0 }), children: 'Open with Rulers' }),
  viewer,
);
```

### A Surface to Draw On
The viewer can frame something that is not a photo: a canvas people draw on, with the same bar, zoom, percent and keys. Two things make it one. `blankPicture(width, height)` is a picture with nothing in it, of that many pixels: give it as `src` and the viewer frames a surface of that size, which your layers fill. `press="layers"` hands the presses on the picture to those layers, so a canvas gets its own `pointerdown`, `pointermove` and `pointerup` and the viewer neither zooms nor moves by them; the wheel and a pinch still zoom where the pointer is, and the bar, the keys and the minimap work as ever. A canvas among the layers is as big as the picture, so a press's `offsetX` and `offsetY` are the picture's own pixels at any zoom, and a line 6 wide stays 6 of the drawing's pixels. Zoomed in, a drag has to mean one thing: offer Draw and Move in `controls` and switch `press` between `'layers'` and `'viewer'`. On a touch screen two fingers pinch and move the picture in either mode (one finger is still your layer's): when a second finger lands the viewer takes over and the stage carries `data-pinching`, so end the stroke under way when a `pointerdown` arrives that is not the primary one. `onViewChange` tells a layer that draws itself where the picture is now (how many screen px one of its px is, its left and top in the stage, its size, the zoom of Fit): a canvas can draw again at that scale and stay sharp at any zoom. `tools` puts buttons of your own at the end of the bar, before Keys and Close: a primary Done. With no canvas of your own under the pointer, `picturePoint(view, fit, x, y)` gives the same point from the rules alone: `fitPicture`, `zoomAt`, `pinchView`, the zoom slider's and the percent's rules (`zoomSliderRange`, `zoomSliderAt`, `zoomOfSlider`, `percentOf`, `parseZoomPercent`) and the rest are exported, with no DOM in them, and `@nurvus/native` has the same ones for a phone.
```jsx
import React from 'react';
import { Button, ImageViewer, SegmentedControl, blankPicture } from '@nurvus/ui';

const W = 1200;
const H = 800;
const PAGE = [{ src: blankPicture(W, H), alt: 'A drawing', caption: 'Untitled drawing' }];
const TOOLS = [{ value: 'layers', label: 'Draw' }, { value: 'viewer', label: 'Move' }];

const Draw = () => {
  const [index, setIndex] = React.useState(null);
  const [press, setPress] = React.useState('layers');
  const last = React.useRef(null);
  // White paper, once. The canvas is the picture's size, so offsetX and offsetY are the drawing's own pixels.
  const paper = (canvas) => {
    if (!canvas || canvas.dataset.ready) return;
    const c = canvas.getContext('2d');
    c.fillStyle = 'white';
    c.fillRect(0, 0, W, H);
    canvas.dataset.ready = 'true';
  };
  const down = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    last.current = { x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY };
  };
  const move = (e) => {
    if (!last.current) return;
    const to = { x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY };
    const c = e.currentTarget.getContext('2d');
    c.lineWidth = 6;
    c.lineCap = 'round';
    c.strokeStyle = 'black';
    c.beginPath();
    c.moveTo(last.current.x, last.current.y);
    c.lineTo(to.x, to.y);
    c.stroke();
    last.current = to;
  };
  const up = () => { last.current = null; };
  return (
    <>
      <Button type="secondary" icon="edit" onClick={ () => setIndex(0) }>Open the Drawing</Button>
      <ImageViewer
        images={ PAGE }
        index={ index }
        onClose={ () => setIndex(null) }
        label="Drawing"
        press={ press }
        tools={ <Button size="small" onClick={ () => setIndex(null) }>Done</Button> }
        controls={ <SegmentedControl size="small" label="A drag on the drawing" value={ press } onChange={ setPress } options={ TOOLS } /> }
      >
        <canvas ref={ paper } width={ W } height={ H } aria-label="The drawing" onPointerDown={ down } onPointerMove={ move } onPointerUp={ up } onPointerCancel={ up } />
      </ImageViewer>
    </>
  );
};
<Draw />
```

```js respawn
import { Button, ImageViewer, SegmentedControl, blankPicture, spawn } from '@nurvus/ui/respawn';

const W = 1200;
const H = 800;
const PAGE = [{ src: blankPicture(W, H), alt: 'A drawing', caption: 'Untitled drawing' }];
const TOOLS = [{ value: 'layers', label: 'Draw' }, { value: 'viewer', label: 'Move' }];
let press = 'layers';
let last = null;

// The canvas is made once and kept: update() rebuilds the viewer round it, and what was drawn stays.
const canvas = spawn({ tag: 'canvas', width: W, height: H, 'aria-label': 'The drawing' });
const c = canvas.getContext('2d');
c.fillStyle = 'white';
c.fillRect(0, 0, W, H);
canvas.addEventListener('pointerdown', (e) => {
  canvas.setPointerCapture(e.pointerId);
  last = { x: e.offsetX, y: e.offsetY };
});
canvas.addEventListener('pointermove', (e) => {
  if (!last) return;
  c.lineWidth = 6;
  c.lineCap = 'round';
  c.strokeStyle = 'black';
  c.beginPath();
  c.moveTo(last.x, last.y);
  c.lineTo(e.offsetX, e.offsetY);
  c.stroke();
  last = { x: e.offsetX, y: e.offsetY };
});
const up = () => { last = null; };
canvas.addEventListener('pointerup', up);
canvas.addEventListener('pointercancel', up);

// A new `press` is an update(): the viewer is rebuilt, at Fit, with the same canvas in it.
const show = () => viewer.update({
  index: 0,
  press,
  controls: SegmentedControl({ size: 'small', label: 'A drag on the drawing', value: press, options: TOOLS, onChange: (v) => { press = v; show(); } }),
});
const viewer = ImageViewer({
  images: PAGE,
  index: null,
  onClose: () => viewer.update({ index: null }),
  label: 'Drawing',
  tools: Button({ size: 'small', onClick: () => viewer.update({ index: null }), children: 'Done' }),
  children: canvas,
});

document.getElementById('app').append(
  Button({ type: 'secondary', icon: 'edit', onClick: show, children: 'Open the Drawing' }),
  viewer,
);
```
