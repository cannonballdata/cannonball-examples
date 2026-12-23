# Cannonball examples

Australian and New Zealand supermarket prices, with the history, from the [Cannonball API](https://cannonballdata.com/docs): Coles, Woolworths, IGA, ALDI, Woolworths NZ, New World and PAK'nSAVE, plus Dan Murphy's, BWS, Liquorland and Bunnings. Prices are read daily from each retailer's public website, by state (New Zealand: by region).

History starts on 29 September 2026 for the Australian supermarkets and on 10 October 2026 for New Zealand, liquor and hardware. It grows by a day every morning.

## Starter templates

Small apps that work end to end. Each needs only a Cannonball API key, `CANNONBALL_API_KEY`.

| Template | What it is | One click |
|---|---|---|
| [`nextjs-price-tracker`](nextjs-price-tracker) | Grocery price tracker web app: pick products, see today's price at every chain, chart each one's history. Next.js; every call server-side. | [Deploy with Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fcannonballdata%2Fcannonball-examples%2Ftree%2Fmain%2Fnextjs-price-tracker&env=CANNONBALL_API_KEY&envDescription=Your%20Cannonball%20API%20key&envLink=https%3A%2F%2Fapp.cannonballdata.com%2Fapi-key&project-name=grocery-price-tracker&repository-name=grocery-price-tracker) |
| [`liquor-price-alerts`](liquor-price-alerts) | Liquor price-drop alert bot: posts to Discord or Telegram when a watched bottle drops below your target. Deno, no dependencies. | [Deploy on Deno](https://console.deno.com/new?clone=https://github.com/cannonballdata/cannonball-examples&path=liquor-price-alerts) |
| [`home-assistant`](home-assistant) | Home Assistant integration (HACS): sensors for a product's cheapest price and chain in your state. | [Open in HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=cannonballdata&repository=cannonball-examples&category=integration) |
| [`grocery-inflation-notebook`](grocery-inflation-notebook) | Python notebook: AU grocery inflation by chain, a same-basket index per chain. Pairs with the Grocery Price Index. | [Open in Colab](https://colab.research.google.com/github/cannonballdata/cannonball-examples/blob/main/grocery-inflation-notebook/grocery-inflation-by-chain.ipynb) |
| [`coles-vs-woolworths-python`](coles-vs-woolworths-python) | Coles vs Woolworths price history in about 20 lines of Python: a pandas DataFrame and a chart. Runs with no key (the demo). | [Open in Colab](https://colab.research.google.com/github/cannonballdata/cannonball-examples/blob/main/coles-vs-woolworths-python/coles-vs-woolworths.ipynb) |

## More examples

| Folder | What it is |
|---|---|
| [`supabase-edge-proxy`](supabase-edge-proxy) | One Supabase edge function that holds the key and forwards a short list of read calls. The pattern Lovable and Bolt apps need. |
| [`python-notebook`](python-notebook) | A Jupyter / Colab notebook: search, compare, a price chart and this week's specials in pandas. |
| [`n8n-weekly-specials`](n8n-weekly-specials) | An n8n workflow: this week's specials in your state, emailed every Wednesday. |
| [`mcp-config`](mcp-config) | Ready-to-copy MCP config for Claude Desktop, Cursor, VS Code and Claude Code, the no-key demo server first, and a script that checks the server answers. |

## Tutorials

Step-by-step pages, each with code that runs against the live API: https://cannonballdata.com/docs/tutorials

- [How to get Coles prices with an API](https://cannonballdata.com/docs/tutorials/coles-prices-api)
- [Track Woolworths price history in Python](https://cannonballdata.com/docs/tutorials/woolworths-price-history-python)
- [Build a grocery price comparison app (Australia)](https://cannonballdata.com/docs/tutorials/grocery-price-comparison-app)
- [NZ supermarket prices API: PAK'nSAVE, New World, Woolworths NZ](https://cannonballdata.com/docs/tutorials/nz-supermarket-prices-api)
- [Get this week's supermarket specials with an API](https://cannonballdata.com/docs/tutorials/supermarket-specials-api)
- [Look up grocery prices by barcode](https://cannonballdata.com/docs/tutorials/grocery-barcode-lookup)
- [Use Cannonball from Claude or Cursor via MCP](https://cannonballdata.com/docs/tutorials/mcp-claude-cursor)

## Get a key

Get a free key at https://app.cannonballdata.com/api-key: the Free plan is A$0 for 14 days, 100 requests a day and the last 7 days of price history, with a verified email. No card needed.

To read further back, try the full API on Starter: 14-day free trial. Card required, cancel any time before day 14 and you pay nothing. It reads the Lookup API on Starter's limits, and the bulk Specials Feed: 150,000 requests a month (60 a minute, 10,000 a day), up to 100 results a call, and 90 days of price history. Plans and prices: https://cannonballdata.com/pricing.

```bash
export CANNONBALL_API_KEY="cbf_..."
curl -H "X-Api-Key: $CANNONBALL_API_KEY" "https://app.cannonballdata.com/api/v1/search?q=tim+tam&state=QLD&limit=3"
```

Every example reads the key from the environment or the platform's secrets: `CANNONBALL_API_KEY` in the starter templates (`CANNONBALL_KEY` in the older examples). None of them puts it in browser code. The templates also take an optional `CANNONBALL_API_BASE` (default `https://app.cannonballdata.com/api`).

## Build it in Lovable, Bolt or Replit

Paste one of these as your first message. Put your key in the platform's secrets as `CANNONBALL_KEY` when it asks; never paste the key into the chat.

### Lovable

Connect Supabase (or turn on Lovable Cloud) first, so the app can have an edge function and a secret.

```text
Build a grocery price tracker for Australia using the Cannonball API.
Docs (read first): https://cannonballdata.com/llms-full.txt

Rules:
- The API key is the Supabase secret CANNONBALL_KEY. Never put it in frontend code.
- Create one Supabase edge function, "cannonball", that forwards GET requests to
  https://app.cannonballdata.com/api/v1/<path> with the header X-Api-Key: CANNONBALL_KEY,
  and only allows the paths search, products/<id>, products/<id>/history, compare and specials.
  (A working version: https://github.com/cannonballdata/cannonball-examples/tree/main/supabase-edge-proxy)
  The frontend calls only this edge function.
- Call the API one request at a time (a key may run 2 at once), and search when the user presses Enter, not on every keystroke.
- Prices are integer cents by state: show them as dollars, with the state and the day they are from.

Screens:
1. A search box (GET /v1/search?q=...&state=<the user's state>&limit=10). Each result shows name, size,
   retailer and the price in the chosen state.
2. A product page: the price at every retailer (GET /v1/compare?product={id}&state=...) cheapest first,
   and a line chart of GET /v1/products/{id}/history?state=... (one point a day).
3. A state picker: NSW, VIC, QLD, SA, WA, TAS, ACT, NT.

Footer on every screen: "Data: Cannonball" linked to https://cannonballdata.com, and
"Prices are read daily from each retailer's website and may differ in store."
```

### Bolt

Connect Supabase in Bolt first (Bolt's Supabase integration), so the key can live in an edge function's secrets.

```text
Build "Specials this week": a mobile-friendly list of this week's supermarket specials in Australia,
using the Cannonball API. Docs (read first): https://cannonballdata.com/llms-full.txt

Rules:
- The API key is the Supabase edge function secret CANNONBALL_KEY. Never put it in frontend code or in .env files the browser can read (no VITE_ prefix).
- One Supabase edge function, "cannonball", forwards GET /v1/specials and GET /v1/search to
  https://app.cannonballdata.com/api/v1/... with the header X-Api-Key. The frontend calls only that function.
- One request at a time; cache each answer for an hour (prices change once a day).

The app:
1. A state picker (NSW, VIC, QLD, SA, WA, TAS, ACT, NT) and chain chips (coles, woolworths, iga, aldi).
2. GET /v1/specials?week=current&state=...&chain=...&vertical=grocery&limit=20: cards with product name, size, retailer,
   sale price, normal price and discount_percent, biggest discount first.
3. A "Next week" tab: the same call with week=next (announced catalogue specials that haven't started).
Prices are integer cents: show dollars. Footer: "Data: Cannonball" linked to https://cannonballdata.com,
and "Prices are read daily from each retailer's website and may differ in store."
```

### Replit

```text
Build a small web app with a Node (Express) backend and a plain HTML frontend:
"Is this special really a special?" for Australian supermarket products, using the Cannonball API.
Docs (read first): https://cannonballdata.com/llms-full.txt

Rules:
- The API key is the Replit Secret CANNONBALL_KEY, read on the server as process.env.CANNONBALL_KEY.
  The browser never sees it: the frontend calls only our own /api/* routes.
- Server routes call https://app.cannonballdata.com/api/v1/... with the header X-Api-Key, one request at a time.

The app:
1. /api/search?q=&state= -> GET /v1/search with limit=10. A search box and state picker.
2. For a chosen product: GET /v1/products/{id}/history?state=... and show a line chart of price_cents by day,
   marking on_special days, with the normal price (normal_cents) as a second line where present.
3. A one-line summary: today's price, the lowest and highest in the window, and how far below its normal price it is.
   The trial and Starter read 90 days of history; say so under the chart.
Prices are integer cents: show dollars. Footer: "Data: Cannonball" linked to https://cannonballdata.com,
and "Prices are read daily from each retailer's website and may differ in store."
```

More prompts (v0, Cursor, Claude Code, n8n): https://cannonballdata.com/docs/guides/lovable

## Use it from your AI assistant (MCP)

The same API is a remote MCP server at `https://app.cannonballdata.com/api/mcp`. Add the URL and your AI app signs you in to Cannonball (OAuth); or pass your key in the `X-Api-Key` header. In Claude, Settings > Connectors > Add custom connector with that URL. In Claude Code:

```bash
claude mcp add --transport http cannonball https://app.cannonballdata.com/api/mcp
```

Then run `/mcp` and sign in. Registry name: `io.github.cannonballdata/prices` ([server.json](server.json)).

Then ask "compare Tim Tam Original prices in QLD and show the last 7 days at Woolworths". Setup for Cursor and other clients: https://cannonballdata.com/docs/mcp

## The rules that come with a Free or trial key

- Show **Data: Cannonball** linked to https://cannonballdata.com wherever your app shows the data.
- Prices are information read from public websites on a given day; say when they're from, and that they may differ in store.
- Don't imply a retailer endorses your app, and don't copy the data out in bulk. The full terms are the Data Licence: https://cannonballdata.com/terms/data-licence

## Built something?

Tell us through https://cannonballdata.com/contact (a link, a screenshot and one line on what it does), and we'll add it to the showcase.

Cannonball is an Australian business, independent of every retailer. Examples are MIT licensed; the data is under the API terms.
