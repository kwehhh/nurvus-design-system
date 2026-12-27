import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TRANSFER_HOLD_MS, TRANSFER_RETRY_LABEL, TRANSFER_SPEED_MS, transferActions, transferBarLabel, transferDetail, transferLook, transferMark, transferPercent, transferSaid, transferSize, TRANSFER_BAR, TRANSFER_STALL_MS, transferBarMotion, transferBarValueText, transferStalled, transferWaits } from '../../src/transfer';
import { DOWNLOAD_HOLD_MS, DOWNLOAD_SPEED_MS, downloadDetail, downloadLook, downloadSaid } from '../../src/download';
import { uploadDetail, uploadParts, uploadSaid } from '../../src/upload';
import { TOAST_LEAVE_MS } from '../../src/toast';

test('times come from motion.json: 0.25 s in and out, 1.5 s held', () => {
  assert.equal(TRANSFER_SPEED_MS, 250);
  assert.equal(TRANSFER_HOLD_MS, 1500);
  assert.equal(DOWNLOAD_SPEED_MS, 250);
  assert.equal(DOWNLOAD_HOLD_MS, 1500);
  assert.equal(TOAST_LEAVE_MS, 250);
});

test('sizes and shares as people read them', () => {
  assert.equal(transferSize(840e3), '840 KB');
  assert.equal(transferSize(240.3e6), '240.3 MB');
  assert.equal(transferSize(1.2e9), '1.2 GB');
  assert.equal(transferSize(10), '1 KB');
  assert.equal(transferPercent(240.3e6, 734e6), 33);
  assert.equal(transferPercent(5, undefined), 0);
  assert.equal(transferPercent(9, 3), 100);
});

test('the look: the arrow for its way, then a check, a warning or an error; what stays', () => {
  assert.deepEqual(transferLook({ kind: 'upload', loaded: 1, total: 4 }), { icon: 'upload', tone: 'accent', percent: 25, bar: 'active', finished: false, stays: false });
  assert.equal(transferLook({ kind: 'download' }).icon, 'download');
  assert.deepEqual(transferLook({ done: true }), { icon: 'check', tone: 'success', percent: 100, bar: 'success', finished: true, stays: false });
  assert.equal(transferLook({ done: true, stay: true }).stays, true);
  assert.deepEqual(transferLook({ loaded: 1, total: 2, status: 'failed' }), { icon: 'error', tone: 'danger', percent: 50, bar: 'critical', finished: false, stays: true });
  assert.deepEqual(transferLook({ status: 'warning' }), { icon: 'warning', tone: 'warning', percent: 100, bar: 'warning', finished: true, stays: true });
  assert.equal(transferLook({ percent: 61.4, loaded: 1, total: 4 }).percent, 61);
});

test('the line under the bar, both ways', () => {
  const base = { what: '3 pictures', more: 0, done: false };
  assert.equal(transferDetail({ ...base, kind: 'upload', loaded: 0 }), 'Starting the upload of 3 pictures');
  assert.equal(transferDetail({ ...base, kind: 'upload', loaded: 1.2e6, total: 4e6 }), 'Uploading 3 pictures · 1.2 MB of 4.0 MB · 30%');
  assert.equal(transferDetail({ ...base, kind: 'upload', loaded: 0, percent: 40 }), 'Uploading 3 pictures · 40%');
  assert.equal(transferDetail({ ...base, kind: 'upload', loaded: 4e6, total: 4e6, done: true }), 'Uploaded 3 pictures · 4.0 MB');
  assert.equal(transferDetail({ ...base, kind: 'upload', loaded: 2e6, total: 4e6, status: 'failed', note: 'The connection dropped.' }), "Couldn't upload 3 pictures · The connection dropped");
  assert.equal(transferDetail({ ...base, kind: 'upload', loaded: 2e6, total: 4e6, status: 'failed' }), "Couldn't upload 3 pictures · stopped at 2.0 MB of 4.0 MB");
  assert.equal(transferDetail({ what: 'the video', kind: 'download', loaded: 240.3e6, more: 2, done: false }), 'Downloading the video · 240.3 MB · 2 more');
});

