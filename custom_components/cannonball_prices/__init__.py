"""Cannonball prices: a product's cheapest price and chain in your state, as sensors."""

from __future__ import annotations

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CONF_API_KEY, Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .api import CannonballClient
from .coordinator import CannonballCoordinator

PLATFORMS = [Platform.SENSOR]

type CannonballConfigEntry = ConfigEntry[CannonballCoordinator]


async def async_setup_entry(hass: HomeAssistant, entry: CannonballConfigEntry) -> bool:
    client = CannonballClient(async_get_clientsession(hass), entry.data[CONF_API_KEY])
    coordinator = CannonballCoordinator(hass, entry, client)
    await coordinator.async_config_entry_first_refresh()
    entry.runtime_data = coordinator
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: CannonballConfigEntry) -> bool:
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
