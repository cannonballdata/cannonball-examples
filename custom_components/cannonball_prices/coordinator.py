"""Fetches one product's price at every chain in one state."""

from __future__ import annotations

from dataclasses import dataclass
import logging
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .api import CannonballAuthError, CannonballClient, CannonballError
from .const import CONF_PRODUCT, CONF_STATE, DOMAIN, UPDATE_INTERVAL

_LOGGER = logging.getLogger(__name__)


@dataclass
class ChainPrice:
    chain: str
    product_id: str
    name: str
    price: float
    normal: float | None
    on_special: bool
    special: str | None


@dataclass
class PriceData:
    as_of: str | None
    prices: list[ChainPrice]  # cheapest first

    @property
    def cheapest(self) -> ChainPrice | None:
        return self.prices[0] if self.prices else None


class CannonballCoordinator(DataUpdateCoordinator[PriceData]):
    def __init__(self, hass: HomeAssistant, entry: ConfigEntry, client: CannonballClient) -> None:
        super().__init__(hass, _LOGGER, config_entry=entry, name=DOMAIN, update_interval=UPDATE_INTERVAL)
        self.client = client
        self.product = entry.data[CONF_PRODUCT]
        self.state = entry.data[CONF_STATE]

    async def _async_update_data(self) -> PriceData:
        try:
            body = await self.client.compare(self.product, self.state)
        except CannonballAuthError as err:
            raise ConfigEntryAuthFailed(str(err)) from err
        except (CannonballError, OSError, TimeoutError) as err:
            raise UpdateFailed(str(err)) from err
        prices: list[ChainPrice] = []
        for row in body.get("data", []):
            if row.get("location", {}).get("code") != self.state:
                continue
            cents = row.get("prices", {}).get("median_cents")
            if cents is None:
                continue
            normal = row["prices"].get("normal_cents")
            special: dict[str, Any] = row.get("special") or {}
            prices.append(
                ChainPrice(
                    chain=row["product"]["retailer"]["name"],
                    product_id=row["product"]["id"],
                    name=row["product"].get("name") or row["product"]["id"],
                    price=cents / 100,
                    normal=normal / 100 if normal else None,
                    on_special=bool(row.get("on_special")),
                    special=special.get("advertised"),
                )
            )
        prices.sort(key=lambda p: p.price)
        return PriceData(as_of=body.get("as_of"), prices=prices)
