# Coles vs Woolworths price history in Python

One product's price in QLD at Coles and at Woolworths, every day, as a pandas DataFrame and a chart. About 20 lines of Python against the [Cannonball API](https://cannonballdata.com/docs). Prices are read daily from each retailer's public website, by state.

![Tim Tam Original 200g at Coles and Woolworths, price in QLD](coles-vs-woolworths.png)

## Run it

No key needed to try it: without `CANNONBALL_KEY` it reads the no-key demo, a fixed set of everyday products and the last 90 days.

```bash
pip install -r requirements.txt
python prices.py          # prints a summary and writes coles-vs-woolworths.png
```

Or open the notebook: [open in Colab](https://colab.research.google.com/github/cannonballdata/cannonball-examples/blob/main/coles-vs-woolworths-python/coles-vs-woolworths.ipynb).

With your own key it reads any product:

```bash
export CANNONBALL_KEY="cbf_..."
python prices.py
```

Get a free API key at https://app.cannonballdata.com/api-key: the Free plan is A$0 for 14 days, 100 requests a day and the last 7 days of history. No card needed. Paid plans read further back: https://cannonballdata.com/pricing.

## Other products

Find an id with `GET /v1/search?q=vegemite&state=QLD&limit=10` (the demo lists its products at `GET /v1/demo/products`), then change the two ids in `prices.py`. Ids are `<retailer>:<retailer code>`, such as `coles:329607`. States: NSW, VIC, QLD, SA, WA, TAS, ACT, NT.

## Read more

- Step-by-step tutorial: https://cannonballdata.com/docs/tutorials/woolworths-price-history-python
- History endpoint and fields: https://cannonballdata.com/docs/reference
- What each price means (measured, inferred, partial days): https://cannonballdata.com/docs/data

Wherever you show the data, show **Data: Cannonball** linked to https://cannonballdata.com. Prices are information and may differ in store.
