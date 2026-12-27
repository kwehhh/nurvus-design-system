#!/usr/bin/env node
/*
 * Writes docs/src/changelog.json, which the docs site's Changelog page draws (docs/src/pages/Changelog.jsx).
 * Run it after a release has gone out: `node tools/changelog.mjs`. It needs `gh` (signed in) and `npm`, and this
 * checkout's full history (`git fetch origin`).
 *
 * Every entry comes from the record, never from memory, so that each release version
 * links to what happened in it:
 *   - a release is a successful run of .github/workflows/publish.yml, which publishes 0.1.0-alpha.<run number + 1>
 *     from the commit it ran on (its head SHA); npm's own publish time dates it, and only versions npm has are kept;
 *   - what changed in it is every commit on main after the previous release's commit, up to its own;
 *   - the components a commit changed are the src/components/<Name>/ folders (and src/respawn/<Name>.ts files) it
 *     touched, for components that still exist;
 *   - a pull request is linked when a commit names one ("(#12)", "Merge pull request #12"). NURVUS's changes go
 *     straight to main, so most have none; each links its commit instead.
 * 0.1.0-alpha.1 was published by hand (npm dates it 1 Aug 2026 UTC), before the workflow existed, from a commit nobody recorded:
 * its entry holds the commits on main before its publish time, and says so.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Commit subjects that named a person: what each says on the Changelog page, by commit (the page says what
// changed, not who asked for it).
const PLAIN = {
  'c735cf6823f3cb7b2e46c6e00f4f77a38aad8028': "Docs: the front page's themes section: \"Same Components. Every Theme.\" in two tones, a new lede, Light / Dark as an icon and a word, How Theming Works in the same section, each step's title beside its number",
  '74b5c159cfc10580cc7e6d6465eb085995bb4e44': "Foundations, Off the Scale: the reasons, written down",
  '41ef72b87fe7770d97088726973c2c7d756effa9': "Docs: the front page's hero as set on its test page, the title from before and NURVUS's own Get started and Browse components",
  '9c8bec2b58c819ff69a8766e92b81a243b4a3d54': "Docs: the front page's hero in its final words; Pause motion in the header on every page",
};

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = 'kwehhh/nurvus-design-system';
const OUT = path.join(ROOT, 'docs/src/changelog.json');

const sh = (cmd, args) => execFileSync(cmd, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });

const base = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version.split('-')[0];
const published = JSON.parse(sh('npm', ['view', '@nurvus/ui', 'time', '--json']));
const runs = JSON.parse(sh('gh', ['run', 'list', '--repo', REPO, '--workflow', 'publish.yml', '--limit', '1000', '--json', 'number,headSha,conclusion']))
  .filter((run) => run.conclusion === 'success')
  .sort((a, b) => a.number - b.number)
  .map((run) => ({ version: `${base}-alpha.${run.number + 1}`, sha: run.headSha }))
  .filter((release) => published[release.version]);

/** The commits after `from` (exclusive, or from the first commit when null) up to `to`, oldest first. */
function commitsBetween(from, to) {
  const range = from ? `${from}..${to}` : to;
  const out = sh('git', ['log', '--reverse', '--name-only', '--format=%x1e%H%x1f%aI%x1f%s', range]);
  return out.split('\x1e').filter(Boolean).map((block) => {
    const [head, ...files] = block.trim().split('\n');
    const [sha, date, written] = head.split('\x1f');
    const subject = PLAIN[sha] ?? written;
    const paths = files.filter(Boolean);
    // A component's own folder, or its Respawn version (src/respawn/<Name>.ts), when the component is still here.
    const components = [...new Set(paths.map((p) => (p.match(/^src\/components\/([^/]+)\/|^src\/respawn\/([A-Z]\w*)\.ts$/) || []).slice(1).find(Boolean))
      .filter((name) => name && fs.existsSync(path.join(ROOT, 'src/components', name))))].sort();
    const pr = (subject.match(/\(#(\d+)\)|Merge pull request #(\d+)/) || []).slice(1).find(Boolean);
    // What it changed, by where it lives: the package (what npm users get), the docs site, the MCP server, CI.
    const areas = [...new Set(paths.map((p) => (/^(src|tools)\/|^package(-lock)?\.json$|^webpack|^\.babelrc$/.test(p) ? 'package'
      : /^docs\//.test(p) ? 'site' : /^mcp\//.test(p) ? 'mcp' : /^\.github\//.test(p) ? 'ci' : 'other')))];
    return { sha, date, subject, components, areas, ...(pr ? { pr: Number(pr) } : {}) };
  });
}

const releases = [];
const firstAuto = runs[0];
if (published[`${base}-alpha.1`] && firstAuto) {
  // Published by hand: the last commit on main before it went out stands for it.
  const at = published[`${base}-alpha.1`];
  const sha = sh('git', ['rev-list', '-1', `--before=${at}`, firstAuto.sha]).trim();
  releases.push({ version: `${base}-alpha.1`, publishedAt: at, sha, byHand: true, commits: commitsBetween(null, sha) });
}
let previous = releases[0]?.sha || null;
for (const release of runs) {
  const commits = previous === release.sha ? [] : commitsBetween(previous, release.sha);
  releases.push({ version: release.version, publishedAt: published[release.version], sha: release.sha, commits });
  previous = release.sha;
}

releases.reverse();
fs.writeFileSync(OUT, `${JSON.stringify({ repo: REPO, releases }, null, 1)}\n`);
console.log(`${releases.length} releases, ${releases.reduce((n, r) => n + r.commits.length, 0)} commits → ${path.relative(ROOT, OUT)}`);
