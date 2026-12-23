# Grocery price tracker (Next.js)

Pick the products you buy, see today's price at every Australian supermarket chain side by side, and chart each one's daily price history. Next.js App Router; every Cannonball call runs on the server, so your key never reaches the browser.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fcannonballdata%2Fcannonball-examples%2Ftree%2Fmain%2Fnextjs-price-tracker&env=CANNONBALL_API_KEY&envDescription=Your%20Cannonball%20API%20key&envLink=https%3A%2F%2Fapp.cannonballdata.com%2Fapi-key&project-name=grocery-price-tracker&repository-name=grocery-price-tracker)

| Your list: today's price at each chain | One product: every retailer and its daily history |
|---|---|
| ![The watchlist: Tim Tam, Oak milk and Vegemite with each chain's QLD price, cheapest first](screenshots/list.png) | ![Tim Tam Original 200g at ALDI, Coles, IGA and Woolworths, with a line chart of its Woolworths QLD price since September](screenshots/product.png) |

Screenshots from a real run (prices in QLD, as read on 12 December 2026).

## Run it

You need one thing: a Cannonball API key. Get a free API key at https://app.cannonballdata.com/api-key (the Free plan: A$0 for 14 days, 100 requests a day, the last 7 days of history). The Free plan's chart shows the last 7 days; to chart about 90 days, use Starter, which you can try first: 14-day free trial. Card required, cancel any time before day 14 and you pay nothing.

```bash
cp .env.example .env.local      # put your key in CANNONBALL_API_KEY
npm install
npm run dev                     # http://localhost:3000
```

Search for a product, press **Watch**, and it joins your list. The list lives in a cookie in your browser (up to 8 products), so there's no database or sign-in to set up.

On Vercel, press the button above: it asks for `CANNONBALL_API_KEY` and deploys. On another host (Netlify, Railway, Render...), set `CANNONBALL_API_KEY` in its environment settings. Never name it `NEXT_PUBLIC_...`: that would ship it to every visitor.

## How it works

| File | What it does | API |
|---|---|---|
| `lib/cannonball.ts` | The one place that calls the API. `import "server-only"` makes a browser import a build error. Answers are kept for an hour (prices change once a day). | |
| `app/page.tsx` | Search by state, and your list: each watched product at every chain, cheapest first. | `GET /v1/search`, `GET /v1/compare` |
| `app/product/[id]/page.tsx` | One product at every retailer, and an SVG chart of its daily price (red dots are days on special). | `GET /v1/products/{id}`, `GET /v1/compare`, `GET /v1/products/{id}/history` |
| `app/actions.ts`, `lib/watchlist.ts` | Watch and remove (server actions writing the cookie). | |
| `app/api/search/route.ts` | The same search as JSON, for your own frontend or a mobile app. | `GET /v1/search` |

A list of 8 products costs at most 8 requests an hour, plus searches and product pages. The Free plan has 100 requests a day, so 8 products opened every hour use it up in about half a day: for that, keep answers longer (`revalidate` in `lib/cannonball.ts`) or use a paid plan. The chart reads about the last 90 days, which is the trial's and Starter's history window.

Optional: `CANNONBALL_API_BASE` changes the API base (default `https://app.cannonballdata.com/api`).

API reference: https://cannonballdata.com/docs/reference. Keep the "Data: Cannonball" footer: it's the attribution rule on every key.

Docs: https://cannonballdata.com/docs (quickstart: https://cannonballdata.com/docs/quickstart, tutorials: https://cannonballdata.com/docs/tutorials).
