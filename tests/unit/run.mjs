#!/usr/bin/env node
/**
 * Unit tests for NURVUS's rules that have no DOM in them (src/*.ts): `node tests/unit/run.mjs` from the repo root.
 * Each tests/unit/*.test.ts, and what it imports from src/, is turned into plain JavaScript with the repo's own
 * TypeScript (nothing to install; the JSON the rules read is copied beside them) into a temporary folder, and run with
 * Node's own test runner. Types are checked by `npm run typecheck`, not here. Exit 0 when every test passes.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const ts = createRequire(path.join(root, 'package.json'))('typescript');
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'nurvus-unit-'));
const tests = fs.readdirSync(here).filter((f) => f.endsWith('.test.ts')).map((f) => path.join(here, f));
const program = ts.createProgram(tests, {
  outDir: out,
  rootDir: root,
  module: ts.ModuleKind.CommonJS,
  target: ts.ScriptTarget.ES2020,
  moduleResolution: ts.ModuleResolutionKind.Node10,
  resolveJsonModule: true,
  esModuleInterop: true,
  skipLibCheck: true,
  types: ['node'],
  jsx: ts.JsxEmit.React,
});
program.emit();
const built = tests.map((f) => path.join(out, path.relative(root, f).replace(/\.ts$/, '.js')));
const missing = built.filter((f) => !fs.existsSync(f));
if (missing.length) { console.error(`not built: ${missing.join(', ')}`); process.exit(1); }
const run = spawnSync(process.execPath, ['--test', ...built], { stdio: 'inherit', cwd: root });
fs.rmSync(out, { recursive: true, force: true });
process.exit(run.status ?? 1);
