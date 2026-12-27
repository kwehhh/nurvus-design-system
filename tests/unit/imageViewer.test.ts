import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FIT, blankPicture, clampView, clickZoomTo, keptView, fitPicture, keysAreTheirs, parseZoomPercent, percentOf, picturePoint, pictureScaleOf, pictureViewOf, pinchOf, pinchView, zoomAt, zoomBarOf, zoomBarShown, zoomLimits, zoomReadoutText } from '../../src/imageViewer';
import { containBox, originFor, originPlace } from '../../src/imageViewerOpen';

test('the zoom reads whole percents, one decimal under 10', () => {
  assert.equal(zoomReadoutText(4.5948), '459');
  assert.equal(zoomReadoutText(0.7366), '74');
  assert.equal(zoomReadoutText(1), '100');
  assert.equal(zoomReadoutText(8), '800');
  assert.equal(zoomReadoutText(0.0948), '9.5');
  assert.equal(zoomReadoutText(0.0996), '10');
  assert.equal(zoomReadoutText(0.1), '10');
  assert.equal(zoomReadoutText(NaN), '100');
});

test('percentOf is of the photo\'s own size once its fit is known', () => {
  assert.equal(percentOf(FIT, 0.2718), '27%');
  assert.equal(percentOf({ scale: 2, x: 0, y: 0 }, 0.2718), '54%');
  assert.equal(percentOf(FIT), '100%');
});

test('a click goes between Fit and 100% by default', () => {
  // A photo that fits at 27%: from Fit (scale 1) to its own size (1 / 0.27), then back to Fit (null).
  assert.ok(Math.abs((clickZoomTo(1, undefined, 0.27) as number) - 1 / 0.27) < 1e-9);
  assert.equal(clickZoomTo(1 / 0.27, undefined, 0.27), null);
  assert.equal(clickZoomTo(5, 'actual', 0.27), null);
  // Zoomed out under 100%: to 100%.
  assert.ok(Math.abs((clickZoomTo(0.5, 'actual', 0.27) as number) - 1 / 0.27) < 1e-9);
});

test('clickZoom double goes to twice Fit and back; a photo smaller than the window doubles either way', () => {
  assert.equal(clickZoomTo(1, 'double', 0.27), 2);
  assert.equal(clickZoomTo(2, 'double', 0.27), null);
  assert.equal(clickZoomTo(1, 'actual', 2.7), 2);
  assert.equal(clickZoomTo(1, 'actual', null), 2);
});

test('a typed percent is still exact: the rounded readout never becomes the zoom', () => {
  assert.ok(Math.abs((parseZoomPercent('73.66', 0.5) as number) - 1.4732) < 1e-9);
  assert.equal(parseZoomPercent('abc', 0.5), null);
});

test('containBox fits a picture whole in a box, centered', () => {
  assert.deepEqual(containBox({ left: 0, top: 0, width: 400, height: 400 }, 1600, 800), { left: 0, top: 100, width: 400, height: 200 });
  assert.deepEqual(containBox({ left: 10, top: 20, width: 100, height: 300 }, 100, 100), { left: 10, top: 120, width: 100, height: 100 });
  const box = { left: 1, top: 2, width: 3, height: 4 };
  assert.equal(containBox(box, 0, 0), box);
});

test('openFrom: a place, or a function of the index; nothing to open from gives no place', () => {
  const box = { left: 5, top: 6, width: 70, height: 80 };
  assert.equal(originFor(box, 2), box);
  assert.equal(originFor((i) => (i === 2 ? box : null), 2), box);
  assert.equal(originFor((i) => (i === 2 ? box : null), 1), null);
  assert.deepEqual(originPlace(box), { box, radius: '0px', src: null, el: null });
  assert.equal(originPlace(null), null);
  assert.equal(originPlace({ left: 0, top: 0, width: 0, height: 10 }), null);
});

