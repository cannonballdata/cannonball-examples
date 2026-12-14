// The Cannonball API, called from the server only. The key never reaches the browser:
// it is read from process.env here, and this file is imported only by server components and route handlers.
import "server-only";

const BASE = (process.env.CANNONBALL_API_BASE ?? "https://app.cannonballdata.com/api").replace(/\/$/, "");

export class CannonballError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

// Prices change once a day, so each answer is kept for an hour in this server's memory (and in Next's
// fetch cache where the host has one). That keeps a small app well inside the plan's request limits.
const TTL_MS = 60 * 60 * 1000;
// On globalThis so every part of the server (pages and server actions) shares one cache.
const g = globalThis as typeof globalThis & { __cannonballMemo?: Map<string, { at: number; body: unknown }> };
const memo = (g.__cannonballMemo ??= new Map());

export async function cannonball<T>(path: string, params: Record<string, string | undefined> = {}): Promise<T> {
  const key = process.env.CANNONBALL_API_KEY ?? process.env.CANNONBALL_KEY;
  if (!key) throw new CannonballError(500, "missing_key", "Set CANNONBALL_API_KEY in .env.local or your host's environment (get a key: https://app.cannonballdata.com/api-key).");
  const qs = new URLSearchParams(Object.entries(params).filter((e): e is [string, string] => !!e[1]));
  const url = `${BASE}${path}${qs.size ? `?${qs}` : ""}`;
  const hit = memo.get(url);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.body as T;
  const res = await fetch(url, {
    headers: { "X-Api-Key": key, Accept: "application/json" },
    next: { revalidate: 3600 },
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new CannonballError(res.status, body?.error?.code ?? "error", body?.error?.message ?? res.statusText);
  if (memo.size > 500) memo.clear();
  memo.set(url, { at: Date.now(), body });
  return body as T;
}

// The fields this app uses (the full schema: https://cannonballdata.com/openapi.json).
export type Location = { type: "state" | "region" | "national"; code: string };
export type StatePrice = {
  location: Location;
  prices: { median_cents: number | null; normal_cents: number | null; price_basis: "measured" | "inferred" };
  on_special: boolean;
};
export type Product = {
  id: string;
  retailer: { id: string; name: string };
  currency: "AUD" | "NZD";
  name: string | null;
  brand: string | null;
  size: string | null;
  gtin: string | null;
  day: string;
  prices: StatePrice[];
};
export type Compared = {
  product: { id: string; retailer: { id: string; name: string }; name: string | null; brand: string | null; size: string | null; gtin: string | null };
  location: Location;
  prices: { median_cents: number | null; normal_cents: number | null };
  on_special: boolean;
};
export type HistoryRow = { day: string; location: Location; price_cents: number | null; normal_cents: number | null; on_special: boolean };

// Some retailers leave the brand out of the name ("Spread"): put it back for display.
export const displayName = (p: { name: string | null; brand?: string | null }) =>
  p.brand && p.name && !p.name.toLowerCase().includes(p.brand.toLowerCase().replace(/'s$/, "")) ? `${p.brand} ${p.name}` : p.name ?? "";
export const money = (cents: number | null | undefined) => (cents == null ? "-" : `$${(cents / 100).toFixed(2)}`);
export const STATES = ["NSW", "VIC", "QLD", "SA", "WA", "TAS", "ACT", "NT"] as const;
export const stateOf = (s: string | undefined) => (STATES as readonly string[]).includes(s ?? "") ? s! : "NSW";
