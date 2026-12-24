# AWA plugin for coding assistants

Validate, show and simulate [Agentic Workflow Architecture](../../README.md) workflows and customer journeys from Claude Code, Cursor, Mistral Vibe and Gemini CLI. One folder holds the plugin in each assistant's format:

| File or folder | Read by | What |
|---|---|---|
| `.claude-plugin/plugin.json`, `.mcp.json` | Claude Code; Mistral Vibe reads the same format | The plugin `awa` and the hosted MCP server it connects to |
| `.cursor-plugin/plugin.json`, `mcp.json` | Cursor | The plugin `awa` and the hosted MCP server it connects to |
| `gemini-extension.json`, `GEMINI.md` | Gemini CLI | The extension `awa`, its MCP server and its context |
| `skills/agentic-workflow-architecture/` | all | The AWA skill, a copy of [`skills/agentic-workflow-architecture`](../../skills/agentic-workflow-architecture) |
| `skills/start/`, `validate/`, `show/`, `simulate/`, `example/`, `present/`, `film/`, `handover/`, `next/` | Claude Code, Cursor, Mistral Vibe | The commands: `/awa:start [description]` models a journey step by step from nothing, `/awa:present [audience]` summarises and promotes it, `/awa:handover` writes its files with an `index.html`; `/awa:next` says what is left and when it is finished; `/awa:validate <file>`, `/awa:show <workflow>`, `/awa:simulate <workflow> [outputs]`, `/awa:example`, `/awa:film [record] [customer] [mp4]`. `/awa:film` plays the film of a journey in the conversation, or writes it as an MP4 video with `skills/film/scripts/film.mjs` (a copy of `tools/video/film.mjs`; it needs Node.js, ffmpeg and Playwright), and puts AI pictures of the journey in it with `skills/film/scripts/illustrate.mjs` (a copy of `tools/video/illustrate.mjs`) and background music from Openverse (CC0, Public Domain Mark or CC BY, credited on the closing card) with `skills/film/scripts/music.mjs` (a copy of `tools/video/music.mjs`) |
| `rules/awa-documents.mdc` | Cursor | The rule for `.awa.json` and `.journey.json` files (also in [`.cursor/rules`](../../.cursor/rules)) |
| `server/start.mjs` | all | Optional: starts the AWA MCP server ([`apps/mcp-server`](../../apps/mcp-server)) over stdio from a clone of this repository, instead of the hosted one |
| `assets/` | Claude Code, Cursor, the MCP Bundle | Icons |

The MCP server has twelve tools: `get_started` (where to start: the steps toward a goal, starter documents and fresh ids, what is left and when it is finished), `validate_document`, `show_workflow`, `simulate_workflow`, `show_journeys`, `simulate_journey`, `load_claims_example`, `show_dashboard`, `show_film`, `show_map`, `make_dossier` and `plan_illustrations`. Everything is a simulation: no tool, command, model or production system is called, and nothing is stored. `plan_illustrations` only plans the pictures of a journey; the assistant draws them with its own image model, if it has one, and `/awa:film` puts them in the film with `skills/film/scripts/illustrate.mjs`.

**Install it:** follow [Connect AWA to your AI assistant](../../docs/guides/connect-ai-assistants.md). In Claude Code: `/plugin marketplace add yannickhuchard/agentic-workflow-architecture`, then `/plugin install awa@agentic-workflow-architecture`.

## What the plugin connects to, and what it sends

The plugin connects to one host: the hosted AWA MCP server at `https://agentic-workflow-architecture.web.app/mcp` (Firebase Hosting in front of Google Cloud Run, region europe-west1). It needs no account, no key and no clone.

- **What is sent:** only the arguments of the tool the assistant calls, that is the AWA documents (workflows, journeys, simulated outputs, events) it passes to validate, show or simulate them.
- **What the server does with them:** it validates or simulates them in memory and answers. Every tool is read-only (`readOnlyHint`): no tool, command, model, HTTP call or production system named in a document is executed, and nothing is stored. The server keeps no session and writes no request to a log.
- **What the platform records:** Google Cloud Run keeps its standard request logs (time, path, status, IP address, user agent), not the request body.
- **No other destination:** the plugin's skills and commands send nothing anywhere else.

The privacy notice is at <https://agentic-workflow-architecture.web.app/privacy>.

## Running the server on your own computer

`server/start.mjs` starts the server over stdio from a built clone of this repository instead, for anyone who prefers not to use the hosted one (`"command": "node", "args": ["<plugin folder>/server/start.mjs"]`). It looks for the clone in this order and starts the first one it finds:

1. `AWA_REPOSITORY`, the folder the user gave (Claude Code's option **AWA repository folder**, Cursor's variable, Gemini CLI's setting);
2. the repository around this folder, when the plugin is used where it lies in the clone (a Claude Code marketplace added from the clone, a linked Gemini CLI extension, a symbolic link in `~/.vibe/plugins` or `~/.cursor/plugins/local`);
3. the project the assistant works in, when it is the clone.

When it finds none, or the clone is not built, it says so on standard error, with the commands to run, and stops.

`npm run hosted:set -- https://<host>/mcp` in `apps/mcp-server` points every manifest here at a hosted address; they point at `https://agentic-workflow-architecture.web.app/mcp`.

## Keep the copies equal

The AWA skill and the Cursor rule exist in more than one place. Edit the folder [`skills/agentic-workflow-architecture`](../../skills/agentic-workflow-architecture) (its `SKILL.md`, `references/`, `assets/` and `scripts/`) and copy the whole folder to `skills/agentic-workflow-architecture/` here and to `.agent/skills/agentic-workflow-architecture/` (from the repository root: `for d in plugins/awa-code/skills .agent/skills; do rm -rf $d/agentic-workflow-architecture && cp -r skills/agentic-workflow-architecture $d/; done`); edit `rules/awa-documents.mdc` here and copy it to `.cursor/rules/`. `npm test` in `apps/mcp-server` fails while they differ.

## Check it

```bash
claude plugin validate plugins/awa-code       # the Claude Code plugin
claude plugin validate .                      # the marketplace
cd apps/mcp-server && npm test                # every manifest, and the server started from each configuration
cd apps/mcp-server && npm run clients:schemas # the manifests against the schemas each format publishes
```
