// Tag's icon (the icon prop): its gap is one number (src/components/Tag/metrics.json, iconGap), read by the stylesheet
// and by React Native, and the three Tags take the same prop.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import metrics from '../../src/components/Tag/metrics.json';
import nativeMetrics from '../../native/src/shared/tagMetrics.json';

test('the icon is 4 from the words, a spacing step, and React Native reads the same number', () => {
  assert.equal(metrics.iconGap, 4);
  assert.equal(nativeMetrics.iconGap, metrics.iconGap);
  assert.match(fs.readFileSync('src/styles/metrics.scss', 'utf8'), /\$tag-icon-gap: 0\.25rem;/);
});

test('React, Respawn and React Native each take icon: a name or an element', () => {
  assert.match(fs.readFileSync('src/components/Tag/Tag.tsx', 'utf8'), /icon\?: IconName \| React\.ReactElement;/);
  assert.match(fs.readFileSync('src/respawn/Tag.ts', 'utf8'), /icon\?: IconName \| Node;/);
  assert.match(fs.readFileSync('native/src/Tag.tsx', 'utf8'), /icon\?: IconName \| React\.ReactElement;/);
});

test('the icon is hidden from screen readers, and has no gap when it stands alone', () => {
  assert.match(fs.readFileSync('src/components/Tag/Tag.tsx', 'utf8'), /className="tag-icon" aria-hidden="true"/);
  assert.match(fs.readFileSync('src/components/Tag/Tag.scss', 'utf8'), /&:not\(\[data-alone\]\) \{ margin-inline-end: \$tag-icon-gap; \}/);
});
