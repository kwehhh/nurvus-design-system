import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import { ICON_BESIDE_WORDS } from '../../src/iconSize';

// Round 91: a part's icon is a name or the app's own element; the own element is set to the icon square's height and
// keeps its shape (styles/ownMark.scss). Every part that takes one marks the holder and includes the one rule.
test('every part that takes an own mark uses the one rule, at its own icon height', () => {
  const heights: Record<string, string> = {
    'src/components/Divider/Divider.scss': '@include own-mark($divider-icon-size);',
    'src/components/Menu/Menu.scss': '@include own-mark(1rem);',
    'src/components/EmptyState/EmptyState.scss': '@include own-mark(1.5rem);',
    'src/components/Tag/Tag.scss': '@include own-mark(0.873em);',
  };
  for (const [file, rule] of Object.entries(heights)) assert.ok(fs.readFileSync(file, 'utf8').includes(rule), file);
  assert.equal(ICON_BESIDE_WORDS.box, 0.873);
});

test('React and Respawn mark the holder of an own element, and a named icon is not marked', () => {
  for (const part of ['Divider', 'Menu', 'EmptyState', 'Tag']) {
    const react = fs.readFileSync('src/components/' + part + '/' + part + '.tsx', 'utf8');
    const respawn = fs.readFileSync('src/respawn/' + part + '.ts', 'utf8');
    assert.ok(react.includes('data-own='), part + ' React');
    assert.ok(respawn.includes("'data-own'"), part + ' Respawn');
    assert.match(react, /icon\?: IconName \| React\.ReactElement;/, part);
    assert.match(respawn, /icon\?: IconName \| Node;/, part);
  }
});

test('React Native: the same parts take an element and give it the words\' colour', () => {
  for (const part of ['Divider', 'Menu', 'EmptyState', 'Tag']) {
    const code = fs.readFileSync('native/src/' + part + '.tsx', 'utf8');
    assert.match(code, /icon\?: IconName \| React\.ReactElement;/, part);
    assert.ok(code.includes('ownMark('), part);
  }
});
