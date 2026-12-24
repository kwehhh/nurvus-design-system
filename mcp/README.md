# @nurvus/mcp

The NURVUS design system for coding agents. An [MCP](https://modelcontextprotocol.io) server that gives Claude Code,
Cursor, VS Code and any other MCP client what it needs to build with [@nurvus/ui](https://www.npmjs.com/package/@nurvus/ui):
every component with its props, rules and examples, the themes and their role tokens, the icons, the spacing scale,
and the guides, in the same words as [design.nurvus.ai](https://design.nurvus.ai/).

It runs on your machine (stdio), needs nothing but Node 18 or newer, and has no dependencies. The docs are built into
the package, so it answers offline and matches the @nurvus/ui it was built with.

## Add it

**Claude Code**

```bash
claude mcp add nurvus -- npx -y @nurvus/mcp
```

**Cursor** (`.cursor/mcp.json`), **Claude Desktop** (`claude_desktop_config.json`), or a project's `.mcp.json`:

```json
{
  "mcpServers": {
    "nurvus": { "command": "npx", "args": ["-y", "@nurvus/mcp"] }
  }
}
```

**VS Code** (`.vscode/mcp.json`):

```json
{
  "servers": {
    "nurvus": { "type": "stdio", "command": "npx", "args": ["-y", "@nurvus/mcp"] }
  }
}
```

## Tools

| Tool | What it gives |
|---|---|
| `list_components` | Every component, what it is for and the other names it goes by (toast, popup, chip). |
| `get_component` | One component: description, props (type, default, required), its rules, its examples (each in React, then in Respawn, then in React Native for a component @nurvus/native has), the import line. |
| `list_themes` | The nine themes, light or dark, what each is for, how to load and switch them. |
| `get_theme` | One theme: the value of every role token in it. |
| `get_tokens` | The 41 role tokens (`--nv-bg`, `--nv-text`, `--nv-accent`…), what each is for and the contrast it is checked at; the spacing steps and breakpoints. |
| `list_icons` | The icon names for `<Icon name>` and Button's `icon`, optionally filtered. |
| `get_guide` | A guide from the docs site: getting started, supported libraries, React, Respawn, applying a theme, spacing, typography, brand, writing, actions, adding a component. |
| `search` | Words across every component, guide and theme, and which tool reads each match. |

The server also tells the agent, when it connects, to read a component before using it, to follow the Writing and
Actions guides for labels and button placement, and to style with the role tokens instead of raw colors.

## Build it (in the nurvus-design-system repo)

```bash
npm ci                  # at the repo root: the build reads the components the way the docs site does
node mcp/build.mjs      # writes mcp/data.json
node mcp/server.mjs     # runs the server on stdio (an MCP client starts it for you)
```

To try a local build in Claude Code: `claude mcp add nurvus-local -- node /path/to/nurvus-design-system/mcp/server.mjs`.
`npm pack` / `npm publish` in `mcp/` run the build first (`prepack`).
