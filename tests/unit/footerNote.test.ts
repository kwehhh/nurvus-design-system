// Round 91: a Modal's and a Sheet's footerNote, one line above the footer's buttons. The number is each part's
// metrics.json (footerNoteGap), read by the stylesheet and by React Native; the three builds take the same prop.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import modal from '../../src/components/Modal/metrics.json';
import sheet from '../../src/components/Sheet/metrics.json';
import nativeModal from '../../native/src/shared/modalMetrics.json';
import nativeSheet from '../../native/src/shared/sheetMetrics.json';

test('the line is 8 above the buttons, in a Modal and a Sheet, on the web and on a phone', () => {
  for (const m of [modal, sheet, nativeModal, nativeSheet]) assert.equal(m.footerNoteGap, 8);
});

test('the stylesheets: the line takes the footer\'s hairline and room, and the buttons follow with no second hairline', () => {
  for (const [file, part] of [['src/components/Modal/Modal.scss', 'modal'], ['src/components/Sheet/Sheet.scss', 'sheet']]) {
    const css = fs.readFileSync(file, 'utf8');
    const at = css.indexOf('  .' + part + '-footer-note {');
    assert.ok(at > 0, file);
    const rule = css.slice(at, at + 700);
    assert.ok(rule.includes('padding: var(--nurvus-' + part + '-footer-above)'), file);
    assert.ok(rule.includes('border-top: 1px solid var(--nv-border);'), file);
    assert.ok(rule.includes('text-align: end;'), file);
    assert.ok(rule.includes('+ .' + part + '-footer {\n      padding-top: $' + part + '-footer-note-gap;\n      border-top: 0;'), file);
  }
});

test('React, Respawn and React Native take footerNote, and draw it only with a footer', () => {
  for (const part of ['Modal', 'Sheet']) {
    const low = part.toLowerCase();
    const react = fs.readFileSync('src/components/' + part + '/' + part + '.tsx', 'utf8');
    const respawn = fs.readFileSync('src/respawn/' + part + '.ts', 'utf8');
    const native = fs.readFileSync('native/src/' + part + '.tsx', 'utf8');
    assert.ok(react.includes('footerNote?: React.ReactNode;'), part);
    assert.ok(react.includes('{ footer && !(footerNote === undefined'), part);
    assert.ok(react.includes('className="' + low + '-footer-note"'), part);
    assert.ok(respawn.includes('footerNote?: Child;'), part);
    assert.ok(respawn.includes("className: '" + low + "-footer-note'"), part);
    assert.ok(native.includes('footerNote?: React.ReactNode;'), part);
    assert.ok(native.includes('note={ c.footerNote }'), part);
  }
  // While a window swaps what it holds, the pane that leaves keeps its own line.
  assert.ok(fs.readFileSync('src/components/Modal/Modal.tsx', 'utf8').includes('footerNote={ leaving.content.footerNote }'));
  assert.ok(fs.readFileSync('src/components/Sheet/Sheet.tsx', 'utf8').includes('footerNote={ leaving.content.footerNote }'));
});
