# Supabase edge-function proxy

The pattern Lovable, Bolt and most vibe-coded apps need: the browser calls your Supabase edge function, and only the function holds the Cannonball key. One file, no dependencies.

```bash
supabase functions new cannonball            # or copy supabase/functions/cannonball/index.ts into your project
supabase secrets set CANNONBALL_KEY=cbf_...  # your key (free at https://app.cannonballdata.com/api-key)
supabase functions deploy cannonball
```

Then from the frontend (see `example-frontend.ts`):

```
GET <SUPABASE_URL>/functions/v1/cannonball/search?q=tim+tam&state=QLD&limit=10
GET <SUPABASE_URL>/functions/v1/cannonball/products/woolworths:36066/history?state=QLD
GET <SUPABASE_URL>/functions/v1/cannonball/compare?gtin=79310072000281&state=QLD
GET <SUPABASE_URL>/functions/v1/cannonball/specials?week=current&state=NSW&chain=coles,woolworths&limit=20
```

What the function does:
- adds the `X-Api-Key` header from the `CANNONBALL_KEY` secret;
- allows GET only, the read paths `search`, `products/{id}`, `products/{id}/history`, `barcode/{gtin}`, `compare`, `specials` and `chains`, and a short list of query parameters, so nobody can use your function as an open relay;
- sets `Cache-Control: max-age=3600` on success (prices change once a day), and passes on `Retry-After` and the remaining-quota headers;
- `ALLOWED_ORIGINS` (optional) limits which sites may call it.

Run it locally:

```bash
cp .env.example .env    # put the key in
supabase functions serve cannonball --env-file .env
curl "http://localhost:54321/functions/v1/cannonball/search?q=milk&state=VIC&limit=10" -H "Authorization: Bearer <anon key>"
```

A free key may run 2 requests at once (30 a minute; Starter 4 at once, 60 a minute), so have the frontend call one at a time, or search on Enter rather than on every keystroke.

Docs: https://cannonballdata.com/docs (quickstart: https://cannonballdata.com/docs/quickstart, tutorials: https://cannonballdata.com/docs/tutorials).
