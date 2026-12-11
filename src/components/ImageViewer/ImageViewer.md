Photos, full screen, to look at closely: a measurement on a tape, a wall's surface, a serial number. Made for reviewing site photos quickly (FieldRun, Spokane call, 10 Dec 2026: "fast review with zoom… lets support hot keys").

### Look Closely
Click the photo to zoom in where you clicked, then drag to move around; click again for the whole photo. A mouse wheel or a trackpad pinch zooms smoothly where the pointer is (`wheelScale`, d3-zoom's curve), and never zooms the page around it. − and + step through 150%, 200%, 300% and 400%, and Fit goes back. ← and → show the previous and next photo, each starting at Fit; with more than one, every photo sits small in a strip along the bottom, the one shown ringed in the accent, and a click on one goes to it (give each a `thumb`, a small copy, or the strip draws `src`). It is a modal dialog: Tab stays inside, Esc closes, and focus goes back to what opened it. It is controlled, like a Sheet: it shows `images[index]` and asks for another through `onIndexChange`.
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

On a phone, people pinch and double-tap instead; this component is for the web (FieldRun's phone app draws its own viewer to the same rules).
