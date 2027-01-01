// Press and hold's rules (src/hold.ts), which a Button's onHold, a Menu row's onHold and an app's own element
// (useHold, watchHold) all follow. The numbers are Button's metrics.json `hold`.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { HOLD_TIME, holdKeepsMenu, holdMoved, holdRingTime } from '../../src/hold';

const metrics = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'src/components/Button/metrics.json'), 'utf8'));

test('the hold\'s own time is metrics.json hold.time', () => {
  assert.equal(HOLD_TIME, metrics.hold.time);
  assert.equal(HOLD_TIME, 1000);
});

test('the ring fills the time left after its wait, so it is full the moment the hold is done', () => {
  assert.equal(holdRingTime(1000), 1000 - metrics.hold.ringDelay);
  assert.equal(holdRingTime(1000), 700);
  assert.equal(holdRingTime(500), 200);
  assert.equal(holdRingTime(1500, 500), 1000);
});

test('a hold over before the ring would start draws no ring', () => {
  assert.equal(holdRingTime(300), null);
  assert.equal(holdRingTime(200), null);
  assert.equal(holdRingTime(0), null);
  assert.equal(holdRingTime(301), 1);
});

test('moving cancelMove (10px) or more from where the pointer went down lets go, in any direction', () => {
  assert.equal(metrics.hold.cancelMove, 10);
  assert.equal(holdMoved([100, 100], 100, 100), false);
  assert.equal(holdMoved([100, 100], 109, 100), false);
  assert.equal(holdMoved([100, 100], 110, 100), true);
  assert.equal(holdMoved([100, 100], 100, 90), true);
  // 6 and 8 make 10 across; 7 and 7 make 9.9.
  assert.equal(holdMoved([100, 100], 106, 92), true);
  assert.equal(holdMoved([100, 100], 107, 107), false);
  assert.equal(holdMoved([0, 0], 3, 4, 5), true);
});

test('the browser\'s own menu: never without keepMenu; with it, for a mouse and the keyboard, not a finger or a pen', () => {
  assert.equal(holdKeepsMenu(undefined, 'mouse'), false);
  assert.equal(holdKeepsMenu(false, 'mouse'), false);
  assert.equal(holdKeepsMenu(false, null), false);
  assert.equal(holdKeepsMenu(true, 'mouse'), true);
  assert.equal(holdKeepsMenu(true, null), true);
  assert.equal(holdKeepsMenu(true, 'touch'), false);
  assert.equal(holdKeepsMenu(true, 'pen'), false);
});

test('a Menu item has onHold and holdTime in both twins, and both indexes export the helper', () => {
  const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), 'utf8');
  ['src/components/Menu/Menu.tsx', 'src/respawn/Menu.ts'].forEach((file) => {
    const item = /export interface MenuItem \{([\s\S]*?)\n\}/.exec(read(file));
    assert.ok(item, file);
    assert.match(item[1], /\n {2}onHold\?: \(\) => void;/, file);
    assert.match(item[1], /\n {2}holdTime\?: number;/, file);
  });
  assert.match(read('src/index.ts'), /export \{ useHold \} from '.\/components\/Button\/useHold';/);
  // The Respawn entry's own function (respawn/hold.ts calls holdDom's), so its types name no file of the React parts.
  assert.match(read('src/respawn/index.ts'), /export \{ watchHold \} from '.\/hold';/);
  assert.match(read('src/respawn/hold.ts'), /from '..\/components\/Button\/holdDom';/);
  assert.doesNotMatch(read('src/respawn/index.ts'), /from '..\/components\//);
});
