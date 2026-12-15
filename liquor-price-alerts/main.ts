// Deno Deploy entry: checks once a day and serves a small status page.
// 21:30 UTC is 7:30 am in Brisbane (8:30 am in Sydney and Melbourne during daylight saving).
import { money, run, watches } from "./lib.ts";

Deno.cron("liquor price check", Deno.env.get("CHECK_CRON") ?? "30 21 * * *", () => run());

Deno.serve(() => {
  const lines = watches().map((w) => `- ${w.product} in ${w.state}: alert under ${money(Math.round(w.below * 100))}`);
  return new Response(
    `Liquor price-drop alerts\n\nWatching:\n${lines.join("\n")}\n\nChecks daily at ${Deno.env.get("CHECK_CRON") ?? "30 21 * * *"} (UTC).\n` +
      `Data: Cannonball, https://cannonballdata.com\n`,
    { headers: { "content-type": "text/plain; charset=utf-8" } },
  );
});
