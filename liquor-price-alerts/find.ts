// Find the product id to watch: deno task find "johnnie walker black" QLD
import { cannonball, money } from "./lib.ts";

type Found = { data: { id: string; name: string | null; size: string | null; retailer: { name: string }; prices: { location: { code: string }; prices: { median_cents: number | null } }[] }[] };
const [q, state = "NSW"] = Deno.args;
if (!q) { console.log('Usage: deno task find "johnnie walker black" QLD'); Deno.exit(1); }
const res = await cannonball<Found>("/v1/search", { q, state, vertical: "liquor", country: "AU", limit: "15" });
for (const p of res.data) {
  const c = p.prices.find((x) => x.location.code === state)?.prices.median_cents;
  console.log(`${p.id.padEnd(24)} ${(c == null ? "-" : money(c)).padStart(8)}  ${p.retailer.name}: ${p.name} ${p.size ?? ""}`);
}
console.log(`\nPrices in ${state}. Put an id in watch.json: { "product": "<id>", "state": "${state}", "below": 50 }`);
