import Link from "next/link";
import { cannonball, CannonballError, money, stateOf, type Compared, type HistoryRow, type Product } from "@/lib/cannonball";
import { getWatchlist } from "@/lib/watchlist";
import { watch } from "../../actions";

export default async function ProductPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ state?: string }> }) {
  const id = decodeURIComponent((await params).id);
  const state = stateOf((await searchParams).state);
  try {
    // Three calls, one after another: a key may have 4 requests running at once (trial and Starter: 60 a minute).
    // History reads your plan's window (the Free plan: 7 days; Starter: 90 days).
    const { data: product } = await cannonball<{ data: Product }>(`/v1/products/${encodeURIComponent(id)}`, { state });
    const compare = await cannonball<{ data: Compared[] }>("/v1/compare", { product: id, state });
    // About the last 90 days (Starter's window). A plan that reads less (the Free plan: 7 days) refuses that date
    // with history_not_in_plan, so then ask again without one and get the plan's own window.
    const from = new Date(Date.now() - 88 * 86400_000).toISOString().slice(0, 10);
    type History = { from: string; to: string; data: HistoryRow[] };
    const historyPath = `/v1/products/${encodeURIComponent(id)}/history`;
    const history = await cannonball<History>(historyPath, { state, from }).catch((e) => {
      if (e instanceof CannonballError && e.code === "history_not_in_plan") return cannonball<History>(historyPath, { state });
      throw e;
    });
    const watched = (await getWatchlist()).includes(id);
    const rows = history.data.filter((r) => r.location.code === state);
    return (
      <>
        <h1>{product.name} <span className="muted">{product.size}</span></h1>
        {watched ? <p className="muted">On <Link href={`/?state=${state}`}>your list</Link>.</p> : (
          <form action={watch}><input type="hidden" name="id" value={id} /><button>Watch this product</button></form>
        )}
        <p className="muted">{product.retailer.name}{product.gtin ? `, barcode ${product.gtin}` : ""}. Prices in {state}, as read on {product.day}.</p>
        <h2>At every retailer</h2>
        <table>
          <thead><tr><th>Retailer</th><th>Product</th><th>Price</th><th>Normal</th></tr></thead>
          <tbody>
            {compare.data.map((c) => (
              <tr key={`${c.product.id}:${c.location.code}`}>
                <td>{c.product.retailer.name}</td>
                <td><Link href={`/product/${encodeURIComponent(c.product.id)}?state=${state}`}>{c.product.name}</Link> <span className="muted">{c.product.size}</span></td>
                <td className={c.on_special ? "special" : undefined}>{money(c.prices.median_cents)}</td>
                <td>{money(c.prices.normal_cents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h2>Price history</h2>
        <Chart rows={rows} />
        <p className="muted">{history.from} to {history.to}. A red dot is a day on special. Each point is the {state} price that day at {product.retailer.name}.</p>
      </>
    );
  } catch (e) {
    return <p role="alert">{e instanceof CannonballError ? `${e.code}: ${e.message}` : "Something went wrong."}</p>;
  }
}

// A tiny SVG line chart: no chart library needed.
function Chart({ rows }: { rows: HistoryRow[] }) {
  const pts = rows.filter((r) => r.price_cents != null);
  if (pts.length < 2) return <p className="muted">Not enough days yet.</p>;
  const W = 700, H = 200, pad = 30;
  const ys = pts.map((r) => r.price_cents!);
  const lo = Math.min(...ys), hi = Math.max(...ys), span = hi - lo || 1;
  const x = (i: number) => pad + (i * (W - 2 * pad)) / (pts.length - 1);
  const y = (c: number) => H - pad - ((c - lo) * (H - 2 * pad)) / span;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Price from ${money(lo)} to ${money(hi)}`}>
      <polyline fill="none" stroke="#1b1b1b" strokeWidth="2" points={pts.map((r, i) => `${x(i)},${y(r.price_cents!)}`).join(" ")} />
      {pts.map((r, i) => (
        <circle key={r.day} cx={x(i)} cy={y(r.price_cents!)} r="4" fill={r.on_special ? "#b3261e" : "#1b1b1b"}>
          <title>{`${r.day}: ${money(r.price_cents)}`}</title>
        </circle>
      ))}
      <text x={pad} y={14} fontSize="12">{money(hi)}</text>
      <text x={pad} y={H - 8} fontSize="12">{money(lo)}</text>
    </svg>
  );
}
