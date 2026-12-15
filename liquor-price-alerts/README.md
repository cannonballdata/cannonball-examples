# Liquor price-drop alerts (Discord or Telegram)

A small bot that watches the bottles you pick and posts to a Discord channel or a Telegram chat on the day one drops below your target price. Dan Murphy's, BWS, Liquorland and Liquor Legends, by state. Deno, no dependencies, about 150 lines.

[![Deploy on Deno](https://deno.com/button)](https://console.deno.com/new?clone=https://github.com/cannonballdata/cannonball-examples&path=liquor-price-alerts)

![A real run: finding Johnnie Walker Black in QLD, the daily check, and the alert it sends](screenshots/run.png)

A real run against the API (QLD prices). `ALERT_MODE=daily` makes it alert on a bottle that's already under target; by default it alerts only on the day the price crosses below.

## What you need

- `CANNONBALL_API_KEY`: start one at https://app.cannonballdata.com/api-key. 14-day free trial. Card required, cancel any time before day 14 and you pay nothing.
- Somewhere to post, one of:
  - Discord: channel settings > Integrations > Webhooks > New Webhook > Copy Webhook URL, as `DISCORD_WEBHOOK_URL`.
  - Telegram: message @BotFather, `/newbot`, and copy the token as `TELEGRAM_BOT_TOKEN`. Add the bot to your chat, send it a message, and read the chat id from `https://api.telegram.org/bot<token>/getUpdates` as `TELEGRAM_CHAT_ID`.
  - Neither: it prints the alerts instead, which is handy for a first try.

## Run it on your machine

Install Deno (https://deno.com), then:

```bash
export CANNONBALL_API_KEY=cbf_...
deno task find "johnnie walker black" QLD   # find the product ids to watch
# put them in watch.json, then:
deno task check                             # one check now
```

`watch.json` is the list:

```json
[
  { "product": "bws:9067", "state": "QLD", "below": 60, "note": "Johnnie Walker Black 700ml" },
  { "product": "liquorland:30663", "state": "QLD", "below": 60 }
]
```

`below` is in dollars. `note` is optional and starts the message. A product id belongs to one retailer, so watch the same bottle at each chain you'd buy it from.

## Deploy it (Deno Deploy, free tier)

1. Press **Deploy on Deno** above. It copies this folder into a new GitHub repo of yours and creates the app. Entrypoint: `main.ts`.
2. In the app's settings, add the environment variables: `CANNONBALL_API_KEY` and `DISCORD_WEBHOOK_URL` (or the two Telegram ones).
3. Edit `watch.json` in your new repo and push. Deno Deploy redeploys.

`main.ts` registers a daily `Deno.cron` at 21:30 UTC (7:30 am in Brisbane) and serves a one-page status at the app's URL listing what it watches. Change the time with `CHECK_CRON` (UTC, cron syntax).

Other hosts work too: any scheduler that can run `deno task check` once a day (GitHub Actions, a cron job on a server, Render or Railway cron jobs).

## How it works

- `lib.ts`: for each watched bottle, one call to `GET /v1/products/{id}/history?state=..&from=<a week ago>` (one point a day). If the latest day's price is under your target and the day before's wasn't, it sends an alert. It retries once when the API says to slow down, and one bad id doesn't stop the rest.
- `find.ts`: `GET /v1/search?vertical=liquor` to find ids.
- No database: the alert rule only needs the last two days, which the history call already returns.

Ten bottles cost ten requests a day, a tiny part of the trial's limits.

Optional: `ALERT_MODE=daily` (alert every day a bottle stays under target), `WATCHLIST` (the watch.json content as an environment variable, instead of the file), `CANNONBALL_API_BASE` (default `https://app.cannonballdata.com/api`), `TELEGRAM_API` (a self-hosted Telegram Bot API server).

Prices are the typical price across a retailer's stores in the state, read daily from each retailer's public website; they may differ in store. Keep "Data: Cannonball" in the message: it's the trial's attribution rule. API reference: https://cannonballdata.com/docs/reference
