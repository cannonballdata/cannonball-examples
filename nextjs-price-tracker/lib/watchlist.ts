// The watchlist lives in a cookie on the visitor's browser: product ids only, no account needed.
import "server-only";
import { cookies } from "next/headers";

const COOKIE = "watch";
export const MAX_WATCHED = 8; // each watched product is one API call per hour on the home page

export async function getWatchlist(): Promise<string[]> {
  const raw = (await cookies()).get(COOKIE)?.value ?? "";
  return raw.split(",").map((s) => s.trim()).filter(Boolean).slice(0, MAX_WATCHED);
}

export async function setWatchlist(ids: string[]) {
  (await cookies()).set(COOKIE, [...new Set(ids)].slice(0, MAX_WATCHED).join(","), {
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    path: "/",
  });
}
