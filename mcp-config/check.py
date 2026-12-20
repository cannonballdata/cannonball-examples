"""Check the Cannonball MCP server answers, with no MCP client: the same JSON-RPC a client sends.

  python check.py              the no-key demo server
  CANNONBALL_KEY=cbf_... python check.py --key    the full server with your key

Standard library only. It never prints the key.
"""
import json, os, sys, urllib.request

with_key = "--key" in sys.argv
url = "https://app.cannonballdata.com/api/mcp" + ("" if with_key else "/demo")
headers = {"Content-Type": "application/json", "Accept": "application/json, text/event-stream"}
if with_key:
    headers["X-Api-Key"] = os.environ["CANNONBALL_KEY"]

def rpc(n, method, params=None):
    body = json.dumps({"jsonrpc": "2.0", "id": n, "method": method, "params": params or {}}).encode()
    with urllib.request.urlopen(urllib.request.Request(url, body, headers), timeout=30) as r:
        return json.load(r)["result"]

info = rpc(1, "initialize", {"protocolVersion": "2025-06-18", "capabilities": {}, "clientInfo": {"name": "check", "version": "1"}})
print("server:", info["serverInfo"]["title"])
print("tools:", ", ".join(t["name"] for t in rpc(2, "tools/list")["tools"]))
answer = rpc(3, "tools/call", {"name": "search_products", "arguments": {"q": "vegemite", "state": "QLD", "limit": 3}})
print("\n".join(c.get("text", "") for c in answer["content"])[:900])
