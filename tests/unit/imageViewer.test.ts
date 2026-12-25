import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FIT, clickZoomTo, parseZoomPercent, percentOf, zoomReadoutText } from '../../src/imageViewer';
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
