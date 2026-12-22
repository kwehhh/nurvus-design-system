// Before the tests: NURVUS built from this checkout (npm run build, about 10 s) when src/ has changed since dist/ was
// built (SKIP_BUILD=1 never builds), and the pictures drawn.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makePictures } from './pictures.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const newest = (dir) => fs.readdirSync(dir, { withFileTypes: true }).reduce((t, e) => Math.max(t, e.isDirectory() ? newest(path.join(dir, e.name)) : fs.statSync(path.join(dir, e.name)).mtimeMs), 0);

export default function setup() {
  const built = path.join(ROOT, 'dist', 'respawn.js');
  const stale = !fs.existsSync(built) || newest(path.join(ROOT, 'src')) > fs.statSync(built).mtimeMs;
  if (stale && !process.env.SKIP_BUILD) {
    const started = Date.now();
    execFileSync('npm', ['run', 'build'], { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] });
    console.log(`NURVUS built for the stress tests in ${((Date.now() - started) / 1000).toFixed(1)} s`);
  }
  makePictures();
}
