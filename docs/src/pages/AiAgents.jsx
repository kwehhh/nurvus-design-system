import React from 'react';
import { Table } from '@nurvus/ui';
import Example from '../examples/Example';
import { href } from '../router';
import { t } from '../i18n';
import T, { tx } from '../i18n/T';
import './Guides.scss';
import './AiAgents.scss';

// Get started > AI agents (2026-12-08): @nurvus/mcp, the design system for coding agents. Its code is the repo's
// mcp/ folder; mcp/README.md says the same for npm. Keep the tools table in step with mcp/server.mjs.

const CLAUDE_CODE = 'claude mcp add nurvus -- npx -y @nurvus/mcp';
const MCP_JSON = `{
  "mcpServers": {
    "nurvus": { "command": "npx", "args": ["-y", "@nurvus/mcp"] }
  }
}`;
const VS_CODE = `{
  "servers": {
    "nurvus": { "type": "stdio", "command": "npx", "args": ["-y", "@nurvus/mcp"] }
  }
}`;
const LOCAL = `npm ci                  # at the repo root
node mcp/build.mjs      # writes mcp/data.json from this checkout
claude mcp add nurvus-local -- node /path/to/nurvus-design-system/mcp/server.mjs`;

const TREE = `nurvus-design-system/         github.com/kwehhh/nurvus-design-system
├── src/                      @nurvus/ui: the components, themes and icons
│   ├── components/<Name>/    <Name>.tsx (props) + <Name>.md (rules, examples)
│   └── themes/               the nine themes + roles.json (the 41 tokens)
├── docs/                     this site, design.nurvus.ai
│   └── src/pages/            the guides: Writing, Actions, Spacing…
└── mcp/                      @nurvus/mcp
    ├── build.mjs             reads src/ and docs/, writes data.json
    ├── data.json             what the agent reads (built, not in git)
    ├── server.mjs            the MCP server: stdio, no dependencies
    ├── README.md             the setup, for npm
    └── package.json          npx -y @nurvus/mcp`;

const TOOLS = [
  { key: 'list_components', tool: 'list_components', gives: 'Every component, what it is for and the other names it goes by (toast, popup, chip).' },
  { key: 'get_component', tool: 'get_component', gives: 'One component: what it is, its props (type, default, required), its rules, its examples (each in React, then in Respawn, then in React Native for a component @nurvus/native has), the import line. The same as its page here.' },
  { key: 'list_themes', tool: 'list_themes', gives: 'The nine themes, light or dark, what each is for, how to load and switch them.' },
  { key: 'get_theme', tool: 'get_theme', gives: 'One theme: the value of every role token in it.' },
  { key: 'get_tokens', tool: 'get_tokens', gives: 'The 41 role tokens (--nv-bg, --nv-text, --nv-accent…), what each is for and the contrast it is checked at; the spacing steps and breakpoints.' },
  { key: 'list_icons', tool: 'list_icons', gives: 'The icon names for <Icon name> and a Button\'s icon, optionally filtered.' },
  { key: 'get_guide', tool: 'get_guide', gives: 'A guide from this site as text: getting started, supported libraries, React, Respawn, applying a theme, spacing, typography, brand, writing, actions, adding a component.' },
  { key: 'search', tool: 'search', gives: 'Words across every component, guide and theme, and which tool reads each match.' },
];

// From this repo to the agent's answer, step by step.
const FLOW = [
  ['This repo', 'The components with their .md, the themes, and this site\'s guides.'],
  ['mcp/build.mjs', 'Reads them the way this site does, and renders the guides to text.'],
  ['data.json', 'About 250 KB, inside the package. No network needed.'],
  ['npm: @nurvus/mcp', 'One release carries the docs as they were when it was built.'],
  ['Your machine', 'Your editor starts it with npx -y @nurvus/mcp, on stdio.'],
  ['Your agent', 'Asks get_component("Button"), get_guide("writing")… and builds with them.'],
];

