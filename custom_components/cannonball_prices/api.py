"""A small client for the Cannonball API (https://cannonballdata.com/docs/reference)."""

from __future__ import annotations

from typing import Any

import aiohttp

from .const import API_BASE


class CannonballError(Exception):
    """The API answered with an error."""

    def __init__(self, status: int, code: str, message: str) -> None:
        super().__init__(f"{status} {code}: {message}")
        self.status = status
        self.code = code


class CannonballAuthError(CannonballError):
    """The key is missing, wrong or revoked."""


class CannonballClient:
    """Calls the API with one key."""

    def __init__(self, session: aiohttp.ClientSession, api_key: str) -> None:
        self._session = session
        self._key = api_key

    async def get(self, path: str, **params: str) -> dict[str, Any]:
        async with self._session.get(
            f"{API_BASE}{path}",
            params={k: v for k, v in params.items() if v},
            headers={"X-Api-Key": self._key, "Accept": "application/json"},
            timeout=aiohttp.ClientTimeout(total=30),
        ) as res:
            body = await res.json(content_type=None)
            if res.status >= 400:
                err = (body or {}).get("error", {}) if isinstance(body, dict) else {}
                cls = CannonballAuthError if res.status in (401, 403) else CannonballError
                raise cls(res.status, err.get("code", "error"), err.get("message", res.reason or ""))
            return body

    async def search(self, query: str, state: str) -> list[dict[str, Any]]:
        body = await self.get("/v1/search", q=query, state=state, country="AU", limit="15")
        return body.get("data", [])

    async def compare(self, product: str, state: str) -> dict[str, Any]:
        return await self.get("/v1/compare", product=product, state=state)
