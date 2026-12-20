# Coles vs Woolworths: one product's price in QLD, every day, in about 20 lines.
# No key: the no-key demo (a fixed set of everyday products, the last 90 days). With CANNONBALL_KEY: every product.
import os, requests, pandas as pd

key = os.environ.get("CANNONBALL_KEY")
base = "https://app.cannonballdata.com/api/v1" + ("" if key else "/demo")
headers = {"X-Api-Key": key} if key else {}

def history(product_id, state="QLD"):
    r = requests.get(f"{base}/products/{product_id}/history", params={"state": state}, headers=headers, timeout=30)
    r.raise_for_status()
    days = pd.DataFrame(r.json()["data"])
    return days.set_index(pd.to_datetime(days["day"]))["price_cents"] / 100

prices = pd.DataFrame({"Coles": history("coles:329607"), "Woolworths": history("woolworths:36066")})
print(prices.describe().round(2))
ax = prices.plot(drawstyle="steps-post", title="Arnott's Tim Tam Original 200g, price in QLD (A$)")
ax.set_xlabel("Data: Cannonball (cannonballdata.com)")
ax.figure.savefig("coles-vs-woolworths.png", dpi=150, bbox_inches="tight")
