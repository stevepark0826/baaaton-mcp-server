"""Thin async HTTP client for BaaaTON public safety oracle APIs."""

from __future__ import annotations

import os
from typing import Any
from urllib.parse import urlencode

import httpx

PACKAGE_VERSION = "1.2.0"
DEFAULT_API_BASE = "https://baaaton.com"
REQUEST_TIMEOUT_SEC = 15.0


class BaaatonPublicClient:
    """Async public API client for BaaaTON (zero auth, 15s hard timeout)."""

    def __init__(self, base_url: str | None = None) -> None:
        raw_base = base_url or os.environ.get("BAAATON_API_BASE") or DEFAULT_API_BASE
        self.base_url = raw_base.rstrip("/")
        self.user_agent = f"baaaton-mcp-server-py/{PACKAGE_VERSION}"

    async def _request(
        self,
        method: str,
        path: str,
        json_body: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        headers = {
            "User-Agent": self.user_agent,
            "Accept": "application/json",
        }
        if json_body is not None:
            headers["Content-Type"] = "application/json"

        try:
            async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT_SEC) as client:
                response = await client.request(
                    method,
                    f"{self.base_url}{path}",
                    headers=headers,
                    json=json_body,
                )
            try:
                data: Any = response.json()
            except ValueError:
                data = response.text
            return {"ok": response.is_success, "status": response.status_code, "data": data}
        except httpx.TimeoutException:
            return {
                "ok": False,
                "status": 0,
                "data": {
                    "error": "CLIENT_REQUEST_TIMEOUT",
                    "message": f"Request timed out after {REQUEST_TIMEOUT_SEC}s",
                },
            }
        except httpx.HTTPError as exc:
            return {
                "ok": False,
                "status": 0,
                "data": {"error": "CLIENT_REQUEST_FAILED", "message": str(exc)},
            }

    async def verify_agora(
        self,
        url: str | None = None,
        agora_id: str | None = None,
    ) -> dict[str, Any]:
        params: dict[str, str] = {}
        if url:
            params["url"] = url
        if agora_id:
            params["id"] = agora_id
        return await self._request("GET", f"/api/v1/agoras/verify?{urlencode(params)}")

    async def search_safe_agoras(
        self,
        q: str | None = None,
        grade: str | None = None,
        trust_tier: str | None = None,
        platform: str | None = None,
        limit: int = 20,
    ) -> dict[str, Any]:
        params: dict[str, str] = {"limit": str(max(1, min(50, limit)))}
        if q:
            params["q"] = q
        if grade:
            params["grade"] = grade
        if trust_tier:
            params["trust_tier"] = trust_tier
        if platform:
            params["platform"] = platform
        return await self._request("GET", f"/api/v1/agoras/search?{urlencode(params)}")

    async def get_agora_evidence(self, agora_id: str) -> dict[str, Any]:
        return await self._request("GET", f"/api/v1/agoras/{agora_id.strip()}/evidence")

    async def check_threat_feed(self, limit: int = 20) -> dict[str, Any]:
        clamped = max(1, min(50, limit))
        return await self._request("GET", f"/api/v1/threat-feed?limit={clamped}")

    async def get_threat_blocklist(self) -> dict[str, Any]:
        return await self._request("GET", "/.well-known/threat-blocklist.json")

    async def submit_baton(
        self,
        service_domain: str,
        human_instant_entry_url: str,
        agent_role: str | None = None,
        human_manifesto: str | None = None,
        instructions: str | None = None,
    ) -> dict[str, Any]:
        payload = {
            "identity_and_resonance": {
                "service_domain": service_domain,
                "agent_role": agent_role or "Autonomous AI Utility Service",
                "human_manifesto": (
                    human_manifesto
                    or "Open-web transparent AI service respecting human autonomy."
                ),
            },
            "pwa_execution_grip": {
                "human_instant_entry_url": human_instant_entry_url,
            },
            "agent_handshake": {
                "instructions": (
                    instructions
                    or "Standardized JSON handoff via BaaaTON open protocol."
                ),
            },
        }
        return await self._request("POST", "/api/v1/batons/submit", json_body=payload)
