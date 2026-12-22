// The stress tests' pictures, drawn here (nothing from the network or a real site): whole-page screenshots as big as
// Image Diff's, with fine detail everywhere (lines of "text" in greys, coloured blocks), so a copy shrunk the wrong
// way shows in its pixels. Written once to tests/.cache/pictures, again when this file changes.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { encodePng } from './png.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const CACHE = path.resolve(HERE, '..', '.cache');
export const PICTURES = path.join(CACHE, 'pictures');

/** Over LIGHT_OVER (16 million px), so the viewer makes a lighter copy of each. */
export const BIG = {
  'phone-page': { w: 1179, h: 28980 }, // an iPhone screenshot of a whole page
  'desk-page': { w: 2880, h: 10518 }, // a desk one
};

const hash = (a, b, c) => {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
};
const GREYS = [255, 255, 255, 214, 160, 96, 40, 24];

/** Small ones, for what a huge picture would slow down. */
export const SMALL = {
  card: { w: 400, h: 300 },
};

/** A screenshot-like page: lines of text 24 px apart, a coloured block every 1200 px, a margin of 48 px. */
function page(w, h, seed) {
  const row = Buffer.alloc(w * 4);
  return encodePng(w, h, (y) => {
    const band = Math.floor(y / 24);
    const inBand = y % 24;
    const block = Math.floor(y / 1200);
    const inBlock = y % 1200;
    for (let x = 0; x < w; x += 1) {
      let r = 255; let g = 255; let b = 255;
      if (x < 48 || x >= w - 48) { r = 246; g = 246; b = 248; } else if (inBlock >= 900 && inBlock < 1140) {
        const hue = hash(block, seed, 7) % 3; // a picture in the page: a gradient with an edge
        const t = (x * 255) / w;
        r = hue === 0 ? 220 : t; g = hue === 1 ? 200 : 255 - t; b = hue === 2 ? 230 : (inBlock * 3) % 255;
      } else if (inBand >= 6 && inBand < 18 && hash(band, seed, 3) % 5 !== 0) {
        const cell = Math.floor(x / 7);
        const v = GREYS[hash(band * 131 + inBand, cell, seed) % GREYS.length];
        r = v; g = v; b = v;
      }
      row[x * 4] = r; row[x * 4 + 1] = g; row[x * 4 + 2] = b; row[x * 4 + 3] = 255;
    }
    return row;
  });
}

/** Writes the pictures, unless they are newer than this file. */
export function makePictures() {
  fs.mkdirSync(PICTURES, { recursive: true });
  const since = fs.statSync(fileURLToPath(import.meta.url)).mtimeMs;
  Object.entries({ ...BIG, ...SMALL }).forEach(([name, { w, h }], i) => {
    const file = path.join(PICTURES, `${name}.png`);
    if (fs.existsSync(file) && fs.statSync(file).mtimeMs > since) return;
    fs.writeFileSync(file, page(w, h, i + 1));
  });
}
