import Link from "next/link";
import { cannonball, CannonballError, money, stateOf, STATES, type Product } from "@/lib/cannonball";

type Search = { as_of: string; did_you_mean: string | null; data: Product[] };

export default async function Home({ searchParams }: { searchParams: Promise<{ q?: string; state?: string }> }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const state = stateOf(sp.state);
  let result: Search | null = null;
  let error: string | null = null;
  if (q) {
    try {
      result = await cannonball<Search>("/v1/search", { q, state, country: "AU", limit: "20" });
    } catch (e) {
      error = e instanceof CannonballError ? `${e.code}: ${e.message}` : "Something went wrong.";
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
          <thead><tr><th>Product</th><th>Retailer</th><th>{state} price</th></tr></thead>
          <tbody>
            {result.data.map((p) => {
              const sp = p.prices.find((x) => x.location.code === state) ?? p.prices[0];
              return (
                <tr key={p.id}>
                  <td><Link href={`/product/${encodeURIComponent(p.id)}?state=${state}`}>{p.name}</Link> <span className="muted">{p.size}</span></td>
                  <td>{p.retailer.name}</td>
                  <td className={sp?.on_special ? "special" : undefined}>{money(sp?.prices.median_cents)}{sp?.on_special ? " special" : ""}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      {result && <p className="muted">Prices as read on {result.as_of}.</p>}
    </>
  );
}
