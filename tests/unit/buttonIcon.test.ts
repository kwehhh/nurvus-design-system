import { test } from 'node:test';
import assert from 'node:assert/strict';
import metrics from '../../src/components/Button/metrics.json';
import { iconBesideWords } from '../../src/iconSize';
import { iconLook, busyRingSize } from '../../src/components/Button/iconLook';

const sizes = Object.entries(metrics.sizes);

test('beside words: the icon is drawn to the label\'s cap height at every size', () => {
  for (const [name, m] of sizes) {
    assert.ok(Math.abs(m.icon - iconBesideWords(m.fontSize).box) < 0.01, `${name}: ${m.icon} against ${iconBesideWords(m.fontSize).box}`);
    assert.ok((m.icon * 20) / 24 <= m.fontSize * 0.7275 + 0.01, `${name}: never taller than a capital`);
  }
});

test('beside words: its line is drawn 1.5px at every size', () => {
  for (const [name, m] of sizes) assert.ok(Math.abs((m.iconStroke * m.icon) / 24 - 1.5) < 0.001, `${name}: ${(m.iconStroke * m.icon) / 24}`);
});

test('alone: 20px (16 on mini), inside its square, with no line of its own (the set\'s)', () => {
  for (const [name, m] of sizes) {
    assert.equal(m.iconAlone, name === 'mini' ? 16 : 20);
    assert.ok(m.iconAlone < m.height);
    const look = iconLook(name as keyof typeof metrics.sizes, true);
    assert.equal(look.size, `${m.iconAlone / 16}rem`);
    assert.equal(look.strokeWidth, undefined);
    assert.ok(!('strokeWidth' in look), 'no strokeWidth key, so an Icon given the look keeps its own default');
  }
});

test('alone, with a size of its own: that size, still the set\'s line', () => {
  assert.deepEqual(iconLook('medium', true, 24), { size: '1.5rem' });
});

test('beside words the button\'s own size wins: iconSize is ignored', () => {
  assert.deepEqual(iconLook('medium', false, 24), { size: '0.7638rem', strokeWidth: metrics.sizes.medium.iconStroke });
});

test('the working ring keeps its size: 20, 20, 16, 16, 14', () => {
  assert.deepEqual(sizes.map(([name]) => busyRingSize(name as keyof typeof metrics.sizes)), ['1.25rem', '1.25rem', '1rem', '1rem', '0.875rem']);
});
