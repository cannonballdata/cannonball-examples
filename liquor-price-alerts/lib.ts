// Liquor price-drop alerts: the shared code. No dependencies; runs on Deno and Deno Deploy.
import watchFile from "./watch.json" with { type: "json" };

const BASE = (Deno.env.get("CANNONBALL_API_BASE") ?? "https://app.cannonballdata.com/api").replace(/\/$/, "");

export type Watch = { product: string; state: string; below: number; note?: string };
type HistoryRow = { day: string; location: { code: string }; price_cents: number | null; normal_cents: number | null; on_special: boolean };
type History = { product: { id: string; name: string | null; size: string | null; retailer: { name: string } }; data: HistoryRow[] };

export async function cannonball<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const key = Deno.env.get("CANNONBALL_API_KEY");
  if (!key) throw new Error("Set CANNONBALL_API_KEY (get a key: https://app.cannonballdata.com/api-key).");
  const qs = new URLSearchParams(params);
  const url = `${BASE}${path}${qs.size ? `?${qs}` : ""}`;
  let res = await fetch(url, { headers: { "X-Api-Key": key, Accept: "application/json" } });
  if (res.status === 429) {
    // Over the per-minute limit: wait as long as the API asks (at most a minute) and try once more.
    const wait = Math.min(Number(res.headers.get("retry-after")) || 30, 60);
    await res.body?.cancel();
    await new Promise((r) => setTimeout(r, wait * 1000));
    res = await fetch(url, { headers: { "X-Api-Key": key, Accept: "application/json" } });
  }
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`${res.status} ${body?.error?.code ?? ""}: ${body?.error?.message ?? res.statusText}`);
  return body as T;
}

// The watchlist: watch.json in this folder, or the WATCHLIST environment variable (the same JSON) if set.
export function watches(): Watch[] {
  const raw = Deno.env.get("WATCHLIST");
  const list = (raw ? JSON.parse(raw) : watchFile) as Watch[];
  return list.filter((w) => w.product && w.state && w.below > 0);
}

export const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;
const daysAgo = (n: number) => new Date(Date.now() - n * 86400_000).toISOString().slice(0, 10);

export type Alert = { watch: Watch; text: string };

// One history call per watched bottle (the last week, one point a day). An alert fires on the day the price
// crosses below your target: today's price is under it and the day before wasn't. ALERT_MODE=daily alerts
// every day it stays under.
export async function check(log: (s: string) => void = console.log): Promise<Alert[]> {
  const daily = Deno.env.get("ALERT_MODE") === "daily";
  const alerts: Alert[] = [];
  for (const w of watches()) {
    const target = Math.round(w.below * 100);
    let h: History;
    try {
      h = await cannonball<History>(`/v1/products/${encodeURIComponent(w.product)}/history`, { state: w.state, from: daysAgo(7) });
    } catch (e) {
      log(`${w.product}: ${e instanceof Error ? e.message : e}`); // one bad id or a hiccup doesn't stop the others
      continue;
    }
    const rows = h.data.filter((r) => r.location.code === w.state && r.price_cents != null);
    const today = rows.at(-1), before = rows.at(-2);
    const name = `${h.product.name ?? w.product}${h.product.size && !h.product.name?.includes(h.product.size) ? ` ${h.product.size}` : ""}`;
    if (!today) { log(`${name}: no ${w.state} price this week`); continue; }
    const crossed = today.price_cents! < target && (daily || !before || before.price_cents! >= target);
    log(`${name} at ${h.product.retailer.name}, ${w.state}: ${money(today.price_cents!)} on ${today.day} (target under ${money(target)})${crossed ? "  -> ALERT" : ""}`);
    if (!crossed) continue;
    const was = before && before.price_cents !== today.price_cents ? `, was ${money(before.price_cents!)} the day before` : "";
    const normal = today.normal_cents && today.normal_cents > today.price_cents! ? ` Normally ${money(today.normal_cents)}.` : "";
    alerts.push({
      watch: w,
      text: `${w.note ? `${w.note}: ` : ""}${name} is ${money(today.price_cents!)} at ${h.product.retailer.name} in ${w.state} (${today.day})${was}. ` +
        `Your target: under ${money(target)}.${today.on_special ? " On special." : ""}${normal}`,
    });
  }
  return alerts;
}

// Sends to Discord (a channel webhook) or Telegram (a bot), whichever is set; prints if neither is.
export async function notify(text: string) {
  const discord = Deno.env.get("DISCORD_WEBHOOK_URL");
  const tgToken = Deno.env.get("TELEGRAM_BOT_TOKEN"), tgChat = Deno.env.get("TELEGRAM_CHAT_ID");
  const footer = "\nPrices read daily from each retailer's public website; may differ in store. Data: Cannonball (cannonballdata.com)";
  if (discord) {
    const res = await fetch(discord, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "Liquor price alert", content: text + footer, allowed_mentions: { parse: [] } }),
    });
    if (!res.ok) throw new Error(`Discord answered ${res.status}`);
  } else if (tgToken && tgChat) {
    const api = (Deno.env.get("TELEGRAM_API") ?? "https://api.telegram.org").replace(/\/$/, "");
    const res = await fetch(`${api}/bot${tgToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: tgChat, text: text + footer, disable_web_page_preview: true }),
    });
    if (!res.ok) throw new Error(`Telegram answered ${res.status}`);
  } else {
    console.log(`(no DISCORD_WEBHOOK_URL or TELEGRAM_BOT_TOKEN set) ${text}`);
  }
}

export async function run(log: (s: string) => void = console.log) {
  const alerts = await check(log);
  for (const a of alerts) await notify(a.text);
  log(`${alerts.length} alert${alerts.length === 1 ? "" : "s"} sent.`);
}
