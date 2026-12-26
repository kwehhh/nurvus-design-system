import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type from '../../src/styles/type.json';
import { CAP_HEIGHT, ICON_BESIDE_WORDS, ICON_DEFAULT_SIZE, iconBesideWords } from '../../src/iconSize';

test('the cap height is the design data\'s (type.json), Inter\'s 1490 of 2048', () => {
  assert.equal(CAP_HEIGHT, type.capHeight.sans);
  assert.ok(Math.abs(CAP_HEIGHT - 1490 / 2048) < 0.0001);
});

test('beside words: the drawing (20 of the grid\'s 24) is as tall as a capital', () => {
  assert.equal(ICON_BESIDE_WORDS.drawn, CAP_HEIGHT);
  assert.equal(ICON_BESIDE_WORDS.box, 0.873);
  assert.ok(Math.abs((ICON_BESIDE_WORDS.box * 20) / 24 - CAP_HEIGHT) < 0.0001);
  assert.equal(ICON_DEFAULT_SIZE, '0.873em');
});

test('it stands on the baseline: the box hangs down by the grid\'s 2 units of room', () => {
  assert.ok(Math.abs(ICON_BESIDE_WORDS.drop - (ICON_BESIDE_WORDS.box * 2) / 24) < 0.0001);
});

test('in px: 10.19 drawn beside 14px text, 11.64 beside 16px, never taller than a capital', () => {
  assert.equal(iconBesideWords(14).drawn.toFixed(2), '10.19');
  assert.equal(iconBesideWords(14).box.toFixed(2), '12.22');
  assert.equal(iconBesideWords(16).drawn.toFixed(2), '11.64');
  assert.equal(iconBesideWords(16).box.toFixed(2), '13.97');
  for (const px of [12, 13, 14, 16, 22, 32]) assert.ok(iconBesideWords(px).drawn <= px * CAP_HEIGHT + 1e-9);
});

test('the set\'s own line (2 of 24) beside words: 1.02px at 14, 1.16px at 16', () => {
  assert.equal(((iconBesideWords(14).box * 2) / 24).toFixed(2), '1.02');
  assert.equal(((iconBesideWords(16).box * 2) / 24).toFixed(2), '1.16');
});

test('Icon.scss drops the icon by the same number', () => {
  const scss = fs.readFileSync(path.resolve(process.env.NURVUS_ROOT || process.cwd(), 'src/components/Icon/Icon.scss'), 'utf8');
  const drop = /\[data-fit="cap"\] \{ vertical-align: -([\d.]+)em; \}/.exec(scss);
  assert.ok(drop);
  assert.ok(Math.abs(Number(drop![1]) - ICON_BESIDE_WORDS.drop) < 0.0001);
});
