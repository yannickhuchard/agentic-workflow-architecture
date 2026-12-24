# AWA plugin package

The package that is uploaded to the plugin directory: `plugin.json` (identity, listing, review cases, release notes), `mcp.json` (where the MCP server is) and `assets/` (icons).

The MCP server itself is in [`apps/mcp-server`](../../apps/mcp-server). What is ready, what is a placeholder and what only the publisher can do is in [`apps/mcp-server/SUBMISSION.md`](../../apps/mcp-server/SUBMISSION.md).

The address in `mcp.json` is the hosted server, `https://agentic-workflow-architecture.web.app/mcp`. To package the plugin for another address:

```bash
cd apps/mcp-server
npm run plugin:package -- https://<your host>/mcp --demo https://<recording>
```

which checks the package and writes it to `apps/mcp-server/dist/plugins/awa/`.

To use the server today, add the hosted address as a custom MCP server in developer mode, or install this package in Codex or the ChatGPT desktop app from the repository's local marketplace (`.agents/plugins/marketplace.json`): the steps are in **[Connect AWA to your AI assistant](../../docs/guides/connect-ai-assistants.md#chatgpt)**, which also covers Claude, Mistral, Cursor and Gemini CLI. In a conversation, ask it to help you model your own journey: it starts with `get_started` and every answer ends with the next steps.

If the hosted address changes, `npm run hosted:set -- https://<host>/mcp` in `apps/mcp-server` writes the new address into this package's `mcp.json` and into the other packages.
