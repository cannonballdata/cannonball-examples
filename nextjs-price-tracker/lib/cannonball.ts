// The Cannonball API, called from the server only. The key never reaches the browser:
// it is read from process.env here, and this file is imported only by server components and route handlers.
import "server-only";

const BASE = (process.env.CANNONBALL_API_BASE ?? "https://app.cannonballdata.com/api").replace(/\/$/, "");

export class CannonballError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

export async function cannonball<T>(path: string, params: Record<string, string | undefined> = {}): Promise<T> {
  const key = process.env.CANNONBALL_KEY;
  if (!key) throw new CannonballError(500, "missing_key", "Set CANNONBALL_KEY in .env.local (a free key: https://app.cannonballdata.com/api-key).");
  const qs = new URLSearchParams(Object.entries(params).filter((e): e is [string, string] => !!e[1]));
  const res = await fetch(`${BASE}${path}${qs.size ? `?${qs}` : ""}`, {
    headers: { "X-Api-Key": key, Accept: "application/json" },
    next: { revalidate: 3600 }, // prices change once a day; cache an hour to save your quota
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new CannonballError(res.status, body?.error?.code ?? "error", body?.error?.message ?? res.statusText);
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
  product: { id: string; retailer: { name: string }; name: string | null; size: string | null };
  location: Location;
  prices: { median_cents: number | null; normal_cents: number | null };
  on_special: boolean;
};
export type HistoryRow = { day: string; location: Location; price_cents: number | null; normal_cents: number | null; on_special: boolean };

export const money = (cents: number | null | undefined) => (cents == null ? "-" : `$${(cents / 100).toFixed(2)}`);
export const STATES = ["NSW", "VIC", "QLD", "SA", "WA", "TAS", "ACT", "NT"] as const;
export const stateOf = (s: string | undefined) => (STATES as readonly string[]).includes(s ?? "") ? s! : "NSW";