test('DownloadCard says what it always said', () => {
  assert.equal(downloadDetail({ what: '22 photos', received: 0, more: 0, done: false }), 'Starting the download of 22 photos');
  assert.equal(downloadDetail({ what: '22 photos', received: 240.3e6, total: 734e6, more: 0, done: false }), 'Downloading 22 photos · 240.3 MB of 734.0 MB · 33%');
  assert.equal(downloadDetail({ what: '22 photos', received: 734e6, total: 734e6, more: 0, done: true }), 'Downloaded 22 photos · 734.0 MB');
  assert.equal(downloadDetail({ what: '20 of 22 photos', received: 680.2e6, more: 0, done: true, status: 'warning', note: "2 couldn't be found" }), "Downloaded 20 of 22 photos · 680.2 MB · 2 couldn't be found");
  assert.equal(downloadDetail({ what: '18 photos', received: 0, more: 0, done: false, status: 'failed', note: 'The connection dropped' }), "Couldn't download 18 photos · The connection dropped");
  assert.equal(downloadSaid('Blade Sign', '22 photos', 1, false), 'Downloading Blade Sign, 22 photos. 1 more waiting.');
  assert.equal(downloadSaid('Blade Sign', '22 photos', 0, true), 'Downloaded Blade Sign, 22 photos.');
  assert.equal(downloadLook({ received: 1, total: 4 }).icon, 'download');
});

test('UploadCard says what it always said, and now when it failed', () => {
  assert.equal(uploadDetail(40, 'photo', 2), 'Uploading the photo · 40% · 2 more');
  assert.equal(uploadDetail(100, 'photo', 0, true), 'Uploaded the photo');
  assert.equal(uploadDetail(35, 'photo', 0, false, 'failed', 'The connection dropped'), "Couldn't upload the photo · The connection dropped");
  assert.equal(uploadSaid('Front door', 2), 'Uploading Front door. 2 more waiting.');
  assert.equal(uploadSaid('Front door', 0, true), 'Uploaded Front door.');
  assert.equal(uploadSaid('Your photo', 0, false, 'failed', 'The connection dropped'), "Couldn't upload Your photo. The connection dropped.");
});

test('uploadParts: as it was from percent and kind; the one card\'s line once bytes or what are given', () => {
  assert.deepEqual(uploadParts({ name: 'Front door', percent: 40, kind: 'photo', more: 2 }), { what: 'the photo', loaded: 0, total: undefined, percent: 40, detail: 'Uploading the photo · 40% · 2 more', said: 'Uploading Front door. 2 more waiting.', video: false });
  assert.equal(uploadParts({ name: 'x' }).percent, 0);
  assert.equal(uploadParts({ name: 'x', percent: 30, done: true }).percent, 100);
  assert.equal(uploadParts({ name: 'x', kind: 'video' }).video, true);
  const counted = uploadParts({ name: 'Kitchen', what: '3 pictures', loaded: 1.2e6, total: 4e6 });
  assert.equal(counted.detail, undefined);
  assert.equal(counted.percent, undefined);
  assert.equal(counted.what, '3 pictures');
  assert.equal(uploadParts({ name: 'x', detail: '2 of 5' }).detail, '2 of 5');
});

test('what screen readers hear, and the bar\'s name', () => {
  assert.equal(transferSaid('upload', 'Kitchen', '3 pictures', 0, false), 'Uploading Kitchen, 3 pictures.');
  assert.equal(transferSaid('upload', 'Kitchen', '3 pictures', 0, false, 'failed', 'The connection dropped'), "Couldn't upload Kitchen, 3 pictures. The connection dropped.");
  assert.equal(transferBarLabel('upload', 'Front door'), 'Uploading Front door');
  assert.equal(transferBarLabel('download', 'Blade Sign'), 'Downloading Blade Sign');
});

test('the mark: an icon asked for by name stands in for the arrow while it goes, never for how it ended', () => {
  assert.equal(transferMark('upload', 'image'), 'image');
  assert.equal(transferMark('download', 'image'), 'image');
  assert.equal(transferMark('check', 'image'), 'check');
  assert.equal(transferMark('error', 'image'), 'error');
  assert.equal(transferMark('warning', 'image'), 'warning');
  assert.equal(transferMark('upload', true), 'upload');
  assert.equal(transferMark('download', false), 'download');
});

test('what a card offers to press: Try now and Dismiss on a failed card alone, each only when the page gave it', () => {
  assert.equal(TRANSFER_RETRY_LABEL, 'Try now');
  assert.deepEqual(transferActions('failed', true, true), { retry: true, dismiss: true });
  assert.deepEqual(transferActions('failed', true, false), { retry: true, dismiss: false });
  assert.deepEqual(transferActions('failed', false, true), { retry: false, dismiss: true });
  assert.deepEqual(transferActions('failed', false, false), { retry: false, dismiss: false });
  // Going, done, or done with a warning: it reports, with nothing to press, whatever the page gave it.
  assert.deepEqual(transferActions(undefined, true, true), { retry: false, dismiss: false });
  assert.deepEqual(transferActions('warning', true, true), { retry: false, dismiss: false });
});

