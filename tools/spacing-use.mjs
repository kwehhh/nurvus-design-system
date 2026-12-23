// How often each spacing step is used in the components' own styles (src/components/**/*.scss): the numbers behind
// "The Five Most Played" on Foundations › Spacing. `node tools/spacing-use.mjs` writes docs/src/pages/spacingUse.json;
// `node tools/spacing-use.mjs check` fails when that file is out of date.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'docs/src/pages/spacingUse.json');
const STEPS = [0, 2, 4, 8, 12, 16, 24, 32, 48, 64];

const files = (dir) => readdirSync(dir).flatMap((name) => {
  const at = join(dir, name);
  return statSync(at).isDirectory() ? files(at) : name.endsWith('.scss') ? [at] : [];
});

const all = files(join(root, 'src/components'));
const use = Object.fromEntries(STEPS.map((n) => [n, { uses: 0, parts: [] }]));
for (const file of all) {
  const part = file.split('/').slice(-2)[0];
  // Comments out first: a step named in a note is not a use.
  const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, '');
  for (const m of css.matchAll(/--space--(\d+)\b/g)) {
    const step = use[m[1]];
    if (!step) continue;
    step.uses += 1;
    if (!step.parts.includes(part)) step.parts.push(part);
  }
}
for (const n of STEPS) use[n].parts.sort();
const json = `${JSON.stringify({ about: 'Written by tools/spacing-use.mjs: how many times each spacing step is used in src/components/**/*.scss, and by which parts.', steps: use }, null, 1)}\n`;

if (process.argv[2] === 'check') {
  let now = '';
  try { now = readFileSync(out, 'utf8'); } catch { /* not written yet */ }
  if (now !== json) { console.error('docs/src/pages/spacingUse.json is out of date: run node tools/spacing-use.mjs'); process.exit(1); }
  console.log('spacingUse.json is up to date');
} else {
  writeFileSync(out, json);
  console.log(STEPS.map((n) => `${n}: ${use[n].uses}`).join('  '));
}
