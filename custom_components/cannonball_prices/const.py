"""Constants for the Cannonball prices integration."""

from datetime import timedelta
import os

DOMAIN = "cannonball_prices"
API_BASE = os.environ.get("CANNONBALL_API_BASE", "https://app.cannonballdata.com/api").rstrip("/")
ATTRIBUTION = "Data: Cannonball (cannonballdata.com). Prices are read daily from each retailer's public website and may differ in store."

CONF_STATE = "state"
CONF_QUERY = "query"
CONF_PRODUCT = "product"
CONF_PRODUCT_NAME = "product_name"

STATES = ["NSW", "VIC", "QLD", "SA", "WA", "TAS", "ACT", "NT"]

# Prices change once a day: every 6 hours is 4 requests a day per product.
UPDATE_INTERVAL = timedelta(hours=6)
