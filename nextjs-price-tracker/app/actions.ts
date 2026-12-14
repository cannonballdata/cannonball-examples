"use server";
// Setting the cookie re-renders the page; the price calls themselves stay cached for an hour.
import { getWatchlist, setWatchlist } from "@/lib/watchlist";

export async function watch(formData: FormData) {
  const id = String(formData.get("id") ?? "").slice(0, 80);
  if (!/^[a-z0-9_-]+:[\w.-]+$/i.test(id)) return;
  await setWatchlist([...(await getWatchlist()), id]);
}

export async function unwatch(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  await setWatchlist((await getWatchlist()).filter((x) => x !== id));
}
