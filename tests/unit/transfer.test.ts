import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TRANSFER_HOLD_MS, TRANSFER_RETRY_LABEL, TRANSFER_SPEED_MS, transferActions, transferBarLabel, transferDetail, transferLook, transferMark, transferPercent, transferSaid, transferSize } from '../../src/transfer';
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
  assert.equal(transferDetail({ ...base, kind: 'upload', loaded: 0 }), 'Starting the upload of 3 pictures…');
  assert.equal(transferDetail({ ...base, kind: 'upload', loaded: 1.2e6, total: 4e6 }), 'Uploading 3 pictures · 1.2 MB of 4.0 MB · 30%');
  assert.equal(transferDetail({ ...base, kind: 'upload', loaded: 0, percent: 40 }), 'Uploading 3 pictures · 40%');
  assert.equal(transferDetail({ ...base, kind: 'upload', loaded: 4e6, total: 4e6, done: true }), 'Uploaded 3 pictures · 4.0 MB');
  assert.equal(transferDetail({ ...base, kind: 'upload', loaded: 2e6, total: 4e6, status: 'failed', note: 'The connection dropped.' }), "Couldn't upload 3 pictures · The connection dropped");
  assert.equal(transferDetail({ ...base, kind: 'upload', loaded: 2e6, total: 4e6, status: 'failed' }), "Couldn't upload 3 pictures · stopped at 2.0 MB of 4.0 MB");
  assert.equal(transferDetail({ what: 'the video', kind: 'download', loaded: 240.3e6, more: 2, done: false }), 'Downloading the video · 240.3 MB · 2 more');
});

test('DownloadCard says what it always said', () => {
  assert.equal(downloadDetail({ what: '22 photos', received: 0, more: 0, done: false }), 'Starting the download of 22 photos…');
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