test('the bar moves only while it goes with something to show', () => {
  const going = transferLook({ kind: 'upload', percent: 40 });
  assert.equal(transferBarMotion('sweep', going), 'sweep');
  assert.equal(transferBarMotion('pulse', going), 'pulse');
  // Nothing asked of this function, and anything it does not know (stripes: removed, they mean "nothing to show"): a plain bar.
  assert.equal(transferBarMotion(undefined, going), 'none');
  assert.equal(transferBarMotion('none', going), 'none');
  assert.equal(transferBarMotion('spin' as never, going), 'none');
  assert.equal(transferBarMotion('stripes' as never, going), 'none');
  // Empty, waiting, done, failed, a warning: still.
  assert.equal(transferBarMotion('sweep', transferLook({ kind: 'upload', percent: 0 })), 'none');
  assert.equal(transferBarMotion('sweep', going, true), 'none');
  assert.equal(transferBarMotion('sweep', transferLook({ percent: 40, done: true })), 'none');
  assert.equal(transferBarMotion('sweep', transferLook({ percent: 40, status: 'failed' })), 'none');
  assert.equal(transferBarMotion('sweep', transferLook({ percent: 40, status: 'warning' })), 'none');
});

test('a card waits only while it goes, and says so', () => {
  const going = transferLook({ kind: 'upload', percent: 30 });
  assert.equal(transferWaits(true, going), true);
  assert.equal(transferWaits(false, going), false);
  assert.equal(transferWaits(undefined, going), false);
  assert.equal(transferWaits(true, transferLook({ done: true })), false);
  assert.equal(transferWaits(true, transferLook({ status: 'failed' })), false);
  // The line under the bar: Waiting in place of Uploading / Starting, the numbers kept.
  assert.equal(transferDetail({ kind: 'upload', what: '3 pictures', loaded: 0, more: 0, done: false, waiting: true }), 'Waiting to upload 3 pictures');
  assert.equal(transferDetail({ kind: 'upload', what: '3 pictures', loaded: 0, percent: 30, more: 0, done: false, waiting: true }), 'Waiting to upload 3 pictures · 30%');
  assert.equal(transferDetail({ kind: 'download', what: '22 photos', loaded: 240.3e6, total: 734e6, more: 2, done: false, waiting: true }), 'Waiting to download 22 photos · 240.3 MB of 734.0 MB · 33% · 2 more');
  // Not waiting: as it always was. Done or failed: how it ended, whatever waiting says.
  assert.equal(transferDetail({ kind: 'upload', what: '3 pictures', loaded: 0, more: 0, done: false }), 'Starting the upload of 3 pictures');
  assert.equal(transferDetail({ kind: 'upload', what: '3 pictures', loaded: 0, more: 0, done: true, waiting: true }), 'Uploaded 3 pictures');
  // Screen readers: said when it starts to wait, and again when it goes.
  assert.equal(transferSaid('upload', 'Front door', '3 pictures', 0, false, undefined, undefined, true), 'Waiting to upload Front door, 3 pictures.');
  assert.equal(transferSaid('upload', 'Front door', '3 pictures', 0, false), 'Uploading Front door, 3 pictures.');
  assert.equal(transferSaid('upload', 'Front door', '3 pictures', 0, true, undefined, undefined, true), 'Uploaded Front door, 3 pictures.');
  // The bar's value for screen readers.
  assert.equal(transferBarValueText(transferLook({ percent: 0 }), true), 'Waiting');
  assert.equal(transferBarValueText(going, true), '30%, waiting');
  assert.equal(transferBarValueText(going, false), undefined);
  assert.equal(transferBarValueText(transferLook({ percent: 30, done: true }), true), undefined);
});

test('stalled after 5 seconds with no progress', () => {
  assert.equal(TRANSFER_STALL_MS, 5000);
  assert.equal(transferStalled(1000, 5999), false);
  assert.equal(transferStalled(1000, 6000), true);
  assert.equal(transferStalled(1000, 3000, 2000), true);
  assert.equal(transferStalled(NaN, 6000), false);
});

test('the bar\'s motion numbers are the one copy', () => {
  // The light is narrower than the fill and rests part of its time; the waiting piece is narrower than the track.
  assert.ok(TRANSFER_BAR.sweep.widthShare > 0 && TRANSFER_BAR.sweep.widthShare < 1);
  assert.ok(TRANSFER_BAR.sweep.moveShare > 0 && TRANSFER_BAR.sweep.moveShare < 1);
  assert.ok(TRANSFER_BAR.waiting.widthShare > 0 && TRANSFER_BAR.waiting.widthShare < 1);
  // Sweep, pulse and waiting: no stripes among the bar's motions.
  assert.equal('stripes' in TRANSFER_BAR, false);
});
