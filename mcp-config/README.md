# MCP config for Claude Desktop, Cursor, VS Code and Claude Code

Ready-to-copy config files that connect your AI assistant to the [Cannonball MCP server](https://cannonballdata.com/docs/mcp), so it can look up Australian and New Zealand supermarket, liquor and hardware prices while you build: "what does Vegemite 380g cost at Coles, Woolworths and IGA in QLD, and how has it moved?". Prices are read daily from each retailer's public website.

Two servers, both remote (Streamable HTTP):

| Server | URL | Needs |
|---|---|---|
| `cannonball-demo` | `https://app.cannonballdata.com/api/mcp/demo` | Nothing. A fixed set of everyday products and the last 90 days. |
| `cannonball` | `https://app.cannonballdata.com/api/mcp` | A sign-in with your Cannonball account (OAuth), or your key in the `X-Api-Key` header. Every product. |

Get a free API key at https://app.cannonballdata.com/api-key: the Free plan is A$0 for 14 days, 100 requests a day and the last 7 days of history. No card needed.

## Cursor

Copy [`cursor/.cursor/mcp.json`](cursor/.cursor/mcp.json) into your project's `.cursor/mcp.json` (or `~/.cursor/mcp.json` for every project). Cursor signs you in to `cannonball` the first time it calls it. To use a key instead, add `"headers": { "X-Api-Key": "cbf_..." }` to that server, and keep the file out of git.

## VS Code (Copilot agent mode)

Copy [`vscode/.vscode/mcp.json`](vscode/.vscode/mcp.json) into your project's `.vscode/mcp.json`, then start the servers from the MCP view.

## Claude Desktop

Claude Desktop: Settings > Connectors > Add custom connector, URL `https://app.cannonballdata.com/api/mcp/demo` (or `.../api/mcp` and sign in). That is all most people need.

If you prefer the config file, or your version only runs local servers, [`claude-desktop/claude_desktop_config.json`](claude-desktop/claude_desktop_config.json) uses the `mcp-remote` bridge (Node 18+). Merge it into:

- macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

Replace `cbf_...` with your key, or delete the `cannonball` entry and keep only the demo. Restart Claude Desktop.

## Claude Code

```bash
claude mcp add --transport http cannonball-demo https://app.cannonballdata.com/api/mcp/demo
claude mcp add --transport http cannonball https://app.cannonballdata.com/api/mcp   # then /mcp to sign in
```

## Check it works

[`check.py`](check.py) sends the same JSON-RPC calls a client sends (standard library only):

```bash
python check.py                                   # the demo: lists the tools and searches "vegemite"
CANNONBALL_KEY=cbf_... python check.py --key      # the full server with your key
```

## Then ask

- "Use the cannonball-demo tools: compare Tim Tam Original prices in QLD at every chain."
- "What has Vegemite 380g cost at Coles every day for the last month?"
- "Which of the demo products are on special at Woolworths this week in NSW?"

Tools: `search_products`, `get_product`, `compare_prices`, `price_history`, `specials`; with a key also `cost_basket` (beta) and `account_status`. Each tool call is one API call and counts against your plan.

## Read more

- Tutorial: https://cannonballdata.com/docs/tutorials/mcp-claude-cursor
- MCP server docs: https://cannonballdata.com/docs/mcp
- API docs: https://cannonballdata.com/docs

The MCP server is for exploring and prototyping. Your app should call the [API](https://cannonballdata.com/docs/reference) directly from its server.