test('picturePoint: the point of the picture under a press, at Fit and zoomed in', () => {
  // a 1200 × 800 surface in a 600 × 600 stage: half size, 100 down
  const fit = fitPicture(1200, 800, 600, 600);
  assert.deepEqual(fit, { scale: 0.5, x: 0, y: 100 });
  assert.deepEqual(picturePoint(FIT, fit, 0, 100), { x: 0, y: 0 });
  assert.deepEqual(picturePoint(FIT, fit, 600, 500), { x: 1200, y: 800 });
  assert.deepEqual(picturePoint(FIT, fit, 300, 300), { x: 600, y: 400 });
  // zoomed in about a point, the same point of the picture stays under it
  const before = picturePoint(FIT, fit, 450, 250);
  const zoomed = zoomAt(FIT, 3, 450, 250, 600, 600);
  const after = picturePoint(zoomed, fit, 450, 250);
  assert.ok(Math.abs(after.x - before.x) < 1e-6 && Math.abs(after.y - before.y) < 1e-6);
  assert.equal(pictureScaleOf(zoomed, fit), 1.5);
  // a press beside the picture is outside it, not an error
  assert.equal(picturePoint(FIT, fit, 300, 50).y, -100);
  assert.deepEqual(picturePoint({ scale: 0, x: 0, y: 0 }, fit, 10, 10), { x: 0, y: 0 });
});

test('blankPicture: a picture with nothing in it, of the size asked for', () => {
  const src = blankPicture(1200, 800.4);
  assert.ok(src.startsWith('data:image/svg+xml,'));
  const svg = decodeURIComponent(src.slice('data:image/svg+xml,'.length));
  assert.equal(svg, '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"/>');
  assert.ok(decodeURIComponent(blankPicture(0, -3).split(',')[1]).includes('width="1" height="1"'));
});

test('keysAreTheirs reads what it is given by shape: a field keeps its keys, a button does not', () => {
  const el = (tagName: string, type = '', inControls = false) => ({ tagName, type, isContentEditable: false, closest: () => (inControls ? {} : null) });
  assert.equal(keysAreTheirs(el('INPUT', 'text')), true);
  assert.equal(keysAreTheirs(el('INPUT', 'checkbox')), false);
  assert.equal(keysAreTheirs(el('TEXTAREA')), true);
  assert.equal(keysAreTheirs(el('BUTTON')), false);
  assert.equal(keysAreTheirs(el('BUTTON', '', true)), true);
  assert.equal(keysAreTheirs(null), false);
  assert.equal(keysAreTheirs({}), false);
});

test('pinchOf: two fingers\' middle and how far apart they are', () => {
  assert.deepEqual(pinchOf({ x: 100, y: 100 }, { x: 200, y: 100 }), { x: 150, y: 100, distance: 100 });
  assert.equal(pinchOf({ x: 0, y: 0 }, { x: 30, y: 40 }).distance, 50);
});

test('pinchView: spread apart it zooms by as much, and the point under the fingers\' middle stays under it', () => {
  const fit = fitPicture(1200, 800, 600, 600);
  const start = pinchOf({ x: 250, y: 300 }, { x: 350, y: 300 });
  const now = pinchOf({ x: 200, y: 300 }, { x: 400, y: 300 }); // twice as far apart, the same middle
  const to = pinchView(FIT, start, now, 600, 600, zoomLimits(fit.scale), fit);
  assert.equal(to.scale, 2);
  const before = picturePoint(FIT, fit, 300, 300);
  const after = picturePoint(to, fit, 300, 300);
  assert.ok(Math.abs(after.x - before.x) < 1e-6 && Math.abs(after.y - before.y) < 1e-6);
});

test('pinchView: two fingers moved together move the photo with them; it stays on the stage and within the limits', () => {
  const fit = fitPicture(1200, 800, 600, 600);
  const limits = zoomLimits(fit.scale);
  const from = zoomAt(FIT, 4, 300, 300, 600, 600, limits, fit);
  const start = pinchOf({ x: 250, y: 300 }, { x: 350, y: 300 });
  const moved = pinchView(from, start, pinchOf({ x: 290, y: 320 }, { x: 390, y: 320 }), 600, 600, limits, fit);
  assert.equal(moved.scale, 4);
  assert.equal(moved.x - from.x, 40);
  assert.equal(moved.y - from.y, 20);
  // pinched in past the least: held at it
  const least = pinchView(FIT, start, pinchOf({ x: 299, y: 300 }, { x: 301, y: 300 }), 600, 600, limits, fit);
  assert.equal(least.scale, limits.min);
  // and spread past the most
  const most = pinchView(FIT, pinchOf({ x: 299, y: 300 }, { x: 301, y: 300 }), pinchOf({ x: 0, y: 300 }, { x: 600, y: 300 }), 600, 600, limits, fit);
  assert.equal(most.scale, limits.max);
  // fingers on one spot at the start change nothing but the place
  assert.equal(pinchView(FIT, pinchOf({ x: 300, y: 300 }, { x: 300, y: 300 }), now0(), 600, 600, limits, fit).scale, 1);
});
const now0 = () => pinchOf({ x: 100, y: 300 }, { x: 500, y: 300 });

