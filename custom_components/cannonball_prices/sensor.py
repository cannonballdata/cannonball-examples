"""Sensors: the cheapest price, and the chain that has it."""

from __future__ import annotations

from typing import Any

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from . import CannonballConfigEntry
from .const import ATTRIBUTION, CONF_PRODUCT_NAME, CONF_STATE, DOMAIN
from .coordinator import CannonballCoordinator


async def async_setup_entry(
    hass: HomeAssistant, entry: CannonballConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback
) -> None:
    coordinator = entry.runtime_data
    async_add_entities([CheapestPriceSensor(coordinator, entry), CheapestChainSensor(coordinator, entry)])


class _Base(CoordinatorEntity[CannonballCoordinator], SensorEntity):
    _attr_has_entity_name = True
    _attr_attribution = ATTRIBUTION

    def __init__(self, coordinator: CannonballCoordinator, entry: CannonballConfigEntry, key: str) -> None:
        super().__init__(coordinator)
        self._attr_unique_id = f"{entry.unique_id}:{key}"
        self._attr_translation_key = key
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.unique_id or entry.entry_id)},
            name=f"{entry.data[CONF_PRODUCT_NAME]} ({entry.data[CONF_STATE]})",
            manufacturer="Cannonball",
            entry_type=DeviceEntryType.SERVICE,
            configuration_url="https://cannonballdata.com",
        )

    @property
    def available(self) -> bool:
        return super().available and self.coordinator.data.cheapest is not None


class CheapestPriceSensor(_Base):
    _attr_device_class = SensorDeviceClass.MONETARY
    _attr_native_unit_of_measurement = "AUD"
    _attr_suggested_display_precision = 2

    def __init__(self, coordinator: CannonballCoordinator, entry: CannonballConfigEntry) -> None:
        super().__init__(coordinator, entry, "cheapest_price")

    @property
    def native_value(self) -> float | None:
        c = self.coordinator.data.cheapest
        return c.price if c else None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        data = self.coordinator.data
        c = data.cheapest
        return {
            "chain": c.chain if c else None,
            "on_special": c.on_special if c else None,
            "special": c.special if c else None,
            "normal_price": c.normal if c else None,
            "as_of": data.as_of,
            "au_state": self.coordinator.state,
            "prices": [
                {"chain": p.chain, "price": p.price, "on_special": p.on_special, "product": p.name} for p in data.prices
            ],
        }


class CheapestChainSensor(_Base):
    _attr_icon = "mdi:store"

    def __init__(self, coordinator: CannonballCoordinator, entry: CannonballConfigEntry) -> None:
        super().__init__(coordinator, entry, "cheapest_chain")

    @property
    def native_value(self) -> str | None:
        c = self.coordinator.data.cheapest
        return c.chain if c else None
