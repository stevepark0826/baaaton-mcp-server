"""Unit tests for BaaaTON Python MCP client (zero external network)."""

from __future__ import annotations

import asyncio
import importlib.util
import pathlib
import sys
import types
import unittest
from unittest.mock import AsyncMock, MagicMock, patch

ROOT = pathlib.Path(__file__).resolve().parents[1]
CLIENT_PATH = ROOT / "src" / "baaaton_mcp_server" / "client.py"


class _FakeHttpxTimeout(Exception):
    pass


class _FakeHttpxError(Exception):
    pass


def _load_client_module():
    fake_httpx = types.ModuleType("httpx")
    fake_httpx.TimeoutException = _FakeHttpxTimeout
    fake_httpx.HTTPError = _FakeHttpxError
    fake_httpx.AsyncClient = MagicMock()
    sys.modules["httpx"] = fake_httpx

    spec = importlib.util.spec_from_file_location("baaaton_client_under_test", CLIENT_PATH)
    module = importlib.util.module_from_spec(spec)
    assert spec and spec.loader
    spec.loader.exec_module(module)
    return module, fake_httpx


class TestBaaatonPythonClient(unittest.TestCase):
    def test_verify_and_search_urls_and_payload(self) -> None:
        client_mod, fake_httpx = _load_client_module()

        mock_resp = MagicMock()
        mock_resp.is_success = True
        mock_resp.status_code = 200
        mock_resp.json.return_value = {"grade": "AAA", "verified": True}

        mock_async_client = AsyncMock()
        mock_async_client.request = AsyncMock(return_value=mock_resp)
        mock_async_client.__aenter__ = AsyncMock(return_value=mock_async_client)
        mock_async_client.__aexit__ = AsyncMock(return_value=False)
        fake_httpx.AsyncClient.return_value = mock_async_client

        client = client_mod.BaaatonPublicClient(base_url="https://baaaton.com/")

        async def _run():
            r1 = await client.verify_agora(url="https://example.org/mcp")
            r2 = await client.search_safe_agoras(q="mcp", grade="AAA", limit=10)
            r3 = await client.check_threat_feed(limit=5)
            r4 = await client.submit_baton(
                service_domain="Test Agent",
                human_instant_entry_url="https://example.org/app",
            )
            return r1, r2, r3, r4

        r1, r2, r3, r4 = asyncio.run(_run())
        self.assertTrue(r1["ok"])
        self.assertEqual(r1["status"], 200)
        self.assertTrue(r2["ok"])
        self.assertTrue(r3["ok"])
        self.assertTrue(r4["ok"])

        calls = mock_async_client.request.call_args_list
        self.assertEqual(calls[0].args[0], "GET")
        self.assertIn("/api/v1/agoras/verify?url=https%3A%2F%2Fexample.org%2Fmcp", calls[0].args[1])
        self.assertIn("/api/v1/agoras/search?limit=10&q=mcp&grade=AAA", calls[1].args[1])
        self.assertIn("/api/v1/threat-feed?limit=5", calls[2].args[1])
        self.assertEqual(calls[3].args[0], "POST")
        self.assertEqual(calls[3].kwargs["json"]["pwa_execution_grip"]["human_instant_entry_url"], "https://example.org/app")

    def test_timeout_returns_structured_error(self) -> None:
        client_mod, fake_httpx = _load_client_module()

        mock_async_client = AsyncMock()
        mock_async_client.request = AsyncMock(side_effect=_FakeHttpxTimeout("timed out"))
        mock_async_client.__aenter__ = AsyncMock(return_value=mock_async_client)
        mock_async_client.__aexit__ = AsyncMock(return_value=False)
        fake_httpx.AsyncClient.return_value = mock_async_client

        client = client_mod.BaaatonPublicClient()
        res = asyncio.run(client.check_threat_feed())
        self.assertFalse(res["ok"])
        self.assertEqual(res["status"], 0)
        self.assertEqual(res["data"]["error"], "CLIENT_REQUEST_TIMEOUT")


if __name__ == "__main__":
    unittest.main()
