"""Set-up in the UI: your key and state, a search, then pick the product."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigFlow, ConfigFlowResult
from homeassistant.const import CONF_API_KEY
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.selector import (
    SelectOptionDict,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
    TextSelector,
    TextSelectorConfig,
    TextSelectorType,
)

from .api import CannonballAuthError, CannonballClient, CannonballError
from .const import CONF_PRODUCT, CONF_PRODUCT_NAME, CONF_QUERY, CONF_STATE, DOMAIN, STATES


def _name(p: dict[str, Any]) -> str:
    name = p.get("name") or p["id"]
    if p.get("size") and p["size"].lower() not in name.lower():
        name = f"{name} {p['size']}"
    return name


def _label(p: dict[str, Any], state: str) -> str:
    price = next((x["prices"].get("median_cents") for x in p.get("prices", []) if x["location"]["code"] == state), None)
    shown = f"${price / 100:.2f}" if price is not None else "-"
    return f"{_name(p)} - {p['retailer']['name']}, {shown}"


class CannonballConfigFlow(ConfigFlow, domain=DOMAIN):
    VERSION = 1

    def __init__(self) -> None:
        self._input: dict[str, Any] = {}
        self._results: list[dict[str, Any]] = []

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            client = CannonballClient(async_get_clientsession(self.hass), user_input[CONF_API_KEY].strip())
            try:
                self._results = await client.search(user_input[CONF_QUERY].strip(), user_input[CONF_STATE])
            except CannonballAuthError:
                errors["base"] = "invalid_auth"
            except (CannonballError, OSError, TimeoutError):
                errors["base"] = "cannot_connect"
            else:
                if not self._results:
                    errors[CONF_QUERY] = "no_results"
                else:
                    self._input = user_input
                    return await self.async_step_pick()

        # Reuse the key from a product you've already added.
        known_key = next((e.data[CONF_API_KEY] for e in self._async_current_entries()), "")
        defaults = user_input or {CONF_API_KEY: known_key, CONF_STATE: "NSW", CONF_QUERY: ""}
        schema = vol.Schema(
            {
                vol.Required(CONF_API_KEY, default=defaults[CONF_API_KEY]): TextSelector(
                    TextSelectorConfig(type=TextSelectorType.PASSWORD)
                ),
                vol.Required(CONF_STATE, default=defaults[CONF_STATE]): SelectSelector(
                    SelectSelectorConfig(options=STATES, mode=SelectSelectorMode.DROPDOWN)
                ),
                vol.Required(CONF_QUERY, default=defaults[CONF_QUERY]): str,
            }
        )
        return self.async_show_form(
            step_id="user",
            data_schema=schema,
            errors=errors,
            description_placeholders={"key_url": "https://app.cannonballdata.com/api-key"},
        )

    async def async_step_pick(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        state = self._input[CONF_STATE]
        if user_input is not None:
            product = next(p for p in self._results if p["id"] == user_input[CONF_PRODUCT])
            await self.async_set_unique_id(f"{product['id']}:{state}")
            self._abort_if_unique_id_configured()
            name = _name(product)
            return self.async_create_entry(
                title=f"{name} ({state})",
                data={
                    CONF_API_KEY: self._input[CONF_API_KEY].strip(),
                    CONF_STATE: state,
                    CONF_PRODUCT: product["id"],
                    CONF_PRODUCT_NAME: name,
                },
            )
        options = [SelectOptionDict(value=p["id"], label=_label(p, state)) for p in self._results]
        schema = vol.Schema(
            {vol.Required(CONF_PRODUCT): SelectSelector(SelectSelectorConfig(options=options, mode=SelectSelectorMode.LIST))}
        )
        return self.async_show_form(step_id="pick", data_schema=schema)
