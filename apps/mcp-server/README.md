# AWA MCP server

An MCP server for [Agentic Workflow Architecture](../../README.md) documents, with MCP Apps widgets. It lets an AI client (ChatGPT, Claude, an IDE agent, any MCP client) validate, show and simulate AWA workflows and customer journeys.

- **Stateless.** Documents are passed inline, as JSON, with each call. Nothing is kept when the call returns. There are no accounts.
- **Simulation only.** No tool binding, command, HTTP call, model or production system is ever called. See [What simulation means here](#what-simulation-means-here).
- **Self-contained widgets.** The views are the ones in [`tools/visualization`](../../tools/visualization), bundled into single HTML resources that make no network request.

The plugin package for the ChatGPT plugin directory is in [`plugins/awa`](../../plugins/awa); the plugin for Claude Code, Cursor, Mistral Vibe and Gemini CLI is in [`plugins/awa-code`](../../plugins/awa-code). **[Connect AWA to your AI assistant](../../docs/guides/connect-ai-assistants.md)** gives the steps for every assistant. What is ready and what remains for each package is in [SUBMISSION.md](SUBMISSION.md).

## Tools

| Tool | What it does | View |
|---|---|---|
| `validate_document` | Checks one workflow or journey document against the AWA schema and its integrity rules, and returns each problem in plain words | none |
| `show_workflow` | Shows a workflow as a graph: activities with actor type and role, decisions, events, and the data that moves (inputs, outputs, contexts read and written, access) | workflow graph |
| `simulate_workflow` | Runs a workflow once in simulation and replays it: path, decisions, waits, simulated tool calls, failures, and a cost if you give rates | run replay |
| `show_journeys` | Shows customer journeys from a portfolio export, or from journey and workflow documents with events to play | journey view |
| `simulate_journey` | Plays business events through an in-memory `AwaRuntime` in simulation and shows the result | journey view |
| `load_claims_example` | Opens the bundled fictional claims example (3 journeys, 5 workflows, 6 customers) and hands out its documents | journey view |
| `show_dashboard` | The measures of journeys and workflows (specification section 21) from a portfolio, from a simulation, or from the example: who is stuck and who is to act, outcomes per journey and stage, how each workflow's runs went. The widget receives only what the measures read: no input, output, reasoning or tool result | dashboard |
| `show_film` | Tells a journey as a short film (about two and a half minutes): one customer followed moment by moment, the work behind the moments that matter, then every customer, the measures and what to change first. From a portfolio, a simulation or the example | journey view |
| `show_map` | Shows a journey on one page, like a whiteboard: its stages side by side, who does what in each, milestones and ways out. Written by the assistant, or drafted from a journey | map |
| `make_dossier` | The dossier of a journey record as one self-contained HTML document: customers' stories in their own voice, each sentence citing journal records, the analysis and the recommendations ranked by impact over effort; a professional or a client edition. Returned as an HTML resource; PDF and DOCX come from `awa dossier` | none |

The dashboard widget is built from `tools/visualization/dashboard.html`; [Adding a widget](#adding-a-widget) describes how, as the pattern for the next one.

Every tool is annotated `readOnlyHint: true`, `destructiveHint: false`, `openWorldHint: false`, and declares the `noauth` security scheme. Results have three parts: a sentence in `content`, a summary a model can read in `structuredContent`, and the data the view draws in `_meta.awa`.

## Run it

Node 20 or later. The server uses the TypeScript SDK through `file:../../sdk/typescript`, so the SDK must be built first (its `dist/` is not in the repository):

```bash
cd sdk/typescript && npm install && npm run build
```

```bash
cd apps/mcp-server && npm install
```

```bash
npm start                # Streamable HTTP on http://127.0.0.1:8787/mcp
```

```bash
npm run start:stdio      # stdio, for clients that start the server themselves
```

### Connect a client

The full steps for each assistant, with what you should see and what to do when it fails, are in **[Connect AWA to your AI assistant](../../docs/guides/connect-ai-assistants.md)**. In short:

**MCP Inspector** (no account): `npx @modelcontextprotocol/inspector@latest`, choose Streamable HTTP, enter `http://127.0.0.1:8787/mcp`. If the Inspector's page sends an `Origin` header, allow it: `AWA_MCP_ALLOWED_ORIGINS=http://localhost:6274 npm start`.

**Claude Code**: install the plugin from this repository's marketplace (`/plugin marketplace add <clone>`, then `/plugin install awa@agentic-workflow-architecture`). It brings the server, the AWA skill and four commands.

**Claude Desktop**: `npm run bundle:mcpb` builds `dist/awa-workflows-<version>.mcpb`, an MCP Bundle that Claude Desktop installs with a double-click (manifest in [`mcpb/manifest.json`](mcpb/manifest.json)).

**Other clients that start a local server** (Cursor, Mistral Vibe, Gemini CLI, Codex): use stdio. [`clients/stdio.json`](clients/stdio.json) is the entry to add to the client's MCP configuration, with the absolute path of the clone filled in; [`clients/mistral-vibe.toml`](clients/mistral-vibe.toml) is the same for Mistral Vibe. `../../plugins/awa-code/server/start.mjs` starts the server too, and says what to build when something is missing.

**Clients that connect to a local address**: [`clients/local-development.json`](clients/local-development.json) (`http://127.0.0.1:8787/mcp`).

**ChatGPT in developer mode**: ChatGPT reaches a server over public HTTPS, not on your loopback. Open a tunnel to the port (for example `ngrok http 8787`), then start the server telling it the address it is reached at, so that it accepts that host name while still listening on the loopback only:

```bash
AWA_MCP_PUBLIC_URL=https://<your-subdomain>.ngrok.app/mcp npm start
```

In ChatGPT open Plugins, select the plus button, then "Add custom MCP server", paste the same address, and choose no authentication. Refresh the connection after you change the server.

**claude.ai, Le Chat and other hosted clients** also need the public HTTPS address: add it as a custom connector. [`clients/remote-connector.json`](clients/remote-connector.json) has the name, description and settings to paste.

**When the server is hosted**, `npm run hosted:set -- https://<host>/mcp` writes its address into every package.

The embedded views appear in clients that support MCP Apps. In other clients the tools answer in text and structured content.

> These connection steps follow the clients' documentation. The server was verified with the MCP SDK's client over stdio and HTTP and with a test host in Chromium; it was not connected to ChatGPT or Claude by its author. See [SUBMISSION.md](SUBMISSION.md).

### Configuration

| Variable | Meaning | Default |
|---|---|---|
| `AWA_MCP_HOST` | Interface to listen on | `127.0.0.1` |
| `AWA_MCP_PORT`, `PORT` | Port | `8787` |
| `AWA_MCP_ALLOWED_ORIGINS` | Comma-separated browser origins allowed to call | none |
| `AWA_MCP_PUBLIC_URL` | `https://<host>/mcp`. Turns on public mode: only that host name is answered. Required to listen on anything but the loopback | unset |
| `AWA_MCP_ALLOWED_HOSTS` | Further host names answered in public mode (a platform's own domain) | none |
| `AWA_MCP_OPENAI_CHALLENGE` | Token served as plain text at `/.well-known/openai-apps-challenge`, for domain verification | unset |
| `AWA_MCP_WIDGET_DOMAIN` | An https origin declared as the widgets' own domain (`_meta.ui.domain`), if the directory asks for one | unset |
| `AWA_MCP_MAX_CONCURRENT` | Requests handled at once; more are answered 503 | `8` |
| `AWA_MCP_RATE_LIMIT` | `on` or `off`: rate limits per client, in public mode. Never applied on the loopback | `on` in public mode |
| `AWA_MCP_RATE_PER_MINUTE`, `AWA_MCP_RATE_BURST` | Requests a minute per client, and how many may come at once | `60`, `20` |
| `AWA_MCP_RATE_HEAVY_PER_MINUTE`, `AWA_MCP_RATE_HEAVY_BURST` | The same for calls that run the simulator | `20`, `10` |
| `AWA_MCP_RATE_KEY_FACTOR` | How many times the anonymous budget a client with an API key gets | `10` |
| `AWA_MCP_RATE_PEER_FACTOR` | How many times the anonymous budget one forwarding address gets (`0`: no such budget) | `10` |
| `AWA_MCP_RATE_TRUSTED_PROXIES` | Proxies in front of the server that append to `X-Forwarded-For`: `0` reads the socket's address, `1` Cloud Run alone, `2` Firebase Hosting then Cloud Run | `1` |
| `AWA_MCP_API_KEYS` | Comma-separated SHA-256 hashes (hexadecimal) of the API keys. Never the keys themselves: `npm run key:new` prints a key and its hash | none |
| `AWA_MCP_DEBUG` | Send the SDK's progress lines to standard error | unset |

## Security

The HTTP entry point ([`src/http.js`](src/http.js)):

- listens on the loopback only, and refuses to start on another interface unless `AWA_MCP_PUBLIC_URL` is set;
- answers only requests whose `Host` header is a loopback name (in public mode: the configured host names). This stops DNS rebinding;
- refuses any request with an `Origin` that was not allowed by name. This stops a web page from calling the server;
- reads at most 1 MB of body, declared or streamed, and answers 413 beyond;
- answers `POST /mcp`, `GET /health` (also `/healthz`, which Cloud Run keeps for itself) and, if configured, the domain-verification token; everything else is 404 or 405;
- sends `Cache-Control: no-store` and `X-Content-Type-Options: nosniff`;
- in public mode, limits how often each client may call it (below);
- creates a new server object for each request and keeps no session.

Public mode needs no authentication, because the server holds no data and no account: every tool is declared `noauth`. An optional API key raises a client's limits; it grants nothing else. [docs/oauth.md](docs/oauth.md) describes what OAuth would take, for directories that ask for it.

Inputs ([`src/schemas.js`](src/schemas.js), bounds in [`src/limits.js`](src/limits.js)): every tool takes a strict object (unknown properties are refused). A document is at most 400 kB, a portfolio 900 kB, a brand 300 kB, the dossier's options 100 kB and its evidence report 300 kB, nesting at most 48 levels; at most 12 workflows, 6 journeys and 100 events per call; every text has a maximum length; property names `__proto__`, `constructor` and `prototype` are refused. A document is never an address: the server does not fetch. A simulation stops after 400 steps, 200 tokens or 8 seconds, and any tool call is answered with an error after 20 seconds. `tests/limits.test.js` reads every tool's published schema, checks that each input has a bound, and sends each one a value past it.

### Rate limits and API keys

In public mode ([`src/rate-limit.js`](src/rate-limit.js)) each client has a token bucket: 60 requests a minute with a burst of 20, and, for calls that run the simulator, 20 a minute with a burst of 10. An assistant in a normal session stays far below. Past the budget the server answers `429 Too Many Requests` with `Retry-After` (seconds) and a JSON-RPC error the client can show:

```json
{"jsonrpc":"2.0","id":7,"error":{"code":-32029,"message":"Too many simulations from this client: retry in 3 seconds. …","data":{"retry_after_seconds":3,"limit":"heavy"}}}
```

**Per instance.** The buckets live in each instance's memory; the service keeps no state. The ceiling across a deployment is the limit times the number of instances (0 to 10 on Cloud Run), and a client whose requests land on several instances gets a budget on each.

**Which calls are heavy.** Measured on one core of the build machine, at the input limits (100 events, the 737 kB example portfolio), CPU time per call after the first:

| Call | CPU time |
|---|---|
| `validate_document`, `show_workflow`, `load_claims_example` | 1 to 15 ms |
| `make_dossier`, `show_journeys` (from a portfolio) | 10 to 50 ms |
| `show_dashboard`, `show_film` (from a portfolio or the example) | 6 to 70 ms |
| `simulate_workflow` (a 400-step loop) | 25 ms; 300 ms on a cold instance |
| `simulate_journey`, and `show_journeys`, `show_dashboard`, `show_film`, `show_map` given events to simulate | 130 to 270 ms |

So the heavy budget applies to `simulate_workflow`, `simulate_journey`, and to `show_journeys`, `show_dashboard`, `show_film` and `show_map` when they are given journeys, workflows or events to simulate (`show_map` with a map written by the caller, or a portfolio, stays light). `make_dossier` is light: it reads a record and runs nothing.

**Who a client is.** A client is known by its address, read from `X-Forwarded-For` only in public mode. Behind Firebase Hosting and Cloud Run the header reads `<entries the client sent>, <client>, <Hosting>`: Hosting writes the address the request came from, then Cloud Run's front end appends the address of Hosting, which reached it. With `AWA_MCP_RATE_TRUSTED_PROXIES=2` the server reads the second entry from the right, the one Hosting wrote; entries further left were written by the client and are never read. A request sent straight to the `run.app` address has one entry fewer, written by Cloud Run's front end, and the server reads that one. A client that calls `run.app` directly and adds a forged entry is read by its forged entry, but the address Cloud Run's front end saw is charged too, with ten times the anonymous budget (`AWA_MCP_RATE_PEER_FACTOR`), so forging buys little. IPv6 addresses count by their /64. The Hosting header shape comes from published reports, not from Google's documentation: [deploy/README.md](../../deploy/README.md#check-the-rate-limits) gives a two-minute check after each change of platform.

**API keys.** `npm run key:new` prints a random key (`awa_` and 32 random bytes) and its SHA-256 hash. Give the key to the client it is for; put only the hash in `AWA_MCP_API_KEYS` (several, comma-separated). A request that carries `Authorization: Bearer <key>` whose hash is listed is charged to the key, with ten times the anonymous budget (`AWA_MCP_RATE_KEY_FACTOR`), wherever it comes from. A missing or unknown key is not an error: the request is anonymous. Every hash is compared, in constant time. Neither keys nor hashes are logged; the server logs nothing per request. To revoke a key, remove its hash and redeploy.

**What is kept.** A client's address, or a key's position in the list, names its bucket in memory. A bucket is forgotten once it has filled up again: with the defaults, within 40 seconds of the client's last request (20 to 30 seconds to refill, swept every 10). At most 50,000 are kept. Nothing is written to disk or to a log.

### What simulation means here

A document comes from a conversation and is not trusted. [`src/simulation.js`](src/simulation.js) is the only place that creates a `WorkflowEngine` or an `AwaRuntime`, and it creates them so that nothing a document names is executed:

- every actor type (application, AI agent, human, robot) is replaced by one simulated actor, so the SDK's own actors are never constructed;
- the engine runs with `simulate: true`: its tool runner records a call as simulated and executes no binding. Command bindings are also refused by policy and are not attempted;
- no model provider, API key, knowledge base, journal file, checkpoint directory, runtime store, decision engine or event sink is supplied;
- the clock is virtual: timers, deadlines and retry delays advance it instead of waiting;
- a run stops after 400 steps, 200 tokens or 8 seconds.

A simulated activity returns what the caller scripts in `simulated_outputs` and nothing else. A run whose conditions read business data therefore stops with `NO_ROUTE` or `CONTRACT_VIOLATION` until the caller supplies it; the tool says so. A cost is computed only from the rates and usage the caller gives.

[`tests/simulation-safety.test.js`](tests/simulation-safety.test.js) checks this with a workflow whose tools would create a file, call an HTTP endpoint and a JSON-RPC endpoint: no file appears, no request arrives, no process starts, no connection opens. A control in the same file runs the same workflow through the SDK with simulation off and confirms that the file is then created and the endpoints are reached, so the test would notice an execution.

### Widgets

Each widget is one HTML document: a view from `tools/visualization` with its local scripts inlined, sample data left out, and three scripts added: [`network-off.js`](src/widgets/network-off.js) first (it disables `fetch`, `XMLHttpRequest`, `EventSource` and `WebSocket`, because the views can load a record from an address when opened as ordinary pages), then [`host-bridge.js`](src/widgets/host-bridge.js) (the MCP Apps bridge) and a few lines that hand the tool result to the view.

They are declared with an empty Content-Security-Policy domain list (`_meta.ui.csp` and `openai/widgetCSP`), take the host's maximum height and display mode (inline and fullscreen), and escape what they draw: the views use their own `esc` on every value, and the added code does the same.

Theme: the workflow and replay widgets follow the host's light or dark theme. The journey view is drawn dark in both: its stage is a fixed dark design, and it is scaled to its frame (it is designed for 1440 by 900, so it is small on a phone when shown inline).

Brand: every tool with a widget takes an optional `brand`, a company's DESIGN.md text or a brand.json object, inline ([tools/visualization/README.md, Branding](../../tools/visualization/README.md#branding)). The server reads it as the view will, refuses it when it cannot be read or when its logo is not a `data:` URL (the server and the widgets reach no network), and reports in `structuredContent.brand` the name and every token the view leaves out or adjusts. The widget is given the brand in `_meta.awa.brand` and applies it with `awa-brand.js`: colours, the corner radius, the name and the logo. Fonts are used only when the host already has them, since a widget loads nothing; the views fall back to their own. The colours of states keep their hue and are adjusted for contrast.

Language: every tool with a widget, and `make_dossier`, takes an optional `lang` (`en`, `fr`, `de` or `lb`). A widget says its view in that language, or, when the call names none, in the host's locale (`hostContext.locale`, or `window.openai.locale` in ChatGPT) when it is one of these; the reader can then change it with the view's switcher. The journey widget gets the story, the recommendations and the film in English with what differs in each other language (`_meta.awa.translations`), so it changes language without another call. Each widget carries the catalogues of its view, with only the messages its code asks for ([tools/visualization/README.md, Languages](../../tools/visualization/README.md#languages)). The map widget carries none: `show_map` writes a drafted map's lanes and sections, and the map's buttons, in the call's `lang` (English without one), and shows a map you write as written. The text results for the model stay in English.

One hook was added to a view for this: `window.AWA_show = show;` in `tools/visualization/journey.html`. The replay view already exposed `window.AWAReplay`.

## Adding a widget

A widget is one entry in `WIDGETS` in [`src/widgets.js`](src/widgets.js). `bundle_widget` does the work: it inlines the HTML file's local scripts, leaves out the ones you name, adds your styles and scripts, and refuses the result if anything in it would load from elsewhere.

This is how the dashboard (`tools/visualization/dashboard.html`) was added:

1. In `src/widgets.js`, add (a commented copy is already there):

   ```js
   dashboard: {
       uri: 'ui://awa/dashboard-v1.html',
       description: 'Key figures of journeys and runs…',
       bundle: { html: view('dashboard.html'), drop: ['dashboard-sample.js'], scripts: [own('host-bridge.js'), own('dashboard-bridge.js')] },
   },
   ```

2. Write `src/widgets/dashboard-bridge.js`. It is the same forty lines as [`journey-bridge.js`](src/widgets/journey-bridge.js): connect, and in `onResult` hand `result._meta.awa` to the view.

   ```js
   var host = window.AWA_HOST.connect({
       name: 'awa-dashboard',
       onResult: function (result) { var awa = result._meta && result._meta.awa; if (awa && awa.view === 'dashboard') window.AWA_dashboard_show(awa.kpis); },
       preferredHeight: function (width) { return 640; },
   });
   ```

   If the view has no function to receive data, add one to it, as `journey.html` has `window.AWA_show`.

3. In [`src/server.js`](src/server.js), register the tool and pass `{ widget: 'dashboard', … }`. The resource, its metadata and the tool's `_meta.ui.resourceUri` follow from the entry.

4. Add the tool to `TOOLS` in `tests/tools.test.js` and to `EXPECTED_TOOLS` and `CALLS` in `scripts/verify-widgets.mjs`, with a block that delivers the result and checks what is drawn. `tests/widgets.test.js` already checks every entry of `WIDGETS`.

Change the version in the `uri` when the HTML changes in a way a host must not serve from its cache. The earlier addresses keep answering, with today's view.

## Tests and verification

```bash
npm test
```

runs the unit tests: the tools, the input limits of every tool, statelessness, simulation safety, the HTTP entry point (Host, Origin, body limit, loopback, public mode), the rate limits and API keys, stdio, the widget bundler and the plugin package.

```bash
NODE_PATH=$(npm root -g) npm run verify
```

needs Playwright with Chromium. It lists the tools and resources through an MCP client, calls every tool, then loads each widget in Chromium inside a fake MCP Apps host (an iframe sandboxed without same-origin access, served with a policy that allows no network), delivers the tool results through the bridge and checks what is drawn: the example at every height of the journey view, simulated journeys, the workflow graph and its Data tab, the replay stepped through, hostile names shown as text, a brand given inline (colours, name and a data: logo, with nothing fetched), light and dark themes, maximum height, fullscreen, a 390 px wide frame, that every message a widget sends is valid against the MCP Apps SDK's schemas, and that no request leaves the page. Screenshots and `verification.json` go to `artifacts/verify/`. `npm run preview` serves the fake host for you to look at.

```bash
npm run plugin:check
```

checks `plugins/awa` against the submission rules and lists the placeholders.

```bash
npm run clients:schemas
```

downloads the JSON Schemas that Claude Code, Cursor and MCP Bundles publish and checks the client manifests against them (`npm test` checks the same manifests offline and starts the server from each configuration, in `tests/clients.test.js`).

CI does not run these yet. A job would be: build the SDK, `npm ci` here, `npm test`, then `npx playwright install chromium` and `npm run verify` with `--playwright-module` pointing at Playwright.

## Layout

| Path | What |
|---|---|
| `src/server.js` | The tools and resources |
| `src/simulation.js` | The simulation boundary |
| `src/awa.js` | Validation in plain words, the data view of a workflow, summaries |
| `src/schemas.js`, `src/limits.js` | Input schemas and bounds, and the default rate limits |
| `src/rate-limit.js` | Rate limits per client, the client's address, API keys |
| `src/widgets.js`, `src/widgets/` | The widget bundler, the bridge and what is added to each view |
| `src/http.js`, `src/start.js` | HTTP and stdio entry points |
| `docs/oauth.md` | What OAuth would take for this server |
| `src/example.js` | The bundled claims example |
| `scripts/` | Widget verification, plugin check and packaging, the MCP Bundle build (`build-mcpb.mjs`), the Add to Cursor links (`cursor-link.mjs`), the switch to the hosted address (`set-hosted-address.mjs`), the client schema check, a new API key (`new-key.mjs`) |
| `mcpb/` | The MCP Bundle manifest for Claude Desktop |
| `legal/` | Privacy notice, terms, support page |
| `clients/` | Configuration snippets for MCP clients: stdio, local HTTP, Mistral Vibe, remote connector |
