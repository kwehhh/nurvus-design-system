// A button that is an icon alone shows its name in a Tooltip (Components › Button, Components › Tooltip). This reads
// NURVUS's own React components and finds every <Button icon ... /> with no words, and says which are not inside a
// <Tooltip>. What it covers: the React sources in src/components, NURVUS's own Button only (a raw <button>, a canvas
// control and the Respawn and React Native sources are not read; the Respawn and native components are written beside
// the React ones, file for file). The ones still without a tooltip are listed here by name, so a new one fails this
// test, and one that is fixed must be taken off the list.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const KNOWN: Record<string, number> = {
  // Previous and Next. (A probe of the docs holds that the two are the header's own children, beside what the app
  // puts there; a Tooltip is a box round its button, so these wait for that check to look inside the header.)
  'Calendar/Calendar.tsx': 2,
  // A card's own menu button.
  'CardStrip/CardStrip.tsx': 1,
  // Zoom out, zoom in, Keys, Close, Previous photo, Next photo.
  'ImageViewer/ImageViewer.tsx': 6,
  // Close.
  'Modal/Modal.tsx': 1,
  'Sheet/Sheet.tsx': 1,
  // Dismiss, in each of its two layouts.
  'TransferCard/Base.tsx': 2,
};

/** Where the tag that begins at `from` ends: its ">" outside every { } and every quoted value. */
function tagEnd(text: string, from: number): number {
  let depth = 0;
  let quote = '';
  for (let i = from; i < text.length; i += 1) {
    const c = text[i];
    if (quote) { if (c === quote && depth === 0) quote = ''; continue; }
    if (depth === 0 && (c === '"' || c === "'")) { quote = c; continue; }
    if (c === '{') depth += 1;
    else if (c === '}') depth -= 1;
    else if (c === '>' && depth === 0) return i;
  }
  return -1;
}
const walk = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((each) => (each.isDirectory() ? walk(path.join(dir, each.name)) : [path.join(dir, each.name)]));

test('every Button of NURVUS\'s own that is an icon alone is inside a Tooltip, but for the ones listed', () => {
  const root = [process.cwd(), path.resolve(__dirname, '../../..'), path.resolve(__dirname, '../..')].find((dir) => fs.existsSync(path.join(dir, 'src/components/Button/Button.tsx'))) as string;
  const base = path.join(root, 'src/components');
  const bare: Record<string, number> = {};
  let inside = 0;
  walk(base).filter((file) => file.endsWith('.tsx')).forEach((file) => {
    const text = fs.readFileSync(file, 'utf8');
    let at = -1;
    while ((at = text.indexOf('<Button', at + 1)) >= 0) {
      if (/[A-Za-z]/.test(text[at + 7])) continue;
      const end = tagEnd(text, at);
      if (end < 0) continue;
      const tag = text.slice(at, end + 1);
      // An icon alone: it closes itself, so it holds no words, and it has an icon.
      if (text[end - 1] !== '/' || !/\bicon=/.test(tag) || /\bchildren=/.test(tag)) continue;
      const tip = text.lastIndexOf('<Tooltip', at);
      const tipEnd = tip >= 0 ? tagEnd(text, tip) : -1;
      if (tip >= 0 && tipEnd >= 0 && tipEnd < at && /^\s*$/.test(text.slice(tipEnd + 1, at))) { inside += 1; continue; }
      const name = path.relative(base, file).split(path.sep).join('/');
      bare[name] = (bare[name] || 0) + 1;
    }
  });
  assert.ok(inside >= 5, `${inside} icon-only Buttons are inside a Tooltip (NodeMap's three, CardStrip's two)`);
  assert.deepEqual(bare, KNOWN);
});
