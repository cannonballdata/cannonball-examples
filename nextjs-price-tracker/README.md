# Next.js price tracker

Search Australian supermarket products, compare one product's price at every retailer, and chart its daily price history. Next.js App Router; every Cannonball call runs on the server, so the key never reaches the browser.

```bash
cp .env.example .env.local      # put your key in CANNONBALL_KEY (14-day free trial, card required: https://app.cannonballdata.com/api-key)
npm install
npm run dev                     # http://localhost:3000
```

- `lib/cannonball.ts`: the one place that calls the API (`import "server-only"` makes a client import a build error).
- `app/page.tsx`: search by state (`GET /v1/search`).
- `app/product/[id]/page.tsx`: the product, every retailer cheapest first (`GET /v1/compare`) and a line chart of `GET /v1/products/{id}/history`.
- `app/api/search/route.ts`: the same search as JSON for your own frontend or mobile app.

Answers are cached for an hour (prices change once a day), which keeps a small app well inside Starter's 150,000 requests a month.

Deploying (Vercel, Netlify, Railway...): set `CANNONBALL_KEY` as an environment variable in the host's dashboard. Never name it `NEXT_PUBLIC_...`: that would ship it to every visitor.
