// Supabase edge function "cannonball": a small, safe proxy to the Cannonball API.
// The key lives in the function's secrets (CANNONBALL_KEY) and never reaches the browser.
// The frontend calls:  <SUPABASE_URL>/functions/v1/cannonball/search?q=tim+tam&state=QLD&limit=10
//
// What it allows: GET only, five read paths, a short list of query parameters, and an origin list (ALLOWED_ORIGINS).
// What it adds: the key header, and a one-hour cache header (prices change once a day).

const BASE = (Deno.env.get("CANNONBALL_API_BASE") ?? "https://app.cannonballdata.com/api").replace(/\/$/, "");
const KEY = Deno.env.get("CANNONBALL_KEY");
// Comma-separated, e.g. "https://myapp.lovable.app,http://localhost:5173". Unset: any origin (fine while you build).
const ORIGINS = (Deno.env.get("ALLOWED_ORIGINS") ?? "").split(",").map((s) => s.trim()).filter(Boolean);

// The Cannonball paths a browser may ask for (after /v1/), and the query parameters passed on.
const PATHS = [
  /^search$/,
  /^products\/[a-z0-9_]+:[A-Za-z0-9._-]+$/,
  /^products\/[a-z0-9_]+:[A-Za-z0-9._-]+\/history$/,
  /^barcode\/\d{8,14}$/,
  /^compare$/,
  /^specials$/,
  /^chains$/,
];
const PARAMS = new Set(["q", "country", "chain", "vertical", "state", "category", "limit", "gtin", "product", "from", "to", "week"]);

function cors(origin: string | null): Record<string, string> {
  const allow = ORIGINS.length === 0 ? "*" : origin && ORIGINS.includes(origin) ? origin : ORIGINS[0];
  return { "Access-Control-Allow-Origin": allow, "Access-Control-Allow-Headers": "authorization, apikey, content-type", Vary: "Origin" };
}

const json = (status: number, body: unknown, headers: Record<string, string>) =>
  new Response(JSON.stringify(body), { status, headers: { ...headers, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin");
  const h = cors(origin);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...h, "Access-Control-Allow-Methods": "GET" } });
  if (req.method !== "GET") return json(405, { error: { code: "method_not_allowed", message: "GET only." } }, h);
  if (ORIGINS.length && origin && !ORIGINS.includes(origin)) return json(403, { error: { code: "origin", message: "Origin not allowed." } }, h);
  if (!KEY) return json(500, { error: { code: "missing_key", message: "Set the CANNONBALL_KEY secret." } }, h);

  const url = new URL(req.url);
  // Everything after ".../cannonball/" is the Cannonball path under /v1/.
  const path = decodeURIComponent(url.pathname.replace(/^.*?\/cannonball\/?/, ""));
  if (!PATHS.some((re) => re.test(path))) return json(404, { error: { code: "not_found", message: "Unknown path." } }, h);

  const qs = new URLSearchParams();
  for (const [k, v] of url.searchParams) if (PARAMS.has(k)) qs.append(k, v.slice(0, 200));

  const target = `${BASE}/v1/${path.split("/").map(encodeURIComponent).join("/")}${qs.size ? `?${qs}` : ""}`;
  const res = await fetch(target, { headers: { "X-Api-Key": KEY, Accept: "application/json", "User-Agent": "cannonball-supabase-proxy" } });
  const out = new Headers(h);
  out.set("Content-Type", "application/json");
  out.set("Cache-Control", res.ok ? "public, max-age=3600" : "no-store");
  for (const k of ["retry-after", "x-ratelimit-remaining", "x-daily-remaining", "x-requests-monthly-remaining"]) {
    const v = res.headers.get(k);
    if (v) out.set(k, v);
  }
  return new Response(res.body, { status: res.status, headers: out });
});