test('pictureViewOf: where the picture is drawn, as numbers', () => {
  const fit = fitPicture(1200, 800, 600, 600);
  assert.deepEqual(pictureViewOf(FIT, fit, 1200, 800), { scale: 0.5, x: 0, y: 100, width: 1200, height: 800, zoom: 1 });
  const zoomed = zoomAt(FIT, 2, 0, 0, 600, 600, zoomLimits(fit.scale), fit);
  const at = pictureViewOf(zoomed, fit, 1200, 800);
  assert.equal(at.scale, 1);
  assert.equal(at.zoom, 2);
  // the picture's own corner is where picturePoint says 0, 0 is
  assert.deepEqual(picturePoint(zoomed, fit, at.x, at.y), { x: 0, y: 0 });
});

test('the bar keeps the last photo\'s zoom while the next one\'s size is not known', () => {
  // A tall screenshot that fits at 28%: its place on the slider, and what is read.
  const tall = zoomBarOf(FIT, 0.28);
  assert.equal(tall.text, '28%');
  assert.equal(tall.value, Math.round(Math.log2(0.28) * 10));
  // Paged to a photo still loading (no fitScale): not "100%" in the slider's middle, the last photo's reading.
  assert.deepEqual(zoomBarOf(FIT, null), { min: -33, max: 30, step: 1, value: 0, text: '100%' });
  assert.equal(zoomBarShown(FIT, null, true, tall), tall);
  // Its size known: its own.
  assert.equal(zoomBarShown(FIT, 0.5, false, tall).text, '50%');
  // Nothing shown before (it has just opened), or a zoom asked for while waiting: as it is.
  assert.equal(zoomBarShown(FIT, null, true, null).text, '100%');
  assert.equal(zoomBarShown({ scale: 2, x: 0, y: 0 }, null, true, tall).text, '200%');
  // A photo that cannot be shown is not waiting: the zoom is put away at 100%.
  assert.equal(zoomBarShown(FIT, null, false, tall).text, '100%');
});

test('keepZoom: the next photo takes the same percent; the same place where it is the same size; Fit stays Fit', () => {
  // A stage 1200 × 800. A 1600 × 1200 photo fits at 2/3 (1066.67 × 800, 66.67 in from each side).
  const fit = fitPicture(1600, 1200, 1200, 800);
  const limits = zoomLimits(fit.scale);
  // At 100% (1.5 of Fit), moved to its bottom right corner.
  const view = clampView({ scale: 1.5, x: -1e6, y: -1e6 }, 1200, 800, limits, fit);
  const kept = { real: view.scale * fit.scale, view, w: 1600, h: 1200 };
  assert.equal(Math.round(kept.real * 100), 100);
  // The same size: the very same view.
  assert.deepEqual(keptView(kept, fit.scale, 1600, 1200, 1200, 800, limits, fit), view);
  // Another size (900 × 1800, Fit at 800 / 1800): the same percent of its own size, from its middle.
  const tall = fitPicture(900, 1800, 1200, 800);
  const next = keptView(kept, tall.scale, 900, 1800, 1200, 800, zoomLimits(tall.scale), tall);
  assert.equal(Math.round(next.scale * tall.scale * 100), 100);
  assert.equal(Math.round(next.y), Math.round((800 - 1800) / 2));
  // Fit stays Fit, whatever the next photo's size.
  assert.equal(keptView({ real: fit.scale, view: FIT, w: 1600, h: 1200 }, tall.scale, 900, 1800, 1200, 800), FIT);
});
