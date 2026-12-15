# Home Assistant: Cannonball prices

A custom integration (HACS-ready) that gives Home Assistant two sensors per product: its **cheapest price** in your state today and the **cheapest chain**. Coles, Woolworths, ALDI and IGA for groceries; Dan Murphy's, BWS, Liquorland and Liquor Legends for liquor. Set up entirely in the UI.

[![Open your Home Assistant instance and open this repository in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=cannonballdata&repository=cannonball-examples&category=integration)

| Pick the product | Its sensors |
|---|---|
| ![Set-up step listing Tim Tam Original 200g at Woolworths, Coles, IGA and ALDI with QLD prices](screenshots/pick-product.png) | ![The device page: cheapest chain ALDI, cheapest price A$4.49](screenshots/device.png) |

Screenshots from a real run on Home Assistant 2026.12.

## Install

You need a Cannonball API key: start one at https://app.cannonballdata.com/api-key. 14-day free trial. Card required, cancel any time before day 14 and you pay nothing.

**With HACS:** press the button above (or HACS > three dots > Custom repositories > `https://github.com/cannonballdata/cannonball-examples`, type Integration), download **Cannonball prices**, and restart Home Assistant.

**By hand:** copy [`custom_components/cannonball_prices`](../custom_components/cannonball_prices) into your Home Assistant `config/custom_components/` folder and restart.

Then Settings > Devices & services > Add integration > **Cannonball prices**:

1. Paste your API key, pick your state, and type the product ("tim tam original 200g").
2. Pick the product from the list. That's it.

Add it again for each product you want to follow; it remembers your key. Each product updates every 6 hours (4 requests a day).

## The sensors

| Entity | State | Attributes |
|---|---|---|
| `sensor.<product>_cheapest_price` | the lowest price today, in AUD | `chain`, `on_special`, `special` (e.g. "2 for $8.00"), `normal_price`, `as_of`, `au_state`, and `prices`: every chain's price, cheapest first |
| `sensor.<product>_cheapest_chain` | the chain with that price | |

Home Assistant keeps the history, so the price graph builds up day by day.

A Markdown card with every chain's price:

```yaml
type: markdown
title: Tim Tams in QLD
content: >-
  {% for p in state_attr('sensor.arnott_s_tim_tam_original_chocolate_biscuits_200g_qld_cheapest_price', 'prices') %}
  {{ p.chain }}: ${{ '%.2f' | format(p.price) }}{{ ' (special)' if p.on_special }}
  {% endfor %}
```

which renders (real output):

```text
ALDI: $4.49
Coles: $6.00 (special)
IGA: $6.00 (special)
Woolworths: $6.00
```

An automation that tells you when it drops under a price:

```yaml
alias: Tim Tams under $4
triggers:
  - trigger: numeric_state
    entity_id: sensor.arnott_s_tim_tam_original_chocolate_biscuits_200g_qld_cheapest_price
    below: 4
actions:
  - action: notify.notify
    data:
      message: >-
        Tim Tams are ${{ states('sensor.arnott_s_tim_tam_original_chocolate_biscuits_200g_qld_cheapest_price') }}
        at {{ states('sensor.arnott_s_tim_tam_original_chocolate_biscuits_200g_qld_cheapest_chain') }}.
```

## How it works

- `config_flow.py`: `GET /v1/search` to find the product, then a list to pick from.
- `coordinator.py`: every 6 hours, `GET /v1/compare?product=<id>&state=<state>`: the product at every chain that sells it (matched by barcode), cheapest first.
- `sensor.py`: the two sensors and their attributes.

No extra Python packages. For testing against another API base, set the `CANNONBALL_API_BASE` environment variable on Home Assistant (default `https://app.cannonballdata.com/api`).

Prices are the typical price across a chain's stores in your state, read daily from each retailer's public website; they may differ in store. API reference: https://cannonballdata.com/docs/reference
