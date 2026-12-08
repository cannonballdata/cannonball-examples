// A JSON endpoint for your own frontend or a mobile app: it calls Cannonball with the server's key,
// so clients never hold it. GET /api/search?q=tim+tam&state=QLD
import { NextResponse } from "next/server";
import { cannonball, CannonballError, stateOf } from "@/lib/cannonball";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim().slice(0, 100);
  if (!q) return NextResponse.json({ error: { code: "bad_request", message: "Give q." } }, { status: 400 });
  try {
    const body = await cannonball("/v1/search", { q, state: stateOf(url.searchParams.get("state") ?? undefined), limit: "10" });
    return NextResponse.json(body);
  } catch (e) {
    const err = e instanceof CannonballError ? e : new CannonballError(502, "upstream", "Price lookup failed.");
    return NextResponse.json({ error: { code: err.code, message: err.message } }, { status: err.status });
  }
}
