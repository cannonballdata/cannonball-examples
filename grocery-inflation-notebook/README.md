# AU grocery inflation by chain (Python notebook)

Has the same basket of branded groceries got dearer at Coles, Woolworths, ALDI and IGA? This notebook prices a basket by barcode at every chain, every day for the last three months, and builds a small price index per chain. pandas and matplotlib; about 30 API calls, so it fits any plan's limits.

[![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/cannonballdata/cannonball-examples/blob/main/grocery-inflation-notebook/grocery-inflation-by-chain.ipynb)

![A line per chain: the same-basket regular price index in QLD from late September to mid December 2026](inflation-by-chain.png)

The chart and the tables in the notebook are from a real run (QLD, 29 September to 14 December 2026, six products). A chain needs at least 3 of the basket's products for a line; in this run ALDI and IGA had fewer, so add products to see them.

It pairs with the [Cannonball Grocery Price Index](https://cannonballdata.com/grocery-price-index): the same idea across the whole matched range, by food group and state, published monthly. Its monthly levels are also in the API (`/v1/index/monthly`, Business and Data plans).

## Run it

You need one thing: a Cannonball API key. Three months of history needs Starter (90 days), which you can try first: 14-day free trial. Card required, cancel any time before day 14 and you pay nothing. Start it from https://cannonballdata.com/pricing. A free API key (https://app.cannonballdata.com/api-key) runs the notebook over the last 7 days.

- **Colab:** press the badge, add the key in the Secrets panel (the key icon) as `CANNONBALL_API_KEY`, and Run all.
- **Jupyter or VS Code:** `export CANNONBALL_API_KEY=cbf_...`, open `grocery-inflation-by-chain.ipynb`, Run all. (No key in the environment: it asks for it.)

## What it does

1. `GET /v1/compare?gtin=...&state=QLD` for each product in `BASKET`: the same product at every chain that sells it.
2. `GET /v1/products/{id}/history?state=QLD&from=...` for each one: the typical price in the state, one point a day.
3. A Jevons index per chain (the geometric mean of each product's price against its first 4 weeks), the change over the window, and a product-by-chain table.

Things to change at the top of the cells: `STATE`, `BASKET` (any barcodes), `REGULAR_ONLY` (leave out days on special, or keep them to follow what shoppers paid), `DAYS` (the trial and Starter read 90 days; longer with the paid plans).

A handful of products makes a noisy index: one price change moves a line. It's a starting point for your own analysis, not a measure of inflation. Prices are read daily from each retailer's public website and may differ in store. This is information, not advice.

Optional: `CANNONBALL_API_BASE` changes the API base (default `https://app.cannonballdata.com/api`).

Docs: https://cannonballdata.com/docs (quickstart: https://cannonballdata.com/docs/quickstart, tutorials: https://cannonballdata.com/docs/tutorials).
