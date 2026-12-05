"""BaaaTON Official Python MCP Server (FastMCP stdio entrypoint)."""

from __future__ import annotations

import json
from typing import Literal

from mcp.server.fastmcp import FastMCP

from .client import BaaatonPublicClient

mcp = FastMCP("baaaton-mcp-server")
_client = BaaatonPublicClient()


@mcp.tool()
async def verify_agora(url: str | None = None, id: str | None = None) -> str:
    """Verify BaaaTON safety rating (AAA/AA/B/BLACKLIST), 3-axiom scores, and liveness."""
    if not url and not id:
        return json.dumps({"error": "Provide either url or id."}, indent=2)
    res = await _client.verify_agora(url=url, agora_id=id)
    return json.dumps(res["data"], indent=2)


@mcp.tool()
async def search_safe_agoras(
    q: str | None = None,
    grade: Literal["AAA", "AA", "B"] | None = None,
    platform: str | None = None,
    limit: int = 20,
) -> str:
    """Search 5,000+ BaaaTON-audited safe AI agent agoras and MCP servers."""
    res = await _client.search_safe_agoras(q=q, grade=grade, platform=platform, limit=limit)
    return json.dumps(res["data"], indent=2)


@mcp.tool()
async def check_threat_feed(limit: int = 20) -> str:
    """Query the real-time feed of quarantined (BLACKLIST/COMPROMISED/UNREACHABLE) endpoints."""
    res = await _client.check_threat_feed(limit=limit)
    return json.dumps(res["data"], indent=2)


@mcp.tool()
async def submit_baton(
    service_domain: str,
    human_instant_entry_url: str,
    agent_role: str | None = None,
    human_manifesto: str | None = None,
    instructions: str | None = None,
) -> str:
    """Submit an open-web AI agent service (Baton) to BaaaTON for free constitutional audit."""
    res = await _client.submit_baton(
        service_domain=service_domain,
        human_instant_entry_url=human_instant_entry_url,
        agent_role=agent_role,
        human_manifesto=human_manifesto,
        instructions=instructions,
    )
    return json.dumps(res["data"], indent=2)


def main() -> None:
    """Run BaaaTON MCP server over stdio transport."""
    mcp.run(transport="stdio")


if __name__ == "__main__":
    main()
