import Link from "next/link";
import { cannonball, CannonballError, displayName, money, stateOf, STATES, type Compared, type Product } from "@/lib/cannonball";
import { getWatchlist, MAX_WATCHED } from "@/lib/watchlist";
import { unwatch, watch } from "./actions";

type Search = { as_of: string; did_you_mean: string | null; data: Product[] };
type Comparison = { as_of: string; data: Compared[] };

const errorText = (e: unknown) => (e instanceof CannonballError ? `${e.code}: ${e.message}` : "Something went wrong.");

export default async function Home({ searchParams }: { searchParams: Promise<{ q?: string; state?: string }> }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const state = stateOf(sp.state);
  const watched = await getWatchlist();

  let result: Search | null = null;
  let error: string | null = null;
  if (q) {
    try {
      result = await cannonball<Search>("/v1/search", { q, state, country: "AU", limit: "20" });
    } catch (e) {
      error = errorText(e);
    }
  }

  // Today's price at every chain for each watched product: one /v1/compare call each, one after another
  // (a key may run 4 at once), cached an hour by lib/cannonball.ts.
  const list: { id: string; compare: Comparison | null; error: string | null }[] = [];
  for (const id of watched) {
    try {
      list.push({ id, compare: await cannonball<Comparison>("/v1/compare", { product: id, state }), error: null });
    } catch (e) {
      list.push({ id, compare: null, error: errorText(e) });
    }
  }

  return (
    <>
      <form>
        <input type="search" name="q" defaultValue={q} placeholder="tim tam, milk 2l, coke 30" aria-label="Product" />
        <select name="state" defaultValue={state} aria-label="State">
          {STATES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button>Search</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {result?.did_you_mean && <p>Did you mean <Link href={`/?q=${encodeURIComponent(result.did_you_mean)}&state=${state}`}>{result.did_you_mean}</Link>?</p>}
      {result && (
        <table>
          <thead><tr><th>Product</th><th>Retailer</th><th>{state} price</th><th /></tr></thead>
          <tbody>
            {result.data.map((p) => {
              const sp = p.prices.find((x) => x.location.code === state) ?? p.prices[0];
              return (
                <tr key={p.id}>
                  <td><Link href={`/product/${encodeURIComponent(p.id)}?state=${state}`}>{displayName(p)}</Link> <span className="muted">{p.size}</span></td>
                  <td>{p.retailer.name}</td>
                  <td className={sp?.on_special ? "special" : undefined}>{money(sp?.prices.median_cents)}{sp?.on_special ? " special" : ""}</td>
                  <td>
                    {watched.includes(p.id) ? <span className="muted">watching</span> : (
                      <form action={watch} className="inline"><input type="hidden" name="id" value={p.id} /><button disabled={watched.length >= MAX_WATCHED}>Watch</button></form>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      <h2>Your list <span className="muted">({state})</span></h2>
      {list.length === 0 && <p className="muted">Search for a product and press Watch. Its price at every chain shows here.</p>}
      {list.map(({ id, compare, error }) => {
        const rows = (compare?.data ?? []).filter((c) => c.location.code === state && c.prices.median_cents != null);
        const own = compare?.data.find((c) => c.product.id === id)?.product;
        const cheapest = Math.min(...rows.map((c) => c.prices.median_cents!));
        return (
          <section key={id} className="card">
            <div className="card-head">
              <Link href={`/product/${encodeURIComponent(id)}?state=${state}`}><strong>{own ? displayName(own) : id}</strong></Link>{" "}
              <span className="muted">{own?.size}</span>
              <form action={unwatch} className="inline"><input type="hidden" name="id" value={id} /><button className="link">remove</button></form>
            </div>
            {error && <p role="alert">{error}</p>}
            {rows.length > 0 && (
              <table>
                <tbody>
                  {rows.map((c) => (
                    <tr key={c.product.id} className={c.prices.median_cents === cheapest ? "cheapest" : undefined}>
                      <td>{c.product.retailer.name}</td>
                      <td className={c.on_special ? "special" : undefined}>{money(c.prices.median_cents)}{c.on_special ? " special" : ""}</td>
                      <td className="muted">{c.prices.median_cents === cheapest ? "cheapest" : `+${money(c.prices.median_cents! - cheapest)}`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {compare && rows.length === 0 && <p className="muted">No {state} prices today.</p>}
          </section>
        );
      })}
      {list.length > 0 && list[0].compare && <p className="muted">Prices in {state} as read on {list[0].compare.as_of}.</p>}
    </>
  );
}