/** The design system for coding agents: what @nurvus/mcp is, how to add it, where it lives. */
export default function AiAgents() {
  return (
    <div className="dx-page gd ai">
      <h1 className="dx-page-title">{ t('AI Agents (MCP)') }</h1>
      <p className="dx-lede"><T>
        <code>@nurvus/mcp</code> gives a coding agent the design system: every component with its props, rules and
        examples, the themes and their tokens, the icons and these guides, in this site&apos;s own words. It is an
        {' '}<a href="https://modelcontextprotocol.io">MCP</a> server, so Claude Code, Cursor, VS Code, Claude Desktop
        and any other MCP client can use it.
      </T></p>

      <h2 className="gd-h2"><T>Add It</T></h2>
      <p className="gd-p"><T><strong>Claude Code</strong>, in a terminal:</T></p>
      <Example owner="Guide" code={ CLAUDE_CODE } mode="static" lang="text" />
      <p className="gd-p"><T>
        <strong>Cursor</strong> (<code>.cursor/mcp.json</code>), <strong>Claude Desktop</strong>
        {' '}(<code>claude_desktop_config.json</code>), or a project&apos;s <code>.mcp.json</code>:
      </T></p>
      <Example owner="Guide" code={ MCP_JSON } mode="static" lang="text" />
      <p className="gd-p"><T><strong>VS Code</strong> (<code>.vscode/mcp.json</code>):</T></p>
      <Example owner="Guide" code={ VS_CODE } mode="static" lang="text" />
      <p className="gd-p"><T>
        It needs Node 18 or newer and nothing else: no dependencies, no account, no key. It runs on your machine,
        reads only the file it ships with, and sends nothing anywhere.
      </T></p>

      <h2 className="gd-h2"><T>What the Agent Can Ask</T></h2>
      <div className="dx-table-scroll" data-label={ tx('Tools') }>
        <Table
          className="gd-api"
          columns={ [
            { dataKey: 'tool', title: tx('Tool'), render: (v) => <code>{ v }</code> },
            { dataKey: 'gives', title: tx('What it gives'), render: (v) => tx(v) },
          ] }
          data={ TOOLS }
        />
      </div>
      <p className="gd-p"><T>
        When it connects, the server also tells the agent how to work with NURVUS: read a component before using it,
        follow <a href={ href('Patterns', 'Writing') }>Writing</a> and <a href={ href('Patterns', 'Actions') }>Actions</a>
        {' '}for labels and where buttons go, and style with the <a href={ href('Themes', 'Applying a theme') }>role
        tokens</a> and the <a href={ href('Foundations', 'Spacing') }>spacing scale</a>, never raw colors.
      </T></p>

      <h2 className="gd-h2"><T>Where It Lives</T></h2>
      <p className="gd-p"><T>
        In this repo, beside the components and this site, so it is built from the same files they are. Its own
        folder, <code>mcp/</code>, is its own npm package: <code>@nurvus/ui</code> carries no MCP code.
      </T></p>
      { /* A diagram, not code: no line numbers, no wrapping (it scrolls sideways on a phone). */ }
      <pre className="ai-tree" tabIndex={ 0 } role="region" aria-label={ tx("The repo's folders") }><code>{ TREE }</code></pre>
      <h3 className="gd-h3"><T>From This Repo to Your Agent</T></h3>
      <ol className="ai-flow" role="list">
        { FLOW.map(([title, text]) => (
          <li key={ title }>
            <strong>{ tx(title) }</strong>
            <span>{ tx(text) }</span>
          </li>
        )) }
      </ol>

      <h2 className="gd-h2"><T>How It Stays Current</T></h2>
      <ul className="gd-list">
        <li><T><strong>Built from the source:</strong> the props come from the components themselves and the rules from their <code>.md</code> files, read the way this site reads them; the guides are this site&apos;s pages rendered to text. Nothing is written twice.</T></li>
        <li><T><strong>One release, one moment:</strong> a release carries the docs as they were when it was built. <code>npx -y @nurvus/mcp</code> fetches the newest.</T></li>
        <li><T><strong>Tested before it ships:</strong> with the site's own checks, a test client connects to it: the handshake, every tool, and its answers against the files they came from.</T></li>
      </ul>

      <h2 className="gd-h2"><T>Run It from a Checkout</T></h2>
      <p className="gd-p"><T>To try a change before it is released:</T></p>
      <Example owner="Guide" code={ LOCAL } mode="static" lang="text" />
    </div>
  );
}
