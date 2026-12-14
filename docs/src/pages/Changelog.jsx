import React from 'react';
import { Callout, Tag } from '@nurvus/ui';
import { components } from 'virtual:nurvus-docs';
import changelog from '../changelog.json';
import { useLatestVersion } from '../components/Header';
import { href } from '../router';
import './Changelog.scss';

const GITHUB = `https://github.com/${changelog.repo}`;
const known = new Set(components.map((c) => c.name));
const short = (sha) => sha.slice(0, 7);
const day = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
const month = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
// A commit's words as text, `code` drawn as code; nothing else is read as markup (a subject can say "<label>").
const words = (text) => text.split(/(`[^`]+`)/).map((bit, i) => (/^`[^`]+`$/.test(bit) ? <code key={ i }>{ bit.slice(1, -1) }</code> : bit));
const alpha = (version) => Number((version.match(/alpha\.(\d+)$/) || [])[1] || 0);

// Where a change landed, when not in the package itself (tools/changelog.mjs reads it from the files it touched).
const AREA = { site: 'Docs site', mcp: 'MCP server', ci: 'Publishing', other: 'Repository' };

/** The components a change touched, each a link to its page; past six, the rest behind "and N more". */
function Components({ names }) {
  const links = names.map((name) => (known.has(name) ? <a key={ name } href={ href('Components', name) }>{ name }</a> : <span key={ name }>{ name }</span>));
  const join = (list) => list.map((link, i) => <React.Fragment key={ i }>{ i > 0 && ', ' }{ link }</React.Fragment>);
  if (links.length <= 6) return <span className="cl-components">{ join(links) }</span>;
  return (
    <span className="cl-components">
      { join(links.slice(0, 6)) }
      <details className="cl-more"><summary>{ `and ${links.length - 6} more` }</summary>{ join(links.slice(6)) }</details>
    </span>
  );
}

/** One change: what it did (the commit's own words), then the components it touched, where, and its commit. */
function Change({ commit }) {
  const where = commit.areas.includes('package') ? null : commit.areas.map((a) => AREA[a]).filter(Boolean).join(', ');
  return (
    <li className="cl-change">
      <span className="cl-what">{ words(commit.subject) }</span>
      <span className="cl-meta">
        { commit.components.length > 0 && <Components names={ commit.components } /> }
        { where && <Tag>{ where }</Tag> }
        { commit.pr && (
          <a href={ `${GITHUB}/pull/${commit.pr}` } target="_blank" rel="noopener noreferrer" aria-label={ `Pull request ${commit.pr} on GitHub (opens in a new tab)` }>{ `#${commit.pr}` }</a>
        ) }
        <a className="cl-sha" href={ `${GITHUB}/commit/${commit.sha}` } target="_blank" rel="noopener noreferrer" aria-label={ `Commit ${short(commit.sha)} on GitHub (opens in a new tab)` }>{ short(commit.sha) }</a>
      </span>
    </li>
  );
}

function Release({ release }) {
  const id = `v-${release.version.replace(/\W+/g, '-')}`;
  const list = <ul className="cl-changes">{ release.commits.map((c) => <Change key={ c.sha } commit={ c } />) }</ul>;
  return (
    <section className="cl-release" aria-labelledby={ id }>
      <h3 className="cl-version" id={ id }>
        { `v${release.version}` } <span className="cl-date">{ day(release.publishedAt) }</span>
      </h3>
      { release.byHand ? (
        <>
          <p className="cl-note">
            The first version on npm, published by hand before releases were automatic. The commit it was built from
            was not recorded, so these are the { release.commits.length } commits on main before it went out,
            from { day(release.commits[0].date) } on.
          </p>
          <details className="cl-more"><summary>{ `Show the ${release.commits.length} commits` }</summary>{ list }</details>
        </>
      ) : release.commits.length > 0 ? list : <p className="cl-note">Published again, with no changes.</p> }
    </section>
  );
}

/**
 * What changed in each release of @nurvus/ui, newest first (John, 13 Dec 2026, round 18: "a changelog page...
 * where it links what happened in each release version, including PR links to affected components"). Drawn from
 * docs/src/changelog.json, which tools/changelog.mjs writes from the record: the runs that published each version,
 * and the commits on main between them. NURVUS's changes go straight to main, so a change links its commit, and a
 * pull request where it had one. A release newer than the file says so, rather than looking like the last.
 */
export default function Changelog() {
  const latest = useLatestVersion();
  const newest = changelog.releases[0];
  const behind = latest && newest && alpha(latest) > alpha(newest.version);
  const months = [];
  changelog.releases.forEach((release) => {
    const name = month(release.publishedAt);
    if (months.length === 0 || months[months.length - 1].name !== name) months.push({ name, releases: [] });
    months[months.length - 1].releases.push(release);
  });
  return (
    <div className="dx-page cl">
      <h1 className="dx-page-title">Changelog</h1>
      <p className="dx-lede">What changed in each release of <code>@nurvus/ui</code>, newest first.</p>
      <p className="cl-intro">
        Each change links the components it touched and its commit on GitHub: changes go straight to main, not
        through pull requests. Docs site, MCP server or Publishing marks a change that left the package as it was.
      </p>
      { behind && (
        <Callout tone="info" title={ `v${latest} is out` }>
          This page lists the releases up to v{ newest.version }. The changes since are
          on <a href={ `${GITHUB}/compare/${newest.sha}...main` } target="_blank" rel="noopener noreferrer">GitHub</a>.
        </Callout>
      ) }
      { months.map((m) => (
        <React.Fragment key={ m.name }>
          <h2 className="dx-section-title">{ m.name }</h2>
          { m.releases.map((release) => <Release key={ release.version } release={ release } />) }
        </React.Fragment>
      )) }
    </div>
  );
}
